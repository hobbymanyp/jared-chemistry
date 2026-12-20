/* Shared by the games: categories of elements, answer matching, rarity and the daily pick. */
(function () {
  var ELEMENTS = window.ELEMENTS.slice().sort(function (a, b) { return a.number - b.number; });
  var TXT = window.GAME_TEXT;

  function fill(s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }); }
  function fam(cat) { return function (e) { return e.category === cat; }; }
  function tag(t) { return function (e) { return e.tags.indexOf(t) >= 0; }; }
  function list(nums) { return function (e) { return nums.indexOf(e.number) >= 0; }; }
  /* True when the symbol's letters appear, in order, in the English name (Cl in Chlorine; not Fe in Iron). */
  function inName(symbol, name) {
    var n = name.toLowerCase(), sy = symbol.toLowerCase();
    if (n[0] !== sy[0]) return false;
    return sy.length === 1 || n.indexOf(sy[1], 1) > 0;
  }

  var PLACES = [21, 31, 32, 38, 39, 44, 63, 65, 67, 68, 70, 71, 72, 75, 84, 87, 95, 97, 98, 105, 108, 110, 113, 115, 116, 117];
  var PEOPLE = [62, 64, 96, 99, 100, 101, 102, 103, 104, 106, 107, 109, 111, 112, 114, 118];
  var SPACE = [2, 34, 46, 52, 58, 92, 93, 94];

  /* why: "family" explains the element's real family; other kinds have their own sentence. */
  var CATEGORIES = [
    { id: "alkali", emoji: "💥", title: "alkali metals", test: fam("alkali-metal"), why: "family" },
    { id: "earth", emoji: "🦴", title: "alkaline earth metals", test: fam("alkaline-earth"), why: "family" },
    { id: "transition", emoji: "🔩", title: "transition metals", test: fam("transition-metal"), why: "family" },
    { id: "metalloid", emoji: "💻", title: "metalloids", test: fam("metalloid"), why: "family" },
    { id: "nonmetal", emoji: "🌿", title: "nonmetals", test: fam("nonmetal"), why: "family" },
    { id: "halogen", emoji: "🧪", title: "halogens", test: fam("halogen"), why: "family" },
    { id: "noble", emoji: "😴", title: "noble gases", test: fam("noble-gas"), why: "family" },
    { id: "lanthanide", emoji: "🧲", title: "lanthanides", test: fam("lanthanide"), why: "family" },
    { id: "actinide", emoji: "☢️", title: "actinides", test: fam("actinide"), why: "family" },
    { id: "gas", emoji: "💨", title: "gases at room temperature", test: function (e) { return window.Learn.state(e.number) === "gas"; }, why: "gas" },
    { id: "food", emoji: "🍎", title: "in your food", test: tag("food"), why: "tag" },
    { id: "body", emoji: "💪", title: "in your body", test: tag("body"), why: "tag" },
    { id: "boom", emoji: "💥", title: "things that go boom", test: tag("boom"), why: "tag" },
    { id: "flight", emoji: "✈️", title: "helpers that make things fly", test: tag("flight"), why: "tag" },
    { id: "tech", emoji: "📱", title: "inside your gadgets", test: tag("tech"), why: "tag" },
    { id: "medicine", emoji: "🩺", title: "used by doctors", test: tag("medicine"), why: "tag" },
    { id: "glow", emoji: "✨", title: "things that glow or light up", test: tag("glow"), why: "tag" },
    { id: "money", emoji: "💰", title: "treasure and coins", test: tag("money"), why: "tag" },
    { id: "oneletter", emoji: "🔤", title: "one-letter symbols", test: function (e) { return e.symbol.length === 1; }, why: "oneletter" },
    { id: "mismatch", emoji: "🕵️", title: "symbols that don’t match the English name", test: function (e) { return !inName(e.symbol, e.name); }, why: "mismatch" },
    { id: "place", emoji: "🗺️", title: "named after a place", test: list(PLACES), why: "place" },
    { id: "person", emoji: "🧑‍🔬", title: "named after a person", test: list(PEOPLE), why: "person" },
    { id: "space", emoji: "🪐", title: "named after something in space", test: list(SPACE), why: "space" },
    { id: "ancient", emoji: "🏺", title: "known since ancient times", test: function (e) { return e.year === "Ancient"; }, why: "ancient" },
    { id: "lab", emoji: "🔬", title: "made in labs", test: function (e) { return window.Learn.origin(e) === "lab"; }, why: "lab" }
  ];
  var BY_ID = {};
  CATEGORIES.forEach(function (c) { BY_ID[c.id] = c; });

  var cache = {};
  function answers(id) {
    if (!cache[id]) cache[id] = ELEMENTS.filter(BY_ID[id].test).map(function (e) { return e.number; });
    return cache[id];
  }

  function why(id, el) {
    var c = BY_ID[id];
    return fill(TXT.why[c.why], {
      name: el.name, title: c.title, symbol: el.symbol, year: el.year,
      family: TXT.familyOne[el.category], state: window.Learn.state(el.number)
    });
  }

  /* How well-known an element is: common names score less than rare ones. */
  var COMMON = "H He Li C N O F Ne Na Mg Al Si P S Cl Ar K Ca Ti Fe Ni Cu Zn Ag Sn I Pt Au Hg Pb U Pu Ra".split(" ");
  var UNCOMMON = "Be B Cr Mn Co Ga Ge As Se Br Kr Rb Sr Mo Tc Pd Cd Sb Xe Cs Ba Nd W Os Ir Bi Po Rn Fr Th Np Am Cm Es No".split(" ");
  function rarity(el) {
    if (COMMON.indexOf(el.symbol) >= 0) return "common";
    if (UNCOMMON.indexOf(el.symbol) >= 0) return "uncommon";
    return "rare";
  }
  var POINTS = { common: 10, uncommon: 25, rare: 50 };
  var RANK = { common: 0, uncommon: 1, rare: 2 };
  function rarest(nums) {
    return nums.slice().sort(function (a, b) {
      return RANK[rarity(ELEMENTS[b - 1])] - RANK[rarity(ELEMENTS[a - 1])] || b - a;
    })[0];
  }

  /* Turns what a kid typed into an element: names, symbols, other spellings, small typos. */
  function norm(s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, ""); }
  var NAMES = {}, SYMBOLS = {};
  ELEMENTS.forEach(function (e) { NAMES[norm(e.name)] = e; SYMBOLS[e.symbol.toLowerCase()] = e; });
  var ALSO = { aluminium: 13, caesium: 55, sulphur: 16, wolfram: 74, cesium: 55 };
  function distance(a, b) {
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      for (j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[b.length];
  }
  function match(text) {
    var s = norm(text);
    if (!s) return null;
    if (NAMES[s]) return NAMES[s];
    if (ALSO[s]) return ELEMENTS[ALSO[s] - 1];
    if (s.length <= 2 && SYMBOLS[s]) return SYMBOLS[s];
    if (s.length < 5) return null;
    var limit = s.length >= 9 ? 2 : 1, best = null, bestD = 99, tie = false;
    Object.keys(NAMES).forEach(function (n) {
      var d = distance(s, n);
      if (d < bestD) { bestD = d; best = NAMES[n]; tie = false; } else if (d === bestD) tie = true;
    });
    return bestD <= limit && !tie ? best : null;
  }

  function dailyCategory(date) {
    var key = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
    var h = Math.imul(key ^ (key >>> 7), 2654435761) >>> 0;
    return CATEGORIES[h % CATEGORIES.length].id;
  }

  window.Games = {
    ELEMENTS: ELEMENTS, CATEGORIES: CATEGORIES, categoryById: function (id) { return BY_ID[id]; },
    answers: answers, why: why, rarity: rarity, POINTS: POINTS, RARE_BONUS: 50, rarest: rarest,
    match: match, dailyCategory: dailyCategory
  };
})();
