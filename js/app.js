/* Wires the data, table helpers and quiz engine to the page. */
(function () {
  var ELEMENTS = window.ELEMENTS.slice().sort(function (a, b) { return a.number - b.number; });
  var BANK = window.QUIZ_BANK;
  var IMAGES = window.IMAGES || {};
  var byN = {};
  ELEMENTS.forEach(function (e) { byN[e.number] = e; });

  var $ = function (id) { return document.getElementById(id); };
  var canHover = window.matchMedia("(hover: hover)").matches;
  var rng = Math.random;

  var state = {
    query: "", tag: null, cat: null,
    view: PT.store.get("view", "table"),
    current: null, lastFocus: null,
    viewed: [], // distinct elements opened since the last pop quiz
    popEnabled: PT.store.get("popQuizzes", true),
    colorMode: PT.store.get("colorMode", "family"),
    year: null, // null = today (everything known)
    level: PT.store.get("quizLevel", "explorer"),
    session: null
  };

  function colorOf(el) { return Learn.colorFor(state.colorMode, el).color; }
  function legendLabel(key) {
    if (state.colorMode === "family") return PT.categoryInfo(key).label;
    return t((state.colorMode === "state" ? "state." : "metal.") + key);
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  /* ---------- Pictures (free Wikimedia images, see scripts/fetch_images.py) ---------- */
  function imgTag(img, cls) {
    return '<img class="' + (cls || "") + '" src="' + esc(img.src) + '" alt="' + esc(img.alt) + '" width="' + img.width +
      '" height="' + img.height + '" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.closest(\'figure\') ? this.closest(\'figure\').hidden = true : this.remove()">';
  }
  function fillFigure(fig, img, caption) {
    if (!img) { fig.hidden = true; fig.innerHTML = ""; return; }
    fig.innerHTML = imgTag(img) + (caption ? "<figcaption>" + esc(caption) + "</figcaption>" : "");
    fig.hidden = false;
  }
  function creditsHtml(pics) {
    if (!pics.length) return "";
    return "Photos: " + pics.map(function (p) {
      return '<a href="' + esc(p.page) + '" target="_blank" rel="noopener">' + esc(p.label) + "</a> by " + esc(p.credit) + " (" + esc(p.license) + ")";
    }).join("; ") + ", via Wikimedia Commons.";
  }

  /* ---------- Table ---------- */
  var table = $("ptable"), tiles = {};
  function buildTable() {
    ELEMENTS.forEach(function (e) {
      var p = PT.gridPosition(e);
      var b = el("button", "tile",
        '<span class="t-num">' + e.number + '</span><span class="t-sym">' + esc(e.symbol) +
        '</span><span class="t-name">' + esc(e.name) + '</span><span class="t-mass">' + esc(e.mass) + "</span>");
      b.type = "button";
      b.style.gridColumn = p.col;
      b.style.gridRow = p.row;
      b.style.setProperty("--tile-bg", colorOf(e));
      b.dataset.n = e.number;
      b.setAttribute("aria-label", e.name + ", " + e.symbol + ", atomic number " + e.number + ", " +
        PT.categoryInfo(e.category).label.replace(/s$/, "").toLowerCase());
      table.appendChild(b);
      tiles[e.number] = b;
    });
    [["57–71", 6], ["89–103", 7]].forEach(function (pair) {
      var ph = el("div", "placeholder", pair[0]);
      ph.style.gridColumn = 3;
      ph.style.gridRow = pair[1];
      ph.setAttribute("aria-hidden", "true");
      table.appendChild(ph);
    });

    table.addEventListener("click", function (ev) {
      var t = ev.target.closest(".tile");
      if (t) openDrawer(+t.dataset.n, t);
    });
    table.addEventListener("mouseover", function (ev) {
      var t = ev.target.closest(".tile");
      if (t && canHover) spotlight(byN[+t.dataset.n]);
    });
    table.addEventListener("focusin", function (ev) {
      var t = ev.target.closest(".tile");
      if (t) spotlight(byN[+t.dataset.n]);
    });
    table.addEventListener("mouseleave", function () { if (canHover) spotlight(dailyElement(), true); });

    var scroller = $("tableScroller");
    scroller.addEventListener("scroll", function () { $("swipeHint").classList.add("is-gone"); }, { passive: true });
  }

  function dailyElement() { return ELEMENTS[Math.floor(Date.now() / 86400000) % ELEMENTS.length]; }

  function spotlight(e, isDaily) {
    var s = $("spotlight");
    var pic = (IMAGES[e.number] || {}).photo;
    s.style.setProperty("--tile-bg", colorOf(e));
    s.classList.toggle("has-photo", !!pic);
    s.innerHTML =
      '<div class="sp-card"><span class="t-num">' + e.number + '</span><span class="sp-sym">' + esc(e.symbol) +
      '</span><span class="sp-mass">' + esc(e.mass) + "</span></div>" +
      '<div class="sp-text"><p class="sp-kicker">' + (isDaily ? "Element of the day" : esc(PT.categoryInfo(e.category).label.replace(/s$/, ""))) +
      '</p><h2 class="sp-name">' + esc(e.name) + " " + e.emoji + '</h2><p class="sp-fun">' + esc(e.funFact) +
      '</p><p class="sp-use">Used for: ' + esc(e.uses[0]) + ". " + (canHover ? "Click for the full story." : "Tap for the full story.") + "</p></div>" +
      (pic ? '<figure class="sp-photo">' + imgTag(pic) + "</figure>" : "");
  }

  /* ---------- Filters, search, legend, list ---------- */
  function buildFilters() {
    var chips = $("tagChips");
    PT.TAGS.forEach(function (t) {
      var b = el("button", "chip", t.emoji + " " + esc(t.label));
      b.type = "button";
      b.setAttribute("aria-pressed", "false");
      b.dataset.tag = t.key;
      chips.appendChild(b);
    });
    chips.addEventListener("click", function (ev) {
      var b = ev.target.closest(".chip");
      if (!b) return;
      state.tag = state.tag === b.dataset.tag ? null : b.dataset.tag;
      applyFilters();
    });

    var legend = $("legend");
    buildLegend();
    legend.addEventListener("click", function (ev) {
      var b = ev.target.closest(".chip");
      if (!b) return;
      state.cat = state.cat === b.dataset.cat ? null : b.dataset.cat;
      applyFilters();
    });

    $("search").addEventListener("input", function (ev) { state.query = ev.target.value; applyFilters(); });
    $("surprise").addEventListener("click", function () {
      var e = ELEMENTS[Math.floor(rng() * ELEMENTS.length)];
      openDrawer(e.number, tiles[e.number]);
    });

    document.querySelectorAll("[data-view]").forEach(function (b) {
      b.addEventListener("click", function () { state.view = b.dataset.view; PT.store.set("view", state.view); applyFilters(); });
    });

    var colorBy = $("colorBy");
    Learn.COLOR_MODES.forEach(function (m) {
      var b = el("button", null, esc(t("colorBy." + m.key)));
      b.type = "button";
      b.dataset.mode = m.key;
      colorBy.appendChild(b);
    });
    colorBy.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-mode]");
      if (!b) return;
      state.colorMode = b.dataset.mode;
      state.cat = null;
      PT.store.set("colorMode", state.colorMode);
      recolor();
      buildLegend();
      applyFilters();
    });

    var yr = $("year");
    yr.addEventListener("input", function () {
      var y = parseInt(yr.value, 10);
      state.year = y >= 2026 ? null : y;
      applyFilters();
    });
    $("yearReset").addEventListener("click", function () { yr.value = 2026; state.year = null; applyFilters(); });

    var toggle = $("popToggle");
    toggle.checked = state.popEnabled;
    toggle.addEventListener("change", function () { setPop(toggle.checked); });
  }

  function buildLegend() {
    var legend = $("legend"), items;
    if (state.colorMode === "family") items = PT.CATEGORIES.map(function (c) { return { key: c.key, color: c.color }; });
    else items = Learn.COLOR_MODES.filter(function (m) { return m.key === state.colorMode; })[0].options;
    legend.innerHTML = "";
    items.forEach(function (c) {
      var b = el("button", "chip", '<span class="swatch" style="--sw:' + c.color + '"></span>' + esc(legendLabel(c.key)));
      b.type = "button";
      b.dataset.cat = c.key;
      b.setAttribute("aria-pressed", "false");
      legend.appendChild(b);
    });
  }

  function recolor() {
    ELEMENTS.forEach(function (e) { tiles[e.number].style.setProperty("--tile-bg", colorOf(e)); });
  }

  function matches() {
    var set = {};
    PT.searchElements(ELEMENTS, state.query).forEach(function (n) { set[n] = true; });
    if (state.tag) {
      var tagged = {};
      PT.filterByTag(ELEMENTS, state.tag).forEach(function (n) { tagged[n] = true; });
      Object.keys(set).forEach(function (n) { if (!tagged[n]) delete set[n]; });
    }
    if (state.cat) Object.keys(set).forEach(function (n) { if (Learn.colorFor(state.colorMode, byN[n]).key !== state.cat) delete set[n]; });
    if (state.year != null) Object.keys(set).forEach(function (n) { if (Learn.year(byN[n]) > state.year) delete set[n]; });
    return set;
  }

  function applyFilters() {
    var set = matches(), count = Object.keys(set).length, filtering = !!(state.query.trim() || state.tag || state.cat || state.year != null);
    ELEMENTS.forEach(function (e) { tiles[e.number].classList.toggle("is-dim", filtering && !set[e.number]); });
    document.querySelectorAll("#tagChips .chip").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.tag === state.tag)); });
    document.querySelectorAll("#legend .chip").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.cat === state.cat)); });
    document.querySelectorAll("[data-view]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.view === state.view)); });
    document.querySelectorAll("[data-mode]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.mode === state.colorMode)); });
    var known = state.year == null ? 118 : Learn.knownBy(ELEMENTS, state.year).length;
    $("yearOut").textContent = state.year == null ? t("time.all") : t("time.year", { year: state.year, count: known });
    $("yearReset").hidden = state.year == null;

    var parts = [];
    if (state.tag) { var tg = PT.tagInfo(state.tag); parts.push(tg.emoji + " " + tg.label); }
    if (state.cat) parts.push(legendLabel(state.cat));
    if (state.year != null) parts.push("⏳ " + state.year);
    if (state.query.trim()) parts.push("“" + state.query.trim() + "”");
    $("status").textContent = filtering
      ? parts.join(" + ") + ": " + count + (count === 1 ? " element" : " elements") + (count ? ". " + (canHover ? "Click" : "Tap") + " one to see why." : "")
      : "";

    var empty = $("empty");
    if (filtering && count === 0) {
      empty.hidden = false;
      empty.textContent = state.query.trim()
        ? "No element matches “" + state.query.trim() + "”" + (state.tag || state.cat ? " with that filter" : "") + ". Try a name like gold or a symbol like Au."
        : "No element fits both filters. Try turning one off.";
    } else empty.hidden = true;

    var isList = state.view === "list";
    $("tableScroller").hidden = isList;
    $("swipeHint").hidden = isList;
    $("list").hidden = !isList;
    if (isList) renderList(set, filtering);
  }

  function renderList(set, filtering) {
    var list = $("list");
    list.innerHTML = "";
    ELEMENTS.forEach(function (e) {
      if (filtering && !set[e.number]) return;
      var r = el("button", "row",
        '<span class="row-chip" style="--tile-bg:' + colorOf(e) + '"><b>' + esc(e.symbol) + "</b><small>" + e.number + "</small></span>" +
        '<span class="row-title">' + esc(e.name) + " " + e.emoji + '</span><span class="row-fun">' + esc(e.funFact) + "</span>");
      r.type = "button";
      r.addEventListener("click", function () { openDrawer(e.number, r); });
      list.appendChild(r);
    });
  }

  /* ---------- Detail drawer ---------- */
  var drawer = $("drawer");
  function fillDrawer(e) {
    if (state.current) tiles[state.current].classList.remove("is-active");
    state.current = e.number;
    tiles[e.number].classList.add("is-active");
    drawer.style.setProperty("--tile-bg", colorOf(e));
    $("dNum").textContent = e.number;
    $("dSym").textContent = e.symbol;
    $("dMass").textContent = e.mass;
    $("dName").textContent = e.name;
    $("dCat").textContent = PT.categoryInfo(e.category).label.replace(/s$/, "") + " · period " + e.period + (e.group ? " · group " + e.group : "");
    $("dEmoji").textContent = e.emoji;
    $("dFun").textContent = e.funFact;
    $("dAbout").textContent = e.summary;
    $("dUses").innerHTML = e.uses.map(function (u) { return "<li>" + esc(u) + "</li>"; }).join("");
    $("dTags").innerHTML = e.tags.map(function (k) { var t = PT.tagInfo(k); return '<span class="chip">' + t.emoji + " " + esc(t.label) + "</span>"; }).join("");
    $("dWho").textContent = e.discoverer;
    $("dWhen").textContent = e.year;
    $("dPrize").textContent = e.prize;
    var pt = Learn.particles(e), sh = Learn.shells(e.number), st = Learn.state(e.number), mt = Learn.metalType(e);
    $("dBohr").innerHTML = Learn.bohrSvg(e.number, e.symbol, colorOf(e));
    $("dParticles").innerHTML =
      "<dt>" + esc(t("atom.protons")) + "</dt><dd>" + pt.protons + "</dd>" +
      "<dt>" + esc(t("atom.neutrons")) + "</dt><dd>" + pt.neutrons + "</dd>" +
      "<dt>" + esc(t("atom.electrons")) + "</dt><dd>" + pt.electrons + "</dd>" +
      "<dt>" + esc(t("atom.shells")) + "</dt><dd>" + sh.join(", ") + "</dd>" +
      "<dt>" + esc(t("atom.state")) + "</dt><dd>" + esc(t("state." + st)) + "</dd>" +
      "<dt>" + esc(t("atom.type")) + "</dt><dd>" + esc(t("metal." + mt)) + "</dd>";
    var pics = IMAGES[e.number] || {}, credits = [];
    fillFigure($("dPhoto"), pics.photo, null);
    if (pics.photo) credits.push(Object.assign({ label: e.name }, pics.photo));
    fillFigure($("dThing"), pics.thing, pics.thing && pics.thing.caption);
    if (pics.thing) credits.push(Object.assign({ label: pics.thing.article }, pics.thing));
    var people = pics.people || [];
    $("dPeople").innerHTML = people.map(function (p) {
      credits.push(Object.assign({ label: p.name }, p));
      return '<figure class="person">' + imgTag(p) + "<figcaption>" + esc(p.name) + "</figcaption></figure>";
    }).join("");
    $("dPeople").hidden = !people.length;
    $("dCredits").innerHTML = creditsHtml(credits);
    $("dPrev").disabled = e.number === 1;
    $("dNext").disabled = e.number === 118;
    drawer.querySelector(".drawer-body").scrollTop = 0;
    if (state.viewed.indexOf(e.number) < 0) state.viewed.push(e.number);
  }

  function openDrawer(n, from) {
    hidePop();
    state.lastFocus = from || document.activeElement;
    fillDrawer(byN[n]);
    if (!drawer.open) drawer.showModal();
    $("dClose").focus();
  }

  function setupDrawer() {
    $("dClose").addEventListener("click", function () { drawer.close(); });
    $("dPrev").addEventListener("click", function () { if (state.current > 1) fillDrawer(byN[state.current - 1]); });
    $("dNext").addEventListener("click", function () { if (state.current < 118) fillDrawer(byN[state.current + 1]); });
    drawer.addEventListener("click", function (ev) { if (ev.target === drawer) drawer.close(); });
    drawer.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowLeft") { ev.preventDefault(); $("dPrev").click(); }
      if (ev.key === "ArrowRight") { ev.preventDefault(); $("dNext").click(); }
    });
    drawer.addEventListener("close", function () {
      var back = state.current && tiles[state.current];
      if (state.current) tiles[state.current].classList.remove("is-active");
      var focusTarget = state.lastFocus && document.contains(state.lastFocus) && state.lastFocus.offsetParent !== null ? state.lastFocus : back;
      if (focusTarget && focusTarget.offsetParent !== null) focusTarget.focus();
      setTimeout(maybePop, 400);
    });
  }

  /* ---------- Shared option rendering ---------- */
  function renderOptions(box, q, onPick) {
    box.innerHTML = "";
    box.classList.toggle("is-tf", q.type === "truefalse");
    q.options.forEach(function (label, i) {
      var b = el("button", "q-opt", '<span class="mark" aria-hidden="true"></span><span>' + esc(label) + "</span>");
      b.type = "button";
      b.addEventListener("click", function () { onPick(i); });
      box.appendChild(b);
    });
  }

  function revealOptions(box, q, chosen) {
    Array.prototype.forEach.call(box.children, function (b, i) {
      b.disabled = true;
      if (i === q.answerIndex) { b.classList.add("is-right"); b.querySelector(".mark").textContent = "✓"; }
      else if (i === chosen) { b.classList.add("is-wrong", "just-picked"); b.querySelector(".mark").textContent = "✗"; }
    });
  }

  function feedbackHtml(q, correct, withLink) {
    var right = q.options[q.answerIndex];
    var head = correct ? "✓ You got it!" : "✗ Not quite. The answer is " + right + ".";
    return "<strong>" + esc(head) + "</strong><p>" + esc(q.explain) + "</p>" +
      (withLink ? '<button type="button" class="linkish" data-see="' + q.element + '">See ' + esc(byN[q.element].name) + " on the table</button>" : "");
  }

  /* ---------- Quiz dialog ---------- */
  var quiz = $("quiz");
  var VERDICTS = [
    [10, "Perfect score! You’re officially an element wizard. 🧙"],
    [8, "Brilliant! The periodic table fears you."],
    [6, "Nice work! A few more taps around the table and you’ll ace it."],
    [3, "Good start! Explore some elements and try again."],
    [0, "Every chemist starts somewhere. Explore the table and come back!"]
  ];

  function startQuiz() {
    hidePop();
    $("qStart").hidden = false;
    $("qPlay").hidden = true;
    $("qEnd").hidden = true;
    $("qProgress").hidden = true;
    $("qStreak").textContent = "";
    document.querySelectorAll(".q-level").forEach(function (b) { b.classList.toggle("is-last", b.dataset.level === state.level); });
    if (!quiz.open) quiz.showModal();
    var last = document.querySelector('.q-level[data-level="' + state.level + '"]');
    if (last) last.focus();
  }

  function beginRound(level) {
    state.level = level;
    PT.store.set("quizLevel", level);
    state.session = Quiz.createSession(Quiz.makeRound(ELEMENTS, BANK, rng, 10, level));
    $("qStart").hidden = true;
    $("qProgress").hidden = false;
    $("qPlay").hidden = false;
    $("qEnd").hidden = true;
    renderQuestion();
  }

  function renderQuestion() {
    var s = state.session, q = s.questions[s.index];
    $("qCount").textContent = "Question " + (s.index + 1) + " of " + s.questions.length + (q.type === "truefalse" ? ": true or false?" : ": pick one");
    $("qPrompt").textContent = q.prompt;
    $("qBar").style.width = (s.index / s.questions.length * 100) + "%";
    $("qStreak").textContent = s.streak >= 2 ? "🔥 " + s.streak + " in a row" : "";
    $("qFeedback").hidden = true;
    $("qNext").hidden = true;
    renderOptions($("qOptions"), q, onQuizPick);
    var first = $("qOptions").querySelector("button");
    if (first) first.focus();
  }

  function onQuizPick(i) {
    var s = state.session, q = s.questions[s.index];
    var res = Quiz.answer(s, i);
    if (res.repeat) return;
    revealOptions($("qOptions"), q, i);
    var fb = $("qFeedback");
    fb.className = "q-feedback " + (res.correct ? "is-right" : "is-wrong");
    fb.innerHTML = feedbackHtml(q, res.correct, true);
    fb.hidden = false;
    $("qStreak").textContent = s.streak >= 2 ? "🔥 " + s.streak + " in a row" : "";
    $("qBar").style.width = ((s.index + 1) / s.questions.length * 100) + "%";
    var nextBtn = $("qNext");
    nextBtn.textContent = s.index + 1 < s.questions.length ? "Next question" : "See my score";
    nextBtn.hidden = false;
    nextBtn.focus();
  }

  function endQuiz() {
    var s = state.session, total = s.questions.length;
    var best = Math.max(PT.store.get("bestScore", 0), s.score);
    PT.store.set("bestScore", best);
    $("qPlay").hidden = true;
    $("qEnd").hidden = false;
    $("qStreak").textContent = "";
    $("qScore").textContent = s.score + " / " + total;
    for (var i = 0; i < VERDICTS.length; i++) if (s.score >= VERDICTS[i][0]) { $("qVerdict").textContent = VERDICTS[i][1]; break; }
    $("qBest").textContent = "Your best: " + best + " / " + total + ". Longest streak this round: " + s.bestStreak + ".";
    $("qAgain").focus();
    if (s.score === total) burst();
  }

  function setupQuiz() {
    $("quizBtn").addEventListener("click", startQuiz);
    $("qClose").addEventListener("click", function () { quiz.close(); });
    $("qDone").addEventListener("click", function () { quiz.close(); });
    $("qAgain").addEventListener("click", function () { beginRound(state.level); });
    $("qLevel").addEventListener("click", startQuiz);
    document.querySelectorAll(".q-level").forEach(function (b) {
      b.addEventListener("click", function () { beginRound(b.dataset.level); });
    });
    $("qNext").addEventListener("click", function () { if (Quiz.next(state.session)) renderQuestion(); else endQuiz(); });
    quiz.addEventListener("click", function (ev) {
      var see = ev.target.closest("[data-see]");
      if (see) { quiz.close(); openDrawer(+see.dataset.see, tiles[+see.dataset.see]); }
    });
  }

  function burst() {
    var box = $("burst"), emojis = ["🎉", "⚛️", "🧪", "✨", "💥", "🥇", "🔬"];
    box.innerHTML = "";
    for (var i = 0; i < 28; i++) {
      var s = el("span", null, emojis[i % emojis.length]);
      s.style.left = (Math.random() * 100) + "vw";
      s.style.animationDelay = (Math.random() * 0.5) + "s";
      s.style.setProperty("--spin", (Math.random() * 540 - 270) + "deg");
      box.appendChild(s);
    }
    setTimeout(function () { box.innerHTML = ""; }, 2400);
  }

  /* ---------- Pop quiz ---------- */
  var pop = $("pop");
  function setPop(on) {
    state.popEnabled = on;
    PT.store.set("popQuizzes", on);
    $("popToggle").checked = on;
    if (!on) hidePop();
  }
  function hidePop() { pop.hidden = true; }

  function maybePop() {
    var ready = Quiz.shouldPop({
      enabled: state.popEnabled, viewedSinceLast: state.viewed.length,
      drawerOpen: drawer.open, quizOpen: quiz.open || learn.open, popOpen: !pop.hidden
    });
    if (!ready) return;
    var n = state.viewed[Math.floor(rng() * state.viewed.length)];
    state.viewed = [];
    var q = Quiz.popQuestion(n, ELEMENTS, BANK, rng);
    $("popTitle").textContent = "Pop quiz! You just met " + byN[n].name + ".";
    $("popPrompt").textContent = q.prompt;
    $("popFeedback").hidden = true;
    renderOptions($("popOptions"), q, function (i) {
      if ($("popOptions").querySelector(":disabled")) return; // answered already
      var correct = Quiz.check(q, i);
      revealOptions($("popOptions"), q, i);
      var fb = $("popFeedback");
      fb.className = "q-feedback " + (correct ? "is-right" : "is-wrong");
      fb.innerHTML = feedbackHtml(q, correct, false);
      fb.hidden = false;
    });
    pop.hidden = false;
  }

  function setupPop() {
    $("popClose").addEventListener("click", hidePop);
    $("popOff").addEventListener("click", function () { setPop(false); });
  }

  /* ---------- Learn guide ---------- */
  var learn = $("learn");
  function setupLearn() {
    $("learnBtn").addEventListener("click", function () {
      hidePop();
      $("learnBody").innerHTML = i18n.pack().learnHtml || window.I18N.en.learnHtml;
      learn.showModal();
      $("learnBody").scrollTop = 0;
    });
    $("learnClose").addEventListener("click", function () { learn.close(); });
    learn.addEventListener("click", function (ev) { if (ev.target === learn) learn.close(); });
  }

  function applyStaticText() {
    $("learnBtn").textContent = t("learn.button");
    $("learnTitle").textContent = t("learn.title");
    $("colorByLabel").textContent = t("colorBy.label");
    $("yearLabel").textContent = t("time.label");
    $("yearReset").textContent = t("time.reset");
    $("dAtomTitle").textContent = t("atom.title");
    $("dAtomNote").textContent = t("atom.note");
    $("qChoose").textContent = t("quiz.chooseLevel");
    $("qExplorer").textContent = t("quiz.explorer");
    $("qExplorerHint").textContent = t("quiz.explorerHint");
    $("qScientist").textContent = t("quiz.scientist");
    $("qScientistHint").textContent = t("quiz.scientistHint");
    $("qLevel").textContent = t("quiz.changeLevel");
  }

  /* ---------- Start ---------- */
  $("tagline").textContent = "118 elements, 118 weird stories. " + (canHover ? "Hover over one to hear its secret." : "Tap one to hear its secret.");
  buildTable();
  buildFilters();
  setupDrawer();
  setupQuiz();
  setupPop();
  setupLearn();
  applyStaticText();
  recolor();
  spotlight(dailyElement(), true);
  applyFilters();
})();
