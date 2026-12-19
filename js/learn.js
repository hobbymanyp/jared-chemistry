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
      { key: "nonmetal", color: "#A9C8FF" }, { key: "unknown", color: "#C9CCDA" }] }
  ];

  function colorFor(mode, el) {
    if (mode === "state" || mode === "metal") {
      var key = mode === "state" ? state(el.number) : metalType(el);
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
    year: year, knownBy: knownBy, COLOR_MODES: COLOR_MODES, colorFor: colorFor, bohrSvg: bohrSvg
  };
})();
