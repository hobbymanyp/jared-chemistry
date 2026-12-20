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
test("hot atom: fuse is hidden and 15-35 seconds; categories have 8+ answers", function () {
  for (var s = 1; s <= 30; s++) {
    var g = game(2, 2, s), len = g.fuseEnd - g.fuseStart;
    assert(len >= 15000 && len <= 35000, "fuse " + len);
    assert(Games.answers(g.category).length >= 8, g.category);
  }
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
test("hot atom: passing keeps the fuse but never leaves less than 6 seconds", function () {
  var g = game(2, 2);
  var end = g.fuseEnd, a = Games.answers(g.category);
  HotAtom.answer(g, ELEMENTS[a[0] - 1].symbol, 1000);
  assertEqual(g.fuseEnd, end, "fuse carries over");
  HotAtom.answer(g, ELEMENTS[a[1] - 1].symbol, end - 2000);
  assertEqual(g.fuseEnd, end - 2000 + 6000, "6 second floor");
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
