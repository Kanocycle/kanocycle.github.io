# Kanocycle / Zijun Wang — 个人主页维护手册

纯静态 HTML / CSS / JS 站点（无需构建步骤，直接托管于 GitHub Pages），视觉灵感来自 **Persona 3 Reload (P3R)** 的白昼 / 影时间双模式。

---

## 一、如何写一篇新的 Blog（Post）

整个 Blog 采用 **Markdown 正文 + `posts.js` 索引清单** 的方式，支持图片、表格、代码块和 LaTeX 数学公式（`$...$` 行内、`$$...$$` 块级）。

### 步骤 1：在 `posts/` 下新建 Markdown 文件
例如新建 `posts/my-new-post.md`：

```markdown
> 可选摘要或状态提示。

## 小标题

正文支持行内公式 $E = mc^2$，以及块级公式：

$$\ddot{\mathbf{r}}_i = -G \sum_{j \neq i} m_j \frac{\mathbf{r}_i - \mathbf{r}_j}{|\mathbf{r}_i - \mathbf{r}_j|^3}$$

插图直接用相对路径（点击图片会自动在新标签页看原图）：

![图注说明](assets/research/meingast-models.png)
```

### 步骤 2：准备一张 Banner 图
把横幅图放进 `assets/banners/` 或 `assets/research/`。**这张图会一图两用**：
- 点进文章后显示为正文顶部的宽幅 Banner；
- 在主页 / 影时间列表预览中自动裁切为左侧缩略图（icon）。

### 步骤 3：在 `posts.js` 登记这篇文章
打开 [`posts.js`](posts.js)，在 `SITE_POSTS` 数组里新增一项（主页与影时间会自动按 `date` 从新到旧各取最近 3 条展示）：

```js
{
  slug: "my-new-post",                    // 文章 URL 标识 -> post.html?slug=my-new-post
  category: "academic",                   // "academic" 显示到学术页；"life" 显示到影时间页
  title: "文章标题",
  kicker: "RESEARCH / DYNAMICS",          // 卡片顶部小标签
  date: "2026-12-15",                     // YYYY-MM-DD，用于排序
  badge: "NEW",                           // 可选右上角高亮标签（不需要可删掉这行）
  banner: "assets/banners/my-banner.png", // Banner & 缩略图路径
  bannerAlt: "图片说明文字",
  summary: "一两句话的概要，显示在主页预览卡片里。",
  file: "posts/my-new-post.md"            // 对应的 Markdown 文件路径
}
```

> **提示**：想删掉或替换占位 Ghost Post，直接删除或修改 `posts.js` 里带 `ghost: true` 的那几条即可。

---

## 二、如何修改主页文案、邮箱与自定义节假日

日常文字修改只需编辑 [`content.js`](content.js)（保留引号、逗号和方括号，纯文本显示）：

| 字段 | 显示位置与作用 |
| --- | --- |
| `name` / `chineseName` | 英文姓名 / 中文姓名 |
| `handle` | GitHub 昵称、影时间标识 |
| `eyebrow` | 白昼 Hero 顶部学校与专业标签 |
| `headline` / `intro` | 白昼 Hero 主标语与简介 |
| `email` | **主工作邮箱**（Hero 的 `GET IN TOUCH` 按钮与 Contact 首选邮箱） |
| `universityEmail` | Contact 中的次要学校邮箱 |
| `github` | GitHub 主页完整地址（`https://...`） |
| `location` | 页脚所在地 |
| `customHolidays` | 追加自定义节假日，支持 `"MM-DD"` 或 `"YYYY-MM-DD"`（默认已内置德国海德堡/巴符州全部 12 个法定节假日算法） |
| `research` | Hero 右侧 **RESEARCH INTERESTS** 列表，每项含 `title` 和 `description`，可自由增删 |
| `lifeHeadline` / `lifeIntro` | 影时间（`life.html`）Hero 标语与简介 |
| `lifeTitle` / `lifeBody` | 影时间下方 `OFF DUTY` 标题与正文 |

---

## 三、站点结构速查

- [`index.html`](index.html)：白昼学术主页（`01 MAIN` 全屏 Hero + 混沌 N-Body 背景 + `RESEARCH INTERESTS`，上滑覆盖 `02 BLOG` / `03 CONTACT` / `04 GUESTBOOK`）。
- [`life.html`](life.html)：影时间个人页（`00 DARK` 全屏 Hero + 1909 Rider–Waite–Smith 公版每日大阿尔卡纳抽牌 + `01 LOGS` / `02 OFF DUTY`）。
- [`post.html`](post.html) & [`post.js`](post.js)：文章阅读页（仅保留顶部菜单栏 + Banner + `marked` + `KaTeX` 渲染正文，按文章 `category` 自动切换白昼/影时间主题）。
- [`styles.css`](styles.css)：全站配色（`:root` 控制白昼、`.life` 控制影时间）、多层多边形背景、斜切标题、吸顶导航与过场动画。
- [`site.js`](site.js)：月相与满月倒数、海德堡节假日 HUD、18 体混沌 N-Body 模拟、每日大阿尔卡纳、Blog 预览列表与午夜时钟过场动画。
- **Giscus 留言板**：位于 `index.html` 的 `#guestbook`，绑定当前仓库的 GitHub Discussions（`data-mapping="pathname"`）。
- [`EDITING.md`](EDITING.md)：早期细项说明；[`memory.md`](memory.md)：项目设计演进备忘录。

---

## 四、本地预览、测试与发布

- **运行单元测试**（覆盖月相、节假日、大阿尔卡纳、N-Body、Blog 筛选与公式保护）：
  ```bash
  node --test
  ```
- **本地预览**：用任意静态服务器在仓库根目录启动（因为阅读页读取 `.md` 需要 HTTP 环境），例如：
  ```bash
  npx serve .
  # 或 Python 环境可用时：python -m http.server 8000
  ```
- **发布上线**：提交并推送到 `main` 分支，GitHub Pages 会自动部署更新。
