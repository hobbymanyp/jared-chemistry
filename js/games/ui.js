/* Screens for the two element games. Every word comes from js/games/text.js through Games.GT. */
(function () {
  var G = window.Games, E = G.ELEMENTS, GT = G.GT;
  var $ = function (id) { return document.getElementById(id); };
  var lang = "en";
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function color(el) { return PT.categoryInfo(el.category).color; }
  function nm(n) { return G.name(n); }
  var LOCALE = { en: "en-US", zh: "zh-CN", fr: "fr-FR", es: "es-ES" };
  function fmt(n) { return Number(n).toLocaleString(LOCALE[lang] || "en-US"); }
  function tileHtml(n, extra, cls) {
    var el = E[n - 1];
    return '<a class="g-tile ' + (cls || "") + '" style="--tile-bg:' + color(el) + '" href="index.html?lang=' + lang + "&el=" + n +
      '" target="_blank" rel="noopener" title="' + esc(GT("tile.open", { name: nm(n) })) + '"><span class="t-num">' + n + "</span><b>" +
      esc(el.symbol) + "</b><small>" + esc(nm(n)) + "</small>" + (extra || "") + "</a>";
  }
  function say(box, text, kind) { box.textContent = text; box.className = "feedback " + (kind || ""); }
  /* Chinese doesn't put spaces between sentences. */
  function join() { return Array.prototype.filter.call(arguments, Boolean).join(lang === "zh" ? "" : " "); }

  /* ---------- Language ---------- */
  var SHORT = { en: "EN", zh: "中", es: "ES", fr: "FR" };
  function applyText() {
    document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang;
    document.querySelectorAll("[data-gt]").forEach(function (n) { n.textContent = GT(n.dataset.gt); });
    document.querySelectorAll("[data-gt-attr]").forEach(function (n) {
      var kv = n.dataset.gtAttr.split(":");
      n.setAttribute(kv[0], GT(kv[1]));
    });
    document.title = GT("page.title") + " · " + t("title");
    $("gameFooter").textContent = GT("page.footer", { maker: t("maker") });
    $("backLink").href = "index.html?lang=" + lang;
    $("meLink").href = "index.html?me=1&lang=" + lang;
    $("courseLink").href = "course.html?lang=" + lang;
    $("courseLink").textContent = t("course.cta");
    var l = i18n.LANGS.filter(function (x) { return x.code === lang; })[0];
    $("langFull").textContent = l.label;
    $("langShort").textContent = SHORT[lang];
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
      location.href = "games.html?lang=" + sel.value + location.hash;
    });
  }

  /* ---------- Hub ---------- */
  var screens = ["hub", "dig", "hunt", "atom"];
  function show(id) {
    screens.forEach(function (s) { $(s).hidden = s !== id; });
    if (id === "hub") refreshBests();
    window.scrollTo(0, 0);
  }
  function refreshBests() {
    var scored = 0;
    G.CATEGORIES.forEach(function (c) { if (PT.store.get("hunt.best." + c.id, 0) > 0) scored++; });
    $("huntBest").textContent = scored ? GT("hub.huntBest", { n: scored, total: G.CATEGORIES.length }) : "";
    var digBest = PT.store.get("dig.best", 0);
    $("digBest").textContent = digBest ? GT("hub.digBest", { km: fmt(digBest) }) : "";
    var solo = PT.store.get("atom.soloBest", 0);
    $("atomBest").textContent = solo ? GT("hub.atomBest", { n: solo }) : "";
  }
  function setupHub() {
    document.querySelectorAll("[data-open]").forEach(function (b) {
      b.addEventListener("click", function () {
        show(b.dataset.open);
        if (b.dataset.open === "dig") startDig(true);
        if (b.dataset.open === "hunt") startHunt(G.dailyCategory(new Date()), true);
        if (b.dataset.open === "atom") showSetup();
      });
    });
    document.querySelectorAll(".back-to-hub").forEach(function (b) {
      b.addEventListener("click", function () { stopAtom(); stopHuntTimer(); stopDig(); show("hub"); });
    });
  }

  /* ---------- Deep Dig: 7 questions, rarer answers dig deeper, depth stacks up ---------- */
  var dig = null, digDaily = false, digTimer = null;
  var TIER_COLOR = { common: "#7DDB8A", uncommon: "#6EC6FF", rare: "#C39BFF", gem: "#FFE066" };
  function square(r) { return r.n == null ? "⬛" : r.gem ? "💎" : { common: "🟩", uncommon: "🟦", rare: "🟪" }[r.tier]; }
  function stopDig() { if (digTimer) clearInterval(digTimer); digTimer = null; }
  function dayKey() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function drawEarth() {
    var R = 140, top = 10, D = 12742, y = function (km) { return top + Math.min(km, D) / D * 2 * R; };
    var r = function (fromCenterKm) { return R * fromCenterKm / 6371; };
    var svg = '<circle cx="150" cy="150" r="' + R + '" fill="#6B8F4E"/>' +
      '<circle cx="150" cy="150" r="' + (R - 4) + '" fill="#E8663A"/>' +
      '<circle cx="150" cy="150" r="' + r(3480).toFixed(1) + '" fill="#FFB43C"/>' +
      '<circle cx="150" cy="150" r="' + r(1221).toFixed(1) + '" fill="#FFF2A8"/>' +
      '<line x1="150" y1="' + top + '" x2="150" y2="' + (top + 2 * R) + '" stroke="#17215C" stroke-opacity=".35" stroke-width="10" stroke-dasharray="4 6"/>';
    var km = 0;
    dig.results.forEach(function (res) {
      if (!res.km) return;
      svg += '<line x1="150" y1="' + y(km).toFixed(1) + '" x2="150" y2="' + y(km + res.km).toFixed(1) + '" stroke="' +
        TIER_COLOR[res.gem ? "gem" : res.tier] + '" stroke-width="10" stroke-linecap="butt"/>';
      km += res.km;
    });
    svg += '<text x="160" y="' + (y(dig.total) + 8).toFixed(1) + '" font-size="22">⛏️</text>';
    $("earth").innerHTML = svg;
    $("earth").setAttribute("aria-label", GT("dig.earthLabel", { km: fmt(dig.total) }));
    $("digTotal").textContent = GT("dig.total", { km: fmt(dig.total) });
    $("digLayer").textContent = GT(dig.total === 0 ? "earth.surface" : "earth." + Dig.layerAt(dig.total));
  }
  function askQuestion() {
    var id = Dig.current(dig), c = G.categoryById(id), diff = G.difficulty(id);
    $("digKicker").textContent = GT("dig.kicker", { n: dig.index + 1, total: Dig.QUESTIONS });
    $("digEmoji").textContent = c.emoji;
    $("digTitle").textContent = c.title;
    $("digDiff").textContent = GT("diff." + diff);
    $("digDiff").className = "diff " + diff;
    $("digInput").value = "";
    $("digInput").focus();
    digTickView();
  }
  function digTickView() {
    var left = Dig.timeLeft(dig, Date.now());
    $("digBar").style.width = (left / Dig.PER_QUESTION_MS * 100) + "%";
    $("digBar").className = "timer-bar" + (left < 10000 ? " low" : "");
    $("digTime").textContent = GT("hunt.time", { s: Math.ceil(left / 1000) });
  }
  function logResult(res) {
    var c = G.categoryById(res.category);
    $("digLog").insertAdjacentHTML("afterbegin", '<li><span class="sq">' + square(res) + '</span><span><span class="q">' +
      (dig.results.length) + " · " + esc(c.emoji + " " + c.title) + '</span><br><span class="a">' + esc(res.n ? nm(res.n) : "—") +
      '</span><span class="deep">' + esc(GT("dig.deepest", { name: nm(res.deepest) })) + '</span></span><span class="km">+' +
      esc(GT("dig.total", { km: fmt(res.km) })) + "</span></li>");
  }
  function afterAnswer(res, message, kind) {
    logResult(res);
    drawEarth();
    say($("digFeedback"), join(message, res.gem ? "" : GT("dig.deepest", { name: nm(res.deepest) })), kind);
    if (dig.done) endDig(); else askQuestion();
  }
  function startDig(daily) {
    stopDig();
    digDaily = daily;
    dig = Dig.create(daily ? Dig.dailyCategories(new Date()) : Dig.randomCategories(), Date.now());
    $("digAsk").hidden = false;
    $("digEnd").hidden = true;
    $("digLog").innerHTML = "";
    say($("digFeedback"), daily && PT.store.get("dig.day." + dayKey(), 0) ? GT("dig.todayBest", { km: fmt(PT.store.get("dig.day." + dayKey(), 0)) }) : "");
    drawEarth();
    askQuestion();
    digTimer = setInterval(function () {
      if (!dig || dig.done) return;
      if (Dig.tick(dig, Date.now()) === "timeup") afterAnswer(dig.results[dig.results.length - 1], GT("dig.timeup"), "bad");
      else digTickView();
    }, 250);
  }
  function endDig() {
    stopDig();
    $("digAsk").hidden = true;
    $("digEnd").hidden = false;
    var best = Math.max(PT.store.get("dig.best", 0), dig.total);
    PT.store.set("dig.best", best);
    if (digDaily) PT.store.set("dig.day." + dayKey(), Math.max(PT.store.get("dig.day." + dayKey(), 0), dig.total));
    $("digEndTitle").textContent = GT("dig.endTitle", { km: fmt(dig.total) });
    $("digEndText").textContent = join(GT("dig.endText", { pct: Math.round(dig.total / 12742 * 100) }), GT("earth." + Dig.layerAt(dig.total)));
    $("digSquares").textContent = dig.results.map(square).join("");
    $("digAgain").focus();
  }
  function setupDig() {
    $("digForm").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var input = $("digInput"), text = input.value, r = Dig.answer(dig, text, Date.now()), fb = $("digFeedback");
      if (r.type === "ok") {
        afterAnswer(r, r.gem ? GT("dig.gotGem", { name: nm(r.el.number), km: fmt(r.km) })
          : GT("dig.got", { name: nm(r.el.number), tier: GT("tier." + r.tier), km: fmt(r.km) }), r.gem ? "good" : "good");
      } else if (r.type === "wrong") { say(fb, "✗ " + r.why, "bad"); input.value = ""; input.focus(); }
      else if (r.type === "unknown") { say(fb, GT("hunt.unknown", { text: text.trim() }), "bad"); input.focus(); }
    });
    $("digSkip").addEventListener("click", function () {
      if (!dig || dig.done) return;
      afterAnswer(Dig.skip(dig, Date.now()), GT("dig.skipped"), "meh");
    });
    $("digDaily").addEventListener("click", function () { startDig(true); });
    $("digNew").addEventListener("click", function () { startDig(false); });
    $("digAgain").addEventListener("click", function () { startDig(false); });
    $("digCopy").addEventListener("click", function () {
      var text = GT("dig.shareTitle") + (digDaily ? GT("dig.shareToday") : "") + " · " + GT("dig.total", { km: fmt(dig.total) }) + "\n" +
        dig.results.map(square).join("") + "\n" + location.href.split("?")[0].split("#")[0] + "?lang=" + lang + "#dig";
      var done = function () { $("digCopy").textContent = GT("hunt.copied"); setTimeout(function () { $("digCopy").textContent = GT("dig.copy"); }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { window.prompt(GT("hunt.copyPrompt"), text); });
      else window.prompt(GT("hunt.copyPrompt"), text);
    });
  }

  /* ---------- Element Hunt: the dig column (Earth's layers, rare answers deeper) ---------- */
  var LAYER_ICON = { surface: "🌱", rock: "🪨", mantle: "🔥", core: "💎" };
  var lastFound = null;
  function renderDig() {
    var d = Hunt.depth(hunt), html = "";
    Hunt.layers(hunt).forEach(function (L) {
      var here = d && d.key === L.key, hidden = L.answers.length - L.found.length;
      var tiles = L.found.map(function (n) {
        var badge = lastFound && lastFound.n === n ? '<span class="pts">+' + lastFound.points + "</span>" : "";
        return tileHtml(n, badge, (lastFound && lastFound.n === n ? "pop-in" : "") + (n === hunt.rare ? " rare" : ""));
      });
      if (hunt.done) {
        tiles = tiles.concat(L.answers.filter(function (n) { return L.found.indexOf(n) < 0; }).map(function (n) {
          return tileHtml(n, n === hunt.rare ? '<span class="gem">' + esc(GT("hunt.rarest")) + "</span>" : "", "missed" + (n === hunt.rare ? " rare" : ""));
        }));
      } else {
        for (var i = 0; i < hidden; i++) tiles.push('<span class="g-tile hidden-slot" aria-hidden="true">?</span>');
      }
      html += '<div class="band band-' + L.key + (here ? " is-here" : "") + (L.answers.length ? "" : " is-empty") + '">' +
        '<div class="band-head"><b>' + LAYER_ICON[L.key] + " " + esc(GT("layer." + L.key)) + "</b>" +
        '<span class="band-km">' + esc(GT("dig.km", { km: fmt(L.km) })) + "</span>" +
        (here ? '<span class="digger" aria-hidden="true">⛏️</span>' : "") +
        '<span class="band-count">' + esc(!L.answers.length ? GT("dig.none") : hunt.done ? L.found.length + " / " + L.answers.length : GT("dig.hidden", { n: hidden })) + "</span></div>" +
        '<div class="band-tiles">' + tiles.join("") + "</div></div>";
    });
    $("huntDig").innerHTML = '<p class="dig-title">' + esc(GT("dig.title")) + "</p>" + html +
      '<p class="dig-depth">' + esc(d ? GT("dig.depth", { km: fmt(d.km), layer: GT("layer." + d.key) }) : GT("dig.start")) + "</p>";
  }

  /* ---------- Element Hunt ---------- */
  var hunt = null, huntIsDaily = false, huntTimer = null, huntTotal = 1;
  function stopHuntTimer() { if (huntTimer) clearInterval(huntTimer); huntTimer = null; }
  function startHunt(catId, daily) {
    stopHuntTimer();
    var now = Date.now();
    hunt = Hunt.create(catId, now);
    huntTotal = hunt.endAt - now;
    huntIsDaily = daily;
    var c = G.categoryById(catId), diff = G.difficulty(catId);
    $("huntEmoji").textContent = c.emoji;
    $("huntTitle").textContent = c.title;
    $("huntKicker").textContent = GT(daily ? "hunt.kickerDaily" : "hunt.kicker");
    $("huntDiff").textContent = GT("diff." + diff);
    $("huntDiff").className = "diff " + diff;
    say($("huntFeedback"), "");
    lastFound = null;
    renderDig();
    ["huntReveal", "huntHint"].forEach(function (id) { $(id).hidden = false; $(id).disabled = false; });
    $("huntCopy").hidden = true;
    $("huntAgain").hidden = true;
    $("huntInput").disabled = false;
    $("huntInput").value = "";
    updateHunt();
    huntTimer = setInterval(huntTick, 250);
    $("huntInput").focus();
  }
  function updateHunt() {
    $("huntProgress").textContent = GT("hunt.progress", { n: hunt.found.length, total: hunt.answers.length });
    $("huntScore").textContent = GT("hunt.score", { n: hunt.score });
    $("huntHint").textContent = GT("hunt.hint", { n: hunt.hintsLeft });
    $("huntHint").disabled = hunt.done || hunt.hintsLeft <= 0;
    var left = Hunt.timeLeft(hunt, Date.now());
    var frac = hunt.done && !isFinite(left) ? 0 : Math.max(0, Math.min(1, left / huntTotal));
    $("huntBar").style.width = (frac * 100) + "%";
    $("huntBar").className = "timer-bar" + (left < 15000 ? " low" : "");
    $("huntTime").textContent = GT("hunt.time", { s: Math.ceil(left / 1000) });
  }
  function huntTick() {
    if (!hunt) return;
    if (Hunt.tick(hunt, Date.now()) === "timeup") finishHunt("timeup");
    else if (!hunt.done) updateHunt();
  }
  function submitHunt(ev) {
    ev.preventDefault();
    var input = $("huntInput"), text = input.value, r = Hunt.guess(hunt, text, Date.now()), fb = $("huntFeedback");
    if (r.type === "done") return finishHunt("timeup");
    if (r.type === "found") {
      lastFound = { n: r.el.number, points: r.points };
      renderDig();
      say(fb, join(GT(r.rareFind ? "hunt.foundRare" : "hunt.found", { name: nm(r.el.number), points: r.points }) +
        (r.rarity === "rare" && !r.rareFind ? GT("hunt.rareOne") : ""),
        r.deeper && r.layer !== "surface" ? GT("dig.deeper", { layer: GT("layer." + r.layer) }) : ""), "good");
      input.value = "";
    } else if (r.type === "repeat") say(fb, GT("hunt.repeat", { name: nm(r.el.number) }), "meh");
    else if (r.type === "wrong") { say(fb, "✗ " + r.why, "bad"); input.value = ""; }
    else if (r.type === "unknown") say(fb, GT("hunt.unknown", { text: text.trim() }), "bad");
    updateHunt();
    if (hunt.done) finishHunt(r.type === "found" ? "all" : "timeup", r.timeBonus);
    else input.focus();
  }
  function finishHunt(why, bonus) {
    if (!huntTimer && !hunt.done) return;
    stopHuntTimer();
    Hunt.reveal(hunt);
    var key = "hunt.best." + hunt.category, best = Math.max(PT.store.get(key, 0), hunt.score);
    PT.store.set(key, best);
    lastFound = null;
    renderDig();
    $("huntInput").disabled = true;
    $("huntReveal").hidden = true;
    $("huntHint").hidden = true;
    $("huntCopy").hidden = false;
    $("huntAgain").hidden = false;
    var lead = why === "all" ? GT("hunt.allFound", { bonus: bonus || 0 }) : join(why === "timeup" ? GT("hunt.timeUp") : "", GT("hunt.revealed"));
    updateHunt();
    say($("huntFeedback"), join(lead, GT("hunt.final", { score: hunt.score, best: best })), why === "all" ? "good" : "");
    $("huntAgain").focus();
  }
  function newHunt() {
    var options = G.CATEGORIES.filter(function (c) { return c.id !== hunt.category; });
    startHunt(options[Math.floor(Math.random() * options.length)].id, false);
  }
  function setupHunt() {
    $("huntForm").addEventListener("submit", submitHunt);
    $("huntReveal").addEventListener("click", function () { finishHunt("gaveup"); });
    $("huntDaily").addEventListener("click", function () { startHunt(G.dailyCategory(new Date()), true); });
    $("huntNew").addEventListener("click", newHunt);
    $("huntAgain").addEventListener("click", newHunt);
    $("huntHint").addEventListener("click", function () {
      var sym = Hunt.hint(hunt);
      say($("huntFeedback"), sym ? GT("hunt.hintText", { symbol: sym }) : GT("hunt.noHints"), "meh");
      updateHunt();
      $("huntInput").focus();
    });
    $("huntCopy").addEventListener("click", function () {
      var c = G.categoryById(hunt.category);
      var text = GT("hunt.shareTitle") + (huntIsDaily ? GT("hunt.shareToday") : "") + ": " + c.emoji + " " + c.title + "\n" +
        GT("hunt.shareLine", { n: hunt.found.length, total: hunt.answers.length, score: hunt.score }) +
        (hunt.found.indexOf(hunt.rare) >= 0 ? GT("hunt.shareRare") : "") + "\n" + location.href.split("?")[0].split("#")[0] + "?lang=" + lang;
      var done = function () { $("huntCopy").textContent = GT("hunt.copied"); setTimeout(function () { $("huntCopy").textContent = GT("hunt.copy"); }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { window.prompt(GT("hunt.copyPrompt"), text); });
      else window.prompt(GT("hunt.copyPrompt"), text);
    });
  }

  /* ---------- Hot Atom ---------- */
  var setup = { count: PT.store.get("atom.count", 2), lives: PT.store.get("atom.lives", 2), names: PT.store.get("atom.names", []),
    mode: PT.store.get("atom.mode", "pass"), level: PT.store.get("atom.level", "normal"), turn: PT.store.get("atom.turn", 15) };
  var atom = null, timer = null;
  function segButtons(box, values, current, onPick, label) {
    box.innerHTML = "";
    values.forEach(function (v) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = label ? label(v) : v;
      b.setAttribute("aria-pressed", String(v === current));
      b.addEventListener("click", function () { onPick(v); });
      box.appendChild(b);
    });
  }
  function defaultName(i) { return GT("atom.player", { n: i + 1 }); }
  function showSetup() {
    stopAtom();
    $("atomSetup").hidden = false;
    ["atomPlay", "atomCritical", "atomOver"].forEach(function (id) { $(id).hidden = true; });
    var vsBot = setup.mode === "bot";
    segButtons($("atomMode"), ["pass", "bot"], setup.mode, function (v) { readNames(); setup.mode = v; showSetup(); },
      function (v) { return GT(v === "bot" ? "atom.modeBot" : "atom.modePass"); });
    segButtons($("atomCount"), [1, 2, 3, 4, 5, 6], setup.count, function (v) { readNames(); setup.count = v; showSetup(); });
    segButtons($("atomLevel"), ["easy", "normal", "hard"], setup.level, function (v) { readNames(); setup.level = v; showSetup(); },
      function (v) { return GT("atom." + v); });
    segButtons($("atomTurn"), [10, 15, 20], setup.turn, function (v) { readNames(); setup.turn = v; showSetup(); });
    segButtons($("atomLives"), [1, 2, 3], setup.lives, function (v) { readNames(); setup.lives = v; showSetup(); });
    $("rowCount").hidden = vsBot;
    $("rowLevel").hidden = !vsBot;
    var html = "", count = vsBot ? 1 : setup.count;
    for (var i = 0; i < count; i++) {
      var dflt = vsBot ? GT("atom.you") : defaultName(i);
      html += '<label class="name-field"><span>' + esc(dflt) + '</span><input type="text" maxlength="14" value="' +
        esc((vsBot ? setup.youName : setup.names[i]) || dflt) + '"></label>';
    }
    $("atomNames").innerHTML = html;
  }
  function readNames() {
    var vals = Array.prototype.map.call(document.querySelectorAll("#atomNames input"), function (inp) { return inp.value.trim(); });
    if (setup.mode === "bot") { setup.youName = vals[0] || ""; return; }
    setup.names = vals.map(function (v, i) { return v || defaultName(i); });
  }
  function stopAtom() { if (timer) clearInterval(timer); timer = null; }
  function playScreen() {
    $("atomPlay").hidden = false;
    $("atomCritical").hidden = true;
    $("atomOver").hidden = true;
    say($("atomFeedback"), "");
    renderAtom();
    $("atomInput").value = "";
    $("atomInput").focus();
  }
  function renderAtom() {
    var c = G.categoryById(atom.category), p = atom.players[atom.turn];
    $("atomEmoji").textContent = c.emoji;
    $("atomTitle").textContent = c.title;
    $("atomLeft").textContent = GT("atom.left", { n: G.answers(atom.category).length - atom.used.length });
    $("atomHolder").innerHTML = atom.players.length === 1 ? esc(GT("atom.soloHolder")) :
      p.bot ? GT("atom.botHolder", { name: "<b>" + esc(p.name) + "</b>" })
        : atom.players.some(function (x) { return x.bot; }) ? esc(GT("atom.yourTurn"))
        : GT("atom.holder", { name: "<b>" + esc(p.name) + "</b>" });
    $("atomHint").disabled = atom.hintUsed || !!p.bot;
    $("atomInput").disabled = !!p.bot;
    $("atomInput").placeholder = p.bot ? GT("atom.botThinking", { name: p.name }) : GT("atom.placeholder");
    if (!p.bot) $("atomInput").focus();
    $("atomBoard").innerHTML = atom.players.map(function (pl, i) {
      return '<div class="player' + (i === atom.turn ? " is-turn" : "") + (pl.out ? " is-out" : "") + '"><b>' + esc(pl.name) +
        "</b><span>" + (pl.out ? esc(GT("atom.out")) : "❤️".repeat(pl.lives)) + "</span><small>" +
        esc(pl.score === 1 ? GT("atom.answers1") : GT("atom.answers", { n: pl.score })) + "</small></div>";
    }).join("");
    $("atomUsed").innerHTML = atom.used.length ? "<span>" + esc(GT("atom.used")) + "</span> " + atom.used.map(function (n) {
      return '<span class="chip-sym" style="--tile-bg:' + color(E[n - 1]) + '" title="' + esc(nm(n)) + '">' + esc(E[n - 1].symbol) + "</span>";
    }).join("") : "";
  }
  function loop() {
    if (!atom || atom.phase !== "playing") return;
    var now = Date.now(), left = HotAtom.timeLeft(atom, now), frac = left / atom.turnMs;
    $("atomCountdown").textContent = Math.ceil(left / 1000);
    $("atomBar").style.width = (frac * 100) + "%";
    $("atomBar").className = "timer-bar" + (frac < 0.34 ? " low" : "");
    $("hotAtom").setAttribute("class", "hot-atom " + (frac > 0.5 ? "calm" : frac > 0.25 ? "nervous" : "frantic"));
    var moved = HotAtom.botMove(atom, now);
    if (moved) {
      var bot = atom.players[moved.player];
      say($("atomFeedback"), moved.exhausted ? GT("atom.okExhausted", { name: nm(moved.el.number) })
        : GT("atom.botSays", { name: bot.name, el: nm(moved.el.number) }), "meh");
      renderAtom();
      return;
    }
    var ev = HotAtom.tick(atom, now);
    if (ev) critical(ev);
  }
  function critical(ev) {
    var p = atom.players[ev.player];
    if (atom.phase === "over") return gameOver();
    $("atomPlay").hidden = true;
    $("atomCritical").hidden = false;
    $("critTitle").textContent = GT("atom.critTitle", { name: p.name });
    $("critText").textContent = join(GT(ev.out ? "atom.critOut" : "atom.critLife", { name: p.name }), ev.missed.length ? GT("atom.couldSay") : "");
    $("critMissed").innerHTML = ev.missed.map(function (n) { return tileHtml(n); }).join("");
    $("critNext").focus();
  }
  function gameOver() {
    stopAtom();
    $("atomPlay").hidden = true;
    $("atomCritical").hidden = true;
    $("atomOver").hidden = false;
    if (atom.players.length === 1) {
      var score = atom.players[0].score, best = Math.max(PT.store.get("atom.soloBest", 0), score);
      PT.store.set("atom.soloBest", best);
      $("overTitle").textContent = GT("atom.soloOver", { n: score });
      $("overText").textContent = GT("atom.soloBest", { n: best });
    } else {
      var w = atom.players[atom.winner];
      $("overTitle").textContent = GT("atom.wins", { name: w.name });
      $("overText").textContent = GT("atom.winsText", { n: w.score }) + (lang === "zh" ? "" : " ") +
        atom.players.filter(function (pl) { return pl !== w; }).map(function (pl) { return pl.name + ": " + pl.score; }).join(" · ");
    }
    $("overAgain").focus();
  }
  function setupAtom() {
    $("atomStart").addEventListener("click", function () {
      readNames();
      ["count", "lives", "names", "mode", "level", "turn"].forEach(function (k) { PT.store.set("atom." + k, setup[k]); });
      var vsBot = setup.mode === "bot";
      var names = vsBot ? [setup.youName || GT("atom.you"), GT("atom.botName")] : setup.names.slice(0, setup.count);
      atom = HotAtom.create(names, setup.lives, Math.random, Date.now(),
        { turnMs: setup.turn * 1000, bots: vsBot ? { 1: setup.level } : {} });
      $("atomSetup").hidden = true;
      playScreen();
      timer = setInterval(loop, 100);
    });
    $("atomForm").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var input = $("atomInput"), text = input.value, before = atom.players[atom.turn].name;
      var r = HotAtom.answer(atom, text, Date.now()), fb = $("atomFeedback");
      if (r.type === "ok") {
        input.value = "";
        var name = nm(r.el.number);
        if (r.exhausted) say(fb, GT("atom.okExhausted", { name: name }), "good");
        else if (atom.players.length === 1) say(fb, GT("atom.okSolo", { name: name }), "good");
        else say(fb, GT("atom.okPass", { name: name, from: before, to: atom.players[atom.turn].name }), "good");
        renderAtom();
      } else if (r.type === "used") say(fb, GT("atom.usedMsg", { name: nm(r.el.number) }), "meh");
      else if (r.type === "wrong") { say(fb, "✗ " + r.why, "bad"); input.value = ""; }
      else if (r.type === "unknown") say(fb, GT("atom.unknown", { text: text.trim() }), "bad");
      input.focus();
    });
    $("atomHint").addEventListener("click", function () {
      var h = HotAtom.hint(atom);
      if (h) say($("atomFeedback"), GT("atom.hintText", { symbol: h }), "meh");
      $("atomHint").disabled = true;
      $("atomInput").focus();
    });
    $("critNext").addEventListener("click", function () { HotAtom.next(atom, Date.now()); playScreen(); });
    $("overAgain").addEventListener("click", showSetup);
  }

  /* ---------- Start: pick the language (same choice as the main page), load its element names, then show the hub ---------- */
  function start() {
    applyText();
    setupLanguages();
    setupHub();
    setupDig();
    setupHunt();
    setupAtom();
    var hash = (location.hash || "").replace("#", "");
    if (hash === "hunt" || hash === "atom" || hash === "dig") document.querySelector('[data-open="' + hash + '"]').click();
    else show("hub");
  }
  var want = i18n.initial(PT.store.get("lang", null));
  i18n.load(want, function (err) {
    lang = err ? "en" : want;
    i18n.setLang(lang);
    var names = {};
    if (lang !== "en") {
      var el = i18n.pack().el || {};
      Object.keys(el).forEach(function (n) { names[n] = el[n][0]; });
    }
    G.setLanguage(lang, names);
    PT.store.set("lang", lang);
    start();
  });
})();
