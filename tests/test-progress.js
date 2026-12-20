/* Progress: what a kid has done, the Ebbinghaus review schedule, merging two devices, progress codes. */
var DAY = 86400000;
function resetProgress() { PT.store.keys().forEach(function (k) { if (Progress.isSynced(k)) PT.store.remove(k); }); }
function at(day) { // 1am local time on that day (using that day's own offset, so daylight saving can't shift it)
  var guess = day * DAY + 3600000;
  return guess + new Date(guess).getTimezoneOffset() * 60000;
}

test("progress: today() is a local day number", function () {
  assertEqual(Progress.today(at(20000)), 20000);
  assertEqual(Progress.today(at(20000) + 22 * 3600000), 20000, "11pm is still the same day");
});
test("progress: opening a card adds it, due tomorrow; opening again changes nothing", function () {
  resetProgress();
  Progress.see(26, at(100));
  assertEqual(Progress.card(26).s, 0);
  assertEqual(Progress.card(26).d, 101);
  Progress.see(26, at(105));
  assertEqual(Progress.card(26).d, 101, "reading isn't reviewing");
});
test("progress: remembering walks the gaps 1, 2, 4, 7, 15, 30, 60, 60", function () {
  resetProgress();
  Progress.see(8, at(0));
  var day = 0, gaps = [];
  for (var i = 0; i < 7; i++) {
    day = Progress.card(8).d;
    Progress.grade(8, true, at(day));
    gaps.push(Progress.card(8).d - day);
  }
  assertEqual(gaps, [2, 4, 7, 15, 30, 60, 60]);
  assertEqual(Progress.GAPS, [1, 2, 4, 7, 15, 30, 60]);
});
test("progress: forgetting goes back to the start, due tomorrow", function () {
  resetProgress();
  Progress.see(8, at(0)); Progress.grade(8, true, at(1)); Progress.grade(8, true, at(3));
  Progress.grade(8, false, at(7));
  assertEqual(Progress.card(8).s, 0);
  assertEqual(Progress.card(8).d, 8);
});
test("progress: due() lists the most overdue first, at most 10, and skips cards not due yet", function () {
  resetProgress();
  for (var n = 1; n <= 14; n++) Progress.see(n, at(n));   // card n is due on day n + 1
  Progress.see(50, at(30));                                // due on day 31: not yet
  var due = Progress.due(at(20));
  assertEqual(due.length, 10);
  assertEqual(due[0], 1);
  assertEqual(due.indexOf(50), -1);
  assertEqual(Progress.due(at(20), 99).length, 14);
});
test("progress: stats() counts explored, due and remembered well", function () {
  resetProgress();
  Progress.see(1, at(0)); Progress.see(2, at(0)); Progress.see(3, at(5));
  var d = 0;
  for (var i = 0; i < 5; i++) { d = Progress.card(1).d; Progress.grade(1, true, at(d)); } // step 5
  var s = Progress.stats(at(5));
  assertEqual(s.explored, 3);
  assertEqual(s.mastered, 1);
  assertEqual(s.due, 1, "card 2 is due; card 3 is due tomorrow; card 1 much later");
});
test("progress: merge keeps the bigger scores and the newer card, in either order", function () {
  var a = { bestScore: 7, "dig.best": 900, cards: { "1": { s: 2, d: 10, l: 500 }, "2": { s: 0, d: 4, l: 100 } } };
  var b = { bestScore: 9, "hunt.best.metals": 40, cards: { "1": { s: 0, d: 6, l: 400 }, "3": { s: 1, d: 8, l: 300 } } };
  var ab = Progress.merge(a, b), ba = Progress.merge(b, a);
  assertEqual(ab, ba);
  assertEqual(ab.bestScore, 9);
  assertEqual(ab["dig.best"], 900);
  assertEqual(ab["hunt.best.metals"], 40);
  assertEqual(ab.cards["1"], { s: 2, d: 10, l: 500 });
  assertEqual(Object.keys(ab.cards).sort(), ["1", "2", "3"]);
});
test("progress: merge ignores settings, unknown keys and bad values", function () {
  var m = Progress.merge({ lang: "zh", bestScore: "lots", cards: { "999": { s: 1, d: 1, l: 1 }, "5": { s: 9 } } }, { view: "list" });
  assertEqual(m, { cards: {} });
});
test("progress: a progress code moves everything to another device, merging", function () {
  resetProgress();
  PT.store.set("bestScore", 12); Progress.see(79, at(10));
  var code = Progress.toCode();
  assert(/^EE1:/.test(code), "codes start with EE1:");
  resetProgress();
  PT.store.set("bestScore", 15); Progress.see(6, at(11));
  assert(Progress.importCode("  " + code + "\n"), "code accepted");
  assertEqual(PT.store.get("bestScore"), 15, "the better score stays");
  assert(Progress.card(79) && Progress.card(6), "cards from both devices");
});
test("progress: a junk code is refused and changes nothing", function () {
  resetProgress();
  PT.store.set("bestScore", 3);
  assertEqual(Progress.importCode("hello"), false);
  assertEqual(Progress.importCode("EE1:%%%"), false);
  assertEqual(Progress.importCode("EE1:" + btoa("[1,2]")), false);
  assertEqual(PT.store.get("bestScore"), 3);
});
test("progress: onChange fires for progress, not for settings", function () {
  resetProgress();
  var seen = [];
  Progress.onChange(function (k) { seen.push(k); });
  PT.store.set("lang", "fr");
  PT.store.set("dig.best", 400);
  Progress.see(3, at(1));
  assertEqual(seen, ["dig.best", "cards"]);
});
test("progress: only progress keys are synced", function () {
  ["cards", "bestScore", "dig.best", "dig.day.2026-12-19", "hunt.best.metals", "atom.soloBest"].forEach(function (k) {
    assert(Progress.isSynced(k), k);
  });
  ["lang", "view", "colorMode", "atom.count", "atom.names", "quizLevel", "popQuizzes"].forEach(function (k) {
    assert(!Progress.isSynced(k), k);
  });
});
test("progress: clear() forgets progress but keeps settings", function () {
  resetProgress();
  PT.store.set("lang", "zh"); PT.store.set("bestScore", 4); Progress.see(1, at(1));
  Progress.clear();
  assertEqual(Progress.stats().explored, 0);
  assertEqual(PT.store.get("bestScore", null), null);
  assertEqual(PT.store.get("lang"), "zh");
});

