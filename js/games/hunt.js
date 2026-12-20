/* Element Hunt: name as many elements in a category as you can. Rarer answers score more. */
(function () {
  var G = window.Games;
  function create(categoryId) {
    var answers = G.answers(categoryId);
    return { category: categoryId, answers: answers, found: [], score: 0, rare: G.rarest(answers), done: false };
  }
  function guess(state, text) {
    if (state.done) return { type: "done" };
    var el = G.match(text);
    if (!el) return { type: String(text || "").trim() ? "unknown" : "empty" };
    if (state.answers.indexOf(el.number) < 0) return { type: "wrong", el: el, why: G.why(state.category, el) };
    if (state.found.indexOf(el.number) >= 0) return { type: "repeat", el: el };
    state.found.push(el.number);
    var rareFind = el.number === state.rare;
    var points = G.POINTS[G.rarity(el)] + (rareFind ? G.RARE_BONUS : 0);
    state.score += points;
    if (state.found.length === state.answers.length) state.done = true;
    return { type: "found", el: el, points: points, rareFind: rareFind, rarity: G.rarity(el) };
  }
  function reveal(state) {
    state.done = true;
    return { missed: state.answers.filter(function (n) { return state.found.indexOf(n) < 0; }) };
  }
  window.Hunt = { create: create, guess: guess, reveal: reveal };
})();
