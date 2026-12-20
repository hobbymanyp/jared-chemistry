function sym(s) { return ELEMENTS.filter(function (e) { return e.symbol === s; })[0]; }
function syms(nums) { return nums.map(function (n) { return ELEMENTS[n - 1].symbol; }); }

/* ---------- categories and matching ---------- */
test("games: every category has at least 5 answers", function () {
  Games.CATEGORIES.forEach(function (c) {
    assert(Games.answers(c.id).length >= 5, c.id + " has " + Games.answers(c.id).length);
    assert(c.title && c.emoji, c.id + " needs a title and emoji");
  });
});
test("games: category answers are right", function () {
  assertEqual(syms(Games.answers("noble")), ["He", "Ne", "Ar", "Kr", "Xe", "Rn"]);
  assertEqual(syms(Games.answers("mismatch")), ["Na", "K", "Fe", "Cu", "Ag", "Sn", "Sb", "W", "Au", "Hg", "Pb"]);
  assertEqual(syms(Games.answers("ancient")), ["C", "S", "Fe", "Cu", "Ag", "Sn", "Sb", "Au", "Hg", "Pb"]);
  assertEqual(Games.answers("oneletter").length, 14);
  assert(Games.answers("space").indexOf(46) >= 0, "palladium is named after an asteroid");
  assertEqual(Games.answers("gas").length, 11);
});
test("games: matching names, symbols, spellings and typos", function () {
  function m(s) { var e = Games.match(s); return e ? e.symbol : null; }
  assertEqual([m("iron"), m("FE"), m(" Aluminium "), m("sulphur"), m("caesium"), m("wolfram"), m("Hydrogn"), m("Neon")],
    ["Fe", "Fe", "Al", "S", "Cs", "W", "H", "Ne"]);
  assertEqual([m("banana"), m("ten"), m(""), m("   ")], [null, null, null, null]);
});
test("games: rarity tiers and daily category", function () {
  assertEqual([Games.rarity(sym("O")), Games.rarity(sym("Kr")), Games.rarity(sym("Dy"))], ["common", "uncommon", "rare"]);
  var d = new Date(2026, 11, 19);
  assertEqual(Games.dailyCategory(d), Games.dailyCategory(new Date(2026, 11, 19, 23, 59)));
  assert(Games.categoryById(Games.dailyCategory(d)), "daily category exists");
});

/* ---------- Element Hunt ---------- */
test("hunt: scoring by rarity, rare-find bonus, repeats and wrong answers", function () {
  var h = Hunt.create("noble");
  assertEqual(ELEMENTS[h.rare - 1].symbol, "Rn", "rarest noble gas");
  var a = Hunt.guess(h, "neon");
  assertEqual([a.type, a.points, a.rareFind], ["found", 10, false]);
  assertEqual(Hunt.guess(h, "Ne").type, "repeat");
  var w = Hunt.guess(h, "chlorine");
  assertEqual([w.type, w.el.symbol], ["wrong", "Cl"]);
  assert(/halogen/i.test(w.why), "explains it's a halogen: " + w.why);
  assertEqual(Hunt.guess(h, "zzz").type, "unknown");
  var r = Hunt.guess(h, "radon");
  assertEqual([r.points, r.rareFind], [25 + 50, true]);
  assertEqual(h.score, 10 + 75);
  var rev = Hunt.reveal(h);
  assertEqual(syms(rev.missed), ["He", "Ar", "Kr", "Xe"]);
  assertEqual(h.done, true);
  assertEqual(Hunt.guess(h, "argon").type, "done");
});
test("hunt: finding everything finishes the round", function () {
  var h = Hunt.create("halogen");
  ["F", "Cl", "Br", "I", "At"].forEach(function (s) { Hunt.guess(h, s); });
  assertEqual([h.found.length, h.done], [5, true]);
});

