/* Deep Dig: 7 questions a day. Name one element per question; rarer answers dig deeper, and depth stacks up.
   A perfect day (seven rarest answers) reaches about 12,740 km, Earth's full width. */
(function () {
  var G = window.Games;
  var QUESTIONS = 7, PER_QUESTION_MS = 30000;
  var KM = { common: 150, uncommon: 600, rare: 1200 }, GEM_BONUS = 620;
  var MAX_KM = QUESTIONS * (KM.rare + GEM_BONUS);
  var DIFF = { easy: 0, medium: 1, hard: 2 };

  function seeded(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), a | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* Seven different categories, easiest first, from a seed (the date for the daily dig). */
  function pickCategories(rng) {
    var ids = G.CATEGORIES.map(function (c) { return c.id; });
    for (var i = ids.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = ids[i]; ids[i] = ids[j]; ids[j] = t; }
    return ids.slice(0, QUESTIONS).sort(function (a, b) { return DIFF[G.difficulty(a)] - DIFF[G.difficulty(b)]; });
  }
  function dailyCategories(date) {
    return pickCategories(seeded(date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()));
  }
  function randomCategories() { return pickCategories(Math.random); }

  function create(categories, now) {
    return { cats: categories, index: 0, results: [], total: 0, done: false, endAt: now + PER_QUESTION_MS };
  }

  function current(s) { return s.cats[s.index]; }

  function advance(s, now) {
    s.index++;
    if (s.index >= s.cats.length) { s.done = true; s.endAt = null; }
    else s.endAt = now + PER_QUESTION_MS;
  }

  function record(s, result, now) {
    result.category = current(s);
    result.deepest = G.rarest(G.answers(result.category));
    s.results.push(result);
    s.total += result.km;
    advance(s, now);
    return result;
  }

  function answer(s, text, now) {
    if (s.done) return { type: "done" };
    var el = G.match(text);
    if (!el) return { type: String(text || "").trim() ? "unknown" : "empty" };
    var cat = current(s);
    if (G.answers(cat).indexOf(el.number) < 0) return { type: "wrong", el: el, why: G.why(cat, el) };
    var tier = G.rarity(el), gem = el.number === G.rarest(G.answers(cat));
    var r = record(s, { n: el.number, tier: tier, gem: gem, km: KM[tier] + (gem ? GEM_BONUS : 0) }, now);
    r.type = "ok";
    r.el = el;
    return r;
  }

  function skip(s, now) {
    if (s.done) return null;
    return record(s, { n: null, tier: null, gem: false, km: 0 }, now);
  }

  function tick(s, now) {
    if (s.done || now < s.endAt) return null;
    skip(s, now);
    return "timeup";
  }

  function timeLeft(s, now) { return s.done ? 0 : Math.max(0, s.endAt - now); }

  /* Which part of the Earth you've dug down to. */
  function layerAt(km) {
    if (km < 35) return "crust";
    if (km < 2900) return "mantle";
    if (km < 5150) return "outerCore";
    if (km <= 6371) return "innerCore";
    return "pastCenter";
  }

  window.Dig = { QUESTIONS: QUESTIONS, PER_QUESTION_MS: PER_QUESTION_MS, KM: KM, GEM_BONUS: GEM_BONUS, MAX_KM: MAX_KM,
    dailyCategories: dailyCategories, randomCategories: randomCategories, create: create, answer: answer, skip: skip,
    tick: tick, timeLeft: timeLeft, current: current, layerAt: layerAt };
})();
