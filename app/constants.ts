// GitHub 仓库相关链接
const GITHUB_REPO_BASE = "https://github.com/MaaEnd/MaaEnd";

export const GITHUB_URLS = {
  REPO: GITHUB_REPO_BASE,
  RELEASES: `${GITHUB_REPO_BASE}/releases`,
  ISSUES: `${GITHUB_REPO_BASE}/issues`,
  DOCS: `${GITHUB_REPO_BASE}/blob/v2/README.md`,
  DOCS_EN: `${GITHUB_REPO_BASE}/blob/v2/README.en.md`,
  PLAYCOVER: `${GITHUB_REPO_BASE}/blob/v2/docs/zh_cn/users/playcover.md`,
  PLAYCOVER_EN: `${GITHUB_REPO_BASE}/blob/v2/docs/en_us/users/playcover.md`,
  API_LATEST_RELEASE:
    "https://api.github.com/repos/MaaEnd/MaaEnd/releases/latest",
  API_RELEASE_TAG_BASE:
    "https://api.github.com/repos/MaaEnd/MaaEnd/releases/tags",
  // 最近的 release 列表，自动模式下按 SemVer 为各端各架构独立挑选最新稳定版
  // 两个稳定版之间通常隔着若干预发布版，数量要够覆盖最近多个稳定版
  API_RECENT_RELEASES:
    "https://api.github.com/repos/MaaEnd/MaaEnd/releases?per_page=30",
} as const;

// QQ 群号和链接
export const QQ_GROUPS = {
  USER_GROUP: "1140532839",
  USER_GROUP_LINK: "https://qm.qq.com/q/y4Zir71Hwc",
  DEV_GROUP: "1072587329",
  DEV_GROUP_LINK: "https://qm.qq.com/q/EyirQpBiW4",
} as const;

export interface FriendLink {
  id: string;
  name: string;
  href: string;
  iconSrc: string;
}

// 友情链接：图标来自 public/friend
export const FRIEND_LINKS: FriendLink[] = [
  {
    id: "MAA",
    name: "MAA",
    href: "https://maa.plus/",
    iconSrc: "/friend/maa.png",
  },
  {
    id: "MaaFramework",
    name: "MaaFramework",
    href: "https://maafw.com/",
    iconSrc: "/friend/maa.png",
  },
  {
    id: "mirrorchyan",
    name: "Mirror酱",
    href: "https://mirrorchyan.com/zh/projects?rid=MaaEnd&source=maaend.com-link",
    iconSrc: "/friend/mirrorchyan.png",
  },
  {
    id: "ef-yituliu",
    name: "终末地一图流",
    href: "https://ef.yituliu.cn/",
    iconSrc: "/friend/ef-yituliu.png",
  },
  {
    id: "zmd-map",
    name: "终末地地图站",
    href: "https://www.zmdmap.com/",
    iconSrc: "/friend/zmd-map.png",
  },
  {
    id: "endfield-terminal",
    name: "终末地-协议终端",
    href: "https://end.shallow.ink",
    iconSrc: "/friend/endfield-terminal.svg",
  },
  {
    id: "opendfieldmap",
    name: "终末地地图集",
    href: "https://opendfieldmap.cn/",
    iconSrc: "/friend/opendfieldmap.svg",
  },
];