/* ---------- Hot Atom ---------- */
function game(n, lives, seed) {
  var names = []; for (var i = 1; i <= n; i++) names.push("P" + i);
  return HotAtom.create(names, lives, Quiz.mulberry32(seed || 1), 0);
}
test("hot atom: every turn has a visible countdown (15 s by default); categories have 8+ answers", function () {
  for (var seed = 1; seed <= 20; seed++) {
    var g = game(2, 2, seed);
    assertEqual(g.fuseEnd - g.fuseStart, 15000);
    assert(Games.answers(g.category).length >= 8, g.category);
  }
  var quick = HotAtom.create(["A", "B"], 2, Quiz.mulberry32(1), 0, { turnMs: 10000 });
  assertEqual(quick.fuseEnd, 10000);
});
test("hot atom: a good answer passes the atom; used and wrong answers don't", function () {
  var g = game(3, 2);
  var first = Games.answers(g.category)[0], word = ELEMENTS[first - 1].name;
  assertEqual(HotAtom.answer(g, word, 1000).type, "ok");
  assertEqual(g.turn, 1);
  assertEqual(HotAtom.answer(g, word, 2000).type, "used");
  assertEqual(g.turn, 1, "still player 2's turn");
  assertEqual(HotAtom.answer(g, "banana", 2500).type, "unknown");
  var outsider = ELEMENTS.filter(function (e) { return !Games.categoryById(g.category).test(e); })[0];
  assertEqual(HotAtom.answer(g, outsider.name, 3000).type, "wrong");
});
test("hot atom: passing starts a fresh countdown for the next player", function () {
  var g = game(2, 2), a = Games.answers(g.category);
  HotAtom.answer(g, ELEMENTS[a[0] - 1].symbol, 12000);
  assertEqual([g.fuseStart, g.fuseEnd], [12000, 27000]);
  assertEqual(HotAtom.timeLeft(g, 20000), 7000);
});
test("hot atom: going critical costs a life and the last player standing wins", function () {
  var g = game(2, 1);
  assertEqual(HotAtom.tick(g, g.fuseEnd - 1), null);
  var ev = HotAtom.tick(g, g.fuseEnd + 1);
  assertEqual([ev.type, ev.player, g.players[0].lives, g.players[0].out], ["critical", 0, 0, true]);
  assert(ev.missed.length > 0 && ev.missed.length <= 3, "shows answers they could have said");
  assertEqual([g.phase, g.winner], ["over", 1]);
});
test("hot atom: after going critical, a new fuse starts with the same player", function () {
  var g = game(3, 2);
  var a = Games.answers(g.category);
  HotAtom.answer(g, ELEMENTS[a[0] - 1].symbol, 500); // P2 now holds it
  HotAtom.tick(g, g.fuseEnd + 10);
  assertEqual([g.phase, g.players[1].lives], ["critical", 1]);
  HotAtom.next(g, 40000);
  assertEqual([g.phase, g.turn, g.used.length], ["playing", 1, 0]);
  assert(g.fuseStart === 40000, "fresh fuse");
});
test("hot atom: eliminated players are skipped; hint shows an unused answer", function () {
  var g = game(3, 1);
  g.players[1].out = true; g.players[1].lives = 0;
  var a = Games.answers(g.category);
  HotAtom.answer(g, ELEMENTS[a[0] - 1].symbol, 500);
  assertEqual(g.turn, 2, "skips player 2");
  var h = HotAtom.hint(g);
  assert(h && ELEMENTS.some(function (e) { return e.symbol === h; }), "hint is a symbol");
  assertEqual(HotAtom.hint(g), null, "one hint per turn");
});
test("hot atom: using every answer is safe and rolls a new category", function () {
  var g = game(2, 2), cat = g.category, a = Games.answers(cat).slice();
  var last;
  a.forEach(function (n, i) { last = HotAtom.answer(g, ELEMENTS[n - 1].symbol, 100 + i); });
  assertEqual(last.exhausted, true);
  assert(g.category !== cat, "new category");
  assertEqual(g.used.length, 0);
});
test("hot atom: solo survival counts answers", function () {
  var g = game(1, 1);
  var a = Games.answers(g.category);
  HotAtom.answer(g, ELEMENTS[a[0] - 1].symbol, 100);
  HotAtom.answer(g, ELEMENTS[a[1] - 1].symbol, 200);
  assertEqual(g.turn, 0, "solo keeps the atom");
  HotAtom.tick(g, g.fuseEnd + 1);
  assertEqual([g.phase, g.players[0].score], ["over", 2]);
});

