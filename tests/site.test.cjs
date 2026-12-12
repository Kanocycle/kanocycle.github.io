const { test } = require("node:test");
const assert = require("node:assert/strict");
const { moonPhase, fullMoonCountdown, fullMoonLimit, easterSunday, isHeidelbergHoliday, dayStatus, formatHudDate, createNBodyCluster, stepNBodyCluster, MAJOR_ARCANA, REVERSED_ARCANA, ARCANA_ART_FILES, arcanaImageUrl, readDailyArcana, randomOrientation, selectRecentPosts } = require("../site.js");
const { SITE_POSTS } = require("../posts.js");
const { protectMath, restoreMath } = require("../post.js");

test("each major arcana has distinct upright and reversed prompts", () => {
  assert.equal(MAJOR_ARCANA.length, 22);
  assert.equal(REVERSED_ARCANA.length, 22);
  for (let i = 0; i < 22; i++) {
    assert.ok(REVERSED_ARCANA[i].every(value => typeof value === "string" && value.length > 0));
    assert.notEqual(REVERSED_ARCANA[i][1], MAJOR_ARCANA[i][4]);
  }
});

test("existing draws stay upright; new orientation is preserved", () => {
  const date = "2026-12-03";
  const read = record => readDailyArcana({ getItem: () => JSON.stringify(record) }, date);
  assert.deepEqual(read({ date, index: 12 }), { date, index: 12, reversed: false });
  assert.equal(read({ date, index: 12, reversed: true }).reversed, true);
  assert.equal(read({ date, index: 12, reversed: false }).reversed, false);
  assert.equal(read({ date, index: 12, reversed: "false" }), null);
  assert.equal(read({ date: "2026-12-02", index: 12, reversed: true }), null);
  assert.equal(read({ date, index: 22 }), null);
  assert.equal(readDailyArcana(null, date), null);
});

test("random orientation returns a boolean", () => {
  for (let i = 0; i < 100; i++) assert.equal(typeof randomOrientation(), "boolean");
});

test("next full moon advances at the exact full-moon boundary", () => {
  const epoch = Date.UTC(2000, 0, 6, 18, 14);
  const cycle = 29.530588853 * 86400000;
  for (const phase of [0, .25, .499, .501, .75, .999]) {
    const now = new Date(epoch + phase * cycle);
    const moon = moonPhase(now);
    const delta = moon.nextFullMoon - now;
    assert.ok(delta > 0 && delta <= cycle + 1);
    assert.ok(Math.abs(moonPhase(moon.nextFullMoon).phase - .5) < 1e-8);
  }
  const full = new Date(epoch + .5 * cycle);
  // Date truncates sub-millisecond timestamps; use a time just after full.
  assert.ok(moonPhase(new Date(full.getTime() + 1)).nextFullMoon - full > cycle - 10);
});

test("countdown rounds to minutes without negative or 60-minute fields", () => {
  const now = new Date(0);
  assert.equal(fullMoonCountdown(now, new Date(90060000)), "距满月 ≈ 1天 1时 1分");
  assert.equal(fullMoonCountdown(now, new Date(1)), "距满月 ≈ 0天 0时 1分");
  assert.equal(fullMoonCountdown(now, new Date(-1)), "距满月 ≈ 0天 0时 0分");
});

test("selectRecentPosts filters by category, sorts newest first, and limits to 3", () => {
  const academic = selectRecentPosts(SITE_POSTS, "academic", 3);
  assert.equal(academic.length, 3);
  assert.equal(academic[0].slug, "meingast-1");
  assert.ok(academic.every(p => p.category === "academic"));
  const life = selectRecentPosts(SITE_POSTS, "life", 3);
  assert.ok(life.length >= 1 && life.every(p => p.category === "life"));
});

test("protectMath preserves inline and display LaTeX while ignoring fenced code blocks", () => {
  const src = "Inline $a_1 + b_2$ and $$\\sum_{i=1}^n x_i$$.\n```\n$not_math$\n```";
  const { text, blocks } = protectMath(src);
  assert.equal(blocks.length, 2);
  assert.ok(text.includes("$not_math$"));
  assert.equal(restoreMath(text, blocks), src);
});

test("Heidelberg (Baden-Württemberg) holidays and weekday/weekend status work accurately", () => {
  // 2026 Easter Sunday is April 5, 2026
  const easter2026 = easterSunday(2026);
  assert.equal(easter2026.getMonth(), 3);
  assert.equal(easter2026.getDate(), 5);
  // Fixed BW holidays: Epiphany (Jan 6), All Saints (Nov 1), Christmas (Dec 25)
  assert.equal(dayStatus(new Date(2026, 0, 6)), "HOLIDAY");
  assert.equal(dayStatus(new Date(2026, 10, 1)), "HOLIDAY");
  assert.equal(dayStatus(new Date(2026, 11, 25)), "HOLIDAY");
  // Movable BW holidays: Good Friday (Apr 3), Ascension (May 14), Corpus Christi (Jun 4)
  assert.equal(dayStatus(new Date(2026, 3, 3)), "HOLIDAY");
  assert.equal(dayStatus(new Date(2026, 4, 14)), "HOLIDAY");
  assert.equal(dayStatus(new Date(2026, 5, 4)), "HOLIDAY");
  // Normal weekend & weekday
  assert.equal(dayStatus(new Date(2026, 11, 6)), "WEEKEND"); // Sun Dec 6, 2026
  assert.equal(dayStatus(new Date(2026, 11, 7)), "WEEKDAY"); // Mon Dec 7, 2026
  // Custom holiday override
  assert.equal(dayStatus(new Date(2026, 11, 7), ["12-07"]), "HOLIDAY");
  assert.equal(isHeidelbergHoliday(new Date(2026, 11, 7), ["2026-12-07"]), true);
});

test("formatHudDate uses M/D and Japanese weekday kanji, and fullMoonLimit handles FULL day", () => {
  assert.deepEqual(formatHudDate(new Date(2026, 11, 6)), { md: "12/6", dow: "日" });
  assert.deepEqual(formatHudDate(new Date(2026, 5, 19)), { md: "6/19", dow: "金" });
  const epoch = Date.UTC(2000, 0, 6, 18, 14);
  const cycle = 29.530588853 * 86400000;
  const fullDate = new Date(epoch + 0.5 * cycle);
  assert.equal(fullMoonLimit(fullDate, moonPhase(fullDate)), "FULL");
  const newDate = new Date(epoch);
  assert.equal(fullMoonLimit(newDate, moonPhase(newDate)), "15");
});

test("chaotic N-body cluster initializes cleanly and stays finite under integration", () => {
  const bodies = createNBodyCluster(18);
  assert.equal(bodies.length, 18);
  for (let i = 0; i < 120; i++) stepNBodyCluster(bodies, 0.008);
  assert.ok(bodies.every(b => Number.isFinite(b.x) && Number.isFinite(b.y) && Math.hypot(b.x, b.y) < 10));
});

test("all 22 Major Arcana map to valid public-domain 1909 RWS Wikimedia Commons URLs", () => {
  assert.equal(ARCANA_ART_FILES.length, 22);
  for (let i = 0; i < 22; i++) {
    const url = arcanaImageUrl(i);
    assert.ok(url.startsWith("https://commons.wikimedia.org/wiki/Special:FilePath/RWS_Tarot_"));
    assert.ok(url.endsWith("?width=480"));
  }
});
