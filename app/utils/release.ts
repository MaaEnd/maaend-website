import { GITHUB_URLS } from "../constants";

export type Platform =
  | "win"
  | "macos"
  | "linux"
  | "android"
  | "ios"
  | "unknown";
export type Arch = "x86_64" | "aarch64" | "arm64-v8a" | "universal" | "unknown";

export interface ReleaseAsset {
  name: string;
  browser_download_url: string;
  size: number;
  state: string;
}

export interface ReleaseInfo {
  tag_name: string;
  assets: ReleaseAsset[];
  prerelease: boolean;
  draft?: boolean;
}

export interface DownloadOption {
  platform: Platform;
  arch: Arch;
  url: string;
  filename: string;
  size: number;
  version: string;
}

const DEV_CACHE_TTL_MS = 5 * 60 * 1000;
const PRERELEASE_TAG_RE = /-(?:alpha|beta|rc|dev|ci)(?:\.|$|-)/i;
const STABLE_SEMVER_RE = /^v?(\d+)\.(\d+)\.(\d+)(?:\.(\d+))?$/;

interface DevReleaseCache {
  tag: string;
  expiresAt: number;
  options: DownloadOption[];
}

const globalForRelease = globalThis as typeof globalThis & {
  __maaendReleaseCache?: DevReleaseCache;
};

// 官网仅允许提供稳定版下载，严格过滤草稿、预发布版及带测试后缀的 tag
export function isStableRelease(release: ReleaseInfo): boolean {
  return (
    !release.prerelease &&
    !release.draft &&
    !PRERELEASE_TAG_RE.test(release.tag_name)
  );
}

// 解析稳定版 SemVer（如 v3.3.0 / v3.3.0.1），用于按版本号倒序排序
function parseStableSemver(tag: string): number[] | null {
  const match = tag.match(STABLE_SEMVER_RE);
  if (!match) return null;
  return [
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    match[4] ? Number(match[4]) : 0,
  ];
}

function compareStableReleasesDesc(a: ReleaseInfo, b: ReleaseInfo): number {
  const va = parseStableSemver(a.tag_name);
  const vb = parseStableSemver(b.tag_name);
  if (va && vb) {
    for (let i = 0; i < Math.max(va.length, vb.length); i++) {
      const diff = (vb[i] ?? 0) - (va[i] ?? 0);
      if (diff !== 0) return diff;
    }
    return 0;
  }
  if (va) return -1;
  if (vb) return 1;
  return 0;
}

// 解析稳定版 release 中已上传完毕的 assets 为下载选项
export function parseDownloadOptions(release: ReleaseInfo): DownloadOption[] {
  if (!isStableRelease(release)) return [];

  return (release.assets ?? [])
    .map((asset): DownloadOption | null => {
      // 还在上传中的产物下载不了
      if (asset.state !== "uploaded") return null;
      // 解析文件名: MaaEnd-{os}-{arch}-{version}.{ext}
      // 不限制文件格式（win 是 zip，macOS 是 dmg，Linux 是 tar.gz，Android 是 apk）
      // arch 可能带连字符（如 arm64-v8a），所以用完整的版本号来定位结尾
      const match = asset.name.match(
        /^MaaEnd-(win|macos|linux|android)-(.+?)-v\d+\.\d+\.\d+/
      );
      if (!match) return null;
      return {
        platform: match[1] as Platform,
        arch: match[2] as Arch,
        url: asset.browser_download_url,
        filename: asset.name,
        size: asset.size,
        version: release.tag_name,
      };
    })
    .filter((opt): opt is DownloadOption => opt !== null);
}

// 排序：Windows > macOS > Linux > Android，桌面平台内 x64 在左 ARM64 在右，
// Android 以通用包优先
export function sortDownloadOptions(
  options: DownloadOption[]
): DownloadOption[] {
  const platformOrder: Platform[] = ["win", "macos", "linux", "android"];
  const archOrder: Arch[] = ["universal", "arm64-v8a", "x86_64", "aarch64"];
  return [...options].sort((a, b) => {
    const platformDiff =
      platformOrder.indexOf(a.platform) - platformOrder.indexOf(b.platform);
    if (platformDiff !== 0) return platformDiff;
    return archOrder.indexOf(a.arch) - archOrder.indexOf(b.arch);
  });
}

