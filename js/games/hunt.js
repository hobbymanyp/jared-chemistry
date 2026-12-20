/* Element Hunt: name as many elements in a category as you can before time runs out.
   Rarer answers score more; finishing early earns a time bonus; hints halve that answer's points. */
(function () {
  var G = window.Games;
  var HINTS = 3;

  /* 60 s plus 5 s per answer, kept between 75 s and 150 s. */
  function duration(count) { return Math.min(150, Math.max(75, 60 + 5 * count)) * 1000; }

  /* `now` (ms) turns the timer on; leave it out for an untimed hunt. */
  function create(categoryId, now) {
    var answers = G.answers(categoryId);
    return { category: categoryId, answers: answers, found: [], score: 0, rare: G.rarest(answers), done: false,
      endAt: now == null ? null : now + duration(answers.length), hinted: [], hintsLeft: HINTS };
  }

  function timeLeft(state, now) { return state.endAt == null ? Infinity : Math.max(0, state.endAt - now); }

  function tick(state, now) {
    if (state.done || state.endAt == null || now < state.endAt) return null;
    state.done = true;
    return "timeup";
  }

  function guess(state, text, now) {
    if (state.done || (now != null && tick(state, now))) return { type: "done" };
    var el = G.match(text);
    if (!el) return { type: String(text || "").trim() ? "unknown" : "empty" };
    if (state.answers.indexOf(el.number) < 0) return { type: "wrong", el: el, why: G.why(state.category, el) };
    if (state.found.indexOf(el.number) >= 0) return { type: "repeat", el: el };
    state.found.push(el.number);
    var rareFind = el.number === state.rare;
    var points = G.POINTS[G.rarity(el)] + (rareFind ? G.RARE_BONUS : 0);
    if (state.hinted.indexOf(el.number) >= 0) points = Math.round(points / 2);
    state.score += points;
    var timeBonus = 0;
    if (state.found.length === state.answers.length) {
      state.done = true;
      if (state.endAt != null && now != null) timeBonus = Math.ceil(timeLeft(state, now) / 1000);
      state.score += timeBonus;
    }
    return { type: "found", el: el, points: points, rareFind: rareFind, rarity: G.rarity(el), timeBonus: timeBonus };
  }

  function hint(state) {
    if (state.done || state.hintsLeft <= 0) return null;
    var left = state.answers.filter(function (n) { return state.found.indexOf(n) < 0 && state.hinted.indexOf(n) < 0; });
    if (!left.length) return null;
    var n = left[Math.floor(Math.random() * left.length)];
    state.hinted.push(n);
    state.hintsLeft--;
    return G.ELEMENTS[n - 1].symbol;
  }

  function reveal(state) {
    state.done = true;
    return { missed: state.answers.filter(function (n) { return state.found.indexOf(n) < 0; }) };
  }

  window.Hunt = { create: create, guess: guess, reveal: reveal, tick: tick, hint: hint, timeLeft: timeLeft, duration: duration };
})();
