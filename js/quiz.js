/* Pure quiz logic: question generators, rounds, scoring sessions, pop-quiz timing. */
(function () {
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pick(list, rng) { return list[Math.floor(rng() * list.length)]; }

  function shuffle(list, rng) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* Picks up to `count` distinct random items from `pool` that pass `ok`. */
  function sample(pool, count, rng, ok) {
    return shuffle(pool.filter(ok), rng).slice(0, count);
  }

  function choiceQuestion(kind, el, prompt, rightLabel, wrongLabels, explain, rng) {
    var options = shuffle([rightLabel].concat(wrongLabels), rng);
    return { type: "choice", kind: kind, prompt: prompt, options: options,
      answerIndex: options.indexOf(rightLabel), explain: explain, element: el.number };
  }

  function trueFalse(kind, el, prompt, isTrue, explain) {
    return { type: "truefalse", kind: kind, prompt: prompt, options: ["True", "False"],
      answerIndex: isTrue ? 0 : 1, explain: explain, element: el.number };
  }

  function symbolTF(el, elements, rng) {
    var isTrue = rng() < 0.5;
    var shown = el.symbol;
    if (!isTrue) {
      var first = el.name[0].toUpperCase();
      // Prefer a believable fake: another symbol starting with the same letter.
      var lookalikes = elements.filter(function (e) { return e.symbol !== el.symbol && e.symbol[0] === first; });
      shown = (lookalikes.length ? pick(lookalikes, rng) : pick(elements.filter(function (e) { return e !== el; }), rng)).symbol;
    }
    return trueFalse("symbol", el, "The chemical symbol for " + el.name + " is " + shown + ".", isTrue,
      el.name + "’s symbol is " + el.symbol + ". " + el.funFact);
  }

  function famousForChoice(el, elements, rng) {
    var wrong = sample(elements, 3, rng, function (e) { return e !== el; }).map(function (e) { return e.name; });
    return choiceQuestion("famous", el, "Which element is famous for this? “" + el.famousFor + "”",
      el.name, wrong, "It’s " + el.name + " (" + el.symbol + "). " + el.funFact, rng);
  }

  var NOT_NAMES = { Known: 1, Team: 1, Laboratory: 1, National: 1, Joint: 1, Institute: 1, Nuclear: 1,
    Research: 1 };
  function nameWords(discoverer) {
    return (discoverer.match(/[A-ZÀ-Ý][\wÀ-ÿ’'-]{3,}/g) || []).filter(function (w) { return !NOT_NAMES[w]; });
  }

  function discovererChoice(el, elements, rng) {
    var words = nameWords(el.discoverer);
    var wrong = sample(elements, 3, rng, function (e) {
      if (e === el || e.discoverer === el.discoverer) return false;
      var theirs = nameWords(e.discoverer);
      return !theirs.some(function (w) { return words.indexOf(w) >= 0; });
    }).map(function (e) { return e.name; });
    return choiceQuestion("discoverer", el,
      "Which element was discovered by " + el.discoverer + " (" + el.year + ")?",
      el.name, wrong, el.discoverer + " found " + el.name + " in " + el.year + ". Prize: " + el.prize, rng);
  }

  function bankTF(item, elements) {
    var el = elements.filter(function (e) { return e.number === item.element; })[0];
    return trueFalse("bank", el, item.statement, item.answer, item.explain);
  }

  /* ---------- Scientist (middle school) questions ---------- */
  function protonsChoice(el, elements, rng) {
    var right = el.number, pool = [];
    for (var d = -6; d <= 6; d++) if (d && right + d >= 1 && right + d <= 118) pool.push(right + d);
    var massNum = Math.round(parseFloat(String(el.mass).replace(/[\[\]]/g, "")));
    var wrong = [];
    if (massNum !== right && massNum <= 300) wrong.push(massNum); // the classic mix-up: mass instead of protons
    shuffle(pool, rng).forEach(function (n) { if (wrong.length < 3 && wrong.indexOf(n) < 0) wrong.push(n); });
    return choiceQuestion("protons", el, "How many protons are in one atom of " + el.name + "?",
      String(right), wrong.map(String),
      el.name + "’s atomic number is " + right + ", so every " + el.name.toLowerCase() + " atom has " + right +
      " protons. The atomic number always equals the number of protons.", rng);
  }

  var STATE_WORDS = { solid: "Solid", liquid: "Liquid", gas: "Gas" };
  function stateChoice(el, elements, rng) {
    var st = window.Learn.state(el.number), options = ["Solid", "Liquid", "Gas"];
    var q = { type: "choice", kind: "state", prompt: "At room temperature, is " + el.name + " a solid, a liquid or a gas?",
      options: options, answerIndex: options.indexOf(STATE_WORDS[st]),
      explain: el.name + " is a " + st + " at room temperature. Only 11 elements are gases and just 2 (mercury and bromine) are liquids.",
      element: el.number };
    return q;
  }

  var METAL_WORDS = { metal: "Metal", nonmetal: "Nonmetal", metalloid: "Metalloid" };
  function metalChoice(el, elements, rng) {
    var mt = window.Learn.metalType(el), options = ["Metal", "Nonmetal", "Metalloid"];
    var why = { metal: "Metals are usually shiny, bendy and great at carrying electricity and heat.",
      nonmetal: "Nonmetals are often gases or dull, brittle solids that don’t carry electricity well.",
      metalloid: "Metalloids are in-between: a bit like metals, a bit like nonmetals. They sit along the ‘staircase’ in the table." }[mt];
    return { type: "choice", kind: "metal", prompt: "Is " + el.name + " a metal, a nonmetal or a metalloid?",
      options: options, answerIndex: options.indexOf(METAL_WORDS[mt]),
      explain: el.name + " is a " + mt + ". " + why, element: el.number };
  }

  function positionChoice(el, elements, rng) {
    var near = elements.filter(function (e) {
      return e !== el && e.group && (e.period === el.period || e.group === el.group);
    });
    var wrong = shuffle(near, rng).slice(0, 3).map(function (e) { return e.name; });
    return choiceQuestion("position", el, "Which element sits in period " + el.period + ", group " + el.group + "?",
      el.name, wrong, "Rows are periods and columns are groups. " + el.name + " is in row (period) " + el.period +
      " and column (group) " + el.group + ". Elements in the same group act alike.", rng);
  }

  function byNumber(elements, n) {
    for (var i = 0; i < elements.length; i++) if (elements[i].number === n) return elements[i];
    return null;
  }

  var PATTERNS = {
    explorer: ["bank", "symbol", "famous", "bank", "discoverer", "bank", "symbol", "famous", "bank", "discoverer"],
    scientist: ["protons", "state", "metal", "position", "discoverer", "protons", "state", "metal", "position", "bank"]
  };

  /* Picks an element for a school question, balancing the answers so "solid" or "metal" isn't always right. */
  function schoolPick(kind, pool, rng) {
    if (kind === "state") {
      pool = pool.filter(function (e) { return window.Learn.state(e.number) !== "unknown"; });
      var st = pick(["solid", "liquid", "gas", "gas"], rng);
      var some = pool.filter(function (e) { return window.Learn.state(e.number) === st; });
      return pick(some.length ? some : pool, rng);
    }
    if (kind === "metal") {
      pool = pool.filter(function (e) { return window.Learn.metalType(e) !== "unknown"; });
      var mt = pick(["metal", "nonmetal", "metalloid"], rng);
      var these = pool.filter(function (e) { return window.Learn.metalType(e) === mt; });
      return pick(these.length ? these : pool, rng);
    }
    if (kind === "position") pool = pool.filter(function (e) { return e.group && e.number <= 86; });
    return pick(pool, rng);
  }

  var SCHOOL = { protons: protonsChoice, state: stateChoice, metal: metalChoice, position: positionChoice };

  function makeRound(elements, bank, rng, size, level) {
    size = size || 10;
    var ROUND_PATTERN = PATTERNS[level] || PATTERNS.explorer;
    var used = {}, questions = [];
    var bankOrder = shuffle(bank, rng), b = 0;
    var discoverable = elements.filter(function (e) { return e.year !== "Ancient"; });
    for (var i = 0; i < size; i++) {
      var kind = ROUND_PATTERN[i % ROUND_PATTERN.length], q = null;
      if (kind === "bank") {
        while (b < bankOrder.length && used[bankOrder[b].element]) b++;
        if (b < bankOrder.length) q = bankTF(bankOrder[b++], elements);
        else kind = "famous";
      }
      if (!q) {
        var pool = (kind === "discoverer" ? discoverable : elements).filter(function (e) { return !used[e.number]; });
        var el = SCHOOL[kind] ? schoolPick(kind, pool, rng) : pick(pool, rng);
        q = SCHOOL[kind] ? SCHOOL[kind](el, elements, rng)
          : kind === "symbol" ? symbolTF(el, elements, rng)
          : kind === "discoverer" ? discovererChoice(el, elements, rng)
          : famousForChoice(el, elements, rng);
      }
      used[q.element] = true;
      questions.push(q);
    }
    return shuffle(questions, rng);
  }

  function popQuestion(number, elements, bank, rng) {
    var el = byNumber(elements, number);
    var mine = bank.filter(function (item) { return item.element === number; });
    var makers = [symbolTF, famousForChoice];
    if (el.year !== "Ancient") makers.push(discovererChoice);
    if (mine.length && rng() < 0.6) return bankTF(pick(mine, rng), elements);
    return pick(makers, rng)(el, elements, rng);
  }

  function check(question, chosenIndex) { return chosenIndex === question.answerIndex; }

  function createSession(questions) {
    return { questions: questions, index: 0, score: 0, streak: 0, bestStreak: 0,
      answered: false, lastCorrect: false, chosen: null };
  }

  function answer(session, chosenIndex) {
    if (session.answered) return { correct: session.lastCorrect, repeat: true };
    var correct = check(session.questions[session.index], chosenIndex);
    session.answered = true;
    session.lastCorrect = correct;
    session.chosen = chosenIndex;
    if (correct) {
      session.score++;
      session.streak++;
      session.bestStreak = Math.max(session.bestStreak, session.streak);
    } else {
      session.streak = 0;
    }
    return { correct: correct, repeat: false };
  }

  function next(session) {
    if (session.index + 1 >= session.questions.length) return false;
    session.index++;
    session.answered = false;
    session.chosen = null;
    return true;
  }

  function shouldPop(s) {
    return !!s.enabled && s.viewedSinceLast >= 5 && !s.drawerOpen && !s.quizOpen && !s.popOpen;
  }

  window.Quiz = {
    mulberry32: mulberry32, shuffle: shuffle,
    symbolTF: symbolTF, famousForChoice: famousForChoice, discovererChoice: discovererChoice, bankTF: bankTF,
    protonsChoice: protonsChoice, stateChoice: stateChoice, metalChoice: metalChoice, positionChoice: positionChoice,
    makeRound: makeRound, popQuestion: popQuestion, check: check,
    createSession: createSession, answer: answer, next: next, shouldPop: shouldPop
  };
})();