/* ---------- Course cards and course scores ---------- */
test("progress: course cards join the review list like element cards", function () {
  resetProgress();
  Progress.see("u7.k1", at(50));
  Progress.see(26, at(50));
  assertEqual(Progress.due(at(51)), [26, "u7.k1"]);
});
test("progress: 'explored' counts element cards only; due and mastered count every card", function () {
  resetProgress();
  Progress.see("u7.k1", at(50)); Progress.see("u3.m2", at(50)); Progress.see(1, at(50));
  var st = Progress.stats(at(51));
  assertEqual(st.explored, 1);
  assertEqual(st.courseCards, 2);
  assertEqual(st.due, 3);
});
test("progress: card ids are element numbers 1–118 or course ids like u7.k1", function () {
  ["1", "118", "u1.k1", "u12.m5", "u7.e3", "u9.l2", "u10.k12"].forEach(function (id) { assert(Progress.isCardId(id), id); });
  ["0", "119", "u13.k1", "u0.k1", "u7.x1", "u7.k0", "u7.k", "u7", "26a"].forEach(function (id) { assert(!Progress.isCardId(id), id); });
});
test("progress: merging keeps good course cards, drops bad ids, and takes the best course score", function () {
  var c = { s: 1, d: 10, l: 5 };
  var m = Progress.merge({ cards: { "u7.k1": c, "u7.x1": c, "u13.k1": c }, "course.u7.test": 70 },
    { cards: { "26": c }, "course.u7.test": 90, "course.final": 60 });
  assertEqual(Object.keys(m.cards), ["26", "u7.k1"]);
  assertEqual(m["course.u7.test"], 90);
  assertEqual(m["course.final"], 60);
});
test("progress: a v1.0 snapshot (element cards only) merges with a new one without losing either", function () {
  var old = { cards: { "8": { s: 2, d: 30, l: 100 } }, bestScore: 7 };
  var now = { cards: { "u2.k3": { s: 0, d: 31, l: 200 } }, "course.u2.r1": 1 };
  var m = Progress.merge(old, now);
  assertEqual(Object.keys(m.cards), ["8", "u2.k3"]);
  assertEqual(m.bestScore, 7);
  assertEqual(m["course.u2.r1"], 1);
});
test("progress: course keys sync; anything else under course. doesn't", function () {
  ["course.final", "course.u7.test", "course.u12.r4", "course.u1.r1"].forEach(function (k) { assert(Progress.isSynced(k), k); });
  ["course.u7.r5", "course.u13.test", "course.lang", "course.u7.r0"].forEach(function (k) { assert(!Progress.isSynced(k), k); });
});
