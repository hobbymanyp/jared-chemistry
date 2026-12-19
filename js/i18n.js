/* Languages: t("key", {name: "Iron"}) looks a key up in the current language, then English.
   Each non-English language lives in js/i18n/<code>/ and is loaded only when someone picks it. */
(function () {
  window.I18N = window.I18N || {};
  var LANGS = [
    { code: "en", label: "English" },
    { code: "zh", label: "中文（简体）" },
    { code: "es", label: "Español" },
    { code: "fr", label: "Français" }
  ];
  var FILES = ["ui", "el-1", "el-2", "el-3", "bank"];
  var lang = "en";

  function t(key, vars) {
    var cur = (window.I18N[lang] || {}).ui || {}, en = (window.I18N.en || {}).ui || {};
    var s = cur[key] != null ? cur[key] : en[key];
    if (s == null) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
    return s;
  }

  function supported(code) { return LANGS.some(function (l) { return l.code === code; }); }

  /* Picks the starting language: ?lang= in the address, then the saved choice, then the browser's language. */
  function initial(saved) {
    var m = /[?&]lang=([a-z]{2})/i.exec(window.location.search);
    if (m && supported(m[1].toLowerCase())) return m[1].toLowerCase();
    if (saved && supported(saved)) return saved;
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || "en";
    var code = nav.slice(0, 2).toLowerCase();
    return supported(code) ? code : "en";
  }

  function load(code, done) {
    if (code === "en" || (window.I18N[code] && window.I18N[code].bank)) return done(null);
    var i = 0;
    (function next() {
      if (i >= FILES.length) return done(null);
      var s = document.createElement("script");
      s.src = "js/i18n/" + code + "/" + FILES[i++] + ".js?v=" + (window.APP_VERSION || "0");
      s.onload = next;
      s.onerror = function () { done(new Error("Could not load " + s.src)); };
      document.head.appendChild(s);
    })();
  }

  /* Returns copies of the English element records with this language's text swapped in. */
  function localizeElements(base, pack) {
    var common = (pack && pack.common) || {}, el = (pack && pack.el) || {}, pron = (pack && pack.pron) || {};
    function c(s) { return common[s] != null ? common[s] : s; }
    return base.map(function (e) {
      var tr = el[e.number], out = {};
      for (var k in e) out[k] = e[k];
      out.nameEn = e.name;
      if (pron[e.number]) out.pron = pron[e.number]; // how to say the name, e.g. pinyin in Chinese
      out.prize = c(e.prize);
      out.discoverer = c(e.discoverer);
      out.uses = e.uses.map(c);
      if (tr) {
        out.name = tr[0] || e.name;
        out.summary = tr[1] || e.summary;
        if (tr[2] && tr[2].length) out.uses = tr[2];
        out.funFact = tr[3] || e.funFact;
        out.famousFor = tr[4] || e.famousFor;
        if (tr[5]) out.prize = tr[5];
        if (tr[6]) out.discoverer = tr[6];
        if (tr[7]) out.caption = tr[7];
      }
      return out;
    });
  }

  function localizeBank(base, pack) {
    var bank = (pack && pack.bank) || [];
    return base.map(function (q, i) {
      var tr = bank[i];
      return tr ? { statement: tr[0], answer: q.answer, explain: tr[1], element: q.element } : q;
    });
  }

  window.i18n = {
    t: t,
    LANGS: LANGS,
    supported: supported,
    initial: initial,
    load: load,
    localizeElements: localizeElements,
    localizeBank: localizeBank,
    lang: function () { return lang; },
    setLang: function (l) { lang = window.I18N[l] ? l : "en"; return lang; },
    pack: function () { return window.I18N[lang] || window.I18N.en; }
  };
  window.t = t;
})();
