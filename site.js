// Mean synodic cycle approximation; not an observational ephemeris.
// Reference new moon: 2000-01-06 18:14 UTC. No network or location access needed.
function moonPhase(date = new Date()) {
  const cycle = 29.530588853;
  const days = (date.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000;
  const phase = ((days / cycle) % 1 + 1) % 1;
  const names = ["新月 / NEW MOON", "娥眉月 / WAXING CRESCENT", "上弦月 / FIRST QUARTER", "盈凸月 / WAXING GIBBOUS", "满月 / FULL MOON", "亏凸月 / WANING GIBBOUS", "下弦月 / LAST QUARTER", "残月 / WANING CRESCENT"];
  let untilFull = (.5 - phase + 1) % 1;
  if (untilFull < 1e-10) untilFull = 1; // "Next" is strictly in the future.
  return { phase, illumination: (1 - Math.cos(2 * Math.PI * phase)) / 2, name: names[Math.round(phase * 8) % 8],
    nextFullMoon: new Date(date.getTime() + untilFull * cycle * 86400000) };
}
function fullMoonCountdown(date, nextFullMoon) {
  const minutes = Math.max(0, Math.ceil((nextFullMoon - date) / 60000));
  return "距满月 ≈ " + Math.floor(minutes / 1440) + "天 " + Math.floor(minutes % 1440 / 60) + "时 " + minutes % 60 + "分";
}
function fullMoonLimit(date, moon) {
  if (Math.abs(moon.phase - 0.5) < 0.017) return "FULL";
  return String(Math.max(1, Math.ceil((moon.nextFullMoon - date) / 86400000)));
}
// Anonymous Gregorian algorithm for Easter Sunday (local date).
function easterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}
function addDays(date, offset) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);
}
function isHeidelbergHoliday(date = new Date(), customHolidays = []) {
  const y = date.getFullYear();
  const mmdd = String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  const ymd = y + "-" + mmdd;
  // Baden-Württemberg (Heidelberg) fixed statutory holidays.
  const fixed = new Set(["01-01", "01-06", "05-01", "10-03", "11-01", "12-25", "12-26"]);
  if (fixed.has(mmdd)) return true;
  // Baden-Württemberg Easter-dependent holidays: Karfreitag, Ostermontag, Christi Himmelfahrt, Pfingstmontag, Fronleichnam.
  const easter = easterSunday(y);
  const movableOffsets = [-2, 1, 39, 50, 60];
  for (const offset of movableOffsets) {
    if (localDateKey(addDays(easter, offset)) === ymd) return true;
  }
  if (Array.isArray(customHolidays) && (customHolidays.includes(mmdd) || customHolidays.includes(ymd))) return true;
  return false;
}
function dayStatus(date = new Date(), customHolidays = []) {
  if (isHeidelbergHoliday(date, customHolidays)) return "HOLIDAY";
  const dow = date.getDay();
  return dow === 0 || dow === 6 ? "WEEKEND" : "WEEKDAY";
}
function formatHudDate(date = new Date()) {
  const kanji = ["日", "月", "火", "水", "木", "金", "土"];
  return {
    md: (date.getMonth() + 1) + "/" + date.getDate(),
    dow: kanji[date.getDay()]
  };
}
function moonPath(phase) {
  const points = [];
  const waxing = phase < 0.5;
  const cosine = Math.cos(2 * Math.PI * phase);
  for (let i = 0; i <= 80; i++) {
    const y = -1 + i / 40;
    const limb = Math.sqrt(Math.max(0, 1 - y * y));
    points.push([waxing ? limb : -limb, y]);
  }
  for (let i = 80; i >= 0; i--) {
    const y = -1 + i / 40;
    const limb = Math.sqrt(Math.max(0, 1 - y * y));
    points.push([(waxing ? cosine : -cosine) * limb, y]);
  }
  return points.map((p, i) => (i ? "L" : "M") + p.join(",")).join(" ") + "Z";
}
// Equal masses, G = 1, figure-eight initial conditions (centre-of-mass frame).
// Fixed-step velocity Verlet. Positions are integrated, never keyframed.
function createThreeBody() {
  return [
    { x: -.97000436, y: .24308753, vx: .466203685, vy: .43236573, mass: 1 },
    { x: .97000436, y: -.24308753, vx: .466203685, vy: .43236573, mass: 1 },
    { x: 0, y: 0, vx: -.93240737, vy: -.86473146, mass: 1 }
  ];
}
function accelerations(bodies) {
  const a = bodies.map(() => ({ x: 0, y: 0 }));
  for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
    const dx = bodies[j].x - bodies[i].x, dy = bodies[j].y - bodies[i].y;
    const r2 = dx * dx + dy * dy;
    const invR3 = 1 / (r2 * Math.sqrt(r2));
    a[i].x += bodies[j].mass * dx * invR3; a[i].y += bodies[j].mass * dy * invR3;
    a[j].x -= bodies[i].mass * dx * invR3; a[j].y -= bodies[i].mass * dy * invR3;
  }
  return a;
}
function stepThreeBody(bodies, dt = .002) {
  const before = accelerations(bodies);
  bodies.forEach((b, i) => {
    b.x += b.vx * dt + .5 * before[i].x * dt * dt;
    b.y += b.vy * dt + .5 * before[i].y * dt * dt;
  });
  const after = accelerations(bodies);
  bodies.forEach((b, i) => {
    b.vx += .5 * (before[i].x + after[i].x) * dt;
    b.vy += .5 * (before[i].y + after[i].y) * dt;
  });
}
function startThreeBody(canvas, button) {
  const ctx = canvas.getContext("2d");
  if (!ctx) { button.hidden = true; return; }
  const bodies = createThreeBody(), trails = bodies.map(() => []);
  const colors = ["#ffffff", "#65ebff", "#ffcf70"];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reducedMotion.matches, visible = true, frame = 0, previous = null, accumulator = 0;
  let width = 0, height = 0;
  function draw() {
    ctx.clearRect(0, 0, width, height);
    const scale = Math.min(width / 2.8, height / 1.65);
    const point = b => [width / 2 + b.x * scale, height / 2 - b.y * scale];
    ctx.lineWidth = 1.5;
    bodies.forEach((b, i) => {
      const trail = trails[i];
      // Short segments fade toward the tail without painting the background.
      for (let j = 1; j < trail.length; j++) {
        ctx.globalAlpha = .65 * j / trail.length;
        ctx.strokeStyle = colors[i]; ctx.beginPath();
        ctx.moveTo(...point(trail[j - 1])); ctx.lineTo(...point(trail[j])); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const [x, y] = point(b);
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 18);
      glow.addColorStop(0, colors[i]); glow.addColorStop(1, colors[i] + "00");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = colors[i]; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
    });
  }
  function tick(now) {
    frame = 0;
    // Drop suspended wall time. Physics always uses the same fixed timestep.
    if (previous !== null) accumulator += Math.min((now - previous) / 1000, .05) * .65;
    previous = now;
    while (accumulator >= .002) {
      stepThreeBody(bodies);
      bodies.forEach((b, i) => { trails[i].push({ x: b.x, y: b.y }); if (trails[i].length > 360) trails[i].shift(); });
      accumulator -= .002;
    }
    draw(); schedule();
  }
  function schedule() {
    if (!paused && visible && !document.hidden && !frame) frame = requestAnimationFrame(tick);
  }
  function refresh() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0; previous = null; accumulator = 0;
    button.textContent = paused ? "PLAY" : "PAUSE";
    button.setAttribute("aria-pressed", String(paused));
    button.setAttribute("aria-label", paused ? "Play three-body simulation" : "Pause three-body simulation");
    schedule();
  }
  button.addEventListener("click", () => { paused = !paused; refresh(); });
  reducedMotion.addEventListener("change", () => { paused = reducedMotion.matches; refresh(); });
  document.addEventListener("visibilitychange", refresh);
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; refresh(); }).observe(canvas);
  new ResizeObserver(() => {
    const rect = canvas.getBoundingClientRect();
    width = rect.width; height = rect.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw();
  }).observe(canvas);
  refresh();
}
// Original reflection prompts. All 22 major arcana, with both orientations.
const MAJOR_ARCANA = [
  ["0", "愚者", "THE FOOL", "开始 · 好奇", "给未知留一点余地。今天可以从一个很小的新尝试开始。"],
  ["I", "魔术师", "THE MAGICIAN", "行动 · 创造", "先看看手里已有的资源，把一个想法做成可以触碰的东西。"],
  ["II", "女祭司", "THE HIGH PRIESTESS", "倾听 · 直觉", "不必急着给出答案。留一段安静的时间，听清自己的想法。"],
  ["III", "皇后", "THE EMPRESS", "滋养 · 生长", "照顾身体，也照顾创造力。让喜欢的事获得一点时间和空间。"],
  ["IV", "皇帝", "THE EMPEROR", "秩序 · 边界", "为今天建立一个简单的结构。清楚的边界能保护你的精力。"],
  ["V", "教皇", "THE HIEROPHANT", "学习 · 传承", "向值得信任的经验请教，再想想哪些方法真正适合自己。"],
  ["VI", "恋人", "THE LOVERS", "连接 · 选择", "做选择前，确认你重视的是什么。也认真回应身边的连接。"],
  ["VII", "战车", "THE CHARIOT", "方向 · 前进", "把注意力收回到一个方向。今天不必做很多，只需稳稳推进。"],
  ["VIII", "力量", "STRENGTH", "耐心 · 温柔", "试试用耐心代替强迫。温柔地面对困难，也是一种力量。"],
  ["IX", "隐者", "THE HERMIT", "独处 · 探索", "暂时放低外界的音量，给一个真正想明白的问题留点时间。"],
  ["X", "命运之轮", "WHEEL OF FORTUNE", "变化 · 流动", "允许计划有一点变化。把精力放在此刻可以调整的事情上。"],
  ["XI", "正义", "JUSTICE", "诚实 · 平衡", "区分事实和猜测，公平地看待别人，也公平地看待自己的付出。"],
  ["XII", "倒吊人", "THE HANGED MAN", "停顿 · 换位", "暂缓推进未必是浪费。换一个角度，看看原先忽略的部分。"],
  ["XIII", "死神", "DEATH", "结束 · 更新", "为不再适合的习惯收个尾。这里的结束，是给新空间的邀请。"],
  ["XIV", "节制", "TEMPERANCE", "协调 · 节奏", "在投入和休息之间找到节奏。小幅、持续的调整也会积累。"],
  ["XV", "恶魔", "THE DEVIL", "觉察 · 松绑", "留意那些让你失去自主的惯性。今天可以先松开一个小束缚。"],
  ["XVI", "塔", "THE TOWER", "审视 · 重建", "检查一个习以为常的假设。及时调整基础，比勉强维持更有用。"],
  ["XVII", "星星", "THE STAR", "希望 · 修复", "把目光放回让你愿意继续的事。给自己一点恢复和期待的余地。"],
  ["XVIII", "月亮", "THE MOON", "感受 · 未知", "模糊的时候，不必把担心当成事实。记录感受，等待更多线索。"],
  ["XIX", "太阳", "THE SUN", "明朗 · 喜悦", "留意今天已经做好的部分。让一件简单的快乐被认真感受到。"],
  ["XX", "审判", "JUDGEMENT", "回顾 · 回应", "回看最近学到的东西。带着新的理解，回应一个搁置的念头。"],
  ["XXI", "世界", "THE WORLD", "完成 · 整合", "为一件小事画上句号，认可走过的路，再从容迎接下一段。"]
];
const ARCANA_KEY = "kanocycle.daily-arcana.v1";
// Same order as MAJOR_ARCANA: [keywords, original reflection prompt].
const REVERSED_ARCANA = [
  ["谨慎 · 落地", "新的尝试值得期待，也值得准备。出发前先确认一个容易忽略的小细节。"],
  ["分心 · 聚焦", "想法太多时，先选一个可以完成的小步骤，让注意力回到手中的事。"],
  ["杂音 · 内省", "分清自己的感受与别人的期待。今天可以少寻求一次外界的认可。"],
  ["耗竭 · 自护", "照顾别人之前，也检查自己的余量。把一小段时间留给休息。"],
  ["控制 · 弹性", "看看哪些规则已经过紧。为计划留一点可调整的空间。"],
  ["质疑 · 自主", "熟悉的方法未必永远适用。问问自己为什么这样做，再决定是否保留。"],
  ["分歧 · 对齐", "先厘清自己的需要，再表达选择。不同意见不必立刻变成对立。"],
  ["失速 · 校准", "如果越忙越乱，先放慢速度。重新确认方向，比继续加速更重要。"],
  ["苛责 · 接纳", "不必靠责备催促自己。承认疲惫，从一个负担更轻的动作重新开始。"],
  ["封闭 · 求助", "独处也需要出口。试着向一个信任的人说说最近的想法。"],
  ["反复 · 调整", "留意不断重复的模式。选择一个可以改变的环节，而不是等待一切改变。"],
  ["偏见 · 核实", "在下结论前，再检查一次证据，也给自己修正判断的机会。"],
  ["拖延 · 松动", "暂停是否已变成回避？不用立刻解决全部，先做一个能打破僵局的动作。"],
  ["留恋 · 告别", "承认改变的不舍。给旧习惯一个温和的收尾，再逐步让出空间。"],
  ["失衡 · 调频", "看看最近是否过度投入某一件事。把生活里被挤掉的一小部分找回来。"],
  ["松绑 · 重获自主", "你可以重新选择回应惯性的方式。今天先练习说一次清楚的“不”。"],
  ["抗拒 · 修补", "不要忽略已经看见的裂缝。选一个安全、可行的小修补开始。"],
  ["低落 · 微光", "暂时看不到进展，不代表付出没有意义。记录一件微小但真实的改善。"],
  ["澄清 · 辨认", "把模糊的担心写成具体问题。分开已知与未知，逐一寻找线索。"],
  ["透支 · 简单快乐", "不必强迫自己一直明亮。今天允许低电量，也给简单的快乐留个位置。"],
  ["犹疑 · 自我宽容", "回顾是为了理解，不是给自己定罪。带着已经学到的东西做下一步。"],
  ["未竟 · 收尾", "找出那个迟迟没完成的小环节。为它留一段专注时间，再安心翻篇。"]
];
function localDateKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}
function readDailyArcana(storage, date) {
  try {
    const record = JSON.parse(storage.getItem(ARCANA_KEY));
    if (record && record.date === date && Number.isInteger(record.index) && record.index >= 0 && record.index < MAJOR_ARCANA.length &&
        (record.reversed === undefined || typeof record.reversed === "boolean")) return { ...record, reversed: record.reversed === true };
  } catch { /* Storage can be blocked or contain an obsolete record. */ }
  return null;
}
function randomArcanaIndex() {
  const limit = Math.floor(4294967296 / MAJOR_ARCANA.length) * MAJOR_ARCANA.length;
  const value = new Uint32Array(1);
  do { crypto.getRandomValues(value); } while (value[0] >= limit);
  return value[0] % MAJOR_ARCANA.length;
}
function randomOrientation() {
  return (crypto.getRandomValues(new Uint32Array(1))[0] & 1) === 1;
}
function startDailyArcana(button) {
  let storage = null;
  try { storage = window.localStorage; } catch { /* Fall back to this page session. */ }
  let today = localDateKey(), memory = null;
  const status = document.getElementById("arcana-status");
  const note = document.getElementById("arcana-note");
  function render(record) {
    const time = document.getElementById("arcana-date");
    time.dateTime = today; time.textContent = today.replaceAll("-", " / ");
    button.classList.toggle("is-revealed", !!record);
    button.classList.toggle("is-reversed", !!record && record.reversed);
    button.disabled = !!record;
    status.replaceChildren();
    if (!record) {
      button.setAttribute("aria-label", "抽取今日大阿尔卡纳");
      const p = document.createElement("p"); p.textContent = "每天一张，给今天一个思考的起点。"; status.append(p);
      return;
    }
    const [roman, name, english, uprightKeywords, uprightPrompt] = MAJOR_ARCANA[record.index];
    const [keywords, prompt] = record.reversed ? REVERSED_ARCANA[record.index] : [uprightKeywords, uprightPrompt];
    const orientation = record.reversed ? "逆位" : "正位";
    document.getElementById("arcana-number").textContent = roman + " / MAJOR ARCANA";
    document.getElementById("arcana-name").textContent = name;
    document.getElementById("arcana-english").textContent = english;
    // Each card has its own abstract radial sigil.
    const rays = 3 + record.index % 8;
    const points = [];
    for (let i = 0; i < rays * 2; i++) {
      const angle = -Math.PI / 2 + i * Math.PI / rays;
      const radius = i % 2 ? 19 + record.index % 7 : 56;
      points.push((80 + Math.cos(angle) * radius).toFixed(2) + "," + (100 + Math.sin(angle) * radius).toFixed(2));
    }
    document.getElementById("arcana-symbol").setAttribute("d", "M" + points.join("L") + "Z");
    button.setAttribute("aria-label", "今日之牌：" + name + "，" + orientation + "，今日已抽取");
    const title = document.createElement("strong"); title.textContent = name + " · " + orientation + " / " + keywords;
    const body = document.createElement("p"); body.textContent = prompt;
    status.append(title, body);
  }
  function restore() {
    const date = localDateKey();
    if (date !== today) { today = date; memory = null; }
    const saved = readDailyArcana(storage, today);
    if (saved) note.textContent = "今日已抽取 · 按本机日期，明天再见";
    else if (!memory) note.textContent = "22 张大阿尔卡纳 · 每日一抽 · 含正逆位";
    render(saved || memory);
  }
  button.addEventListener("click", () => {
    const date = localDateKey();
    // If midnight passed, draw for the new day rather than the old label.
    if (date !== today) { today = date; memory = null; }
    let record = readDailyArcana(storage, today) || memory;
    if (!record) {
      record = { date: today, index: randomArcanaIndex(), reversed: randomOrientation() };
      memory = record;
      try {
        storage.setItem(ARCANA_KEY, JSON.stringify(record));
        note.textContent = "今日已抽取 · 按本机日期，明天再见";
      } catch {
        note.textContent = "今日已抽取 · 浏览器未允许保存，刷新可能重置";
      }
    }
    render(record);
  });
  window.addEventListener("storage", event => { if (event.key === ARCANA_KEY) restore(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) restore(); });
  setInterval(() => {
    if (localDateKey() !== today) {
      note.textContent = "22 张大阿尔卡纳 · 每日一抽 · 含正逆位";
      restore();
    }
  }, 30000);
  restore();
}
function selectRecentPosts(posts, category, limit = 3) {
  if (!Array.isArray(posts)) return [];
  return posts
    .filter(post => !category || post.category === category)
    .slice()
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
    .slice(0, limit);
}
function renderBlogPreview(container, posts, category, limit = 3) {
  const list = selectRecentPosts(posts, category, limit);
  container.replaceChildren();
  if (!list.length) {
    const empty = document.createElement("p");
    empty.className = "blog-empty";
    empty.textContent = category === "life" ? "暂时还没有文章，等新的故事。" : "No posts yet.";
    container.append(empty);
    return;
  }
  const readLabel = category === "life" ? "阅读全文 →" : "READ POST →";
  list.forEach(post => {
    const card = document.createElement("a");
    card.className = "blog-card" + (post.ghost ? " is-ghost" : "");
    card.href = "post.html?slug=" + encodeURIComponent(post.slug);

    const thumb = document.createElement("div");
    thumb.className = "blog-thumb";
    const img = document.createElement("img");
    img.src = post.banner;
    img.alt = post.bannerAlt || post.title;
    img.loading = "lazy";
    img.decoding = "async";
    thumb.append(img);

    const body = document.createElement("div");
    body.className = "blog-body";

    const meta = document.createElement("div");
    meta.className = "blog-meta";
    if (post.kicker) {
      const kicker = document.createElement("span");
      kicker.className = "blog-kicker";
      kicker.textContent = post.kicker;
      meta.append(kicker);
    }
    if (post.date) {
      const time = document.createElement("time");
      time.dateTime = post.date;
      time.textContent = post.date;
      meta.append(time);
    }
    if (post.badge) {
      const badge = document.createElement("span");
      badge.className = "blog-badge";
      badge.textContent = post.badge;
      meta.append(badge);
    }

    const title = document.createElement("h3");
    title.textContent = post.title;

    const summary = document.createElement("p");
    summary.textContent = post.summary;

    const cta = document.createElement("span");
    cta.className = "blog-read";
    cta.textContent = readLabel;

    body.append(meta, title, summary, cta);
    card.append(thumb, body);
    container.append(card);
  });
}
if (typeof document !== "undefined") {
  const content = window.SITE_CONTENT || {};
  document.querySelectorAll("[data-content]").forEach(el => { if (typeof content[el.dataset.content] === "string") el.textContent = content[el.dataset.content]; });
  document.querySelectorAll("[data-email]").forEach(el => { if (content.email) el.href = "mailto:" + content.email; });
  document.querySelectorAll("[data-university-email]").forEach(el => { if (content.universityEmail) el.href = "mailto:" + content.universityEmail; });
  document.querySelectorAll("[data-github]").forEach(el => { if (/^https:\/\//.test(content.github || "")) el.href = content.github; });
  const interests = document.getElementById("interests");
  if (interests && Array.isArray(content.research)) content.research.forEach(item => {
    const article = document.createElement("article");
    const title = document.createElement("h3"); title.textContent = item.title;
    const description = document.createElement("p"); description.textContent = item.description;
    article.append(title, description); interests.append(article);
  });
  document.querySelectorAll("[data-blog-list]").forEach(el => {
    renderBlogPreview(el, window.SITE_POSTS || [], el.dataset.blogList, Number(el.dataset.blogLimit) || 3);
  });
  function updateMoon() {
    const now = new Date(), moon = moonPhase(now);
    const countdown = fullMoonCountdown(now, moon.nextFullMoon);
    const limit = fullMoonLimit(now, moon);
    const status = dayStatus(now, content.customHolidays);
    const hudDate = formatHudDate(now);
    document.querySelectorAll(".moon-lit").forEach(el => el.setAttribute("d", moonPath(moon.phase)));
    document.querySelectorAll(".hud-watermark").forEach(el => el.textContent = status);
    document.querySelectorAll(".hud-md").forEach(el => el.textContent = hudDate.md);
    document.querySelectorAll(".hud-dow").forEach(el => el.textContent = hudDate.dow);
    document.querySelectorAll(".hud-limit-days").forEach(el => el.textContent = limit);
    document.querySelectorAll(".p3-hud").forEach(el => el.dataset.dayStatus = status.toLowerCase());
    document.querySelectorAll(".moon-switch").forEach(el => {
      const action = el.tagName === "A" ? (document.body.classList.contains("life") ? " · 返回白昼" : " · 点击进入影时间") : "";
      const label = hudDate.md + " (" + hudDate.dow + ") " + status + " · " + moon.name + "，近似照明 " + Math.round(moon.illumination * 100) + "% · " + countdown + action;
      el.setAttribute("aria-label", label); el.title = label;
    });
  }
  updateMoon();
  setInterval(updateMoon, 60000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) updateMoon(); });
  const canvas = document.getElementById("few-body");
  if (canvas) startThreeBody(canvas, document.getElementById("simulation-toggle"));
  const arcana = document.getElementById("arcana-draw");
  if (arcana) startDailyArcana(arcana);
}
if (typeof module !== "undefined") module.exports = { moonPhase, moonPath, fullMoonCountdown, fullMoonLimit, easterSunday, isHeidelbergHoliday, dayStatus, formatHudDate, createThreeBody, stepThreeBody, MAJOR_ARCANA, REVERSED_ARCANA, localDateKey, readDailyArcana, randomArcanaIndex, randomOrientation, selectRecentPosts };