function getSortedStableReleases(releases: ReleaseInfo[]): ReleaseInfo[] {
  const seen = new Set<string>();
  const uniqueStable: ReleaseInfo[] = [];
  for (const release of releases) {
    if (!isStableRelease(release) || seen.has(release.tag_name)) continue;
    seen.add(release.tag_name);
    uniqueStable.push(release);
  }
  return uniqueStable.sort(compareStableReleasesDesc);
}

// 按 SemVer 倒序，为每个 (platform, arch) 各自挑选最新一个已上传的稳定版产物：
// 某一平台/架构在新版中尚未传完或构建失败时，仅该项回退到历史最新稳定版，其余端正常用最新版
export function pickDownloadOptions(releases: ReleaseInfo[]): DownloadOption[] {
  const stableReleases = getSortedStableReleases(releases);
  const latestByTarget = new Map<string, DownloadOption>();

  for (const release of stableReleases) {
    for (const opt of parseDownloadOptions(release)) {
      const key = `${opt.platform}-${opt.arch}`;
      if (!latestByTarget.has(key)) {
        latestByTarget.set(key, opt);
      }
    }
  }

  return sortDownloadOptions(Array.from(latestByTarget.values()));
}

function buildGitHubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "maaend-website",
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchGitHubJson<T>(
  url: string,
  headers: Record<string, string>
): Promise<T> {
  const response = await fetch(url, {
    headers,
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(
      `Failed to fetch ${url} (${response.status}): ${await response.text()}`
    );
  }
  return (await response.json()) as T;
}

async function resolveDownloadOptions(
  releaseTag: string
): Promise<DownloadOption[]> {
  const headers = buildGitHubHeaders();

  // 非空 releaseTag：手动指定版本，必须为稳定版且至少存在已上传产物
  if (releaseTag) {
    const tagUrl = `${GITHUB_URLS.API_RELEASE_TAG_BASE}/${encodeURIComponent(releaseTag)}`;
    const release = await fetchGitHubJson<ReleaseInfo>(tagUrl, headers);
    if (!isStableRelease(release)) {
      throw new Error(
        `Release "${release.tag_name}" is not a stable release (prerelease/draft is not allowed on the website)`
      );
    }
    const options = sortDownloadOptions(parseDownloadOptions(release));
    if (options.length === 0) {
      throw new Error(
        `No uploaded download assets found for stable release "${release.tag_name}"`
      );
    }
    return options;
  }

  // 空 releaseTag：自动模式，按 SemVer 倒序为各端各架构独立挑选最新稳定版
  const recent = await fetchGitHubJson<ReleaseInfo[]>(
    GITHUB_URLS.API_RECENT_RELEASES,
    headers
  );
  let options = pickDownloadOptions(recent);

  // 若最近 30 条里没有任何稳定版（例如两个稳定版之间隔了超过 30 个测试版），兜底查询 /releases/latest
  if (options.length === 0) {
    const latest = await fetchGitHubJson<ReleaseInfo>(
      GITHUB_URLS.API_LATEST_RELEASE,
      headers
    );
    options = pickDownloadOptions([...recent, latest]);
  }

  if (options.length === 0) {
    throw new Error(
      "No uploaded stable download assets found from GitHub Releases"
    );
  }

  return options;
}

// 构建期（或开发环境服务端）获取已筛选的稳定版下载选项，避免向客户端透出原始 GitHub API 负载
export async function fetchDownloadOptions(): Promise<DownloadOption[]> {
  // 空串走自动计算；非空视为手动指定稳定版 tag
  const releaseTag = process.env.RELEASE_TAG?.trim() ?? "";
  const isDev = process.env.NODE_ENV !== "production";

  if (isDev) {
    const cached = globalForRelease.__maaendReleaseCache;
    if (cached && cached.tag === releaseTag && cached.expiresAt > Date.now()) {
      return cached.options;
    }
  }

  try {
    const options = await resolveDownloadOptions(releaseTag);
    if (isDev) {
      globalForRelease.__maaendReleaseCache = {
        tag: releaseTag,
        expiresAt: Date.now() + DEV_CACHE_TTL_MS,
        options,
      };
    }
    return options;
  } catch (error) {
    if (isDev) {
      console.warn(
        "Failed to fetch GitHub release info in dev mode, falling back to empty options:",
        error
      );
      return [];
    }
    throw error;
  }
}
