/* Hot Atom: name an element in the category and pass the atom before your countdown runs out.
   Each turn gets a visible countdown (15 s by default). Players can be people or computer robots. */
(function () {
  var G = window.Games;
  var ELIGIBLE = G.CATEGORIES.filter(function (c) { return G.answers(c.id).length >= 8; }).map(function (c) { return c.id; });

  /* What a robot knows, how often it blanks, and how fast it answers (fractions of the turn). */
  var BOT = {
    easy: { knows: ["common"], blank: 0.25, from: 0.35, to: 0.75 },
    normal: { knows: ["common", "uncommon"], blank: 0.1, from: 0.25, to: 0.6 },
    hard: { knows: ["common", "uncommon", "rare"], blank: 0.03, from: 0.15, to: 0.4 }
  };
  function botKnows(level, el) { return BOT[level].knows.indexOf(G.rarity(el)) >= 0; }

  function pick(list, rng) { return list[Math.floor(rng() * list.length)]; }

  function startTurn(s, now) {
    s.fuseStart = now;
    s.fuseEnd = now + s.turnMs;
    s.hintUsed = false;
    planBot(s, now);
  }

  function newCategory(s, now) {
    var options = ELIGIBLE.filter(function (id) { return id !== s.category; });
    s.category = pick(options, s.rng);
    s.used = [];
    s.phase = "playing";
    startTurn(s, now);
  }

  /* opts: { turnMs: 15000, bots: { playerIndex: "easy" | "normal" | "hard" } } */
  function create(names, lives, rng, now, opts) {
    opts = opts || {};
    var bots = opts.bots || {};
    var s = { players: names.map(function (n, i) { return { name: n, lives: lives, score: 0, out: false, bot: bots[i] || null }; }),
      turn: 0, rng: rng, category: null, winner: null, turnMs: opts.turnMs || 15000, botPlan: null };
    newCategory(s, now);
    return s;
  }

  function unused(s) { return G.answers(s.category).filter(function (n) { return s.used.indexOf(n) < 0; }); }

  /* When it's a robot's turn, decide now what it will say and when (or that it gets stuck). */
  function planBot(s, now) {
    var p = s.players[s.turn];
    s.botPlan = null;
    if (!p || !p.bot || s.phase !== "playing") return;
    var cfg = BOT[p.bot];
    var known = unused(s).filter(function (n) { return botKnows(p.bot, G.ELEMENTS[n - 1]); });
    if (!known.length || s.rng() < cfg.blank) return;
    var delay = Math.round(s.turnMs * (cfg.from + s.rng() * (cfg.to - cfg.from)));
    s.botPlan = { n: pick(known, s.rng), at: now + delay };
  }

  function alive(s) { return s.players.filter(function (p) { return !p.out; }); }

  function advance(s) {
    if (s.players.length === 1) return;
    for (var k = 1; k <= s.players.length; k++) {
      var i = (s.turn + k) % s.players.length;
      if (!s.players[i].out) { s.turn = i; break; }
    }
  }

  function play(s, el, now) {
    if (G.answers(s.category).indexOf(el.number) < 0) return { type: "wrong", el: el, why: G.why(s.category, el) };
    if (s.used.indexOf(el.number) >= 0) return { type: "used", el: el };
    s.used.push(el.number);
    s.players[s.turn].score++;
    advance(s);
    if (s.used.length === G.answers(s.category).length) {
      newCategory(s, now);
      return { type: "ok", el: el, exhausted: true };
    }
    startTurn(s, now);
    return { type: "ok", el: el };
  }

  /* A person's answer. Ignored while it's a robot's turn. */
  function answer(s, text, now) {
    if (s.phase !== "playing") return { type: "paused" };
    if (s.players[s.turn].bot) return { type: "botTurn" };
    var el = G.match(text);
    if (!el) return { type: String(text || "").trim() ? "unknown" : "empty" };
    return play(s, el, now);
  }

  /* Call often: when a robot's planned moment comes, it answers. */
  function botMove(s, now) {
    if (s.phase !== "playing" || !s.botPlan || now < s.botPlan.at) return null;
    var el = G.ELEMENTS[s.botPlan.n - 1], who = s.turn;
    s.botPlan = null;
    var r = play(s, el, now);
    r.player = who;
    return r;
  }

  function timeLeft(s, now) { return Math.max(0, s.fuseEnd - now); }

  function tick(s, now) {
    if (s.phase !== "playing" || now < s.fuseEnd) return null;
    var p = s.players[s.turn];
    p.lives--;
    if (p.lives <= 0) p.out = true;
    var left = unused(s).slice(), missed = [];
    while (left.length && missed.length < 3) missed.push(left.splice(Math.floor(s.rng() * left.length), 1)[0]);
    s.phase = "critical";
    s.botPlan = null;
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
    newCategory(s, now);
  }

  function hint(s) {
    if (s.hintUsed || s.phase !== "playing" || s.players[s.turn].bot) return null;
    var left = unused(s);
    if (!left.length) return null;
    s.hintUsed = true;
    return G.ELEMENTS[pick(left, s.rng) - 1].symbol;
  }

  window.HotAtom = { create: create, answer: answer, tick: tick, next: next, hint: hint, timeLeft: timeLeft,
    botMove: botMove, planBot: planBot, botKnows: botKnows, unused: unused };
})();
