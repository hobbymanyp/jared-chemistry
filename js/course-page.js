/* The course page (course.html): course home, one unit, and the unit and final tests.
   The address picks the view: #u7 is unit 7, #u7/test its test, #final the final test, anything else the home.
   Course text is trusted HTML from js/course/ (only <b> <i> <sub> <sup>, checked by tests/check_data.py);
   interface text comes from t() and is escaped. */
(function () {
  "use strict";

  var KEYS = ["course.title", "course.tagline", "course.back", "course.footer", "course.howTitle", "course.progress",
    "course.review", "course.reviewOne", "course.units", "course.unitN", "course.unitDone", "course.statusRead",
    "course.statusTest", "course.statusNew", "course.mapTitle", "course.mapRoot", "course.planTitle", "course.testsTitle",
    "course.finalTitle", "course.finalAbout", "course.finalStart", "course.finalBest", "course.finalReady",
    "course.loading", "course.loadFailed", "course.notYet", "course.allUnits", "course.ngss", "course.elementsTitle",
    "course.lessons", "course.read", "course.mustKnow", "course.equations", "course.labs", "course.labHome",
    "course.labClass", "course.safety", "course.materials", "course.steps", "course.labResult", "course.labWhy",
    "course.mistakes", "course.mistakeWrong", "course.mistakeRight", "course.cards", "course.cardsHint",
    "course.cardFlip", "course.inReview", "course.mindMap", "course.test", "course.testAbout", "course.testStart",
    "course.testBest", "course.prev", "course.next", "course.testTitle", "course.qCount", "course.right",
    "course.wrong", "course.nextQ", "course.seeScore", "course.score", "course.passed", "course.notPassed",
    "course.finalPassed", "course.finalNotPassed", "course.retry", "course.backUnit", "course.backHome",
    "course.cardEquation", "course.cardLab", "course.cardMistake", "lang.label", "maker"];
  window.CoursePage = { KEYS: KEYS };

  var page = document.getElementById("coursePage");
  if (!page) return;

  var $ = function (id) { return document.getElementById(id); };
  var lang = "en", byN = {}, quiz = null;
  var SHORT = { en: "EN", zh: "中", es: "ES", fr: "FR" };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function T(key, vars) { return esc(t(key, vars)); }
  function unitTitle(id) { return T("unit." + id); }
  function link(href) { return href + (href.indexOf("?") >= 0 ? "&" : "?") + "lang=" + lang; }

  /* ---------- Language ---------- */
  function applyText() {
    document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang;
    document.querySelectorAll("[data-ct]").forEach(function (n) { n.textContent = t(n.dataset.ct); });
    document.title = t("course.title") + " · " + t("title");
    $("courseFooter").textContent = t("course.footer", { maker: t("maker") });
    $("backLink").href = link("index.html");
    var l = i18n.LANGS.filter(function (x) { return x.code === lang; })[0];
    $("langFull").textContent = l.label;
    $("langShort").textContent = SHORT[lang];
    $("notYet").textContent = t("course.notYet");
    $("notYet").hidden = Course.finished(lang);
  }
  function setupLanguages() {
    var sel = $("lang");
    i18n.LANGS.forEach(function (l) {
      var o = document.createElement("option");
      o.value = l.code;
      o.textContent = l.label;
      sel.appendChild(o);
    });
    sel.value = lang;
    sel.addEventListener("change", function () {
      PT.store.set("lang", sel.value);
      location.href = "course.html?lang=" + sel.value + location.hash;
    });
  }

  /* ---------- Pieces ---------- */
  function bar(done, total) {
    var pct = total ? Math.round(done / total * 100) : 0;
    return '<span class="c-bar" aria-hidden="true"><span style="width:' + pct + '%"></span></span>';
  }
  function list(items, tag) {
    return "<" + (tag || "ul") + ">" + items.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</" + (tag || "ul") + ">";
  }
  function body(blocks) {
    return blocks.map(function (b) { return typeof b === "string" ? "<p>" + b + "</p>" : list(b); }).join("");
  }
  /* A mind map: the root, its branches as boxes, and each branch's leaves as chips. */
  function mindMap(root, branches) {
    return '<div class="c-map"><p class="c-map-root">' + root + '</p><div class="c-map-branches">' +
      branches.map(function (b) {
        return '<div class="c-map-branch"><p class="c-map-label">' + b.label + "</p>" +
          (b.children && b.children.length ? '<ul class="c-map-leaves">' + b.children.map(function (c) { return "<li>" + c.label + "</li>"; }).join("") + "</ul>" : "") +
          "</div>";
      }).join("") + "</div></div>";
  }
  function statusText(p) {
    if (p.done) return T("course.unitDone");
    if (!p.read && p.test == null) return T("course.statusNew");
    var parts = [T("course.statusRead", { read: p.read, lessons: p.lessons })];
    if (p.test != null) parts.push(T("course.statusTest", { score: p.test }));
    return parts.join(lang === "zh" ? "，" : ", ");
  }
  function reviewChip() {
    var n = Progress.stats().due;
    if (!n) return "";
    return '<a class="btn primary c-review" href="' + link("index.html?review=1") + '">' +
      (n === 1 ? T("course.reviewOne") : T("course.review", { n: n })) + "</a>";
  }

  /* ---------- Home ---------- */
  function home() {
    var about = Course.about(), sum = Course.summary();
    var units = Course.units().map(function (m, i) {
      var p = Course.unitProgress(m.id);
      return '<a class="c-unit' + (p.done ? " is-done" : "") + '" href="#' + m.id + '"><span class="c-unit-emoji" aria-hidden="true">' + m.emoji +
        '</span><span class="c-unit-n">' + T("course.unitN", { n: i + 1 }) + '</span><span class="c-unit-title">' + unitTitle(m.id) +
        '</span><span class="c-unit-status">' + statusText(p) + "</span>" + bar(p.read + (p.test != null && p.test >= Course.PASS ? 1 : 0), p.lessons + 1) + "</a>";
    }).join("");
    var map = mindMap(T("course.mapRoot"), Course.units().map(function (m, i) {
      var u = Course.unit(m.id);
      return { label: m.emoji + " " + T("course.unitN", { n: i + 1 }) + ": " + unitTitle(m.id), children: u ? u.map.children : [] };
    }));
    var finalBest = sum.final == null ? "" : '<p class="c-best">' + T("course.finalBest", { score: sum.final }) +
      (sum.final >= Course.PASS ? ' <span class="c-ready">' + T("course.finalReady") + "</span>" : "") + "</p>";
    return '<section class="c-panel c-intro"><h2>' + T("course.howTitle") + "</h2>" + body(about.intro) +
      '<p class="c-progress"><b>' + T("course.progress", { done: sum.done, total: sum.total }) + "</b></p>" + bar(sum.done, sum.total) +
      reviewChip() + "</section>" +
      '<h2 class="c-h">' + T("course.units") + '</h2><div class="c-units">' + units + "</div>" +
      '<section class="c-panel c-final"><h2>' + T("course.finalTitle") + "</h2><p>" + T("course.finalAbout") + "</p>" + finalBest +
      '<a class="btn primary" href="#final">' + T("course.finalStart") + "</a></section>" +
      '<h2 class="c-h">' + T("course.mapTitle") + "</h2>" + map +
      '<section class="c-panel"><h2>' + T("course.planTitle") + "</h2>" + list(about.plan) + "</section>" +
      '<section class="c-panel"><h2>' + T("course.testsTitle") + "</h2>" + body(about.tests) + "</section>";
  }

  /* ---------- One unit ---------- */
  function unitView(id) {
    var u = Course.unit(id), metas = Course.units(), i = u.n - 1;
    var chips = u.elements.map(function (n) {
      var e = byN[n];
      return '<a class="c-el" href="' + link("index.html?el=" + n) + '"><b>' + esc(e.symbol) + "</b> " + esc(e.name) + "</a>";
    }).join("");
    var lessons = u.lessons.map(function (l, k) {
      var read = PT.store.get("course." + id + ".r" + (k + 1), 0);
      return '<details class="c-lesson" data-lesson="' + (k + 1) + '"><summary><span>' + l.title + '</span><span class="c-read"' + (read ? "" : " hidden") + ">" +
        T("course.read") + "</span></summary>" + body(l.body) + "</details>";
    }).join("");
    var keys = '<ol class="c-keys">' + u.keys.map(function (k) { return "<li><b>" + k.front + "</b> " + k.back + "</li>"; }).join("") + "</ol>";
    var eqs = u.equations.map(function (e) {
      return '<div class="c-eq"><p class="c-eq-words">' + e.words + '</p><p class="formula">' + Course.formulaHtml(e.formula) + '</p><p class="c-eq-note">' + e.note + "</p></div>";
    }).join("");
    var labs = u.labs.map(function (l) {
      return '<article class="c-lab"><p class="c-badge ' + l.kind + '">' + T(l.kind === "home" ? "course.labHome" : "course.labClass") + "</p><h4>" + l.title + "</h4>" +
        '<p class="c-safety"><b>' + T("course.safety") + ":</b> " + l.safety + "</p><h5>" + T("course.materials") + "</h5>" + list(l.materials) +
        "<h5>" + T("course.steps") + "</h5>" + list(l.steps, "ol") +
        '<details class="c-result"><summary>' + T("course.labResult") + "</summary><p>" + l.result + "</p><p><b>" + T("course.labWhy") + ":</b> " + l.why + "</p></details></article>";
    }).join("");
    var mistakes = u.mistakes.map(function (m) {
      return '<div class="c-mistake"><p class="c-wrong"><span aria-hidden="true">✗</span> <b>' + T("course.mistakeWrong") + ":</b> " + m.wrong +
        '</p><p class="c-right"><span aria-hidden="true">✓</span> <b>' + T("course.mistakeRight") + ":</b> " + m.right + "</p></div>";
    }).join("");
    var cards = Course.cards(id).map(function (c) {
      var known = !!Progress.card(c.id);
      return '<button type="button" class="c-card' + (known ? " is-known" : "") + '" data-card="' + c.id + '" aria-pressed="false">' +
        '<span class="c-card-front"><span>' + c.front + '</span><small>' + T("course.cardFlip") + "</small></span>" +
        '<span class="c-card-back">' + c.back + "</span>" +
        '<span class="c-card-tag"' + (known ? "" : " hidden") + ">" + T("course.inReview") + "</span></button>";
    }).join("");
    var p = Course.unitProgress(id);
    var nav = (i > 0 ? '<a class="btn ghost" href="#' + metas[i - 1].id + '">' + T("course.prev", { n: i }) + "</a>" : "<span></span>") +
      (i < metas.length - 1 ? '<a class="btn ghost" href="#' + metas[i + 1].id + '">' + T("course.next", { n: i + 2 }) + "</a>" : "");
    return '<a class="back-link" href="#">' + T("course.allUnits") + "</a>" +
      '<header class="c-unit-head"><span class="c-unit-emoji big" aria-hidden="true">' + u.emoji + '</span><div><p class="c-kicker">' + T("course.unitN", { n: u.n }) +
      "</p><h2>" + unitTitle(id) + '</h2><p class="c-ngss">' + T("course.ngss", { codes: u.ngss.join(", ") }) + "</p></div></header>" +
      (chips ? '<section class="c-section"><h3>' + T("course.elementsTitle") + '</h3><div class="c-els">' + chips + "</div></section>" : "") +
      '<section class="c-section"><h3>' + T("course.lessons") + "</h3>" + lessons + "</section>" +
      '<section class="c-section c-paper"><h3>' + T("course.mustKnow") + "</h3>" + keys + "</section>" +
      (eqs ? '<section class="c-section"><h3>' + T("course.equations") + '</h3><div class="c-eqs">' + eqs + "</div></section>" : "") +
      '<section class="c-section"><h3>' + T("course.labs") + '</h3><div class="c-labs">' + labs + "</div></section>" +
      '<section class="c-section"><h3>' + T("course.mistakes") + '</h3><div class="c-mistakes">' + mistakes + "</div></section>" +
      '<section class="c-section"><h3>' + T("course.cards") + '</h3><p class="c-hint">' + T("course.cardsHint") + '</p><div class="c-cards">' + cards + "</div></section>" +
      '<section class="c-section"><h3>' + T("course.mindMap") + "</h3>" + mindMap(u.map.label, u.map.children) + "</section>" +
      '<section class="c-panel c-final"><h2>' + T("course.test") + "</h2><p>" + T("course.testAbout") + "</p>" +
      (p.test != null ? '<p class="c-best">' + T("course.testBest", { score: p.test }) + "</p>" : "") +
      '<a class="btn primary" href="#' + id + '/test">' + T("course.testStart") + "</a></section>" +
      '<nav class="c-nav">' + nav + "</nav>";
  }
  function wireUnit(id) {
    page.querySelectorAll(".c-lesson").forEach(function (d) {
      d.addEventListener("toggle", function () {
        if (!d.open) return;
        Course.markRead(id, +d.dataset.lesson);
        d.querySelector(".c-read").hidden = false;
      });
    });
    page.querySelectorAll(".c-card").forEach(function (b) {
      b.addEventListener("click", function () {
        var flipped = !b.classList.contains("is-flipped");
        b.classList.toggle("is-flipped", flipped);
        b.setAttribute("aria-pressed", String(flipped));
        if (flipped && !Progress.card(b.dataset.card)) {
          Progress.see(b.dataset.card);
          b.classList.add("is-known");
          b.querySelector(".c-card-tag").hidden = false;
        }
      });
    });
  }

  /* ---------- Tests ---------- */
  function startTest(unitId) {
    var qs = unitId ? Course.quiz(Course.unit(unitId).questions) : Course.finalQuestions();
    quiz = { unit: unitId, qs: qs, i: 0, right: 0, answered: false };
  }
  function testView() {
    var q = quiz.qs[quiz.i], total = quiz.qs.length;
    var title = quiz.unit ? T("course.testTitle", { n: Course.unit(quiz.unit).n }) : T("course.finalTitle");
    var table = q.table ? '<div class="c-table-wrap"><table class="c-table"><thead><tr>' + q.table[0].map(function (c) { return "<th>" + c + "</th>"; }).join("") +
      "</tr></thead><tbody>" + q.table.slice(1).map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") +
      "</tbody></table></div>" : "";
    return '<a class="back-link" href="#' + (quiz.unit || "") + '">' + (quiz.unit ? T("course.backUnit") : T("course.backHome")) + "</a>" +
      '<section class="c-quiz"><div class="quiz-head"><h2>' + title + '</h2></div><div class="q-progress"><span style="width:' + Math.round(quiz.i / total * 100) +
      '%"></span></div><p class="q-count">' + T("course.qCount", { i: quiz.i + 1, total: total }) + '</p><p class="q-prompt">' + q.q + "</p>" + table +
      '<div class="q-options">' + q.options.map(function (o, k) {
        return '<button type="button" class="q-opt" data-opt="' + k + '"><span class="mark" aria-hidden="true"></span><span>' + o + "</span></button>";
      }).join("") + '</div><div class="q-feedback" id="qFeedback" hidden></div><div class="q-actions"><button type="button" class="btn primary" id="qNext" hidden>' +
      (quiz.i + 1 < total ? T("course.nextQ") : T("course.seeScore")) + "</button></div></section>";
  }
  function wireTest() {
    page.querySelectorAll(".q-opt").forEach(function (b) {
      b.addEventListener("click", function () {
        if (quiz.answered) return;
        quiz.answered = true;
        var q = quiz.qs[quiz.i], pick = +b.dataset.opt, ok = pick === q.answer;
        if (ok) quiz.right++;
        page.querySelectorAll(".q-opt").forEach(function (o, k) {
          o.disabled = true;
          if (k === q.answer) { o.classList.add("is-right"); o.querySelector(".mark").textContent = "✓"; }
          else if (k === pick) { o.classList.add("is-wrong"); o.querySelector(".mark").textContent = "✗"; }
        });
        var fb = $("qFeedback");
        fb.className = "q-feedback " + (ok ? "is-right" : "is-wrong");
        fb.innerHTML = "<strong>" + (ok ? T("course.right") : T("course.wrong")) + "</strong><p>" + (ok ? "" : q.options[q.answer] + " ") + q.explain + "</p>";
        fb.hidden = false;
        $("qNext").hidden = false;
        $("qNext").focus();
      });
    });
    $("qNext").addEventListener("click", function () {
      quiz.i++;
      quiz.answered = false;
      if (quiz.i < quiz.qs.length) { show(testView(), wireTest); return; }
      var score = Math.round(quiz.right / quiz.qs.length * 100), passed = score >= Course.PASS;
      Course.saveScore(quiz.unit || "final", score);
      var msg = quiz.unit ? (passed ? "course.passed" : "course.notPassed") : (passed ? "course.finalPassed" : "course.finalNotPassed");
      show('<section class="c-quiz q-end"><h2>' + (quiz.unit ? T("course.testTitle", { n: Course.unit(quiz.unit).n }) : T("course.finalTitle")) + '</h2><p class="q-score">' + score + '%</p><p>' +
        T("course.score", { right: quiz.right, total: quiz.qs.length }) + "</p><p><b>" + T(msg) + '</b></p><div class="q-actions"><button type="button" class="btn ghost" id="qRetry">' +
        T("course.retry") + '</button><a class="btn primary" href="#' + (quiz.unit || "") + '">' + (quiz.unit ? T("course.backUnit") : T("course.backHome")) + "</a></div></section>", function () {
        $("qRetry").addEventListener("click", function () { startTest(quiz.unit); show(testView(), wireTest); });
      });
    });
  }

  /* ---------- Views ---------- */
  function show(html, wire) {
    $("view").innerHTML = html;
    if (wire) wire();
  }
  function render() {
    var r = Course.route(location.hash);
    if (r.view === "unit") show(unitView(r.unit), function () { wireUnit(r.unit); });
    else if (r.view === "test" || r.view === "final") { startTest(r.unit); show(testView(), wireTest); }
    else show(home());
    window.scrollTo(0, 0);
  }

  /* ---------- Start: the language (same choice as the other pages), element names, then the course ---------- */
  var want = i18n.initial(PT.store.get("lang", null));
  i18n.load(want, function (err) {
    lang = err ? "en" : want;
    i18n.setLang(lang);
    PT.store.set("lang", lang);
    var base = window.ELEMENTS.slice().sort(function (a, b) { return a.number - b.number; });
    i18n.localizeElements(base, i18n.pack()).forEach(function (e) { byN[e.number] = e; });
    applyText();
    setupLanguages();
    $("status").textContent = t("course.loading");
    Course.load(lang, function (e) {
      if (e) { $("status").textContent = t("course.loadFailed"); return; }
      $("status").hidden = true;
      render();
      window.addEventListener("hashchange", render);
    });
  });
})();
