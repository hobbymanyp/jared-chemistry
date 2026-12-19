/* Pure helpers for the periodic table: layout, categories, fun tags, search, safe storage. */
(function () {
  var CATEGORIES = [
    { key: "alkali-metal", label: "Alkali metals", color: "#FF9E9E" },
    { key: "alkaline-earth", label: "Alkaline earth metals", color: "#FFC69A" },
    { key: "transition-metal", label: "Transition metals", color: "#FFE38A" },
    { key: "post-transition", label: "Post-transition metals", color: "#C5E99B" },
    { key: "metalloid", label: "Metalloids", color: "#8FE3C8" },
    { key: "nonmetal", label: "Nonmetals", color: "#8ED8F8" },
    { key: "halogen", label: "Halogens", color: "#A9B8FF" },
    { key: "noble-gas", label: "Noble gases", color: "#D3A9FF" },
    { key: "lanthanide", label: "Lanthanides", color: "#FFB3DE" },
    { key: "actinide", label: "Actinides", color: "#F7A8B8" },
    { key: "unknown", label: "Superheavy mysteries", color: "#C9CCDA" }
  ];

  var TAGS = [
    { key: "food", label: "In your food", emoji: "🍎" },
    { key: "body", label: "In your body", emoji: "💪" },
    { key: "boom", label: "Goes boom", emoji: "💥" },
    { key: "flight", label: "Helps things fly", emoji: "✈️" },
    { key: "tech", label: "Inside your gadgets", emoji: "📱" },
    { key: "medicine", label: "Doctors use it", emoji: "🩺" },
    { key: "glow", label: "Glows or lights up", emoji: "✨" },
    { key: "money", label: "Treasure and coins", emoji: "💰" }
  ];

  function gridPosition(el) {
    var n = el.number;
    if (n >= 57 && n <= 71) return { col: n - 54, row: 9 };
    if (n >= 89 && n <= 103) return { col: n - 86, row: 10 };
    return { col: el.group, row: el.period };
  }

  function categoryInfo(key) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].key === key) return CATEGORIES[i];
    return CATEGORIES[CATEGORIES.length - 1];
  }

  function tagInfo(key) {
    for (var i = 0; i < TAGS.length; i++) if (TAGS[i].key === key) return TAGS[i];
    return null;
  }

  function searchElements(elements, query) {
    var q = String(query == null ? "" : query).trim().toLowerCase();
    if (!q) return elements.map(function (e) { return e.number; });
    if (/^\d+$/.test(q)) {
      var n = parseInt(q, 10);
      return n >= 1 && n <= 118 ? [n] : [];
    }
    return elements.filter(function (e) {
      return e.symbol.toLowerCase() === q || e.name.toLowerCase().indexOf(q) >= 0 ||
        (e.nameEn && e.nameEn.toLowerCase().indexOf(q) >= 0);
    }).map(function (e) { return e.number; });
  }

  function filterByTag(elements, tag) {
    return elements.filter(function (e) { return e.tags.indexOf(tag) >= 0; })
      .map(function (e) { return e.number; });
  }

  var PREFIX = "elementParty.";
  var store = {
    get: function (key, fallback) {
      try {
        var raw = window.localStorage.getItem(PREFIX + key);
        return raw == null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { window.localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) { /* storage blocked: ignore */ }
    }
  };

  window.PT = {
    CATEGORIES: CATEGORIES,
    TAGS: TAGS,
    gridPosition: gridPosition,
    categoryInfo: categoryInfo,
    tagInfo: tagInfo,
    searchElements: searchElements,
    filterByTag: filterByTag,
    store: store
  };
})();
