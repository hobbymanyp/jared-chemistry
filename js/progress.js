/* My progress: which cards a kid has opened, when to review them (Ebbinghaus-style gaps), and their
   best game and quiz scores. Everything lives in PT.store (this device). js/cloud.js copies it to the
   kid's account when they sign in; progress codes move it by hand. Needs js/table.js first. */
(function () {
  "use strict";

  var GAPS = [1, 2, 4, 7, 15, 30, 60];  // days until the next review, by step
  var MASTERED = 5;                      // recalled after a 15-day gap: "remembered well"
  var SESSION = 10;                      // most cards in one review
  var SYNCED = /^(cards|bestScore|dig\.best|atom\.soloBest|dig\.day\..+|hunt\.best\..+|course\.(u([1-9]|1[0-2])\.(r[1-4]|test)|final))$/;
  /* A card is an element (1–118) or a course card: unit, kind (key point, equation, lab, mistake), number. */
  var COURSE_CARD = /^u([1-9]|1[0-2])\.[kelm][1-9]\d?$/;
  var listeners = [], quiet = false;

  function isSynced(key) { return SYNCED.test(key); }
  function isElement(id) { return /^\d+$/.test(String(id)) && +id >= 1 && +id <= 118; }
  function isCardId(id) { return isElement(id) || COURSE_CARD.test(String(id)); }

  /* Day number in the kid's own time zone, so "due today" turns over at their midnight. */
  function today(now) {
    var t = now == null ? Date.now() : now;
    return Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 86400000);
  }

  function cards() { return PT.store.get("cards", {}) || {}; }
  function card(n) { return cards()[n] || null; }
  function saveCard(n, c) { var all = cards(); all[n] = c; PT.store.set("cards", all); }

  /* Opening a card for the first time puts it in the review list, due tomorrow. */
  function see(n, now) {
    if (card(n)) return;
    saveCard(n, { s: 0, d: today(now) + GAPS[0], l: now == null ? Date.now() : now });
  }

  function grade(n, remembered, now) {
    var c = card(n) || { s: 0 };
    var s = remembered ? Math.min(c.s + 1, GAPS.length - 1) : 0;
    saveCard(n, { s: s, d: today(now) + GAPS[s], l: now == null ? Date.now() : now });
  }

  /* Cards due for review, most overdue first: element numbers as numbers, course cards as ids like "u7.k1". */
  function byId(a, b) {
    var ea = isElement(a), eb = isElement(b);
    if (ea && eb) return a - b;
    if (ea !== eb) return ea ? -1 : 1;
    return a < b ? -1 : a > b ? 1 : 0;
  }
  function due(now, limit) {
    var all = cards(), day = today(now);
    return Object.keys(all).filter(function (n) { return all[n].d <= day; })
      .sort(function (a, b) { return all[a].d - all[b].d || byId(a, b); })
      .slice(0, limit || SESSION).map(function (n) { return isElement(n) ? Number(n) : n; });
  }

  function stats(now) {
    var all = cards(), day = today(now), keys = Object.keys(all);
    return {
      explored: keys.filter(isElement).length,
      courseCards: keys.filter(function (n) { return !isElement(n); }).length,
      due: keys.filter(function (n) { return all[n].d <= day; }).length,
      mastered: keys.filter(function (n) { return all[n].s >= MASTERED; }).length
    };
  }

  /* ---------- Copying and merging (two devices, or a device and the account) ---------- */
  function goodNumber(v) { return typeof v === "number" && isFinite(v) && v >= 0; }
  function goodCard(n, c) {
    return isCardId(n) && c && c.s === Math.floor(c.s) && c.s >= 0 && c.s < GAPS.length &&
      goodNumber(c.d) && goodNumber(c.l);
  }
  function newer(a, b) { // the card changed last wins; ties broken the same way from either side
    if (a.l !== b.l) return a.l > b.l ? a : b;
    if (a.s !== b.s) return a.s > b.s ? a : b;
    return a.d >= b.d ? a : b;
  }

  /* Keeps only progress, and only sensible values: a bad snapshot can never wipe good data. */
  function merge(a, b) {
    var out = { cards: {} };
    [a || {}, b || {}].forEach(function (snap) {
      Object.keys(snap).forEach(function (k) {
        if (!isSynced(k)) return;
        if (k === "cards") {
          var cs = snap.cards && typeof snap.cards === "object" ? snap.cards : {};
          Object.keys(cs).forEach(function (n) {
            if (!goodCard(n, cs[n])) return;
            var c = { s: cs[n].s, d: cs[n].d, l: cs[n].l };
            out.cards[n] = out.cards[n] ? newer(out.cards[n], c) : c;
          });
        } else if (goodNumber(snap[k])) {
          out[k] = out[k] == null ? snap[k] : Math.max(out[k], snap[k]);
        }
      });
    });
    return sorted(out);
  }
  function sorted(o) { // same keys in the same order, whichever side came first
    var r = {};
    Object.keys(o).sort().forEach(function (k) {
      r[k] = k === "cards" ? sorted(o.cards) : o[k];
    });
    return r;
  }

  function snapshot() {
    var out = {};
    PT.store.keys().forEach(function (k) { if (isSynced(k)) out[k] = PT.store.get(k); });
    return merge(out, {});
  }

  /* Writes a merged snapshot into this device without announcing each key as a new change. */
  function apply(snap) {
    quiet = true;
    try { Object.keys(snap).forEach(function (k) { if (isSynced(k)) PT.store.set(k, snap[k]); }); }
    finally { quiet = false; }
  }

  function toCode() { return "EE1:" + btoa(unescape(encodeURIComponent(JSON.stringify(snapshot())))); }

  /* Merges a progress code into this device. Returns false (and changes nothing) for anything else. */
  function importCode(text) {
    var m = /^EE1:([A-Za-z0-9+\/=]+)$/.exec(String(text || "").replace(/\s+/g, ""));
    if (!m) return false;
    var data;
    try { data = JSON.parse(decodeURIComponent(escape(atob(m[1])))); } catch (e) { return false; }
    if (!data || typeof data !== "object" || Array.isArray(data)) return false;
    apply(merge(snapshot(), data));
    listeners.forEach(function (fn) { fn("cards"); });
    return true;
  }

  /* Signing out of a shared device: the progress is safe in the account, so this device forgets it. */
  function clear() {
    PT.store.keys().forEach(function (k) { if (isSynced(k)) PT.store.remove(k); });
    listeners.forEach(function (fn) { fn("cards"); });
  }

  function onChange(fn) { listeners.push(fn); }

  // Every save of a progress key (including the games' existing best scores) tells the listeners.
  var plainSet = PT.store.set;
  PT.store.set = function (key, value) {
    plainSet(key, value);
    if (!quiet && isSynced(key)) listeners.forEach(function (fn) { fn(key); });
  };

  window.Progress = {
    GAPS: GAPS, MASTERED: MASTERED, today: today, card: card, see: see, grade: grade, due: due, stats: stats,
    isSynced: isSynced, isCardId: isCardId, merge: merge, snapshot: snapshot, apply: apply, toCode: toCode, importCode: importCode,
    clear: clear, onChange: onChange
  };
})();
