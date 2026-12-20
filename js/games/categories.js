/* Shared by the games: categories of elements, answer matching, rarity and the daily pick. */
(function () {
  var ELEMENTS = window.ELEMENTS.slice().sort(function (a, b) { return a.number - b.number; });
  var lang = "en", LOCAL = {}, LOCAL_NAMES = {};
  function TX() { return window.GAME_TEXT[lang] || window.GAME_TEXT.en; }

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
    { id: "alkali", emoji: "💥", test: fam("alkali-metal"), why: "family" },
    { id: "earth", emoji: "🦴", test: fam("alkaline-earth"), why: "family" },
    { id: "transition", emoji: "🔩", test: fam("transition-metal"), why: "family" },
    { id: "metalloid", emoji: "💻", test: fam("metalloid"), why: "family" },
    { id: "nonmetal", emoji: "🌿", test: fam("nonmetal"), why: "family" },
    { id: "halogen", emoji: "🧪", test: fam("halogen"), why: "family" },
    { id: "noble", emoji: "😴", test: fam("noble-gas"), why: "family" },
    { id: "lanthanide", emoji: "🧲", test: fam("lanthanide"), why: "family" },
    { id: "actinide", emoji: "☢️", test: fam("actinide"), why: "family" },
    { id: "gas", emoji: "💨", test: function (e) { return window.Learn.state(e.number) === "gas"; }, why: "gas" },
    { id: "food", emoji: "🍎", test: tag("food"), why: "tag" },
    { id: "body", emoji: "💪", test: tag("body"), why: "tag" },
    { id: "boom", emoji: "💥", test: tag("boom"), why: "tag" },
    { id: "flight", emoji: "✈️", test: tag("flight"), why: "tag" },
    { id: "tech", emoji: "📱", test: tag("tech"), why: "tag" },
    { id: "medicine", emoji: "🩺", test: tag("medicine"), why: "tag" },
    { id: "glow", emoji: "✨", test: tag("glow"), why: "tag" },
    { id: "money", emoji: "💰", test: tag("money"), why: "tag" },
    { id: "oneletter", emoji: "🔤", test: function (e) { return e.symbol.length === 1; }, why: "oneletter" },
    { id: "mismatch", emoji: "🕵️", test: function (e) { return !inName(e.symbol, e.name); }, why: "mismatch" },
    { id: "place", emoji: "🗺️", test: list(PLACES), why: "place" },
    { id: "person", emoji: "🧑‍🔬", test: list(PEOPLE), why: "person" },
    { id: "space", emoji: "🪐", test: list(SPACE), why: "space" },
    { id: "ancient", emoji: "🏺", test: function (e) { return e.year === "Ancient"; }, why: "ancient" },
    { id: "lab", emoji: "🔬", test: function (e) { return window.Learn.origin(e) === "lab"; }, why: "lab" }
  ];
  var BY_ID = {};
  CATEGORIES.forEach(function (c) {
    BY_ID[c.id] = c;
    Object.defineProperty(c, "title", { get: function () { return TX().cat[c.id] || window.GAME_TEXT.en.cat[c.id]; } });
  });

  /* Game wording in the current language: GT("hunt.found", {name: "Neon"}). */
  function GT(key, vars) {
    var s = TX().ui[key];
    if (s == null) s = window.GAME_TEXT.en.ui[key];
    return s == null ? key : fill(s, vars || {});
  }
  /* The element's name in the player's language (English if there's no translation). */
  function name(n) { return LOCAL_NAMES[n] || ELEMENTS[n - 1].name; }
  function setLanguage(code, names) {
    lang = window.GAME_TEXT[code] ? code : "en";
    LOCAL = {}; LOCAL_NAMES = {};
    Object.keys(names || {}).forEach(function (n) {
      LOCAL_NAMES[n] = names[n];
      LOCAL[norm(names[n])] = ELEMENTS[n - 1];
    });
  }

  var cache = {};
  function answers(id) {
    if (!cache[id]) cache[id] = ELEMENTS.filter(BY_ID[id].test).map(function (e) { return e.number; });
    return cache[id];
  }

  function why(id, el) {
    var c = BY_ID[id], tx = TX();
    return fill(tx.why[c.why], {
      name: name(el.number), english: el.name, title: c.title, symbol: el.symbol, year: el.year,
      family: tx.familyOne[el.category], state: tx.state[window.Learn.state(el.number)]
    });
  }

  /* Easy, medium or hard, from how well-known the answers are. */
  function difficulty(id) {
    var a = answers(id), sum = 0;
    a.forEach(function (n) { sum += RANK[rarity(ELEMENTS[n - 1])]; });
    var avg = sum / a.length;
    return avg < 0.7 ? "easy" : avg < 1.4 ? "medium" : "hard";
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
  function norm(s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}]/gu, ""); }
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
    if (LOCAL[s]) return LOCAL[s];
    if (NAMES[s]) return NAMES[s];
    if (ALSO[s]) return ELEMENTS[ALSO[s] - 1];
    if (s.length <= 2 && SYMBOLS[s]) return SYMBOLS[s];
    if (s.length < 5 || /[^a-z]/.test(s)) return null;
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
    match: match, dailyCategory: dailyCategory, difficulty: difficulty,
    GT: GT, name: name, setLanguage: setLanguage, lang: function () { return lang; }
  };
})();
