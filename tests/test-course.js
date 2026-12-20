/* The chemistry course: formulas, translations, routes, tests, cards and unit progress.
   Uses a small made-up unit, not the real course files. */
function seeded(seed) {
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    var x = Math.imul(a ^ (a >>> 15), a | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
var FIXTURE = {
  lessons: [{ title: "L1", body: ["p"] }, { title: "L2", body: ["p"] }, { title: "L3", body: ["p"] }, { title: "L4", body: ["p"] }],
  keys: [{ front: "What is density?", back: "Mass per volume." }],
  equations: [{ words: "hydrogen + oxygen → water", formula: "2H2 + O2 → 2H2O", note: "Two of each." }],
  labs: [{ title: "Fizz", kind: "home", safety: "s", materials: ["m"], steps: ["x"], result: "Bubbles.", why: "CO<sub>2</sub> gas." }],
  mistakes: [{ wrong: "Mass disappears when wood burns.", right: "It goes into the air as gases." }],
  questions: [{ q: "?", options: ["a", "b", "c", "d"], answer: 1, explain: "e" }],
  map: { label: "Root", children: [{ label: "A" }, { label: "B" }] }
};
function withFixture(fn) {
  window.COURSE_DATA = window.COURSE_DATA || {};
  var saved = window.COURSE_DATA["en.u1"];
  window.COURSE_DATA["en.u1"] = FIXTURE;
  try { fn(); } finally { window.COURSE_DATA["en.u1"] = saved; }
}
function resetCourse() { PT.store.keys().forEach(function (k) { if (/^course\./.test(k) || k === "cards") PT.store.remove(k); }); }

test("course: formulas get subscripts, charges and a plain coefficient", function () {
  assertEqual(Course.formulaHtml("2H2O"), "2H<sub>2</sub>O");
  assertEqual(Course.formulaHtml("Ca(OH)2"), "Ca(OH)<sub>2</sub>");
  assertEqual(Course.formulaHtml("Na^+ + Cl^-"), "Na<sup>+</sup> + Cl<sup>−</sup>");
  assertEqual(Course.formulaHtml("SO4^2-"), "SO<sub>4</sub><sup>2−</sup>");
  assertEqual(Course.formulaHtml("CH4 + 2O2 → CO2 + 2H2O"), "CH<sub>4</sub> + 2O<sub>2</sub> → CO<sub>2</sub> + 2H<sub>2</sub>O");
  assertEqual(Course.formulaHtml("NaCl(aq)"), "NaCl(aq)");
  assertEqual(Course.formulaHtml("<b>"), "&lt;b&gt;");
});
test("course: a translation overlays text and falls back to English per field", function () {
  var en = { title: "A", kind: "home", answer: 2, list: ["x", "y"], formula: "H2O" };
  var out = Course.localize(en, { title: "甲", kind: "家", answer: 0, list: ["甲"], formula: "水" });
  assertEqual(out, { title: "甲", kind: "home", answer: 2, list: ["x", "y"], formula: "H2O" });
  assertEqual(Course.localize(en, { title: "" }).title, "A", "an empty string falls back");
  assertEqual(Course.localize(en, undefined).title, "A", "a missing file falls back");
  assertEqual(Course.localize({ q: [{ t: "a" }, { t: "b" }] }, { q: [{ t: "甲" }, {}] }), { q: [{ t: "甲" }, { t: "b" }] });
});
test("course: routes, with anything unknown going to the course home", function () {
  assertEqual(Course.route("#u7"), { view: "unit", unit: "u7" });
  assertEqual(Course.route("#u12"), { view: "unit", unit: "u12" });
  assertEqual(Course.route("#u7/test"), { view: "test", unit: "u7" });
  assertEqual(Course.route("#final"), { view: "final", unit: null });
  assertEqual(Course.route("#u99"), { view: "home", unit: null });
  assertEqual(Course.route("#u0"), { view: "home", unit: null });
  assertEqual(Course.route("#u7/nope"), { view: "home", unit: null });
  assertEqual(Course.route(""), { view: "home", unit: null });
});
test("course: shuffled options keep the right answer", function () {
  var qs = [{ q: "?", options: ["a", "b", "c", "d"], answer: 2, explain: "" }];
  var orders = {};
  for (var s = 1; s < 30; s++) {
    var r = Course.quiz(qs, seeded(s))[0];
    assertEqual(r.options[r.answer], "c");
    assertEqual(r.options.slice().sort(), ["a", "b", "c", "d"]);
    orders[r.options.join("")] = 1;
  }
  assert(Object.keys(orders).length > 3, "options really are shuffled");
});
test("course: cards are made from key points, equations, labs and mistakes", function () {
  withFixture(function () {
    var cs = Course.cards("u1");
    assertEqual(cs.map(function (c) { return c.id; }), ["u1.k1", "u1.e1", "u1.l1", "u1.m1"]);
    assertEqual(cs[0].front, "What is density?");
    assertEqual(cs[1].front, t("course.cardEquation", { words: "hydrogen + oxygen → water" }));
    assert(cs[1].back.indexOf("2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O") >= 0, "the back shows the formula");
    assertEqual(cs[2].front, t("course.cardLab", { title: "Fizz" }));
    assert(cs[2].back.indexOf("Bubbles.") >= 0 && cs[2].back.indexOf("CO<sub>2</sub> gas.") >= 0);
    assertEqual(cs[3].front, t("course.cardMistake", { wrong: "Mass disappears when wood burns." }));
    assert(cs.every(function (c) { return Progress.isCardId(c.id); }), "every card id is one Progress accepts");
    assertEqual(Course.card("u1.e1").id, "u1.e1");
    assertEqual(Course.card("u1.e9"), null);
    assertEqual(Course.card("u5.k1"), null, "a unit that isn't loaded has no cards");
  });
});
test("course: the card fronts exist in English", function () {
  ["course.cardEquation", "course.cardLab", "course.cardMistake"].forEach(function (k) { assert(window.I18N.en.ui[k], k); });
});
test("course: a unit is done with every lesson read and a test of 80 or more", function () {
  resetCourse();
  assertEqual(Course.unitProgress("u1"), { read: 0, lessons: 4, test: null, done: false });
  [1, 2, 3, 4].forEach(function (i) { Course.markRead("u1", i); });
  Course.saveScore("u1", 79);
  assertEqual(Course.unitProgress("u1").done, false);
  Course.saveScore("u1", 80);
  assertEqual(Course.unitProgress("u1"), { read: 4, lessons: 4, test: 80, done: true });
  Course.saveScore("u1", 60);
  assertEqual(Course.unitProgress("u1").test, 80, "the best score stays");
  assertEqual(Course.summary(), { done: 1, total: 12, final: null });
  Course.saveScore("final", 85);
  assertEqual(Course.summary().final, 85);
  assert(Progress.isSynced("course.u1.r4") && Progress.isSynced("course.u1.test"), "course progress syncs");
  resetCourse();
});
test("course: 12 units, and each element links to the units that use it", function () {
  assertEqual(Course.units().length, 12);
  assertEqual(Course.units().map(function (u) { return u.id; })[11], "u12");
  assert(Course.unitsFor(17).indexOf("u5") >= 0);
  assertEqual(Course.unitsFor(118), []);
  Course.units().forEach(function (u) { assert(window.I18N.en.ui["unit." + u.id], "title for " + u.id); });
});
test("course page: every text key the page uses exists in English", function () {
  assert(window.CoursePage && CoursePage.KEYS.length > 30, "the page lists its keys");
  CoursePage.KEYS.forEach(function (k) { assert(window.I18N.en.ui[k], "English text for " + k); });
});
test("course page: the page script does nothing on a page without #coursePage", function () {
  assertEqual(document.getElementById("coursePage"), null);
  assertEqual(document.querySelectorAll(".c-unit").length, 0);
});
test("course: the review skips course cards it can't show (unit not loaded, or no such card)", function () {
  withFixture(function () {
    assertEqual(Course.reviewable([26, "u1.k1", "u1.k9", "u5.k1", 118]), [26, "u1.k1", 118]);
  });
  assertEqual(Course.reviewable([]), []);
});
test("course: the text for linking the course from other pages exists in English", function () {
  ["course.inCourse", "course.meTitle", "course.meLine", "course.reviewAsk", "course.unitN", "course.cta", "course.open"].forEach(function (k) {
    assert(window.I18N.en.ui[k], k);
  });
});
