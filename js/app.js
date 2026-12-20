/* Wires the data, table helpers, lessons, quiz engine and languages to the page. */
(function () {
  var BASE = window.ELEMENTS.slice().sort(function (a, b) { return a.number - b.number; });
  var BASE_BANK = window.QUIZ_BANK;
  var IMAGES = window.IMAGES || {};
  var ELEMENTS = BASE, BANK = BASE_BANK, byN = {};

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
    temp: 25, // °C, for "Color by: solid, liquid, gas"
    level: PT.store.get("quizLevel", "explorer"),
    session: null
  };

  /* ---------- Language ---------- */
  function localize() {
    var pack = i18n.pack();
    ELEMENTS = i18n.localizeElements(BASE, pack);
    BANK = i18n.localizeBank(BASE_BANK, pack);
    byN = {};
    ELEMENTS.forEach(function (e) { byN[e.number] = e; });
  }
  localize();

  function catLabel(key) { return t("cat." + key); }
  /* The name plus how to say it (Chinese shows pinyin, e.g. "铁 tiě"). */
  function nameSay(e) { return e.pron ? e.name + " " + e.pron : e.name; }
  function nameSayHtml(e) { return esc(e.name) + (e.pron ? ' <span class="pron">' + esc(e.pron) + "</span>" : ""); }
  function catOne(key) { return t("catOne." + key); }
  function tagLabel(key) { var tg = PT.tagInfo(key); return tg.emoji + " " + t("tag." + key); }
  function yearText(e) { return e.year === "Ancient" ? t("year.ancient") : e.year; }

  function colorOf(el) { return Learn.colorFor(state.colorMode, el, state.temp).color; }
  function legendLabel(key) {
    if (state.colorMode === "family") return catLabel(key);
    return t({ state: "state.", metal: "metal.", origin: "origin." }[state.colorMode] + key);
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
  /* The site's own copy loads first; if it fails, the Wikimedia original; if that fails too, a drawing. */
  function imgTag(img, alt, n, art) {
    return '<img src="' + esc(img.local || img.src) + '" data-remote="' + esc(img.local ? img.src : "") +
      '" data-n="' + n + '" data-art="' + art + '" alt="' + esc(alt || img.alt) + '" width="' + img.width +
      '" height="' + img.height + '" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="picFail(this)">';
  }
  function artColor(e) { return Learn.colorFor("family", e).color; }
  /* No free photo of whoever found it (or no one knows): a drawing, clearly labelled as one. */
  function discoveryArt(e) {
    var note = t(Art.kind(e) === "ancient" ? "art.ancient" : Art.kind(e) === "team" ? "art.team" : "art.person");
    return '<figure class="person person-art"><span class="art-swap" role="img" aria-label="' + esc(note) + '">' +
      Art.discovery(e, artColor(e)) + "</span><figcaption>" + esc(note) + "</figcaption></figure>";
  }
  window.picFail = function (img) {
    var remote = img.getAttribute("data-remote");
    if (remote) { img.setAttribute("data-remote", ""); img.src = remote; return; }
    var e = byN[+img.getAttribute("data-n")];
    if (!e) { img.remove(); return; }
    var holder = document.createElement("span");
    holder.className = "art-swap";
    holder.setAttribute("role", "img");
    holder.setAttribute("aria-label", img.alt);
    holder.innerHTML = img.getAttribute("data-art") === "person" ? Art.discovery(e, artColor(e)) : Art.sample(e, artColor(e));
    img.replaceWith(holder);
  };
  function fillFigure(fig, img, caption, alt, n) {
    if (!img) { fig.hidden = true; fig.innerHTML = ""; return; }
    fig.innerHTML = imgTag(img, alt, n, "sample") + (caption ? "<figcaption>" + esc(caption) + "</figcaption>" : "");
    fig.hidden = false;
  }
  /* Photos that aren't a plain sample (a lab, an ore, an alloy) say what they show, in the page's language. */
  function photoCaption(e, photo) {
    var name = i18n.lang() === "zh" ? e.name : e.name.toLowerCase(); // mid-sentence, names are lowercase
    return photo && photo.captionKey ? t(photo.captionKey, { name: name, place: photo.place || "" }) : null;
  }
  function creditsHtml(pics) {
    if (!pics.length) return "";
    var list = pics.map(function (p) {
      return t("credits.item", {
        label: '<a href="' + esc(p.page) + '" target="_blank" rel="noopener">' + esc(p.label) + "</a>",
        credit: esc(p.credit), license: esc(p.license)
      });
    }).join("; ");
    return t("credits.all", { list: list });
  }

  /* ---------- Table ---------- */
  var table = $("ptable"), tiles = {};
  function buildTable() {
    ELEMENTS.forEach(function (e) {
      var p = PT.gridPosition(e);
      var b = el("button", "tile",
        '<span class="t-num">' + e.number + '</span><span class="t-sym">' + esc(e.symbol) +
        '</span><span class="t-name"></span><span class="t-mass">' + esc(e.mass) + "</span>");
      b.type = "button";
      b.style.gridColumn = p.col + 1;
      b.style.gridRow = p.row + 1;
      b.dataset.n = e.number;
      table.appendChild(b);
      tiles[e.number] = b;
    });
    [["57–71", 6], ["89–103", 7]].forEach(function (pair) {
      var ph = el("div", "placeholder", pair[0]);
      ph.style.gridColumn = 4;
      ph.style.gridRow = pair[1] + 1;
      ph.setAttribute("aria-hidden", "true");
      table.appendChild(ph);
    });

    // Group numbers across the top and period numbers down the side, like a printed periodic table.
    for (var g = 1; g <= 18; g++) {
      var gl = el("div", "axis axis-group", String(g));
      gl.style.gridColumn = g + 1;
      gl.style.gridRow = 1;
      gl.dataset.group = g;
      table.appendChild(gl);
    }
    for (var r = 1; r <= 7; r++) {
      var pl = el("div", "axis axis-period", String(r));
      pl.style.gridColumn = 1;
      pl.style.gridRow = r + 1;
      pl.dataset.period = r;
      table.appendChild(pl);
    }

    table.addEventListener("click", function (ev) {
      var tile = ev.target.closest(".tile");
      if (tile) openDrawer(+tile.dataset.n, tile);
    });
    table.addEventListener("mouseover", function (ev) {
      var tile = ev.target.closest(".tile");
      if (tile && canHover) spotlight(byN[+tile.dataset.n]);
    });
    table.addEventListener("focusin", function (ev) {
      var tile = ev.target.closest(".tile");
      if (tile) spotlight(byN[+tile.dataset.n]);
    });
    table.addEventListener("mouseleave", function () { if (canHover) spotlight(dailyElement(), true); });

    $("tableScroller").addEventListener("scroll", function () { $("swipeHint").classList.add("is-gone"); }, { passive: true });
  }

  function relabelTiles() {
    ELEMENTS.forEach(function (e) {
      var b = tiles[e.number];
      b.querySelector(".t-name").textContent = nameSay(e);
      b.setAttribute("aria-label", t("tile.aria", { name: nameSay(e), symbol: e.symbol, number: e.number, cat: catOne(e.category) }));
    });
  }

  function dailyElement() { return byN[BASE[Math.floor(Date.now() / 86400000) % BASE.length].number]; }

  function spotlight(e, isDaily) {
    var s = $("spotlight");
    var pic = (IMAGES[e.number] || {}).photo;
    s.style.setProperty("--tile-bg", colorOf(e));
    s.classList.toggle("has-photo", !!pic);
    s.innerHTML =
      '<div class="sp-card"><span class="t-num">' + e.number + '</span><span class="sp-sym">' + esc(e.symbol) +
      '</span><span class="sp-mass">' + esc(e.mass) + "</span></div>" +
      '<div class="sp-text"><p class="sp-kicker">' + esc(isDaily ? t("spot.daily") : catOne(e.category)) +
      '</p><h2 class="sp-name">' + nameSayHtml(e) + " " + e.emoji + '</h2><p class="sp-fun">' + esc(e.funFact) +
      '</p><p class="sp-use">' + esc(t("spot.usedFor", { use: e.uses[0] })) + " " + esc(t(canHover ? "spot.moreHover" : "spot.moreTap")) + "</p></div>" +
      (pic ? '<figure class="sp-photo">' + imgTag(pic, photoCaption(e, pic) || t("img.sample", { name: e.name }), e.number, "sample") + "</figure>" : "");
  }

  /* ---------- Filters, search, legend, list ---------- */
  function buildFilters() {
    var chips = $("tagChips");
    PT.TAGS.forEach(function (tg) {
      var b = el("button", "chip");
      b.type = "button";
      b.setAttribute("aria-pressed", "false");
      b.dataset.tag = tg.key;
      chips.appendChild(b);
    });
    chips.addEventListener("click", function (ev) {
      var b = ev.target.closest(".chip");
      if (!b) return;
      state.tag = state.tag === b.dataset.tag ? null : b.dataset.tag;
      applyFilters();
    });

    $("legend").addEventListener("click", function (ev) {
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
      var b = el("button");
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

    var temp = $("temp");
    function setTemp(c) {
      state.temp = c;
      temp.value = c;
      recolor();
      applyFilters();
    }
    temp.addEventListener("input", function () { setTemp(parseInt(temp.value, 10)); });
    $("tempPresets").addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-temp]");
      if (b) setTemp(parseInt(b.dataset.temp, 10));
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

  function relabelControls() {
    document.querySelectorAll("#tagChips .chip").forEach(function (b) { b.textContent = tagLabel(b.dataset.tag); });
    document.querySelectorAll("#colorBy [data-mode]").forEach(function (b) { b.textContent = t("colorBy." + b.dataset.mode); });
    buildLegend();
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
      b.setAttribute("aria-pressed", String(c.key === state.cat));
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
    if (state.cat) Object.keys(set).forEach(function (n) { if (Learn.colorFor(state.colorMode, byN[n], state.temp).key !== state.cat) delete set[n]; });
    if (state.year != null) Object.keys(set).forEach(function (n) { if (Learn.year(byN[n]) > state.year) delete set[n]; });
    return set;
  }

  function applyFilters() {
    var set = matches(), count = Object.keys(set).length, q = state.query.trim();
    var filtering = !!(q || state.tag || state.cat || state.year != null);
    ELEMENTS.forEach(function (e) { tiles[e.number].classList.toggle("is-dim", filtering && !set[e.number]); });
    document.querySelectorAll("#tagChips .chip").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.tag === state.tag)); });
    document.querySelectorAll("#legend .chip").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.cat === state.cat)); });
    document.querySelectorAll("[data-view]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.view === state.view)); });
    document.querySelectorAll("[data-mode]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.mode === state.colorMode)); });
    var stateMode = state.colorMode === "state";
    $("thermo").hidden = !stateMode;
    if (stateMode) {
      var counts = { solid: 0, liquid: 0, gas: 0, unknown: 0 };
      ELEMENTS.forEach(function (e) { counts[Learn.stateAt(e.number, state.temp)]++; });
      $("tempOut").textContent = t("temp.count", { c: state.temp, f: Learn.toF(state.temp), s: counts.solid, l: counts.liquid, g: counts.gas });
    }
    var known = state.year == null ? 118 : Learn.knownBy(ELEMENTS, state.year).length;
    $("yearOut").textContent = state.year == null ? t("time.all") : t("time.year", { year: state.year, count: known });
    $("yearReset").hidden = state.year == null;

    var parts = [];
    if (state.tag) parts.push(tagLabel(state.tag));
    if (state.cat) parts.push(legendLabel(state.cat));
    if (state.year != null) parts.push("⏳ " + state.year);
    if (q) parts.push("“" + q + "”");
    $("status").textContent = filtering
      ? t(count === 1 ? "status.count1" : "status.count", { filters: parts.join(" + "), count: count }) +
        (count ? " " + t(canHover ? "status.hintHover" : "status.hintTap") : "")
      : "";

    var empty = $("empty");
    if (filtering && count === 0) {
      empty.hidden = false;
      empty.textContent = q ? t(state.tag || state.cat || state.year != null ? "empty.searchFilter" : "empty.search", { q: q }) : t("empty.filters");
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
        '<span class="row-title">' + nameSayHtml(e) + " " + e.emoji + '</span><span class="row-fun">' + esc(e.funFact) + "</span>");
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
    $("dName").innerHTML = nameSayHtml(e);
    $("dCat").textContent = catOne(e.category) + " · " +
      (e.group ? t("drawer.place", { period: e.period, group: e.group }) : t("drawer.placeF", { period: e.period }));
    $("dEmoji").textContent = e.emoji;
    $("dFun").textContent = e.funFact;
    $("dAbout").textContent = e.summary;
    $("dUses").innerHTML = e.uses.map(function (u) { return "<li>" + esc(u) + "</li>"; }).join("");
    $("dTags").innerHTML = e.tags.map(function (k) { return '<span class="chip">' + esc(tagLabel(k)) + "</span>"; }).join("");
    $("dWho").textContent = e.discoverer;
    $("dWhen").textContent = yearText(e);
    $("dPrize").textContent = e.prize;

    var pt = Learn.particles(e), sh = Learn.shells(e.number), st = Learn.state(e.number), mt = Learn.metalType(e), va = Learn.valence(e);
    $("dBohr").innerHTML = Learn.bohrSvg(e.number, e.symbol, colorOf(e));
    $("dParticles").innerHTML =
      "<dt>" + esc(t("atom.protons")) + "</dt><dd>" + pt.protons + "</dd>" +
      "<dt>" + esc(t("atom.neutrons")) + "</dt><dd>" + pt.neutrons + "</dd>" +
      "<dt>" + esc(t("atom.electrons")) + "</dt><dd>" + pt.electrons + "</dd>" +
      "<dt>" + esc(t("atom.shells")) + "</dt><dd>" + sh.join(", ") + "</dd>" +
      "<dt>" + esc(t("atom.state")) + "</dt><dd>" + esc(t("state." + st)) + "</dd>" +
      "<dt>" + esc(t("atom.type")) + "</dt><dd>" + esc(t("metal." + mt)) + "</dd>" +
      "<dt>" + esc(t("atom.valence")) + "</dt><dd>" + esc(va == null ? t("atom.valenceVaries") : String(va)) + "</dd>" +
      tempRows(e) +
      "<dt>" + esc(t("atom.origin")) + "</dt><dd>" + esc(t("origin." + Learn.origin(e))) + "</dd>";
    $("dDots").innerHTML = va == null ? "" : '<p class="d-dots-title">' + esc(t("atom.dots")) + "</p>" + Learn.dotSvg(e.symbol, va);
    $("dDots").hidden = va == null;

    var pics = IMAGES[e.number] || {}, credits = [];
    var photoNote = photoCaption(e, pics.photo);
    fillFigure($("dPhoto"), pics.photo, photoNote, photoNote || t("img.sample", { name: e.name }), e.number);
    if (pics.photo) credits.push(Object.assign({}, pics.photo, { label: e.name }));
    var caption = pics.thing && (e.caption || pics.thing.caption);
    fillFigure($("dThing"), pics.thing, caption, caption, e.number);
    if (pics.thing) credits.push(Object.assign({}, pics.thing, { label: pics.thing.article }));
    var people = pics.people || [];
    $("dPeople").innerHTML = people.length ? people.map(function (p) {
      credits.push(Object.assign({}, p, { label: p.name }));
      return '<figure class="person">' + imgTag(p, t("img.portrait", { name: p.name }), e.number, "person") + "<figcaption>" + esc(p.name) + "</figcaption></figure>";
    }).join("") : discoveryArt(e);
    $("dPeople").hidden = false;
    $("dCredits").innerHTML = creditsHtml(credits);
    $("dPrev").disabled = e.number === 1;
    $("dNext").disabled = e.number === 118;
    drawer.querySelector(".drawer-body").scrollTop = 0;
    if (state.viewed.indexOf(e.number) < 0) state.viewed.push(e.number);
    Progress.see(e.number);
    var units = Course.unitsFor(e.number);
    $("dCourse").hidden = !units.length;
    $("dCourseChips").innerHTML = units.map(function (id) {
      var m = Course.meta(id);
      return '<a class="d-course-chip" href="course.html?lang=' + i18n.lang() + "#" + id + '">' + m.emoji + " " +
        esc(t("course.unitN", { n: Course.units().indexOf(m) + 1 })) + ": " + esc(t("unit." + id)) + "</a>";
    }).join("");
  }

  function degrees(c) { return t("temp.deg", { c: Math.round(c * 10) / 10, f: Learn.toF(c) }); }
  function tempRows(e) {
    var p = Learn.phase(e.number), melt, boil;
    if (p[2] === "sub") { melt = t("atom.sublimes", { t: degrees(p[1]) }); boil = null; }
    else if (p[2] === "nosolid") { melt = t("atom.noSolid"); boil = degrees(p[1]); }
    else { melt = p[0] == null ? t("atom.notMeasured") : degrees(p[0]); boil = p[1] == null ? t("atom.notMeasured") : degrees(p[1]); }
    return "<dt>" + esc(t("atom.melts")) + "</dt><dd>" + esc(melt) + "</dd>" +
      (boil == null ? "" : "<dt>" + esc(t("atom.boils")) + "</dt><dd>" + esc(boil) + "</dd>");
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
    var head = correct ? t("quiz.right") : t("quiz.wrong", { answer: q.options[q.answerIndex] });
    return "<strong>" + esc(head) + "</strong><p>" + esc(q.explain) + "</p>" +
      (withLink ? '<button type="button" class="linkish" data-see="' + q.element + '">' + esc(t("quiz.see", { name: byN[q.element].name })) + "</button>" : "");
  }

  /* ---------- Quiz dialog ---------- */
  var quiz = $("quiz");
  var VERDICTS = [10, 8, 6, 3, 0];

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

  function streakText(s) { return s.streak >= 2 ? t("quiz.streak", { n: s.streak }) : ""; }

  function renderQuestion() {
    var s = state.session, q = s.questions[s.index];
    $("qCount").textContent = t(q.type === "truefalse" ? "quiz.countTF" : "quiz.countPick", { n: s.index + 1, total: s.questions.length });
    $("qPrompt").textContent = q.prompt;
    $("qBar").style.width = (s.index / s.questions.length * 100) + "%";
    $("qStreak").textContent = streakText(s);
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
    $("qStreak").textContent = streakText(s);
    $("qBar").style.width = ((s.index + 1) / s.questions.length * 100) + "%";
    var nextBtn = $("qNext");
    nextBtn.textContent = t(s.index + 1 < s.questions.length ? "quiz.next" : "quiz.score");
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
    for (var i = 0; i < VERDICTS.length; i++) if (s.score >= VERDICTS[i]) { $("qVerdict").textContent = t("verdict." + VERDICTS[i]); break; }
    $("qBest").textContent = t("quiz.best", { best: best, total: total, streak: s.bestStreak });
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
    $("popTitle").textContent = t("pop.title", { name: byN[n].name });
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

  /* ---------- My progress and review (spaced along the Ebbinghaus forgetting curve) ---------- */
  var review = $("review"), me = $("me"), rv = null;
  var LOCALES = { en: "en-US", zh: "zh-CN", fr: "fr-FR", es: "es-ES" };
  function num(n) { return Math.round(n).toLocaleString(LOCALES[i18n.lang()] || "en-US"); }
  function cloudOn() { return !!(window.Cloud && Cloud.enabled()); }

  function updateMeBar() {
    var st = Progress.stats(), user = cloudOn() && Cloud.user();
    $("meName").textContent = user ? user.name : "";
    $("meName").hidden = !user;
    $("meCount").textContent = t("me.bar", { n: st.explored });
    $("reviewBtn").textContent = t("review.button", { n: st.due });
    $("reviewBtn").hidden = !st.due;
  }

  function openReview() {
    var list = Progress.due();
    if (!list.length) return;
    if (list.some(function (id) { return typeof id === "string"; }) && !Course.ready(i18n.lang())) {
      // Course cards need their unit's text first. If it can't load (offline), review the rest.
      Course.load(i18n.lang(), function () { startReview(Course.reviewable(list)); });
      return;
    }
    startReview(Course.reviewable(list));
  }
  function reviewFailed() {
    var b = $("reviewBtn"), text = b.textContent;
    b.textContent = t("course.loadFailed");
    setTimeout(function () { b.textContent = text; }, 3000);
  }
  function startReview(list) {
    if (!list.length) return reviewFailed();
    hidePop();
    if (me.open) me.close();
    rv = { list: list, i: 0 };
    $("rPlay").hidden = false;
    $("rEnd").hidden = true;
    showReviewCard();
    if (!review.open) review.showModal();
  }
  function showReviewCard() {
    var id = rv.list[rv.i];
    $("rCount").textContent = t("review.count", { i: rv.i + 1, total: rv.list.length });
    $("rAnswer").hidden = true;
    $("rShow").hidden = false;
    $("rYes").hidden = $("rNo").hidden = true;
    review.classList.toggle("is-course", typeof id === "string");
    if (typeof id === "string") { // a course card: its question, under the unit's emoji
      var c = Course.card(id), m = Course.meta(c.unit);
      review.style.setProperty("--tile-bg", "#FFE38A");
      $("rPhoto").innerHTML = '<span class="r-course-q">' + c.front + "</span>";
      $("rTile").innerHTML = '<span class="r-num">' + esc(t("course.unitN", { n: Course.units().indexOf(m) + 1 })) + '</span><span class="r-sym">' + m.emoji + "</span>";
      $("rAsk").textContent = t("course.reviewAsk");
      $("rShow").focus();
      return;
    }
    $("rAsk").textContent = t("review.ask");
    var e = byN[id], pic = (IMAGES[e.number] || {}).photo;
    review.style.setProperty("--tile-bg", artColor(e));
    $("rCount").textContent = t("review.count", { i: rv.i + 1, total: rv.list.length });
    $("rPhoto").innerHTML = pic ? imgTag(pic, t("img.sample", { name: "?" }), e.number, "sample")
      : '<span class="art-swap">' + Art.sample(e, artColor(e)) + "</span>";
    $("rTile").innerHTML = '<span class="r-num">' + e.number + '</span><span class="r-sym">' + esc(e.symbol) + "</span>";
    $("rAnswer").hidden = true;
    $("rShow").hidden = false;
    $("rYes").hidden = $("rNo").hidden = true;
    $("rShow").focus();
  }
  function showReviewAnswer() {
    var id = rv.list[rv.i];
    if (typeof id === "string") {
      $("rAnswer").innerHTML = '<p class="r-course-a">' + Course.card(id).back + "</p>";
      $("rAnswer").hidden = false;
      $("rShow").hidden = true;
      $("rYes").hidden = $("rNo").hidden = false;
      $("rYes").focus();
      return;
    }
    var e = byN[id];
    $("rAnswer").innerHTML = '<p class="r-name">' + nameSayHtml(e) + " " + e.emoji + "</p><p>" +
      esc(t("review.usedFor", { use: e.uses[0] })) + '</p><p class="r-fun">' + esc(e.funFact) + "</p>";
    $("rAnswer").hidden = false;
    $("rShow").hidden = true;
    $("rYes").hidden = $("rNo").hidden = false;
    $("rYes").focus();
  }
  function gradeReview(remembered) {
    Progress.grade(rv.list[rv.i], remembered);
    rv.i++;
    if (rv.i < rv.list.length) return showReviewCard();
    $("rPlay").hidden = true;
    $("rEnd").hidden = false;
    $("rDone").textContent = rv.i === 1 ? t("review.doneOne") : t("review.done", { n: rv.i });
    $("rFinish").focus();
    updateMeBar();
  }

  function accountHtml() {
    var user = cloudOn() && Cloud.user();
    if (user) {
      return "<p>" + esc(t("account.signedIn", { name: user.name })) + '</p><button type="button" class="btn ghost" data-account="out">' +
        esc(t("account.signOut")) + "</button>";
    }
    var gap = i18n.lang() === "zh" ? "" : " "; // Chinese sentences sit side by side without a space
    var html = "<p>" + esc(t("me.guest")) + (cloudOn() ? gap + esc(t("me.guestSignIn")) : "") + "</p>";
    if (cloudOn()) {
      html += '<form class="me-login" id="meLogin" novalidate>' +
        '<label>' + esc(t("account.email")) + '<input type="email" id="meEmail" autocomplete="username" inputmode="email" autocapitalize="off" spellcheck="false"></label>' +
        '<label>' + esc(t("account.password")) + '<input type="password" id="mePass" autocomplete="current-password"></label>' +
        '<label class="me-show"><input type="checkbox" id="meShow"> ' + esc(t("account.show")) + "</label>" +
        '<div class="me-signin"><button type="submit" class="btn primary">' + esc(t("account.signIn")) + "</button>" +
        '<button type="button" class="btn ghost" data-account="up">' + esc(t("account.signUp")) + "</button>" +
        '<button type="button" class="linkish" data-account="reset">' + esc(t("account.forgot")) + "</button></div>" +
        '<p class="me-small">' + esc(t("account.signUpHint")) + "</p>" +
        '<p class="me-small me-login-msg" id="meLoginMsg" aria-live="polite"></p></form>';
      var pops = Cloud.providers();
      if (pops.length) {
        html += '<p class="me-or">' + esc(t("account.or")) + '</p><div class="me-signin">' + pops.map(function (p) {
          return '<button type="button" class="btn ghost" data-account="' + p + '">' + esc(t("account." + p)) + "</button>";
        }).join("") + "</div>";
      }
      if (Cloud.inWeChat() && Cloud.popupsOn()) html += '<p class="me-small">' + esc(t("account.wechat")) + "</p>";
    }
    return html + '<p class="me-small">' + esc(t(cloudOn() ? "me.keepSafe" : "me.keepSafeCode")) + "</p>";
  }
  function loginSay(key, vars, good) {
    var m = $("meLoginMsg");
    if (!m) return;
    m.textContent = t(key, vars);
    m.className = "me-small me-login-msg " + (good ? "is-good" : "is-wrong");
  }
  /* Sign in, create an account, or email a reset link, from the email form. */
  function emailAction(what) {
    var email = $("meEmail").value, pass = $("mePass").value;
    var bad = Cloud.checkLogin(email, pass, what !== "reset");
    if (bad) return loginSay(what === "reset" && !email.trim() ? "account.needEmail" : bad);
    loginSay("account.working", null, true);
    var job = what === "reset" ? Cloud.resetPassword(email, i18n.lang())
      : what === "up" ? Cloud.signUpEmail(email, pass) : Cloud.signInEmail(email, pass);
    job.then(function () {
      if (what === "reset") loginSay("account.resetSent", { email: email.trim() }, true);
    }, function (err) {
      // Asking for a reset never says whether an account exists, so strangers can't fish for emails.
      if (what === "reset" && Cloud.errorKey(err) === "account.errWrong") return loginSay("account.resetSent", { email: email.trim() }, true);
      loginSay(Cloud.errorKey(err));
    });
  }
  function bestsHtml() {
    var items = [], quizBest = PT.store.get("bestScore", 0), dig = PT.store.get("dig.best", 0), atom = PT.store.get("atom.soloBest", 0);
    var hunt = PT.store.keys().filter(function (k) { return /^hunt\.best\./.test(k) && PT.store.get(k, 0) > 0; }).length;
    if (quizBest) items.push(t("me.quiz", { n: quizBest }));
    if (dig) items.push(t("me.dig", { km: num(dig) }));
    if (hunt) items.push(hunt === 1 ? t("me.huntOne") : t("me.hunt", { n: hunt }));
    if (atom) items.push(t("me.atom", { n: atom }));
    if (!items.length) items.push(t("me.noGames"));
    return items.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
  }
  function fillMe() {
    var st = Progress.stats();
    $("meAccount").innerHTML = accountHtml();
    $("meExplored").textContent = t("me.explored", { n: st.explored });
    $("meMeter").style.width = (st.explored / 118 * 100).toFixed(1) + "%";
    $("meDue").textContent = st.due === 0 ? t("me.dueNone") : st.due === 1 ? t("me.dueOne") : t("me.due", { n: st.due });
    $("meMastered").textContent = st.mastered === 1 ? t("me.masteredOne") : t("me.mastered", { n: st.mastered });
    $("meMastered").hidden = !st.mastered;
    $("meReview").hidden = !st.due;
    $("meBests").innerHTML = bestsHtml();
    var cs = Course.summary();
    $("meCourse").textContent = t("course.meLine", { done: cs.done, total: cs.total }) +
      (cs.final == null ? "" : (i18n.lang() === "zh" ? "" : " ") + t("course.meFinal", { score: cs.final }));
  }
  function openMe() {
    hidePop();
    $("meMsg").textContent = "";
    fillMe();
    if (!me.open) me.showModal();
    $("meBody").scrollTop = 0;
  }
  function copyCode() {
    var code = Progress.toCode(), box = $("meCode");
    box.value = code;
    function manual() { box.focus(); box.select(); $("meMsg").textContent = t("me.copyManual"); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(function () { $("meMsg").textContent = t("me.copied"); }, manual);
    } else manual();
  }
  function importCode() {
    var ok = Progress.importCode($("meCode").value);
    $("meMsg").textContent = t(ok ? "me.imported" : "me.bad");
    if (ok) { $("meCode").value = ""; fillMe(); updateMeBar(); }
  }
  function setupMe() {
    $("meBtn").addEventListener("click", openMe);
    $("meClose").addEventListener("click", function () { me.close(); });
    me.addEventListener("click", function (ev) { if (ev.target === me) me.close(); });
    $("meReview").addEventListener("click", openReview);
    $("meCopy").addEventListener("click", copyCode);
    $("meImport").addEventListener("click", importCode);
    $("meAccount").addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-account]");
      if (!b || !cloudOn()) return;
      var what = b.getAttribute("data-account");
      if (what === "out") {
        return Cloud.signOut().catch(function () {
          $("meAccount").insertAdjacentHTML("beforeend", '<p class="me-small is-wrong">' + esc(t("account.signOutFailed")) + "</p>");
        });
      }
      if (what === "up" || what === "reset") return emailAction(what);
      Cloud.signIn(what).catch(function (err) {
        $("meAccount").insertAdjacentHTML("beforeend", '<p class="me-small is-wrong">' + esc(t(Cloud.errorKey(err))) + "</p>");
      });
    });
    $("meAccount").addEventListener("submit", function (ev) { ev.preventDefault(); emailAction("in"); });
    $("meAccount").addEventListener("change", function (ev) {
      if (ev.target.id === "meShow") $("mePass").type = ev.target.checked ? "text" : "password";
    });
    $("reviewBtn").addEventListener("click", openReview);
    $("rShow").addEventListener("click", showReviewAnswer);
    $("rYes").addEventListener("click", function () { gradeReview(true); });
    $("rNo").addEventListener("click", function () { gradeReview(false); });
    $("rClose").addEventListener("click", function () { review.close(); });
    $("rFinish").addEventListener("click", function () { review.close(); });
    review.addEventListener("close", updateMeBar);
    Progress.onChange(function () { updateMeBar(); });
    if (window.Cloud) Cloud.onUser(function () { updateMeBar(); if (me.open) fillMe(); });
  }

  /* ---------- Learn guide ---------- */
  var learn = $("learn");
  function fillLearn() { $("learnBody").innerHTML = i18n.pack().learnHtml || window.I18N.en.learnHtml; }
  function setupLearn() {
    $("learnBtn").addEventListener("click", function () {
      hidePop();
      fillLearn();
      learn.showModal();
      $("learnBody").scrollTop = 0;
    });
    $("learnClose").addEventListener("click", function () { learn.close(); });
    learn.addEventListener("click", function (ev) { if (ev.target === learn) learn.close(); });
  }

  /* ---------- Static text and language switching ---------- */
  function applyStaticText() {
    document.documentElement.lang = i18n.lang() === "zh" ? "zh-Hans" : i18n.lang();
    document.querySelectorAll("[data-i18n]").forEach(function (n) { n.textContent = t(n.dataset.i18n); });
    document.querySelectorAll("[data-i18n-attr]").forEach(function (n) {
      n.dataset.i18nAttr.split(";").forEach(function (pair) {
        var kv = pair.split(":");
        n.setAttribute(kv[0], t(kv[1]));
      });
    });
    $("tagline").textContent = t(canHover ? "tagline.hover" : "tagline.tap");
    $("courseCta").href = $("meCourseLink").href = "course.html?lang=" + i18n.lang();
    var h1 = document.querySelector(".banner h1");
    if (h1) h1.classList.toggle("is-long", t("title").length > 20); // long titles (French) get a smaller size
    document.title = t("title") + " · " + t("maker");
  }

  function renderAll() {
    applyStaticText();
    relabelTiles();
    relabelControls();
    updateMeBar();
    if (me.open) fillMe();
    if (review.open) review.close();
    recolor();
    spotlight(dailyElement(), true);
    applyFilters();
    if (drawer.open && state.current) fillDrawer(byN[state.current]);
    if (learn.open) fillLearn();
    if (quiz.open) quiz.close();
    hidePop();
  }

  function setLanguage(code) {
    var select = $("lang");
    select.disabled = true;
    i18n.load(code, function (err) {
      select.disabled = false;
      var got = err ? "en" : code;
      i18n.setLang(got);
      select.value = got;
      showLangFace(got);
      $("gamesBtn").href = "games.html?lang=" + got;
      PT.store.set("lang", got);
      localize();
      renderAll();
      openFromAddress();
    });
  }

  var SHORT = { en: "EN", zh: "中", es: "ES", fr: "FR" };
  function showLangFace(code) {
    var l = i18n.LANGS.filter(function (x) { return x.code === code; })[0] || i18n.LANGS[0];
    $("langFull").textContent = l.label;
    $("langShort").textContent = SHORT[l.code] || l.code.toUpperCase();
  }

  function setupLanguages() {
    var select = $("lang");
    i18n.LANGS.forEach(function (l) {
      var o = document.createElement("option");
      o.value = l.code;
      o.textContent = l.label;
      select.appendChild(o);
    });
    select.addEventListener("change", function () { setLanguage(select.value); });
  }

  /* ---------- Start ---------- */
  buildTable();
  buildFilters();
  setupDrawer();
  setupQuiz();
  setupPop();
  setupLearn();
  setupMe();
  setupLanguages();
  $("lang").value = "en";
  showLangFace("en");
  // "More ways to explore" starts open on wide screens and folded on phones, to keep the table close.
  $("more").open = !window.matchMedia("(max-width: 719px)").matches;
  renderAll();
  /* A link like ?el=26 opens that element's card (handy for sharing). */
  var openedFromAddress = false;
  function openFromAddress() {
    if (openedFromAddress) return;
    var m = /[?&]el=(\d{1,3})\b/.exec(window.location.search), n = m && parseInt(m[1], 10);
    if (n >= 1 && n <= 118) { openedFromAddress = true; openDrawer(n, tiles[n]); }
    else if (/[?&]me=1\b/.test(window.location.search)) { openedFromAddress = true; openMe(); }
    else if (/[?&]review=1\b/.test(window.location.search)) { openedFromAddress = true; openReview(); }
  }
  var startLang = i18n.initial(PT.store.get("lang", null));
  if (startLang !== "en") setLanguage(startLang);
  else openFromAddress();
})();
