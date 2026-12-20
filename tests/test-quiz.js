function round(seed) { return Quiz.makeRound(ELEMENTS, QUIZ_BANK, Quiz.mulberry32(seed), 10); }

test("round has 10 well-formed questions", function () {
  for (var seed = 1; seed <= 30; seed++) {
    var qs = round(seed);
    assertEqual(qs.length, 10, "seed " + seed);
    qs.forEach(function (q) {
      assert(q.prompt && q.explain, "prompt and explain present");
      assert(q.element >= 1 && q.element <= 118, "element in range");
      if (q.type === "truefalse") assertEqual(q.options, ["True", "False"]);
      else {
        assertEqual(q.type, "choice");
        assertEqual(q.options.length, 4, "4 options");
        var uniq = q.options.filter(function (o, i) { return q.options.indexOf(o) === i; });
        assertEqual(uniq.length, 4, "options distinct: " + q.options);
      }
      assert(q.answerIndex >= 0 && q.answerIndex < q.options.length, "answer among options");
    });
  }
});
test("round mixes question kinds and doesn't repeat elements", function () {
  var qs = round(7), kinds = {};
  qs.forEach(function (q) { kinds[q.kind] = (kinds[q.kind] || 0) + 1; });
  assert(kinds.bank === 4 && kinds.symbol === 2 && kinds.famous === 3 && kinds.discoverer === 1, JSON.stringify(kinds));
  var els = qs.map(function (q) { return q.element; });
  assertEqual(els.filter(function (e, i) { return els.indexOf(e) === i; }).length, 10);
});
test("same seed gives same round; different seeds differ", function () {
  assertEqual(JSON.stringify(round(42)), JSON.stringify(round(42)));
  assert(JSON.stringify(round(42)) !== JSON.stringify(round(43)), "seeds differ");
});
test("check is true only for the answer", function () {
  round(3).forEach(function (q) {
    q.options.forEach(function (_, i) { assertEqual(Quiz.check(q, i), i === q.answerIndex); });
  });
});
test("discoverer distractors were found by someone else", function () {
  for (var seed = 1; seed <= 40; seed++) {
    var rng = Quiz.mulberry32(seed);
    var target = ELEMENTS[Math.floor(rng() * ELEMENTS.length)];
    if (target.year === "Ancient") continue;
    var q = Quiz.discovererChoice(target, ELEMENTS, rng);
    q.options.forEach(function (name, i) {
      if (i === q.answerIndex) return;
      var other = ELEMENTS.filter(function (e) { return e.name === name; })[0];
      assert(other.discoverer !== target.discoverer, name + " shares discoverer with " + target.name);
    });
  }
});
test("answer twice counts once", function () {
  var qs = round(5), s = Quiz.createSession(qs);
  var first = Quiz.answer(s, qs[0].answerIndex);
  var again = Quiz.answer(s, qs[0].answerIndex);
  assertEqual(first, { correct: true, repeat: false });
  assertEqual(again.repeat, true);
  assertEqual(s.score, 1);
  assertEqual(s.streak, 1);
});
test("streak resets on a wrong answer; best streak is kept", function () {
  var qs = round(6), s = Quiz.createSession(qs);
  Quiz.answer(s, qs[0].answerIndex); Quiz.next(s);
  Quiz.answer(s, qs[1].answerIndex); Quiz.next(s);
  Quiz.answer(s, (qs[2].answerIndex + 1) % qs[2].options.length);
  assertEqual([s.score, s.streak, s.bestStreak], [2, 0, 2]);
});
test("next returns false after the last question", function () {
  var qs = round(8), s = Quiz.createSession(qs), steps = 0;
  while (Quiz.next(s)) steps++;
  assertEqual(steps, 9);
  assertEqual(s.index, 9);
});
test("shouldPop waits for the right moment", function () {
  var base = { enabled: true, viewedSinceLast: 5, drawerOpen: false, quizOpen: false, popOpen: false };
  function w(k, v) { var o = JSON.parse(JSON.stringify(base)); o[k] = v; return o; }
  assertEqual(Quiz.shouldPop(base), true);
  assertEqual(Quiz.shouldPop(w("enabled", false)), false);
  assertEqual(Quiz.shouldPop(w("viewedSinceLast", 4)), false);
  assertEqual(Quiz.shouldPop(w("drawerOpen", true)), false);
  assertEqual(Quiz.shouldPop(w("quizOpen", true)), false);
  assertEqual(Quiz.shouldPop(w("popOpen", true)), false);
});
test("popQuestion is about the requested element", function () {
  for (var seed = 1; seed <= 10; seed++) {
    var q = Quiz.popQuestion(79, ELEMENTS, QUIZ_BANK, Quiz.mulberry32(seed));
    assertEqual(q.element, 79);
    var text = q.prompt + " " + q.options.join(" ") + " " + q.explain;
    assert(/gold|\bAu\b/i.test(text), "mentions gold: " + text);
  }
  var q118 = Quiz.popQuestion(118, ELEMENTS, QUIZ_BANK, Quiz.mulberry32(1));
  assertEqual(q118.element, 118);
});