/* ---------- polish: timer, hints, difficulty, languages ---------- */
test("hunt: time limit scales with the category and ends the round", function () {
  assertEqual(Hunt.duration(6), 90000);
  assertEqual(Hunt.duration(2), 75000, "never less than 75 s");
  assertEqual(Hunt.duration(40), 150000, "never more than 150 s");
  var h = Hunt.create("noble", 0);
  assertEqual(h.endAt, 90000);
  assertEqual(Hunt.timeLeft(h, 30000), 60000);
  assertEqual(Hunt.guess(h, "neon", 1000).type, "found");
  assertEqual(Hunt.tick(h, 89000), null);
  assertEqual(Hunt.tick(h, 90001), "timeup");
  assertEqual(h.done, true);
  assertEqual(Hunt.guess(h, "argon", 91000).type, "done");
});
test("hunt: finishing early earns one point per second left", function () {
  var h = Hunt.create("halogen", 0), last;
  ["F", "Cl", "Br", "I"].forEach(function (s) { Hunt.guess(h, s, 1000); });
  var before = h.score;
  last = Hunt.guess(h, "At", 40000);
  assertEqual(h.done, true);
  assertEqual(last.timeBonus, Math.ceil((h.endAt - 40000) / 1000));
  assertEqual(h.score, before + last.points + last.timeBonus);
});
test("hunt: three hints, and a hinted answer scores half", function () {
  var h = Hunt.create("noble", 0);
  var sym1 = Hunt.hint(h);
  assert(sym1 && ["He", "Ne", "Ar", "Kr", "Xe", "Rn"].indexOf(sym1) >= 0, "hint is an unfound answer");
  Hunt.hint(h); Hunt.hint(h);
  assertEqual([h.hintsLeft, Hunt.hint(h)], [0, null]);
  var r = Hunt.guess(h, sym1, 1000);
  var full = Games.POINTS[Games.rarity(sym(sym1))] + (r.rareFind ? Games.RARE_BONUS : 0);
  assertEqual(r.points, Math.round(full / 2));
});
test("games: difficulty badges", function () {
  assertEqual(Games.difficulty("noble"), "easy");
  assertEqual(Games.difficulty("lanthanide"), "hard");
  Games.CATEGORIES.forEach(function (c) { assert(["easy", "medium", "hard"].indexOf(Games.difficulty(c.id)) >= 0, c.id); });
});
test("games: names in the player's language are accepted and shown", function () {
  Games.setLanguage("fr", { 26: "Fer", 79: "Or", 10: "Néon" });
  try {
    assertEqual([Games.match("fer").symbol, Games.match("OR").symbol, Games.match("neon").symbol, Games.match("iron").symbol], ["Fe", "Au", "Ne", "Fe"]);
    assertEqual(Games.name(26), "Fer");
    assert(/Fer/.test(Games.why("noble", sym("Fe"))), "explanations use the local name");
  } finally { Games.setLanguage("en", {}); }
  Games.setLanguage("zh", { 26: "铁" });
  try { assertEqual(Games.match("铁").symbol, "Fe"); } finally { Games.setLanguage("en", {}); }
});
test("games: every language has every game text key", function () {
  var en = Object.keys(GAME_TEXT.en.ui);
  ["zh", "fr", "es"].forEach(function (l) {
    en.forEach(function (k) {
      if (/^me\./.test(k) && (l === "fr" || l === "es")) return; // My progress: French and Spanish on hold (English shows)
      assert(GAME_TEXT[l].ui[k] != null, l + " is missing " + k);
    });
    Games.CATEGORIES.forEach(function (c) { assert(GAME_TEXT[l].cat[c.id], l + " is missing category " + c.id); });
    Object.keys(GAME_TEXT.en.why).forEach(function (k) { assert(GAME_TEXT[l].why[k], l + " is missing why." + k); });
  });
});

