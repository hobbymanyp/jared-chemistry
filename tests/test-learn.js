function bySym(s) { return ELEMENTS.filter(function (e) { return e.symbol === s; })[0]; }

test("learn: electron shells for regular and irregular elements", function () {
  var expect = { Fe: [2, 8, 14, 2], Cu: [2, 8, 18, 1], Cr: [2, 8, 13, 1], Pd: [2, 8, 18, 18], Au: [2, 8, 18, 32, 18, 1],
    U: [2, 8, 18, 32, 21, 9, 2], Lr: [2, 8, 18, 32, 32, 8, 3], Og: [2, 8, 18, 32, 32, 18, 8], H: [1], Na: [2, 8, 1], Lu: [2, 8, 18, 32, 9, 2] };
  Object.keys(expect).forEach(function (s) { assertEqual(Learn.shells(bySym(s).number), expect[s], s); });
});
test("learn: shells always add up to the atomic number", function () {
  for (var n = 1; n <= 118; n++) {
    var sum = Learn.shells(n).reduce(function (a, b) { return a + b; }, 0);
    assertEqual(sum, n, "element " + n);
  }
});
test("learn: protons, neutrons, electrons", function () {
  assertEqual(Learn.particles(bySym("C")), { protons: 6, neutrons: 6, electrons: 6 });
  assertEqual(Learn.particles(bySym("Cl")), { protons: 17, neutrons: 18, electrons: 17 });
  assertEqual(Learn.particles(bySym("Og")), { protons: 118, neutrons: 176, electrons: 118 });
  assertEqual(Learn.particles(bySym("H")), { protons: 1, neutrons: 0, electrons: 1 });
});
test("learn: state at room temperature", function () {
  ["Br", "Hg"].forEach(function (s) { assertEqual(Learn.state(bySym(s).number), "liquid", s); });
  ["H", "He", "N", "O", "F", "Ne", "Cl", "Ar", "Kr", "Xe", "Rn"].forEach(function (s) { assertEqual(Learn.state(bySym(s).number), "gas", s); });
  assertEqual(Learn.state(26), "solid");
  assertEqual(Learn.state(118), "unknown");
  var gases = ELEMENTS.filter(function (e) { return Learn.state(e.number) === "gas"; }).length;
  assertEqual(gases, 11);
});
test("learn: metal types", function () {
  assertEqual(Learn.metalType(bySym("Na")), "metal");
  assertEqual(Learn.metalType(bySym("Si")), "metalloid");
  assertEqual(Learn.metalType(bySym("O")), "nonmetal");
  assertEqual(Learn.metalType(bySym("Og")), "unknown");
});
test("learn: discovery years and time machine", function () {
  assertEqual(Learn.year({ year: "Ancient" }), -Infinity);
  assertEqual(Learn.year({ year: "c. 1250" }), 1250);
  assertEqual(Learn.year({ year: "1898" }), 1898);
  var known = Learn.knownBy(ELEMENTS, 1800);
  assert(known.indexOf(26) >= 0 && known.indexOf(8) >= 0, "iron and oxygen known by 1800");
  assert(known.indexOf(2) < 0, "helium not known in 1800");
  assertEqual(Learn.knownBy(ELEMENTS, 2026).length, 118);
});
test("learn: shell diagram draws one dot per electron", function () {
  var svg = Learn.bohrSvg(11, "Na", "#FF9E9E");
  assertEqual((svg.match(/class="e"/g) || []).length, 11);
  assert(svg.indexOf("<svg") === 0, "is an svg");
});
test("learn: color modes cover every element", function () {
  Learn.COLOR_MODES.forEach(function (mode) {
    ELEMENTS.forEach(function (e) {
      var c = Learn.colorFor(mode.key, e);
      assert(/^#[0-9A-F]{6}$/i.test(c.color), mode.key + " color for " + e.symbol);
      assert(c.key, mode.key + " key for " + e.symbol);
    });
  });
});

function sciRound(seed) { return Quiz.makeRound(ELEMENTS, QUIZ_BANK, Quiz.mulberry32(seed), 10, "scientist"); }

test("scientist level: well-formed rounds", function () {
  for (var seed = 1; seed <= 30; seed++) {
    var qs = sciRound(seed);
    assertEqual(qs.length, 10, "seed " + seed);
    qs.forEach(function (q) {
      var uniq = q.options.filter(function (o, i) { return q.options.indexOf(o) === i; });
      assertEqual(uniq.length, q.options.length, "distinct options: " + q.options);
      assert(q.options.length >= 2 && q.options.length <= 4, "2-4 options");
      assert(q.answerIndex >= 0 && q.answerIndex < q.options.length, "answer among options");
      assert(q.prompt && q.explain, "prompt and explain");
    });
  }
});
test("scientist level: uses school questions, never about unknowns", function () {
  var kinds = {};
  for (var seed = 1; seed <= 20; seed++) {
    sciRound(seed).forEach(function (q) {
      kinds[q.kind] = true;
      var el = ELEMENTS[q.element - 1];
      if (q.kind === "state") assert(Learn.state(el.number) !== "unknown", "state of " + el.symbol);
      if (q.kind === "metal") assert(Learn.metalType(el) !== "unknown", "metal type of " + el.symbol);
      if (q.kind === "protons") assertEqual(q.options[q.answerIndex], String(el.number));
    });
  }
  ["protons", "state", "metal", "position"].forEach(function (k) { assert(kinds[k], "has " + k + " questions"); });
});
test("position question names the right element", function () {
  var rng = Quiz.mulberry32(3);
  for (var i = 0; i < 20; i++) {
    var withGroup = ELEMENTS.filter(function (e) { return e.group && e.number <= 86; });
    var q = Quiz.positionChoice(withGroup[Math.floor(rng() * withGroup.length)], ELEMENTS, rng);
    var right = ELEMENTS.filter(function (e) { return e.name === q.options[q.answerIndex]; })[0];
    assert(q.prompt.indexOf("period " + right.period) >= 0 && q.prompt.indexOf("group " + right.group) >= 0, q.prompt);
  }
});
test("explorer level is the default and unchanged", function () {
  var a = Quiz.makeRound(ELEMENTS, QUIZ_BANK, Quiz.mulberry32(9), 10);
  var b = Quiz.makeRound(ELEMENTS, QUIZ_BANK, Quiz.mulberry32(9), 10, "explorer");
  assertEqual(JSON.stringify(a), JSON.stringify(b));
});
test("position question falls back for elements without a group", function () {
  var q = Quiz.positionChoice(ELEMENTS[59], ELEMENTS, Quiz.mulberry32(1));
  assertEqual(q.kind, "protons");
});

test("state at any temperature", function () {
  assertEqual(Learn.stateAt(26, 25), "solid");
  assertEqual(Learn.stateAt(26, 2000), "liquid", "iron melts at 1538 °C");
  assertEqual(Learn.stateAt(26, 3000), "gas", "iron boils at 2862 °C");
  assertEqual(Learn.stateAt(80, -50), "solid", "mercury freezes at −38.83 °C");
  assertEqual(Learn.stateAt(31, 35), "liquid", "gallium melts in your hand");
  assertEqual(Learn.stateAt(6, 3000), "solid");
  assertEqual(Learn.stateAt(6, 4000), "gas", "carbon turns straight into gas");
  assertEqual(Learn.stateAt(2, -270), "liquid", "helium never freezes at normal pressure");
  assertEqual(Learn.stateAt(118, 25), "unknown");
  assertEqual(Learn.stateAt(93, 700), "unknown", "neptunium's boiling point was never measured");
});
test("room temperature agrees with the stateAt data for all 118", function () {
  for (var n = 1; n <= 118; n++) assertEqual(Learn.stateAt(n, 25), Learn.state(n), "element " + n);
});
test("valence electrons", function () {
  function v(s) { return Learn.valence(bySym(s)); }
  assertEqual([v("H"), v("He"), v("Li"), v("C"), v("O"), v("Cl"), v("Ne"), v("Ba"), v("Al"), v("Pb")], [1, 2, 1, 4, 6, 7, 8, 2, 3, 4]);
  assertEqual(v("Fe"), null, "transition metals vary");
  assertEqual(v("U"), null);
});
test("electron dot diagram draws one dot per valence electron", function () {
  [["O", 6], ["Na", 1], ["Ne", 8], ["He", 2]].forEach(function (p) {
    var svg = Learn.dotSvg(p[0], p[1]);
    assertEqual((svg.match(/class="dot"/g) || []).length, p[1], p[0]);
  });
});
test("where elements come from", function () {
  assertEqual(Learn.origin(bySym("Fe")), "stable");
  assertEqual(Learn.origin(bySym("U")), "radioactive");
  assertEqual(Learn.origin(bySym("Tc")), "lab");
  assertEqual(Learn.origin(bySym("Pu")), "lab");
  assertEqual(Learn.origin(bySym("Og")), "lab");
  assertEqual(Learn.origin(bySym("Bi")), "stable", "bismuth's half-life is far longer than the age of the universe");
  assertEqual(Learn.origin(bySym("Po")), "radioactive");
});
test("temperature-aware coloring and the origin mode", function () {
  assertEqual(Learn.colorFor("state", bySym("Fe"), 2000).key, "liquid");
  assertEqual(Learn.colorFor("origin", bySym("Tc")).key, "lab");
  assertEqual(Learn.toF(100), 212);
  assertEqual(Learn.toF(-40), -40);
});
test("scientist level includes valence questions with the right answer", function () {
  var seen = false;
  for (var seed = 1; seed <= 20; seed++) {
    Quiz.makeRound(ELEMENTS, QUIZ_BANK, Quiz.mulberry32(seed), 10, "scientist").forEach(function (q) {
      if (q.kind !== "valence") return;
      seen = true;
      assertEqual(q.options[q.answerIndex], String(Learn.valence(ELEMENTS[q.element - 1])));
    });
  }
  assert(seen, "valence questions appear");
});
