/* Drawn pictures (inline SVG) for when there is no free photo, or a photo fails to load.
   Art.discovery(e, color)  - who found it: an ancient scene, a lab team, or one scientist
   Art.sample(e, color)     - stand-in for an element or "used in" photo
   All pictures are labelled as drawings by the page, so no one mistakes them for real photos. */
(function () {
  "use strict";

  // Elements people used long before anyone could name a discoverer.
  var ANCIENT = [6, 16, 26, 29, 47, 50, 51, 79, 80, 82];
  // Elements found by a whole lab team (GSI, Darmstadt) rather than one person.
  var TEAM = [107, 108, 109, 110, 111, 112];
  // Discoverers without a free photo who were women, drawn with long hair: Marguerite Perey (francium).
  var LONG_HAIR = [87];
  var SKIN = ["#f1c9a5", "#d9a37c", "#a8714f", "#f5d6b8", "#7b4b32"];
  var HAIR = ["#3b2a20", "#6b4a2b", "#b7b2a8", "#1f1b18", "#8a5a2b"];

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function pick(list, n, salt) { return list[(n * 7 + (salt || 0)) % list.length]; }

  function kind(e) {
    if (ANCIENT.indexOf(e.number) >= 0) return "ancient";
    if (TEAM.indexOf(e.number) >= 0) return "team";
    return "person";
  }

  /* One cartoon scientist, centred at x, with a lab coat. */
  function scientist(x, y, s, n, longHair) {
    var skin = pick(SKIN, n, 1), hair = pick(HAIR, n, 2);
    return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' +
      (longHair ? '<path d="M-23 -6 Q-26 -32 0 -30 Q26 -32 23 -6 L25 26 Q12 30 0 28 Q-12 30 -25 26 Z" fill="' + hair + '"/>' : "") +
      '<path d="M-34 60 Q-34 22 0 20 Q34 22 34 60 Z" fill="#fff" stroke="#cfd6e4" stroke-width="2"/>' + // coat
      '<path d="M-8 22 L0 40 L8 22 Z" fill="' + pick(["#4f7cff", "#ff7a59", "#2bb673", "#9b5de5"], n) + '"/>' + // shirt
      '<rect x="-7" y="10" width="14" height="14" rx="5" fill="' + skin + '"/>' + // neck
      '<circle cx="0" cy="-6" r="20" fill="' + skin + '"/>' + // head
      '<path d="M-21 -8 Q-20 -30 0 -29 Q20 -30 21 -8 Q14 -20 0 -19 Q-12 -20 -21 -8 Z" fill="' + hair + '"/>' +
      '<circle cx="-7" cy="-5" r="2.4" fill="#2a2a33"/><circle cx="7" cy="-5" r="2.4" fill="#2a2a33"/>' +
      '<path d="M-7 5 Q0 11 7 5" fill="none" stroke="#2a2a33" stroke-width="2.2" stroke-linecap="round"/>' +
      "</g>";
  }

  function flask(x, y, color) {
    return '<g transform="translate(' + x + " " + y + ')">' +
      '<path d="M-5 -16 h10 v10 l10 18 a4 4 0 0 1 -3.5 6 h-23 a4 4 0 0 1 -3.5 -6 l10 -18 Z" fill="#eef4ff" stroke="#2a2a33" stroke-width="2"/>' +
      '<path d="M-12 6 h24 l2.5 5 a3 3 0 0 1 -2.6 4.5 h-23.8 a3 3 0 0 1 -2.6 -4.5 Z" fill="' + color + '"/>' +
      '<circle cx="-2" cy="-20" r="2.5" fill="' + color + '" opacity=".7"/><circle cx="4" cy="-27" r="1.8" fill="' + color + '" opacity=".5"/>' +
      "</g>";
  }

  function badge(x, y, e, color, scale) {
    return '<g transform="translate(' + x + " " + y + ") scale(" + (scale || 1) + ')"><rect x="-17" y="-17" width="34" height="34" rx="7" fill="' + color +
      '" stroke="#2a2a33" stroke-width="2"/><text x="0" y="6" text-anchor="middle" font-size="16" font-weight="800" ' +
      'font-family="system-ui, sans-serif" fill="#1d1d2b">' + esc(e.symbol) + "</text></g>";
  }

  function ancient(e, color) {
    return '<svg class="art" viewBox="0 0 160 120" role="img" aria-hidden="true">' +
      '<defs><linearGradient id="sky' + e.number + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf8a"/>' +
      '<stop offset="1" stop-color="#ffe9c7"/></linearGradient></defs>' +
      '<rect width="160" height="120" rx="12" fill="url(#sky' + e.number + ')"/>' +
      '<circle cx="124" cy="30" r="14" fill="#fff3d6"/>' +
      '<path d="M0 86 L30 52 L52 74 L82 40 L118 80 L160 60 V120 H0 Z" fill="#c98e5a" opacity=".55"/>' +
      '<path d="M0 96 Q40 84 80 92 T160 90 V120 H0 Z" fill="#a9743f"/>' +
      // a fire with a pot over it, the way early people heated rocks and ores
      '<path d="M34 104 q-10 -14 2 -26 q0 10 8 12 q-2 -12 8 -18 q-2 14 8 18 q8 10 -2 14 Z" fill="#ff7a2f"/>' +
      '<path d="M40 104 q-4 -8 4 -14 q2 8 8 4 q2 6 -2 10 Z" fill="#ffd23f"/>' +
      '<path d="M26 74 h40 l-6 -16 h-28 Z" fill="#8a5a3c" stroke="#2a2a33" stroke-width="2"/>' +
      '<path d="M22 108 h52" stroke="#5b3a26" stroke-width="5" stroke-linecap="round"/>' +
      // a hammer and an anvil
      '<path d="M96 96 h30 l-4 -8 h-22 Z" fill="#5c6270" stroke="#2a2a33" stroke-width="2"/>' +
      '<rect x="104" y="96" width="14" height="10" fill="#5c6270" stroke="#2a2a33" stroke-width="2"/>' +
      '<path d="M128 62 l-14 22" stroke="#7a4b2a" stroke-width="4" stroke-linecap="round"/>' +
      '<rect x="122" y="54" width="18" height="10" rx="2" transform="rotate(32 131 59)" fill="#5c6270" stroke="#2a2a33" stroke-width="2"/>' +
      badge(26, 26, e, color, 0.8) +
      "</svg>";
  }

  function person(e, color) {
    return '<svg class="art" viewBox="0 0 160 120" role="img" aria-hidden="true">' +
      '<rect width="160" height="120" rx="12" fill="' + color + '" opacity=".35"/>' +
      '<rect x="8" y="8" width="144" height="104" rx="9" fill="#fff" opacity=".55"/>' +
      '<path d="M16 30 h40 M16 40 h28 M16 50 h34" stroke="#9aa6bd" stroke-width="3" stroke-linecap="round"/>' + // notes on the wall
      scientist(80, 66, 1, e.number, LONG_HAIR.indexOf(e.number) >= 0) +
      flask(130, 92, color) + badge(132, 30, e, color) +
      "</svg>";
  }

  function team(e, color) {
    return '<svg class="art" viewBox="0 0 160 120" role="img" aria-hidden="true">' +
      '<rect width="160" height="120" rx="12" fill="' + color + '" opacity=".35"/>' +
      // a particle accelerator ring behind the team
      '<ellipse cx="80" cy="44" rx="66" ry="24" fill="none" stroke="#4f7cff" stroke-width="5" opacity=".55"/>' +
      '<circle cx="138" cy="52" r="5" fill="#ff7a59"/><circle cx="24" cy="36" r="4" fill="#ffd23f"/>' +
      scientist(42, 82, 0.72, e.number + 1) + scientist(118, 82, 0.72, e.number + 3) + scientist(80, 78, 0.86, e.number) +
      badge(141, 101, e, color, 0.7) +
      "</svg>";
  }

  function sample(e, color) {
    var orbit = '<ellipse cx="0" cy="0" rx="74" ry="26" fill="none" stroke="#2a2a33" stroke-width="2.5" opacity=".35"/>';
    return '<svg class="art" viewBox="0 0 300 180" role="img" aria-hidden="true">' +
      '<rect width="300" height="180" rx="14" fill="' + color + '"/>' +
      '<g transform="translate(150 90)">' + orbit +
      orbit.replace("/>", ' transform="rotate(60)"/>') + orbit.replace("/>", ' transform="rotate(-60)"/>') +
      '<circle cx="74" cy="0" r="6" fill="#4f7cff"/><circle cx="-37" cy="-64" r="6" fill="#4f7cff"/>' +
      '<text x="0" y="22" text-anchor="middle" font-size="64" font-weight="800" font-family="system-ui, sans-serif" fill="#1d1d2b">' +
      esc(e.symbol) + "</text></g>" +
      '<text x="16" y="30" font-size="18" font-weight="700" font-family="system-ui, sans-serif" fill="#1d1d2b">' + e.number + "</text>" +
      "</svg>";
  }

  function discovery(e, color) {
    var k = kind(e);
    return k === "ancient" ? ancient(e, color) : k === "team" ? team(e, color) : person(e, color);
  }

  window.Art = { discovery: discovery, sample: sample, kind: kind, ANCIENT: ANCIENT, TEAM: TEAM };
})();
