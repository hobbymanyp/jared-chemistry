/* Screens for the two element games. English only for now; wording that the logic produces lives in text.js. */
(function () {
  var G = window.Games, E = G.ELEMENTS;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function color(el) { return PT.categoryInfo(el.category).color; }
  function tileHtml(n, extra, cls) {
    var el = E[n - 1];
    return '<a class="g-tile ' + (cls || "") + '" style="--tile-bg:' + color(el) + '" href="index.html?el=' + n +
      '" target="_blank" rel="noopener" title="Open ' + esc(el.name) + '’s card"><span class="t-num">' + n + "</span><b>" + esc(el.symbol) +
      "</b><small>" + esc(el.name) + "</small>" + (extra || "") + "</a>";
  }

  /* ---------- Hub ---------- */
  var screens = ["hub", "hunt", "atom"];
  function show(id) {
    screens.forEach(function (s) { $(s).hidden = s !== id; });
    if (id === "hub") refreshBests();
    window.scrollTo(0, 0);
  }
  function refreshBests() {
    var total = 0;
    G.CATEGORIES.forEach(function (c) { total += PT.store.get("hunt.best." + c.id, 0) > 0 ? 1 : 0; });
    $("huntBest").textContent = total ? "🏅 You’ve scored in " + total + " of " + G.CATEGORIES.length + " categories" : "";
    var solo = PT.store.get("atom.soloBest", 0);
    $("atomBest").textContent = solo ? "🏅 Solo best: " + solo + " answers" : "";
  }
  document.querySelectorAll("[data-open]").forEach(function (b) {
    b.addEventListener("click", function () {
      show(b.dataset.open);
      if (b.dataset.open === "hunt") startHunt(G.dailyCategory(new Date()), true);
      if (b.dataset.open === "atom") showSetup();
    });
  });
  document.querySelectorAll(".back-to-hub").forEach(function (b) {
    b.addEventListener("click", function () { stopAtom(); show("hub"); });
  });

  /* ---------- Element Hunt ---------- */
  var hunt = null, huntIsDaily = false;
  function startHunt(catId, daily) {
    hunt = Hunt.create(catId);
    huntIsDaily = daily;
    var c = G.categoryById(catId);
    $("huntEmoji").textContent = c.emoji;
    $("huntTitle").textContent = c.title;
    $("huntKicker").textContent = (daily ? "📅 Today’s hunt · " : "") + "Find every element that fits:";
    $("huntFeedback").textContent = "";
    $("huntFeedback").className = "feedback";
    $("huntTray").innerHTML = "";
    $("huntReveal").hidden = false;
    $("huntCopy").hidden = true;
    $("huntInput").disabled = false;
    updateHunt();
    $("huntInput").value = "";
    $("huntInput").focus();
  }
  function updateHunt() {
    $("huntProgress").textContent = "Found " + hunt.found.length + " of " + hunt.answers.length;
    $("huntScore").textContent = hunt.score + " points";
  }
  function say(box, text, kind) {
    box.textContent = text;
    box.className = "feedback " + (kind || "");
  }
  $("huntForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var input = $("huntInput"), text = input.value, r = Hunt.guess(hunt, text), fb = $("huntFeedback");
    if (r.type === "found") {
      var badge = '<span class="pts">+' + r.points + "</span>" + (r.rareFind ? '<span class="gem">💎 Rare find!</span>' : "");
      $("huntTray").insertAdjacentHTML("beforeend", tileHtml(r.el.number, badge, "pop-in" + (r.rareFind ? " rare" : "")));
      say(fb, (r.rareFind ? "💎 Rare find! " : "✓ ") + r.el.name + "! +" + r.points + " points" +
        (r.rarity === "rare" && !r.rareFind ? " (a rare one!)" : ""), "good");
      input.value = "";
    } else if (r.type === "repeat") say(fb, "You already found " + r.el.name + ".", "meh");
    else if (r.type === "wrong") { say(fb, "✗ " + r.why, "bad"); input.value = ""; }
    else if (r.type === "unknown") say(fb, "Hmm, “" + text.trim() + "” isn’t an element name or symbol. Check the spelling?", "bad");
    updateHunt();
    if (hunt.done) finishHunt(true);
    input.focus();
  });
  function finishHunt(all) {
    var rev = Hunt.reveal(hunt), key = "hunt.best." + hunt.category;
    var best = Math.max(PT.store.get(key, 0), hunt.score);
    PT.store.set(key, best);
    rev.missed.forEach(function (n) {
      $("huntTray").insertAdjacentHTML("beforeend", tileHtml(n, n === hunt.rare ? '<span class="gem">💎 Rarest</span>' : "", "missed" + (n === hunt.rare ? " rare" : "")));
    });
    $("huntInput").disabled = true;
    $("huntReveal").hidden = true;
    $("huntCopy").hidden = false;
    say($("huntFeedback"), (all ? "🎉 You found them all! " : "Here’s the whole set. The faded tiles are the ones you missed. ") +
      "Score: " + hunt.score + " · Best: " + best + ". Tap any tile to read about it.", all ? "good" : "");
  }
  $("huntReveal").addEventListener("click", function () { finishHunt(false); });
  $("huntDaily").addEventListener("click", function () { startHunt(G.dailyCategory(new Date()), true); });
  $("huntNew").addEventListener("click", function () {
    var options = G.CATEGORIES.filter(function (c) { return c.id !== hunt.category; });
    startHunt(options[Math.floor(Math.random() * options.length)].id, false);
  });
  $("huntCopy").addEventListener("click", function () {
    var c = G.categoryById(hunt.category);
    var text = "🔎 Element Hunt" + (huntIsDaily ? " (today)" : "") + ": " + c.emoji + " " + c.title + "\n" +
      "Found " + hunt.found.length + "/" + hunt.answers.length + " · " + hunt.score + " points" +
      (hunt.found.indexOf(hunt.rare) >= 0 ? " · 💎 rare find" : "") + "\n" + location.href.split("?")[0];
    var done = function () { $("huntCopy").textContent = "✓ Copied!"; setTimeout(function () { $("huntCopy").textContent = "📋 Copy my score"; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { window.prompt("Copy your score:", text); });
    else window.prompt("Copy your score:", text);
  });

  /* ---------- Hot Atom ---------- */
  var setup = { count: PT.store.get("atom.count", 2), lives: PT.store.get("atom.lives", 2), names: PT.store.get("atom.names", []) };
  var atom = null, timer = null;

  function segButtons(box, values, current, onPick) {
    box.innerHTML = "";
    values.forEach(function (v) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = v;
      b.setAttribute("aria-pressed", String(v === current));
      b.addEventListener("click", function () { onPick(v); });
      box.appendChild(b);
    });
  }
  function showSetup() {
    stopAtom();
    $("atomSetup").hidden = false;
    ["atomPlay", "atomCritical", "atomOver"].forEach(function (id) { $(id).hidden = true; });
    segButtons($("atomCount"), [1, 2, 3, 4, 5, 6], setup.count, function (v) { readNames(); setup.count = v; showSetup(); });
    segButtons($("atomLives"), [1, 2, 3], setup.lives, function (v) { readNames(); setup.lives = v; showSetup(); });
    var html = "";
    for (var i = 0; i < setup.count; i++) {
      html += '<label class="name-field"><span>Player ' + (i + 1) + '</span><input type="text" maxlength="14" value="' +
        esc(setup.names[i] || "Player " + (i + 1)) + '"></label>';
    }
    $("atomNames").innerHTML = html;
    $("atomNames").hidden = false;
  }
  function readNames() {
    setup.names = Array.prototype.map.call(document.querySelectorAll("#atomNames input"), function (inp, i) {
      return inp.value.trim() || "Player " + (i + 1);
    });
  }
  $("atomStart").addEventListener("click", function () {
    readNames();
    PT.store.set("atom.count", setup.count);
    PT.store.set("atom.lives", setup.lives);
    PT.store.set("atom.names", setup.names);
    atom = HotAtom.create(setup.names.slice(0, setup.count), setup.lives, Math.random, Date.now());
    $("atomSetup").hidden = true;
    playScreen();
    timer = setInterval(loop, 100);
  });
  function stopAtom() { if (timer) clearInterval(timer); timer = null; }

  function playScreen() {
    $("atomPlay").hidden = false;
    $("atomCritical").hidden = true;
    $("atomOver").hidden = true;
    $("atomFeedback").textContent = "";
    $("atomFeedback").className = "feedback";
    renderAtom();
    $("atomInput").value = "";
    $("atomInput").focus();
  }
  function renderAtom() {
    var c = G.categoryById(atom.category), p = atom.players[atom.turn];
    $("atomEmoji").textContent = c.emoji;
    $("atomTitle").textContent = c.title;
    $("atomHolder").innerHTML = atom.players.length === 1 ? "🔥 Keep the atom stable!" : "🔥 <b>" + esc(p.name) + "</b> has the atom!";
    $("atomHint").disabled = atom.hintUsed;
    $("atomBoard").innerHTML = atom.players.map(function (pl, i) {
      return '<div class="player' + (i === atom.turn ? " is-turn" : "") + (pl.out ? " is-out" : "") + '"><b>' + esc(pl.name) +
        "</b><span>" + (pl.out ? "out" : "❤️".repeat(pl.lives)) + "</span><small>" + pl.score + (pl.score === 1 ? " answer" : " answers") + "</small></div>";
    }).join("");
    $("atomUsed").innerHTML = atom.used.length ? "<span>Already used:</span> " + atom.used.map(function (n) {
      return '<span class="chip-sym" style="--tile-bg:' + color(E[n - 1]) + '">' + esc(E[n - 1].symbol) + "</span>";
    }).join("") : "";
  }
  function loop() {
    if (!atom || atom.phase !== "playing") return;
    var elapsed = (Date.now() - atom.fuseStart) / 1000;
    $("hotAtom").setAttribute("class", "hot-atom " + (elapsed < 8 ? "calm" : elapsed < 16 ? "nervous" : "frantic"));
    var ev = HotAtom.tick(atom, Date.now());
    if (ev) critical(ev);
  }
  $("atomForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var input = $("atomInput"), text = input.value, before = atom.players[atom.turn].name;
    var r = HotAtom.answer(atom, text, Date.now()), fb = $("atomFeedback");
    if (r.type === "ok") {
      input.value = "";
      if (r.exhausted) say(fb, "🎉 " + r.el.name + "! You used every answer, so everyone is safe. New category!", "good");
      else if (atom.players.length === 1) say(fb, "✓ " + r.el.name + "! Keep going.", "good");
      else say(fb, "✓ " + r.el.name + "! " + before + " passes the atom to " + atom.players[atom.turn].name + ".", "good");
      renderAtom();
    } else if (r.type === "used") say(fb, r.el.name + " was already used this round. Try another!", "meh");
    else if (r.type === "wrong") { say(fb, "✗ " + r.why, "bad"); input.value = ""; }
    else if (r.type === "unknown") say(fb, "Hmm, “" + text.trim() + "” isn’t an element name or symbol.", "bad");
    input.focus();
  });
  $("atomHint").addEventListener("click", function () {
    var h = HotAtom.hint(atom);
    if (h) say($("atomFeedback"), "💡 Try the element with the symbol " + h + ".", "meh");
    $("atomHint").disabled = true;
    $("atomInput").focus();
  });
  function critical(ev) {
    var p = atom.players[ev.player];
    if (atom.phase === "over") return gameOver();
    $("atomPlay").hidden = true;
    $("atomCritical").hidden = false;
    $("critTitle").textContent = "It went critical on " + p.name + "!";
    $("critText").textContent = (ev.out ? p.name + " is out of lives. " : p.name + " loses a life. ") +
      (ev.missed.length ? "You could have said:" : "");
    $("critMissed").innerHTML = ev.missed.map(function (n) { return tileHtml(n); }).join("");
    $("critNext").focus();
  }
  $("critNext").addEventListener("click", function () {
    HotAtom.next(atom, Date.now());
    playScreen();
  });
  function gameOver() {
    stopAtom();
    $("atomPlay").hidden = true;
    $("atomCritical").hidden = true;
    $("atomOver").hidden = false;
    if (atom.players.length === 1) {
      var score = atom.players[0].score, best = Math.max(PT.store.get("atom.soloBest", 0), score);
      PT.store.set("atom.soloBest", best);
      $("overTitle").textContent = "You kept it going for " + score + " answers!";
      $("overText").textContent = "Your best: " + best + ". Can you beat it?";
    } else {
      var w = atom.players[atom.winner];
      $("overTitle").textContent = w.name + " wins!";
      $("overText").textContent = "Last one standing, with " + w.score + " answers. " +
        atom.players.filter(function (pl) { return pl !== w; }).map(function (pl) { return pl.name + ": " + pl.score; }).join(" · ");
    }
    $("overAgain").focus();
  }
  $("overAgain").addEventListener("click", showSetup);

  /* Start on the hub, or straight in a game from a link like games.html#hunt */
  var start = (location.hash || "").replace("#", "");
  if (start === "hunt" || start === "atom") document.querySelector('[data-open="' + start + '"]').click();
  else show("hub");
})();