/* ---------- Hot Atom: playing against the computer ---------- */
function botGame(level, seed) {
  return HotAtom.create(["You", "Robo"], 2, Quiz.mulberry32(seed || 3), 0, { turnMs: 15000, bots: { 1: level } });
}
test("bot: plans a real, unused answer it knows, then plays it on time", function () {
  for (var seed = 1; seed <= 15; seed++) {
    var g = botGame("hard", seed), a = Games.answers(g.category);
    HotAtom.answer(g, ELEMENTS[a[0] - 1].symbol, 1000); // you answer; Robo's turn
    assertEqual(g.turn, 1);
    var plan = g.botPlan;
    if (!plan) continue; // a hard bot can rarely blank, that's allowed
    assert(a.indexOf(plan.n) >= 0 && plan.n !== a[0], "valid, unused answer");
    assert(plan.at > 1000 && plan.at < g.fuseEnd, "answers before its countdown ends");
    assertEqual(HotAtom.botMove(g, plan.at - 1), null, "not yet");
    var r = HotAtom.botMove(g, plan.at);
    assertEqual([r.type, r.el.number, g.turn], ["ok", plan.n, 0]);
  }
});
test("bot: an easy robot only knows common elements", function () {
  assertEqual(HotAtom.botKnows("easy", sym("O")), true);
  assertEqual(HotAtom.botKnows("easy", sym("Dy")), false);
  assertEqual(HotAtom.botKnows("normal", sym("Kr")), true);
  assertEqual(HotAtom.botKnows("hard", sym("Dy")), true);
  var g = botGame("easy");
  g.category = "lanthanide"; g.used = []; g.turn = 1;
  HotAtom.planBot(g, 0);
  assertEqual(g.botPlan, null, "no common lanthanides, so it gets stuck");
});
test("bot: humans can't type during the robot's turn", function () {
  var g = botGame("normal"), a = Games.answers(g.category);
  HotAtom.answer(g, ELEMENTS[a[0] - 1].symbol, 1000);
  assertEqual(HotAtom.answer(g, ELEMENTS[a[1] - 1].symbol, 1500).type, "botTurn");
});

/* ---------- Element Hunt: digging down through the layers ---------- */
test("dig: answers sit in layers by rarity, with the rarest at the core", function () {
  var h = Hunt.create("noble", 0);
  var L = Hunt.layers(h);
  assertEqual(L.map(function (l) { return l.key; }), ["surface", "rock", "mantle", "core"]);
  assertEqual(L.map(function (l) { return syms(l.answers); }), [["He", "Ne", "Ar"], ["Kr", "Xe"], [], ["Rn"]]);
  assertEqual(L.map(function (l) { return l.found.length; }), [0, 0, 0, 0]);
});
test("dig: finding deeper answers takes you down, and says so once", function () {
  var h = Hunt.create("noble", 0);
  assertEqual(Hunt.depth(h), null);
  var a = Hunt.guess(h, "neon", 1000);
  assertEqual([a.layer, a.deeper, Hunt.depth(h).key, Hunt.depth(h).km], ["surface", true, "surface", 1]);
  assertEqual(Hunt.guess(h, "helium", 2000).deeper, false, "same layer");
  var k = Hunt.guess(h, "krypton", 3000);
  assertEqual([k.layer, k.deeper, Hunt.depth(h).km], ["rock", true, 35]);
  assertEqual(Hunt.guess(h, "argon", 4000).deeper, false, "going back up isn't deeper");
  var r = Hunt.guess(h, "radon", 5000);
  assertEqual([r.layer, r.deeper, Hunt.depth(h).key, Hunt.depth(h).km], ["core", true, "core", 6371]);
});
test("dig: every language names the layers", function () {
  ["en", "zh", "fr", "es"].forEach(function (l) {
    ["surface", "rock", "mantle", "core"].forEach(function (k) { assert(GAME_TEXT[l].ui["layer." + k], l + " layer." + k); });
  });
});

