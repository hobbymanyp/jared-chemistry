/* Tiny translation helper: t("key", {name: "Iron"}) looks the key up in the current language, then English. */
(function () {
  window.I18N = window.I18N || {};
  var lang = "en";
  function t(key, vars) {
    var cur = (window.I18N[lang] || {}).ui || {}, en = (window.I18N.en || {}).ui || {};
    var s = cur[key] != null ? cur[key] : en[key];
    if (s == null) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
    return s;
  }
  window.i18n = {
    t: t,
    lang: function () { return lang; },
    setLang: function (l) { lang = window.I18N[l] ? l : "en"; return lang; },
    pack: function () { return window.I18N[lang] || window.I18N.en; }
  };
  window.t = t;
})();
