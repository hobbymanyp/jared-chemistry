/* The middle-school chemistry course: loads unit content, swaps in translations, draws formulas, makes
   study cards, keeps unit progress (through PT.store, so Progress syncs it), builds tests and reads
   the page address. No page building here: see js/course-page.js. Needs table.js, progress.js and
   js/course/units.js first. */
(function () {
  "use strict";

  var PASS = 80;                 // a unit test (or the final test) of 80% or more counts as passed
  var FINAL_PER_UNIT = 2;        // the final test takes 2 questions from each unit
  var KEEP = { answer: 1, kind: 1, formula: 1 }; // never translated
  var loaded = {};

  function units() { return window.COURSE_UNITS || []; }
  function meta(id) { return units().filter(function (u) { return u.id === id; })[0] || null; }
  var FILES = ["about"].concat(units().map(function (u) { return u.id; }));
  function T(key, vars) { return window.t ? window.t(key, vars) : key; }
  function lang() { return window.i18n ? window.i18n.lang() : "en"; }
  function finished(l) { return (window.COURSE_LANGS || ["en"]).indexOf(l) >= 0; }

  /* ---------- Loading and translations ---------- */
  function loadLang(l, done) {
    if (loaded[l]) return done(null);
    var i = 0;
    (function next() {
      if (i >= FILES.length) { loaded[l] = true; return done(null); }
      var s = document.createElement("script");
      s.src = "js/course/" + l + "/" + FILES[i++] + ".js?v=" + (window.APP_VERSION || "0");
      s.onload = next;
      s.onerror = function () { done(new Error("Could not load " + s.src)); };
      document.head.appendChild(s);
    })();
  }
  /* English always (every other language falls back to it), then this language if it is finished. */
  function load(l, done) {
    loadLang("en", function (err) {
      if (err || l === "en" || !finished(l)) return done(err);
      loadLang(l, done);
    });
  }
  function ready(l) { return !!loaded.en && (l === "en" || !finished(l) || !!loaded[l]); }

  /* The English record with this language's text laid over it, field by field. */
  function localize(en, tr) {
    if (Array.isArray(en)) {
      var ok = Array.isArray(tr) && tr.length === en.length;
      return en.map(function (v, i) { return localize(v, ok ? tr[i] : undefined); });
    }
    if (en && typeof en === "object") {
      var out = {}, t = tr && typeof tr === "object" ? tr : {};
      Object.keys(en).forEach(function (k) { out[k] = KEEP[k] ? en[k] : localize(en[k], t[k]); });
      return out;
    }
    if (typeof en === "string") return typeof tr === "string" && tr.trim() ? tr : en;
    return en;
  }
  function content(file) {
    var all = window.COURSE_DATA || {}, en = all["en." + file];
    if (!en) return null;
    var l = lang();
    return l === "en" || !finished(l) ? en : localize(en, all[l + "." + file]);
  }
  function unit(id) {
    var m = meta(id), c = m && content(id);
    if (!c) return null;
    var out = { id: id, n: units().indexOf(m) + 1, emoji: m.emoji, ngss: m.ngss, elements: m.elements };
    Object.keys(c).forEach(function (k) { out[k] = c[k]; });
    return out;
  }
  function about() { return content("about"); }

  /* ---------- Formulas: 2H2O → 2H₂O, SO4^2- → SO₄²⁻ ---------- */
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function formulaHtml(text) {
    return esc(text)
      .replace(/([A-Za-z\)])(\d+)/g, "$1<sub>$2</sub>")
      .replace(/\^(\d*)([+-])/g, function (m, n, sign) { return "<sup>" + n + (sign === "-" ? "−" : "+") + "</sup>"; });
  }

  /* ---------- Study cards, made from the unit's content ---------- */
  function cards(id) {
    var u = unit(id), out = [];
    if (!u) return out;
    function add(kind, i, front, back) { out.push({ id: id + "." + kind + (i + 1), kind: kind, unit: id, front: front, back: back }); }
    (u.keys || []).forEach(function (k, i) { add("k", i, k.front, k.back); });
    (u.equations || []).forEach(function (e, i) {
      add("e", i, T("course.cardEquation", { words: e.words }), '<span class="formula">' + formulaHtml(e.formula) + "</span> " + e.note);
    });
    (u.labs || []).forEach(function (l, i) { add("l", i, T("course.cardLab", { title: l.title }), l.result + " " + l.why); });
    (u.mistakes || []).forEach(function (m, i) { add("m", i, T("course.cardMistake", { wrong: m.wrong }), m.right); });
    return out;
  }
  function card(id) {
    return cards(String(id).split(".")[0]).filter(function (c) { return c.id === id; })[0] || null;
  }

  /* ---------- Progress: lessons read, best test scores ---------- */
  function scoreKey(which) { return which === "final" ? "course.final" : "course." + which + ".test"; }
  function markRead(id, i) { var k = "course." + id + ".r" + i; if (!PT.store.get(k, 0)) PT.store.set(k, 1); }
  function saveScore(which, percent) {
    var k = scoreKey(which), p = Math.max(0, Math.min(100, Math.round(percent))), best = PT.store.get(k, null);
    if (best == null || p > best) PT.store.set(k, p);
  }
  function unitProgress(id) {
    var m = meta(id), lessons = m ? m.lessons : 0, read = 0;
    for (var i = 1; i <= lessons; i++) if (PT.store.get("course." + id + ".r" + i, 0)) read++;
    var test = PT.store.get(scoreKey(id), null);
    return { read: read, lessons: lessons, test: test, done: read === lessons && test != null && test >= PASS };
  }
  function summary() {
    var all = units();
    return { done: all.filter(function (u) { return unitProgress(u.id).done; }).length, total: all.length,
      final: PT.store.get("course.final", null) };
  }

  /* ---------- Tests ---------- */
  function shuffle(list, rng) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  /* Questions in a random order, each with its options shuffled; `answer` follows the right option. */
  function quiz(questions, rng) {
    rng = rng || Math.random;
    return shuffle(questions, rng).map(function (q) {
      var order = shuffle(q.options.map(function (o, i) { return i; }), rng);
      return { q: q.q, options: order.map(function (i) { return q.options[i]; }), answer: order.indexOf(q.answer),
        explain: q.explain, table: q.table || null };
    });
  }
  function finalQuestions(rng) {
    rng = rng || Math.random;
    var picked = [];
    units().forEach(function (m) {
      var u = unit(m.id);
      if (u) picked = picked.concat(shuffle(u.questions, rng).slice(0, FINAL_PER_UNIT));
    });
    return quiz(picked, rng);
  }

  /* ---------- The page address: #u7, #u7/test, #final ---------- */
  function route(hash) {
    var h = String(hash || "").replace(/^#/, "");
    if (h === "final") return { view: "final", unit: null };
    var m = /^(u\d{1,2})(\/test)?$/.exec(h);
    if (m && meta(m[1])) return { view: m[2] ? "test" : "unit", unit: m[1] };
    return { view: "home", unit: null };
  }

  /* The ids a review can show: every element card, and course cards whose unit is loaded. */
  function reviewable(ids) {
    return ids.filter(function (id) { return typeof id === "number" || /^\d+$/.test(id) || !!card(id); });
  }

  function unitsFor(n) {
    return units().filter(function (u) { return u.elements.indexOf(n) >= 0; }).map(function (u) { return u.id; });
  }

  window.Course = {
    PASS: PASS, FILES: FILES, load: load, ready: ready, finished: finished, units: units, meta: meta,
    unit: unit, about: about, localize: localize, formulaHtml: formulaHtml, cards: cards, card: card,
    markRead: markRead, saveScore: saveScore, unitProgress: unitProgress, summary: summary,
    quiz: quiz, finalQuestions: finalQuestions, route: route, unitsFor: unitsFor, reviewable: reviewable
  };
})();
