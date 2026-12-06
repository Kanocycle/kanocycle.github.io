# Project Memory — Kanocycle GitHub Pages

> 供 AI 助手跨会话快速恢复上下文的项目备忘录，随需求演进持续更新。

## 1. 项目概况与风格定位
- **站主**：Zijun Wang（汪子骏 / Kanocycle），海德堡大学天体物理学硕士（研究方向：恒星与星系动力学、星团、恒星形成、Meingast 1 星流等）。
- **部署方式**：GitHub Pages 静态托管（仓库 `Kanocycle/kanocycle.github.io`），当前为纯原生 HTML / CSS / JS，**无构建步骤**。
- **视觉灵感**：**Persona 3 Reload (P3R)** 双模式设计：
  - **白昼 / 学术页**（`index.html`）：电光蓝 `#0646ed` + 青色 `#66e6ff` + P3R 月亮金黄 `#ffe047` 点缀 + 浅底 `#f5f8ff`/`#e3ecfc`，斜切几何、高对比、带等质量三体 8 字轨道实时积分 Canvas 与黄色月相切换入口。
  - **影时间 / 生活页**（`life.html`）：深绿黑 `#07170f`/`#0d2418` + 荧光绿 `#b7fa63` + 黄色月相 `#ffe866`，带实时月相与 22 张大阿尔卡纳每日一抽（含正逆位，`localStorage` 持久化）。
- **右上角 P3R 日历 + 月相 HUD（`.p3-hud`）**：
  - 底层大字水印自动检测显示 `WEEKDAY` / `WEEKEND` / `HOLIDAY`（内置德国海德堡/巴登-符腾堡州全部 12 个固定与复活节系移动法定节假日算法，并支持在 `content.js` 的 `customHolidays` 中手动追加）。
  - 前景左侧显示 `M/D` 日期 + 日文星期汉字（`日 月 火 水 木 金 土`），不显示具体时分；右侧显示 `LIMIT` + 距离下次满月的黄色天数（满月当天显示 `FULL`）+ 黄色实时月相 SVG，完整月相名与精确倒计时保留在悬停提示中；白昼页与影时间页点击 HUD 可双向切换。
- **联系方式**：主工作邮箱为 `zijunwang.astro@gmail.com`（Hero CTA 与 Contact 首选），学校邮箱 `zijun.wang@stud.uni-heidelberg.de` 作为次要展示（需 VPN 登录，回复较慢）。
- **站主当前反馈**：
  - 此前由 Codex 重构过一版，目前整体“AI 味较重”，内容创作尚未深度介入。
  - 后续会**逐步讨论并打磨前端设计细节**，避免过度模板化、追求更贴合个人气质与 P3R 质感的设计。

## 2. 目录与文件结构
- `index.html`：学术主页（Header + Hero/三体动画 + Blog 最近 3 条 + Research + Contact + Guestbook/Giscus；已移除原 About 与独立 Selected Work 区块，区块间采用全宽交替底色 `band-a` / `band-b`）。
- `life.html`：影时间个人页（Header + Hero/每日大阿尔卡纳 + Blog 最近 3 条 + Off Duty；同样采用全宽交替底色）。
- `post.html` & `post.js`：Blog 正文阅读页（仅保留顶部 Header + 顶部 Banner + Markdown/KaTeX 正文，按文章 `category` 自动切换白昼/影时间配色）。
- `posts.js` & `posts/*.md`：文章清单与 Markdown 正文（首篇为迁移自 Current Work 的 `meingast-1.md`，另含 2 篇学术 Ghost Post 与 2 篇生活 Ghost Post）。
- `assets/banners/`：Ghost Post 使用的本地几何 SVG 横幅（同作主页 icon 缩略图）。
- `content.js`：站点文案与研究方向纯文本配置（`window.SITE_CONTENT`）。
- `site.js`：月相近似计算、三体 velocity Verlet 积分动画、每日大阿尔卡纳、Blog 预览列表渲染、DOM 内容填充。
- `styles.css`：白昼与影时间共享样式、全宽交替区块配色（`--paper` / `--paper-alt`）、Blog 卡片与阅读页排版。
- `assets/research/`：Meingast 1 相关研究配图及 `SOURCES.md`。
- `tests/site.test.cjs`：Node 原生单元测试（`node --test`），覆盖月相、满月倒计时、大阿尔卡纳、Blog 筛选排序与 LaTeX 保护逻辑。
- `blog.html` & `blogs/`：重构前遗留的 Docsify + MathJax 博客实验页及旧 Markdown 笔记，暂保留未删。
- `EDITING.md` / `README.md`：维护与编辑说明。

## 3. Git 历史关键节点
- `2f278b6`（重构前最后版本）：旧版个人主页，包含 Giscus 留言板配置、BGM 播放器、旧头像/背景与 `blogs/` 入口。
- `dadbf8d`（Codex 重构提交）：上线新版 P3R 风格学术页与影时间页，移除了旧资产与 Giscus 留言板。

## 4. 留言板（Giscus）配置
已在 `index.html` 的 `#guestbook` 区块恢复上线，复用历史仓库 Discussions 映射以保留过往评论：
- `data-repo`: `Kanocycle/kanocycle.github.io`
- `data-repo-id`: `R_kgDOK3p_gA`
- `data-category`: `General`
- `data-category-id`: `DIC_kwDOK3p_gM4CqRkb`
- `data-mapping`: `pathname`（保持与旧主页一致）
- `data-theme`: `noborder_light`（适配白昼浅色背景；旧版曾用 `catppuccin_frappe`）
- `data-lang`: `zh-CN`
- `data-loading`: `lazy`
- 挂载容器：`<div class="giscus"></div>`

## 5. Blog 模块（已上线初版）
- **首页预览**：`index.html` 展示最近 3 条 `academic` 文章（首篇为原 Current Work `Meingast 1`，后附 2 条 Ghost Post）；`life.html` 展示最近 3 条 `life` 文章（含 2 条 Ghost Post）。
- **一图两用**：`posts.js` 中的 `banner` 同时作为主页卡片左侧 icon 缩略图与阅读页顶部 Banner。
- **正文阅读页**：`post.html?slug=...` 仅保留顶部菜单栏 + 顶部 Banner + Markdown 正文，采用 `marked` + `KaTeX` 渲染图片、表格、代码块与 LaTeX 公式（含公式占位保护逻辑，防止 Markdown 解析破坏 `_` / `\\`），点击图片可在新标签页查看原图。
- **视觉节奏**：区块间通过全宽 `.band-a` / `.band-b` 交替切换背景色（白昼 `#f5f8ff` ↔ `#e3ecfc`，影时间 `#07170f` ↔ `#0d2418`）。
- **后续可讨论**：
  - 全部文章归档页、文章底部是否接入独立 Giscus 评论、旧 `blogs/` 笔记是否迁入 `posts/`、以及进一步去“AI 味”的 P3R 视觉打磨。

## 6. 协作约定
- 修改 `site.js` 或核心逻辑后运行 `node --test` 确保测试通过。
- 在引入第三方库或构建流程前先与站主确认，默认保持 GitHub Pages 开箱即用。
- 重大设计改动或架构决策更新后同步维护本 `memory.md`。
