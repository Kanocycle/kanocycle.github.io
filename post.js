// Protect LaTeX math segments before Markdown parsing so underscores/backslashes stay intact.
function protectMath(markdown) {
  const blocks = [];
  const stash = match => {
    const token = "KATEX_PLACEHOLDER_" + blocks.length + "_END";
    blocks.push(match);
    return token;
  };
  let text = markdown;
  // Preserve fenced code blocks so math delimiters inside code are untouched.
  const codeBlocks = [];
  text = text.replace(/```[\s\S]*?```/g, match => {
    const token = "CODE_PLACEHOLDER_" + codeBlocks.length + "_END";
    codeBlocks.push(match);
    return token;
  });
  text = text.replace(/\$\$[\s\S]+?\$\$/g, stash);
  text = text.replace(/\\\[[\s\S]+?\\\]/g, stash);
  text = text.replace(/\\\([\s\S]+?\\\)/g, stash);
  text = text.replace(/(^|[^\\])\$([^\n$]+?)\$/g, (full, prefix, inner) => prefix + stash("$" + inner + "$"));
  text = text.replace(/CODE_PLACEHOLDER_(\d+)_END/g, (_, idx) => codeBlocks[Number(idx)]);
  return { text, blocks };
}

function restoreMath(html, blocks) {
  return html.replace(/KATEX_PLACEHOLDER_(\d+)_END/g, (_, idx) => blocks[Number(idx)]);
}

function renderMarkdown(markdown) {
  const { text, blocks } = protectMath(markdown);
  if (typeof window.marked !== "undefined" && typeof window.marked.parse === "function") {
    const html = window.marked.parse(text, { gfm: true, breaks: false });
    return restoreMath(html, blocks);
  }
  // Minimal offline fallback.
  const escaped = text.replace(/[&<>]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[ch]));
  return restoreMath("<pre>" + escaped + "</pre>", blocks);
}

async function initPostPage() {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");
  const posts = window.SITE_POSTS || [];
  const post = posts.find(p => p.slug === slug) || posts[0];

  const titleEl = document.getElementById("post-title");
  const kickerEl = document.getElementById("post-kicker");
  const dateEl = document.getElementById("post-date");
  const catEl = document.getElementById("post-category");
  const badgeEl = document.getElementById("post-badge");
  const bannerEl = document.getElementById("post-banner");
  const bannerImg = document.getElementById("post-banner-img");
  const contentEl = document.getElementById("post-content");
  const backLink = document.getElementById("post-back-link");
  const navBack = document.getElementById("post-nav-back");

  if (!post) {
    titleEl.textContent = "Post not found";
    contentEl.innerHTML = "<p>Could not find the requested post. <a href=\"./\">Return to homepage</a>.</p>";
    return;
  }

  const isLife = post.category === "life";
  if (isLife) {
    document.body.classList.add("life");
    document.documentElement.lang = "zh-CN";
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", "#07170f");
    const brand = document.getElementById("post-brand");
    if (brand) {
      brand.href = "life.html";
      brand.textContent = (window.SITE_CONTENT && window.SITE_CONTENT.handle) || "Kanocycle";
    }
    const moonLink = document.getElementById("post-moon-link");
    if (moonLink) {
      moonLink.href = "./";
      moonLink.setAttribute("aria-label", "Return to Daylight");
      moonLink.title = "Return to Daylight";
    }
    backLink.href = "life.html#blog";
    backLink.textContent = "← 返回影时间";
    navBack.href = "life.html#blog";
  }

  document.title = post.title + " · " + (isLife ? "影时间" : "Zijun Wang");
  titleEl.textContent = post.title;
  kickerEl.textContent = post.kicker || (isLife ? "DARK HOUR / LOG" : "ACADEMIC / BLOG");
  if (post.date) {
    dateEl.dateTime = post.date;
    dateEl.textContent = post.date;
  }
  catEl.textContent = isLife ? "影时间 · 生活" : "ACADEMIC";
  if (post.badge) {
    badgeEl.textContent = post.badge;
    badgeEl.hidden = false;
  }
  if (post.banner) {
    bannerImg.src = post.banner;
    bannerImg.alt = post.bannerAlt || post.title;
    bannerEl.hidden = false;
  }

  try {
    const response = await fetch(post.file);
    if (!response.ok) throw new Error("HTTP " + response.status);
    const markdown = await response.text();
    contentEl.innerHTML = renderMarkdown(markdown);

    // Make images clickable to inspect full-size.
    contentEl.querySelectorAll("img").forEach(img => {
      if (img.parentElement && img.parentElement.tagName === "A") return;
      const link = document.createElement("a");
      link.href = img.getAttribute("src");
      link.target = "_blank";
      link.rel = "noopener";
      link.className = "post-img-link";
      img.parentNode.insertBefore(link, img);
      link.append(img);
    });

    if (typeof window.renderMathInElement === "function") {
      window.renderMathInElement(contentEl, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\[", right: "\\]", display: true },
          { left: "$", right: "$", display: false },
          { left: "\\(", right: "\\)", display: false }
        ],
        throwOnError: false
      });
    }
  } catch (err) {
    contentEl.innerHTML = "<p>Failed to load Markdown content (" + String(err.message || err) + "). Please serve the site over HTTP.</p>";
  }
}

if (typeof document !== "undefined") {
  window.addEventListener("DOMContentLoaded", initPostPage);
}
if (typeof module !== "undefined") {
  module.exports = { protectMath, restoreMath };
}
