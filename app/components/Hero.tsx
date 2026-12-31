"use client";

import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import { Button } from "./ui/Button";
import {
  ArrowRight,
  ChevronDown,
  Download,
  Info,
  Monitor,
  Sparkles,
  X,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useTranslation } from "react-i18next";
import Image from "next/image";

import BackgroundLayer from "./hero/BackgroundLayer";
import { GITHUB_URLS } from "../constants";
import type { Arch, DownloadOption, Platform } from "../utils/release";

const subscribeNoop = () => () => {};
const getClientReady = () => true;
const getServerReady = () => false;
const getServerPlatform = (): Platform => "unknown";
const getServerArch = (): Arch => "unknown";

// 检测当前系统平台
function detectPlatform(): Platform {
  if (typeof window === "undefined") return "unknown";
  const ua = navigator.userAgent.toLowerCase();
  // 先检测移动设备，避免被桌面检测误判
  if (ua.includes("android")) return "android";
  // iPadOS 的桌面模式也会使用 Macintosh UA。
  if (
    /iphone|ipad|ipod/.test(ua) ||
    (ua.includes("macintosh") && navigator.maxTouchPoints > 1)
  ) {
    return "ios";
  }
  if (ua.includes("win")) return "win";
  if (ua.includes("mac")) return "macos";
  if (ua.includes("linux")) return "linux";
  return "unknown";
}

// 检测当前系统架构
function detectArch(): Arch {
  if (typeof window === "undefined") return "unknown";
  const ua = navigator.userAgent.toLowerCase();
  // Android 的 UA 通常不带架构，要看 navigator.platform（如 "Linux armv8l" / "Linux x86_64"）
  // 真机基本都是 ARM，只有明确是 x86 时才当作 x86_64
  if (ua.includes("android")) {
    return /x86|i686|amd64/.test(`${ua} ${navigator.platform.toLowerCase()}`)
      ? "x86_64"
      : "arm64-v8a";
  }
  // Apple Silicon Mac 检测
  if (
    ua.includes("mac") &&
    (navigator as unknown as { userAgentData?: { platform?: string } })
      ?.userAgentData?.platform === "macOS"
  ) {
    // 使用 userAgentData 检测（现代浏览器）
    return "aarch64";
  }
  // 简单的架构检测逻辑
  if (ua.includes("arm64") || ua.includes("aarch64")) return "aarch64";
  // 默认假设为 x86_64
  return "x86_64";
}

// 获取平台显示名称
function getPlatformDisplayName(platform: Platform): string {
  switch (platform) {
    case "win":
      return "Windows";
    case "macos":
      return "macOS";
    case "linux":
      return "Linux";
    case "android":
      return "Android";
    default:
      return "Unknown";
  }
}

// 获取架构显示名称
function getArchDisplayName(arch: Arch): string {
  switch (arch) {
    case "x86_64":
      return "x64";
    case "aarch64":
    case "arm64-v8a":
      return "ARM64";
    case "universal":
      return "Universal";
    default:
      return "Unknown";
  }
}

