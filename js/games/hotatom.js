/* Hot Atom: pass the atom by naming an element in the category before its hidden fuse runs out. */
(function () {
  var G = window.Games;
  var FLOOR = 6000, MIN = 15000, SPAN = 20000;
  var ELIGIBLE = G.CATEGORIES.filter(function (c) { return G.answers(c.id).length >= 8; }).map(function (c) { return c.id; });

  function pick(list, rng) { return list[Math.floor(rng() * list.length)]; }

  function startFuse(s, now) {
    var options = ELIGIBLE.filter(function (id) { return id !== s.category; });
    s.category = pick(options, s.rng);
    s.used = [];
    s.fuseStart = now;
    s.fuseEnd = now + MIN + Math.round(s.rng() * SPAN);
    s.hintUsed = false;
    s.phase = "playing";
  }

  function create(names, lives, rng, now) {
    var s = { players: names.map(function (n) { return { name: n, lives: lives, score: 0, out: false }; }),
      turn: 0, rng: rng, category: null, winner: null };
    startFuse(s, now);
    return s;
  }

  function alive(s) { return s.players.filter(function (p) { return !p.out; }); }

  function advance(s) {
    if (s.players.length === 1) return;
    for (var k = 1; k <= s.players.length; k++) {
      var i = (s.turn + k) % s.players.length;
      if (!s.players[i].out) { s.turn = i; break; }
    }
    s.hintUsed = false;
  }

  function answer(s, text, now) {
    if (s.phase !== "playing") return { type: "paused" };
    var el = G.match(text);
    if (!el) return { type: String(text || "").trim() ? "unknown" : "empty" };
    if (G.answers(s.category).indexOf(el.number) < 0) return { type: "wrong", el: el, why: G.why(s.category, el) };
    if (s.used.indexOf(el.number) >= 0) return { type: "used", el: el };
    s.used.push(el.number);
    s.players[s.turn].score++;
    advance(s);
    if (s.used.length === G.answers(s.category).length) {
      startFuse(s, now);
      return { type: "ok", el: el, exhausted: true };
    }
    if (s.fuseEnd - now < FLOOR) s.fuseEnd = now + FLOOR;
    return { type: "ok", el: el };
  }

  function unused(s) { return G.answers(s.category).filter(function (n) { return s.used.indexOf(n) < 0; }); }

  function tick(s, now) {
    if (s.phase !== "playing" || now < s.fuseEnd) return null;
    var p = s.players[s.turn];
    p.lives--;
    if (p.lives <= 0) p.out = true;
    var left = unused(s).slice(), missed = [];
    while (left.length && missed.length < 3) missed.push(left.splice(Math.floor(s.rng() * left.length), 1)[0]);
    s.phase = "critical";
    var still = alive(s);
    if (s.players.length === 1 ? p.out : still.length <= 1) {
      s.phase = "over";
      s.winner = s.players.length === 1 ? null : s.players.indexOf(still[0]);
    }
    return { type: "critical", player: s.turn, missed: missed, out: p.out };
  }

  function next(s, now) {
    if (s.phase !== "critical") return;
    if (s.players[s.turn].out) advance(s);
    startFuse(s, now);
  }

  function hint(s) {
    if (s.hintUsed || s.phase !== "playing") return null;
    var left = unused(s);
    if (!left.length) return null;
    s.hintUsed = true;
    return G.ELEMENTS[pick(left, s.rng) - 1].symbol;
  }

  window.HotAtom = { create: create, answer: answer, tick: tick, next: next, hint: hint, FLOOR: FLOOR };
})();
