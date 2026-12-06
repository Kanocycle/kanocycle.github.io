// Blog 文章清单：按 category ("academic" | "life") 分别展示到学术页与生活页。
// banner 同时用作正文顶部横幅与主页列表的 icon 缩略图。
const SITE_POSTS = [
  {
    slug: "meingast-1",
    category: "academic",
    title: "The making of Meingast 1",
    kicker: "CURRENT WORK / STELLAR STREAMS",
    date: "2026-12-03",
    badge: "WORK IN PROGRESS",
    banner: "assets/research/meingast-models.png",
    bannerAlt: "Five forward models overlaid on 439 observed Meingast 1 sources in XY and XZ.",
    summary: "Can rapid early expansion of a stellar cluster produce a stream like Meingast 1? Combining Gaia-based velocity-field reconstruction with forward N-body modelling.",
    file: "posts/meingast-1.md"
  },
  {
    slug: "ghost-nbody-notes",
    category: "academic",
    ghost: true,
    title: "N-Body Integration & Symplectic Notes",
    kicker: "GHOST POST / DYNAMICS",
    date: "2026-11-20",
    badge: "DRAFT",
    banner: "assets/banners/ghost-nbody.svg",
    bannerAlt: "Abstract orbital diagram banner",
    summary: "Placeholder academic post demonstrating Markdown layout, velocity Verlet equations rendered with KaTeX, and code blocks.",
    file: "posts/ghost-nbody-notes.md"
  },
  {
    slug: "ghost-stellar-streams",
    category: "academic",
    ghost: true,
    title: "Reading Notes: Cold Stellar Streams in Gaia",
    kicker: "GHOST POST / READING",
    date: "2026-11-05",
    badge: "DRAFT",
    banner: "assets/banners/ghost-streams.svg",
    bannerAlt: "Abstract stellar stream banner",
    summary: "Placeholder reading note testing tables, inline math expressions, and structured checklists for astrophysics literature.",
    file: "posts/ghost-stellar-streams.md"
  },
  {
    slug: "ghost-dark-hour-log",
    category: "life",
    ghost: true,
    title: "午夜之后的碎片（占位示例）",
    kicker: "GHOST POST / 日常",
    date: "2026-12-01",
    badge: "DRAFT",
    banner: "assets/banners/ghost-life-1.svg",
    bannerAlt: "Dark Hour journal placeholder banner",
    summary: "影时间生活日志占位卡片：用于预览深绿主题下的 Banner、图标裁切与 Markdown 正文排版。",
    file: "posts/ghost-dark-hour-log.md"
  },
  {
    slug: "ghost-acg-notes",
    category: "life",
    ghost: true,
    title: "关于 P3R、原声带与 ACG 随记（占位示例）",
    kicker: "GHOST POST / ACG",
    date: "2026-11-18",
    badge: "DRAFT",
    banner: "assets/banners/ghost-life-2.svg",
    bannerAlt: "Dark Hour ACG notes placeholder banner",
    summary: "留给游戏、动画、音乐和各种碎碎念的占位条目，点击可进入影时间配色的阅读页。",
    file: "posts/ghost-acg-notes.md"
  }
];

if (typeof window !== "undefined") window.SITE_POSTS = SITE_POSTS;
if (typeof module !== "undefined") module.exports = { SITE_POSTS };