/* ---------- Deep Dig: 7 questions, rarity stacks up into depth ---------- */
test("deep dig: 7 different daily questions, the same all day", function () {
  var a = Dig.dailyCategories(new Date(2026, 11, 19, 8)), b = Dig.dailyCategories(new Date(2026, 11, 19, 22));
  assertEqual(a.length, 7);
  assertEqual(a, b);
  assertEqual(a.filter(function (x, i) { return a.indexOf(x) === i; }).length, 7, "no repeats");
  assert(JSON.stringify(a) !== JSON.stringify(Dig.dailyCategories(new Date(2026, 11, 20))), "changes the next day");
});
test("deep dig: rarer answers dig deeper and depth stacks up", function () {
  var d = Dig.create(["noble", "halogen", "alkali", "earth", "metalloid", "nonmetal", "gas"], 0);
  var r1 = Dig.answer(d, "neon", 1000);          // common
  assertEqual([r1.type, r1.km, r1.tier, r1.gem], ["ok", 150, "common", false]);
  assertEqual([d.index, d.total], [1, 150]);
  var w = Dig.answer(d, "neon", 2000);           // neon isn't a halogen
  assertEqual([w.type, d.index], ["wrong", 1]);
  var r2 = Dig.answer(d, "astatine", 3000);      // the rarest halogen
  assertEqual([r2.km, r2.gem, r2.tier], [1200 + 620, true, "rare"]);
  assertEqual(d.total, 150 + 1820);
  assertEqual(ELEMENTS[r1.deepest - 1].symbol, "Rn", "shows the deepest possible answer");
});
test("deep dig: each question has a 30 s countdown; time out or skip digs 0 km", function () {
  var d = Dig.create(["noble", "halogen", "alkali", "earth", "metalloid", "nonmetal", "gas"], 0);
  assertEqual(d.endAt, 30000);
  assertEqual(Dig.tick(d, 29999), null);
  assertEqual(Dig.tick(d, 30000), "timeup");
  assertEqual([d.index, d.results[0].km, d.results[0].n, d.endAt], [1, 0, null, 60000]);
  Dig.skip(d, 40000);
  assertEqual([d.index, d.results[1].km, d.endAt], [2, 0, 70000]);
});
test("deep dig: after 7 answers it's done, with an Earth layer for the depth", function () {
  var cats = ["noble", "halogen", "alkali", "earth", "metalloid", "nonmetal", "gas"];
  var d = Dig.create(cats, 0);
  cats.forEach(function (c, i) { Dig.answer(d, ELEMENTS[Games.answers(c)[0] - 1].symbol, 1000 * (i + 1)); });
  assertEqual([d.done, d.results.length], [true, 7]);
  assertEqual(Dig.answer(d, "neon", 9000).type, "done");
  assertEqual([Dig.layerAt(10), Dig.layerAt(1000), Dig.layerAt(4000), Dig.layerAt(6000), Dig.layerAt(9000)],
    ["crust", "mantle", "outerCore", "innerCore", "pastCenter"]);
  assertEqual(Dig.MAX_KM, 12740);
});

/* ---------- more questions: 13 new categories ---------- */
test("new categories have the right answers", function () {
  function s(id) { return syms(Games.answers(id)); }
  assertEqual(s("lowmelt"), ["Na", "K", "Ga", "Rb", "Cs", "Hg"]);
  assertEqual(s("highmelt"), ["Mo", "Ta", "W", "Re", "Os"]);
  assertEqual(s("group14"), ["C", "Si", "Ge", "Sn", "Pb", "Fl"]);
  assertEqual(s("group16"), ["O", "S", "Se", "Te", "Po", "Lv"]);
  assertEqual(s("period2"), ["Li", "Be", "B", "C", "N", "O", "F", "Ne"]);
  assertEqual(Games.answers("first20").length, 20);
  assertEqual(s("color"), ["Cr", "Rb", "Rh", "In", "I", "Cs", "Pr", "Ir", "Tl"]);
  assert(Games.answers("myth").indexOf(90) >= 0 && Games.answers("myth").indexOf(27) >= 0, "Thor and the kobold goblin");
  assert(Games.answers("csymbol").every(function (n) { return ELEMENTS[n - 1].symbol[0] === "C"; }), "C symbols");
  assert(Games.answers("y1700s").indexOf(8) >= 0 && Games.answers("y1700s").indexOf(2) < 0, "oxygen yes, helium no");
  assert(Games.answers("radioactive").indexOf(92) >= 0 && Games.answers("radioactive").indexOf(26) < 0, "uranium yes, iron no");
  assertEqual(Games.CATEGORIES.length, 38);
});
test("new categories explain wrong answers with real facts", function () {
  assert(/1,?538|1538/.test(Games.why("lowmelt", sym("Fe"))), Games.why("lowmelt", sym("Fe")));
  assert(/isn’t a metal/.test(Games.why("lowmelt", sym("N"))), Games.why("lowmelt", sym("N")));
  assert(/period 3/.test(Games.why("period2", sym("Na"))), Games.why("period2", sym("Na")));
  assert(/26/.test(Games.why("first20", sym("Fe"))), Games.why("first20", sym("Fe")));
  assert(/ancient/.test(Games.why("y1700s", sym("Fe"))), Games.why("y1700s", sym("Fe")));
  assert(/1898/.test(Games.why("y1700s", sym("Ne"))), Games.why("y1700s", sym("Ne")));
});
