/* School helpers computed from the element data: atoms, shells, states, metal types, discovery years. */
(function () {
  /* Subshells in the order electrons fill them (the Madelung rule): sort by n + l, then by n. */
  var ORDER = [];
  for (var n = 1; n <= 7; n++) for (var l = 0; l < n && l <= 3; l++) ORDER.push({ n: n, l: l });
  ORDER.sort(function (a, b) { return (a.n + a.l) - (b.n + b.l) || a.n - b.n; });

  /* Real atoms that break the simple rule (electrons per shell, as listed by IUPAC/NIST data). */
  var EXCEPTIONS = {
    24: [2, 8, 13, 1], 29: [2, 8, 18, 1], 41: [2, 8, 18, 12, 1], 42: [2, 8, 18, 13, 1], 44: [2, 8, 18, 15, 1],
    45: [2, 8, 18, 16, 1], 46: [2, 8, 18, 18], 47: [2, 8, 18, 18, 1], 57: [2, 8, 18, 18, 9, 2],
    58: [2, 8, 18, 19, 9, 2], 64: [2, 8, 18, 25, 9, 2], 78: [2, 8, 18, 32, 17, 1], 79: [2, 8, 18, 32, 18, 1],
    89: [2, 8, 18, 32, 18, 9, 2], 90: [2, 8, 18, 32, 18, 10, 2], 91: [2, 8, 18, 32, 20, 9, 2],
    92: [2, 8, 18, 32, 21, 9, 2], 93: [2, 8, 18, 32, 22, 9, 2], 96: [2, 8, 18, 32, 25, 9, 2],
    103: [2, 8, 18, 32, 32, 8, 3]
  };

  function shells(number) {
    if (EXCEPTIONS[number]) return EXCEPTIONS[number].slice();
    var left = number, out = [];
    for (var i = 0; i < ORDER.length && left > 0; i++) {
      var s = ORDER[i], put = Math.min(left, 2 * (2 * s.l + 1));
      out[s.n - 1] = (out[s.n - 1] || 0) + put;
      left -= put;
    }
    for (var k = 0; k < out.length; k++) out[k] = out[k] || 0;
    return out;
  }

  function massNumber(el) {
    var m = String(el.mass).replace(/[\[\]]/g, "");
    return Math.round(parseFloat(m));
  }

  function particles(el) {
    return { protons: el.number, neutrons: massNumber(el) - el.number, electrons: el.number };
  }

  var GASES = [1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86];
  var LIQUIDS = [35, 80];
  function state(number) {
    if (GASES.indexOf(number) >= 0) return "gas";
    if (LIQUIDS.indexOf(number) >= 0) return "liquid";
    // Never made (or kept) in a visible amount, so nobody has seen it as a solid, liquid or gas.
    if (number === 85 || number === 87 || number >= 100) return "unknown";
    return "solid";
  }

  var METAL_FAMILIES = ["alkali-metal", "alkaline-earth", "transition-metal", "post-transition", "lanthanide", "actinide"];
  /* State at any temperature (°C), from melting and boiling points in js/data/phase.js. */
  function stateAt(number, tempC) {
    var p = (window.PHASE || {})[number];
    if (!p || (p[0] == null && p[1] == null)) return "unknown";
    var melt = p[0], boil = p[1], note = p[2];
    if (note === "sub") return tempC < boil ? "solid" : "gas";
    if (note === "nosolid") return tempC < boil ? "liquid" : "gas";
    if (tempC < melt) return "solid";
    if (boil == null) return "unknown";
    return tempC < boil ? "liquid" : "gas";
  }
  function phase(number) { return (window.PHASE || {})[number] || [null, null]; }
  function toF(c) { return Math.round(c * 9 / 5 + 32); }

  /* Valence (outer-shell) electrons for main-group elements; transition and f-block metals vary. */
  function valence(el) {
    if (el.number === 2) return 2;
    if (el.group === 1 || el.group === 2) return el.group;
    if (el.group >= 13 && el.group <= 18) return el.group - 10;
    return null;
  }

  /* Electron dot (Lewis) diagram: the symbol with one dot per valence electron, filling each side once before pairing. */
  function dotSvg(symbol, count) {
    var c = 60, d = 34, gap = 7;
    var sides = [[0, -1], [1, 0], [0, 1], [-1, 0]], used = [0, 0, 0, 0], out = [];
    for (var i = 0; i < count; i++) used[i % 4]++;
    if (count === 2 && symbol === "He") used = [2, 0, 0, 0]; // helium's two electrons share one shell: drawn as a pair
    out.push('<svg viewBox="0 0 120 120" width="120" height="120" role="img" aria-label="' + symbol + ": " + count + '" xmlns="http://www.w3.org/2000/svg">');
    out.push('<text x="60" y="72" text-anchor="middle" font-size="34" font-weight="800" fill="#17215C" font-family="sans-serif">' + symbol + "</text>");
    sides.forEach(function (s, k) {
      for (var j = 0; j < used[k]; j++) {
        var off = used[k] === 2 ? (j === 0 ? -gap : gap) : 0;
        var x = c + s[0] * d + (s[0] === 0 ? off : 0), y = c + s[1] * d + (s[1] === 0 ? off : 0) + 0;
        out.push('<circle class="dot" cx="' + x + '" cy="' + y + '" r="5" fill="#E8456B"/>');
      }
    });
    out.push("</svg>");
    return out.join("");
  }

  /* Where an element comes from: stable in nature, radioactive in nature, or made in labs. */
  function origin(el) {
    var n = el.number;
    if (n === 43 || n === 61 || n >= 93) return "lab";
    if (n >= 84) return "radioactive";
    return "stable";
  }

  function metalType(el) {
    if (el.category === "metalloid") return "metalloid";
    if (el.category === "unknown") return "unknown";
    return METAL_FAMILIES.indexOf(el.category) >= 0 ? "metal" : "nonmetal";
  }

  function year(el) {
    var m = String(el.year).match(/\d{3,4}/);
    return m ? parseInt(m[0], 10) : -Infinity;
  }

  function knownBy(elements, y) {
    return elements.filter(function (e) { return year(e) <= y; }).map(function (e) { return e.number; });
  }

  var COLOR_MODES = [
    { key: "family", options: null },
    { key: "state", options: [
      { key: "solid", color: "#FFD08A" }, { key: "liquid", color: "#8ED8F8" },
      { key: "gas", color: "#D3A9FF" }, { key: "unknown", color: "#C9CCDA" }] },
    { key: "metal", options: [
      { key: "metal", color: "#FFB0A0" }, { key: "metalloid", color: "#8FE3C8" },
      { key: "nonmetal", color: "#A9C8FF" }, { key: "unknown", color: "#C9CCDA" }] },
    { key: "origin", options: [
      { key: "stable", color: "#9FE2BF" }, { key: "radioactive", color: "#FFB36B" }, { key: "lab", color: "#C9B6FF" }] }
  ];

  function colorFor(mode, el, tempC) {
    if (mode === "state" || mode === "metal" || mode === "origin") {
      var key = mode === "state" ? stateAt(el.number, tempC == null ? 25 : tempC) : mode === "metal" ? metalType(el) : origin(el);
      var opts = COLOR_MODES.filter(function (m) { return m.key === mode; })[0].options;
      return opts.filter(function (o) { return o.key === key; })[0];
    }
    var c = window.PT.categoryInfo(el.category);
    return { key: c.key, color: c.color };
  }

  /* A simple electron-shell (Bohr) diagram: nucleus in the middle, one dot per electron on each ring. */
  function bohrSvg(number, symbol, color) {
    var sh = shells(number), size = 240, c = size / 2, inner = 36, outer = 112;
    var step = sh.length > 1 ? (outer - inner) / (sh.length - 1) : 0;
    var out = ['<svg viewBox="0 0 ' + size + " " + size + '" width="' + size + '" height="' + size +
      '" role="img" aria-label="' + symbol + ": " + sh.join(", ") + '" xmlns="http://www.w3.org/2000/svg">'];
    sh.forEach(function (count, i) {
      var r = sh.length > 1 ? inner + i * step : 60;
      out.push('<circle cx="' + c + '" cy="' + c + '" r="' + r.toFixed(1) + '" fill="none" stroke="#9AA0D0" stroke-width="1.2"/>');
      for (var k = 0; k < count; k++) {
        var a = (2 * Math.PI * k) / count - Math.PI / 2 + i * 0.35;
        out.push('<circle class="e" cx="' + (c + r * Math.cos(a)).toFixed(1) + '" cy="' + (c + r * Math.sin(a)).toFixed(1) +
          '" r="' + (count > 18 ? 2.8 : 3.6) + '" fill="#17215C"/>');
      }
    });
    out.push('<circle cx="' + c + '" cy="' + c + '" r="24" fill="' + color + '" stroke="#17215C" stroke-width="1.5"/>');
    out.push('<text x="' + c + '" y="' + (c + 6) + '" text-anchor="middle" font-size="17" font-weight="800" fill="#17215C" font-family="sans-serif">' + symbol + "</text>");
    out.push("</svg>");
    return out.join("");
  }

  window.Learn = {
    shells: shells, particles: particles, state: state, metalType: metalType,
    stateAt: stateAt, phase: phase, toF: toF, valence: valence, dotSvg: dotSvg, origin: origin,
    year: year, knownBy: knownBy, COLOR_MODES: COLOR_MODES, colorFor: colorFor, bohrSvg: bohrSvg
  };
})();