// 格式化文件大小
function formatSize(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

// 获取平台图标
function PlatformIcon({
  platform,
  className,
}: {
  platform: Platform;
  className?: string;
}) {
  const size = className?.includes("w-5") ? 20 : 16;

  switch (platform) {
    case "win":
      return <Monitor className={className} />;
    case "macos":
      return (
        <Image
          src="/apple.svg"
          alt=""
          width={size}
          height={size}
          className={`dark:invert ${className}`}
        />
      );
    case "linux":
      return (
        <Image
          src="/linux.svg"
          alt=""
          width={size}
          height={size}
          className={`dark:invert ${className}`}
        />
      );
    case "android":
      return (
        <Image
          src="/android.svg"
          alt=""
          width={size}
          height={size}
          className={`dark:invert ${className}`}
        />
      );
    default:
      return <Download className={className} />;
  }
}

export default function Hero({
  downloadOptions,
}: {
  downloadOptions: DownloadOption[];
}) {
  const { t, i18n } = useTranslation();
  const mirrorLocale = i18n.language?.startsWith("zh") ? "zh" : "en";
  const mirrorDownloadUrl = `https://mirrorchyan.com/${mirrorLocale}/projects?rid=MaaEnd&source=maaend.com`;
  const containerRef = useRef<HTMLDivElement>(null);
  const [showDownloadOptions, setShowDownloadOptions] = useState(false);
  const platformButtonRef = useRef<HTMLButtonElement>(null);
  const isClient = useSyncExternalStore(
    subscribeNoop,
    getClientReady,
    getServerReady
  );
  const currentPlatform = useSyncExternalStore(
    subscribeNoop,
    detectPlatform,
    getServerPlatform
  );
  const currentArch = useSyncExternalStore(
    subscribeNoop,
    detectArch,
    getServerArch
  );
  // 下载说明浮层
  const [showDownloadTip, setShowDownloadTip] = useState(false);
  const downloadAreaRef = useRef<HTMLDivElement>(null);
  const [downloadAreaWidth, setDownloadAreaWidth] = useState(0);

  useEffect(() => {
    const el = downloadAreaRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      setDownloadAreaWidth(entries[0].contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 使用 useMemo 优化 currentDownload 计算
  const currentDownload = useMemo(() => {
    // 静态预渲染阶段尚未识别客户端平台，避免非 Windows 用户首屏闪烁其他平台按钮
    if (!isClient) {
      return null;
    }
    // iOS 不提供匹配的下载选项
    if (currentPlatform === "ios") {
      return null;
    }
    if (currentPlatform === "android") {
      // 优先通用包，没有再回退到设备架构对应的包
      return (
        downloadOptions.find(
          (opt) => opt.platform === "android" && opt.arch === "universal"
        ) ||
        downloadOptions.find(
          (opt) => opt.platform === "android" && opt.arch === currentArch
        ) ||
        null
      );
    }
    return (
      downloadOptions.find(
        (opt) => opt.platform === currentPlatform && opt.arch === currentArch
      ) ||
      downloadOptions.find(
        // 如果找不到完全匹配，尝试只匹配平台，默认 x86_64
        (opt) => opt.platform === currentPlatform && opt.arch === "x86_64"
      ) ||
      // 再兜底到第一个桌面端产物，不能落到 Android 包上
      downloadOptions.find((opt) => opt.platform !== "android") ||
      null
    );
  }, [downloadOptions, isClient, currentPlatform, currentArch]);

  // 其他下载选项(不包括当前系统) - 暂未使用
  // const otherDownloads = downloadOptions.filter(
  //   (opt) => opt !== currentDownload
  // );

  const desktopOptions = downloadOptions.filter(
    (opt) => opt.platform !== "android"
  );
  // 只展示当前设备对应架构的 APK 和通用包：
  // 手机和 ARM 电脑对应 arm64-v8a，x64 电脑（模拟器）对应 x86_64
  const androidArch: Arch =
    currentPlatform === "ios" ||
    currentArch === "aarch64" ||
    currentArch === "arm64-v8a"
      ? "arm64-v8a"
      : "x86_64";
  const androidOptions = downloadOptions.filter(
    (opt) =>
      opt.platform === "android" &&
      (opt.arch === androidArch || opt.arch === "universal")
  );
  // 面板标题的版本号以桌面端为准；Android 全部来自同一旧稳定版时单独分组，
  // 个别平台/架构版本号与当前分组不同时在按钮内标出其版本号
  const panelVersion = desktopOptions[0]?.version;
  const androidVersions = new Set(androidOptions.map((opt) => opt.version));
  const androidGroupVersion =
    androidVersions.size === 1 ? androidOptions[0]?.version : undefined;
  const showAndroidGroup =
    androidOptions.length > 0 &&
    androidGroupVersion !== undefined &&
    androidGroupVersion !== panelVersion;

  // 无可用产物时跳转 GitHub releases；客户端识别后找不到对应产物时同理
  const fallbackToGitHub =
    downloadOptions.length === 0 ||
    (isClient && currentPlatform !== "ios" && !currentDownload);
  const showIOSPicker = currentPlatform === "ios" && !fallbackToGitHub;

  const startDownload = (opt: DownloadOption) => {
    window.open(opt.url, "_blank");
    setShowDownloadTip(true);
  };

  const renderDownloadOption = (opt: DownloadOption, groupVersion?: string) => (
    <Button
      key={`${opt.platform}-${opt.arch}`}
      variant="outline"
      className={`group h-14 border-black/10 px-4 hover:bg-[#d4a017] hover:text-black dark:hover:bg-[#FFD000] dark:hover:text-black ${
        opt === currentDownload
          ? "border-[#d4a017] bg-[#d4a017]/10 dark:border-[#FFD000] dark:bg-[#FFD000]/10"
          : ""
      }`}
      onClick={() => startDownload(opt)}
    >
      <PlatformIcon
        platform={opt.platform}
        className="h-4 w-4 group-hover:stroke-2"
      />
      <span className="font-medium">
        {getPlatformDisplayName(opt.platform)}
      </span>
      <span className="text-xs opacity-75">{getArchDisplayName(opt.arch)}</span>
      {groupVersion && opt.version !== groupVersion && (
        <span className="font-mono text-xs opacity-75">{opt.version}</span>
      )}
    </Button>
  );

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const textY = useTransform(scrollYProgress, [0, 1], [0, -50]);

  return (
    <section
      ref={containerRef}
      className="bg-background relative flex min-h-screen flex-col justify-center overflow-hidden px-4 transition-colors duration-300 md:px-16"
    >
      {/* Industrial Background Layer */}
      <BackgroundLayer />

      <div className="relative z-10 mx-auto flex h-full w-full max-w-5xl items-center justify-center px-4 py-20 lg:px-12">
        {/* Main Content */}
        <div className="flex flex-col items-center text-center">
          <motion.h1
            style={{ y: textY }}
            className="font-syne relative mb-12 font-bold text-black drop-shadow-sm dark:text-white dark:drop-shadow-[0_4px_30px_rgba(255,255,255,0.1)]"
          >
            <div className="flex flex-col items-center gap-6 sm:gap-8 md:flex-row md:gap-12 lg:gap-16">
              {/* Logo Icon */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="shrink-0"
              >
                <Image
                  src="/MaaEnd-Tiny-512.png"
                  alt=""
                  width={512}
                  height={512}
                  className="h-32 w-32 object-contain sm:h-40 sm:w-40 md:h-48 md:w-48 lg:h-60 lg:w-60"
                  priority
                />
              </motion.div>

              <div className="flex flex-col items-center text-center tracking-tight select-none md:items-start md:text-left">
                <span className="inline-block bg-linear-to-r from-[#d4a017] via-[#c49102] to-black bg-clip-text [font-family:var(--font-orbitron)] text-[3.2rem] leading-none font-black tracking-[0.02em] text-transparent md:text-[4.5rem] lg:text-[6.2rem] xl:text-[6.8rem] dark:from-[#FFD000] dark:via-[#FFD000] dark:to-white">
                  {t("hero.title")}
                </span>
                <span className="mt-4 block font-mono text-[2rem] tracking-wider text-[#008fa6] sm:text-[2.6rem] md:text-[3rem] lg:text-[4.5rem] dark:text-[#00F0FF] dark:drop-shadow-[0_0_15px_rgba(0,240,255,0.4)]">
                  {t("hero.description")}
                </span>
              </div>
            </div>

            {/* Elevated Decorative lines attached to text */}
            <div className="absolute top-8 bottom-8 -left-8 hidden w-0.5 bg-linear-to-b from-transparent via-[#008fa6]/60 to-transparent md:block dark:via-[#00F0FF]/60" />
            <div className="absolute top-1/2 -left-[35px] hidden h-0.5 w-4 -translate-y-1/2 bg-[#008fa6]/80 shadow-[0_0_8px_#008fa6] md:block dark:bg-[#00F0FF]/80 dark:shadow-[0_0_8px_#00F0FF]" />
          </motion.h1>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="mb-16 flex max-w-xl items-center justify-center gap-4"
          >
            <div className="rounded-full border border-black/5 bg-black/5 p-2 text-[#008fa6] dark:border-white/5 dark:bg-white/5 dark:text-[#00F0FF]">
              <Sparkles size={18} className="stroke-[2.2]" />
            </div>
            <p className="text-lg leading-relaxed font-light text-black/80 dark:text-white/70">
              {t("hero.tagline")}
            </p>
          </motion.div>

          <div className="relative z-20">
            <div ref={downloadAreaRef}>
              <AnimatePresence
                mode="popLayout"
                onExitComplete={() => {
                  if (!showDownloadOptions) platformButtonRef.current?.focus();
                }}
              >
                {!showDownloadOptions ? (
                  <motion.div
                    key="primary-actions"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="flex flex-col items-center gap-3 md:flex-row md:flex-wrap md:items-center"
                  >
                    {/* 第一行：主下载 + 展示全部 */}
                    <div className="flex w-full shrink-0 items-center gap-3 sm:w-auto">
                      {/* 主下载按钮 - 自动检测系统 */}
                      <div className="relative flex-1 border-2 border-dashed border-[#d4a017]/50 p-0.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 md:flex-none dark:border-[#FFD000]/50">
                        <Button
                          ref={showIOSPicker ? platformButtonRef : undefined}
                          variant="primary"
                          className="group relative h-16 w-full overflow-hidden border-none bg-[#fef901] px-4 text-lg font-bold tracking-wide text-black hover:bg-[#fef901] focus-visible:outline-none sm:pr-10 sm:pl-8 sm:text-xl dark:bg-[#FFD000] dark:hover:bg-[#E6CF00]"
                          style={{
                            clipPath:
                              "polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)",
                          }}
                          onClick={() => {
                            if (showIOSPicker) {
                              setShowDownloadOptions(true);
                              return;
                            }
                            if (fallbackToGitHub) {
                              window.open(GITHUB_URLS.RELEASES, "_blank");
                              setShowDownloadTip(true);
                              return;
                            }
                            if (currentDownload) {
                              startDownload(currentDownload);
                            }
                          }}
                          disabled={
                            !showIOSPicker &&
                            !fallbackToGitHub &&
                            !currentDownload
                          }
                        >
                          <span className="relative z-10 flex items-center gap-2 sm:gap-3">
                            {showIOSPicker ? (
                              <>
                                <span className="flex flex-col items-start gap-0.5 text-left text-sm leading-tight tracking-normal normal-case sm:text-base">
                                  <span className="whitespace-nowrap">
                                    {t("hero.iosUnsupported")}
                                  </span>
                                  <span className="whitespace-nowrap">
                                    {t("hero.iosOtherPlatforms")}
                                  </span>
                                </span>
                                <ChevronDown size={20} />
                              </>
                            ) : fallbackToGitHub ? (
                              <>
                                <Download size={20} />
                                {t("hero.goToGitHub")}
                                <ArrowRight size={20} strokeWidth={3} />
                              </>
                            ) : currentDownload?.platform === "android" ? (
                              <>
                                <Image
                                  src="/android.svg"
                                  alt=""
                                  width={20}
                                  height={20}
                                  className="hidden shrink-0 sm:block"
                                />
                                <span className="flex flex-col items-start gap-1 text-left leading-tight tracking-normal">
                                  <span className="text-[13px] whitespace-nowrap sm:text-base">
                                    {t("hero.downloadFor")}{" "}
                                    {getPlatformDisplayName("android")}
                                  </span>
                                  <span className="flex items-center gap-1.5 font-mono text-[11px] font-medium whitespace-nowrap normal-case">
                                    {getArchDisplayName(currentDownload.arch)}
                                    {" · "}
                                    {formatSize(currentDownload.size)}
                                  </span>
                                </span>
                                <ArrowRight
                                  size={20}
                                  strokeWidth={3}
                                  className="hidden shrink-0 sm:block"
                                />
                              </>
                            ) : currentDownload ? (
                              <>
                                <PlatformIcon
                                  platform={currentDownload.platform}
                                  className="hidden h-5 w-5 sm:block"
                                />
                                <span className="text-sm leading-tight whitespace-nowrap sm:text-xl">
                                  {t("hero.downloadFor")}{" "}
                                  <span className="block sm:inline">
                                    {getPlatformDisplayName(
                                      currentDownload.platform
                                    )}{" "}
                                    {getArchDisplayName(currentDownload.arch)}
                                  </span>
                                </span>
                                <ArrowRight
                                  size={20}
                                  strokeWidth={3}
                                  className="hidden sm:block"
                                />
                              </>
                            ) : (
                              <>
                                {t("hero.initCore")}
                                <ArrowRight size={20} strokeWidth={3} />
                              </>
                            )}
                          </span>
                          {/* Warning Stripes on Hover */}
                          <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,#00000010_10px,#00000010_20px)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                        </Button>
                      </div>

                      {/* 更多下载选项按钮 - 仅当有下载选项时显示 */}
                      {downloadOptions.length > 0 && !showIOSPicker && (
                        <div className="relative shrink-0 border-2 border-dashed border-[#d4a017]/50 p-0.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 dark:border-[#FFD000]/50">
                          <Button
                            ref={platformButtonRef}
                            aria-label={t("hero.selectPlatform")}
                            variant="outline"
                            className="group relative h-16 w-16 overflow-hidden border-none bg-transparent p-0 hover:bg-[#d4a017]/10 focus-visible:outline-none dark:hover:bg-[#FFD000]/10"
                            style={{
                              clipPath:
                                "polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)",
                            }}
                            onClick={() => setShowDownloadOptions(true)}
                          >
                            <ChevronDown
                              size={24}
                              className="text-[#805d00] dark:text-[#FFD000]"
                            />
                          </Button>
                        </div>
                      )}
                    </div>

                    {/* 第二行：Mirror酱 */}
                    <div className="relative w-full shrink-0 border-2 border-dashed border-[#008fa6]/40 p-0.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 md:w-auto md:max-w-[320px] dark:border-[#00F0FF]/40">
                      <Button
                        variant="outline"
                        className="group relative h-16 w-full overflow-hidden border-none bg-transparent px-5 text-left text-sm leading-tight font-semibold tracking-normal text-[#00687a] normal-case hover:bg-[#008fa6]/10 hover:text-[#005867] focus-visible:outline-none dark:text-[#00F0FF] dark:hover:bg-[#00F0FF]/10 dark:hover:text-[#00F0FF]"
                        style={{
                          clipPath:
                            "polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)",
                        }}
                        onClick={() => window.open(mirrorDownloadUrl, "_blank")}
                      >
                        <span className="flex w-full flex-col items-start gap-1">
                          <span>{t("hero.mirrorDownloadLine1")}</span>
                          <span className="flex items-center gap-2">
                            {t("hero.mirrorDownloadLine2")}
                            <ArrowRight size={16} strokeWidth={2.5} />
                          </span>
                        </span>
                      </Button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="download-options"
                    onKeyDown={(event) => {
                      if (event.key === "Escape") setShowDownloadOptions(false);
                    }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="w-full max-w-xl border border-[#E2E2E2] bg-[#F4F4F4] p-1 dark:border-white/10 dark:bg-[#09090B]"
                  >
                    <div className="border border-black/5 bg-black/5 p-4 dark:border-white/5 dark:bg-white/5">
                      <div className="mb-4 flex items-center justify-between border-b border-black/10 pb-2 dark:border-white/10">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 bg-[#d4a017] dark:bg-[#FFD000]" />
                          <span className="font-mono text-xs text-[#805d00] dark:text-[#FFD000]">
                            {t("hero.selectPlatform")}
                            {panelVersion && ` - ${panelVersion}`}
                          </span>
                        </div>
                        <button
                          autoFocus
                          aria-label={t("hero.closePlatform")}
                          onClick={() => setShowDownloadOptions(false)}
                          className="-my-3 -mr-3 grid size-11 shrink-0 place-items-center text-black/60 hover:text-black dark:text-white/60 dark:hover:text-white"
                        >
                          <X size={16} />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {desktopOptions.map((opt) =>
                          renderDownloadOption(opt, panelVersion)
                        )}
                        {!showAndroidGroup &&
                          androidOptions.map((opt) =>
                            renderDownloadOption(opt, panelVersion)
                          )}
                      </div>
                      {/* Android 分组：版本与桌面端不同时单独标注版本号 */}
                      {showAndroidGroup && (
                        <>
                          <div className="mt-4 mb-2 flex items-center gap-2 text-[#805d00] dark:text-[#FFD000]">
                            <div className="h-2 w-2 bg-current" />
                            <span className="font-mono text-xs">
                              {t("hero.android")} - {androidGroupVersion}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {androidOptions.map((opt) =>
                              renderDownloadOption(opt, androidGroupVersion)
                            )}
                          </div>
                        </>
                      )}
                      {/* 查看所有 releases 链接 */}
                      <div className="mt-3 border-t border-black/10 pt-3 dark:border-white/10">
                        <a
                          href={GITHUB_URLS.RELEASES}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 text-xs text-black/65 transition-colors hover:text-[#805d00] dark:text-white/60 dark:hover:text-[#FFD000]"
                        >
                          {t("hero.viewAllReleases")}
                          <ArrowRight size={12} />
                        </a>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 下载说明浮出提示 */}
            <AnimatePresence>
              {showDownloadTip && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ duration: 0.3 }}
                  className="mt-4"
                  style={
                    downloadAreaWidth > 0
                      ? { width: downloadAreaWidth }
                      : undefined
                  }
                >
                  <div className="border border-[#008fa6]/30 bg-[#F4F4F4] p-1 dark:border-[#00F0FF]/20 dark:bg-[#09090B]">
                    <div className="border border-[#008fa6]/10 bg-[#008fa6]/5 p-4 dark:border-[#00F0FF]/10 dark:bg-[#00F0FF]/5">
                      <div className="mb-3 flex items-center justify-between border-b border-[#008fa6]/15 pb-2 dark:border-[#00F0FF]/15">
                        <div className="flex items-center gap-2">
                          <Info
                            size={14}
                            className="shrink-0 text-[#008fa6] dark:text-[#00F0FF]"
                          />
                          <span className="font-mono text-xs text-[#00687a] dark:text-[#00F0FF]">
                            {t("hero.downloadTipTitle")}
                          </span>
                        </div>
                        <button
                          aria-label={t("hero.closeDownloadTip")}
                          onClick={() => setShowDownloadTip(false)}
                          className="-my-3 -mr-3 grid size-11 shrink-0 place-items-center text-black/60 transition-colors hover:text-black dark:text-white/60 dark:hover:text-white"
                        >
                          <X size={16} />
                        </button>
                      </div>
                      <div className="space-y-2 text-left text-xs leading-relaxed text-black/60 dark:text-white/55">
                        <p>{t("hero.downloadTipGitHub")}</p>
                        <p>{t("hero.downloadTipMirror")}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
