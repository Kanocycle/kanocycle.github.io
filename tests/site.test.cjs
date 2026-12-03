const { test } = require("node:test");
const assert = require("node:assert/strict");
const { moonPhase, fullMoonCountdown, MAJOR_ARCANA, REVERSED_ARCANA, readDailyArcana, randomOrientation } = require("../site.js");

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
