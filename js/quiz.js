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

  function byNumber(elements, n) {
    for (var i = 0; i < elements.length; i++) if (elements[i].number === n) return elements[i];
    return null;
  }

  var ROUND_PATTERN = ["bank", "symbol", "famous", "bank", "discoverer", "bank", "symbol", "famous", "bank", "discoverer"];

  function makeRound(elements, bank, rng, size) {
    size = size || 10;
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
        var el = pick(pool, rng);
        q = kind === "symbol" ? symbolTF(el, elements, rng)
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
    makeRound: makeRound, popQuestion: popQuestion, check: check,
    createSession: createSession, answer: answer, next: next, shouldPop: shouldPop
  };
})();
