function el(sym) { return window.ELEMENTS.filter(function (e) { return e.symbol === sym; })[0]; }

test("grid: main-body positions", function () {
  assertEqual(PT.gridPosition(el("H")), { col: 1, row: 1 });
  assertEqual(PT.gridPosition(el("He")), { col: 18, row: 1 });
  assertEqual(PT.gridPosition(el("Fe")), { col: 8, row: 4 });
  assertEqual(PT.gridPosition(el("Og")), { col: 18, row: 7 });
});
test("grid: f-block rows", function () {
  assertEqual(PT.gridPosition(el("La")), { col: 3, row: 9 });
  assertEqual(PT.gridPosition(el("Lu")), { col: 17, row: 9 });
  assertEqual(PT.gridPosition(el("Ac")), { col: 3, row: 10 });
  assertEqual(PT.gridPosition(el("Lr")), { col: 17, row: 10 });
});
test("grid: no two elements share a cell", function () {
  var seen = {};
  window.ELEMENTS.forEach(function (e) {
    var p = PT.gridPosition(e), k = p.col + "," + p.row;
    assert(!seen[k], "cell " + k + " used twice");
    seen[k] = true;
  });
});
test("search: names, symbols, numbers", function () {
  assert(PT.searchElements(ELEMENTS, "fe").indexOf(26) >= 0, "fe finds iron");
  assert(PT.searchElements(ELEMENTS, "  fe ").indexOf(26) >= 0, "trimmed fe finds iron");
  assert(PT.searchElements(ELEMENTS, "GOLD").indexOf(79) >= 0, "GOLD finds gold");
  assertEqual(PT.searchElements(ELEMENTS, "26"), [26]);
});
test("search: odd input", function () {
  assertEqual(PT.searchElements(ELEMENTS, "200"), []);
  assertEqual(PT.searchElements(ELEMENTS, "0"), []);
  assertEqual(PT.searchElements(ELEMENTS, "!!"), []);
  assertEqual(PT.searchElements(ELEMENTS, "🍌"), []);
  assertEqual(PT.searchElements(ELEMENTS, "").length, 118);
  assertEqual(PT.searchElements(ELEMENTS, null).length, 118);
});
test("categories and tags cover the data", function () {
  var cats = PT.CATEGORIES.map(function (c) { return c.key; });
  var tags = PT.TAGS.map(function (t) { return t.key; });
  ELEMENTS.forEach(function (e) {
    assert(cats.indexOf(e.category) >= 0, "category " + e.category);
    e.tags.forEach(function (t) { assert(tags.indexOf(t) >= 0, "tag " + t); });
  });
  assert(PT.filterByTag(ELEMENTS, "boom").indexOf(7) >= 0, "nitrogen goes boom");
  assertEqual(PT.filterByTag(ELEMENTS, "nope"), []);
});
test("store survives throwing storage", function () {
  var proto = Object.getPrototypeOf(window.localStorage);
  var get = proto.getItem, set = proto.setItem;
  proto.getItem = function () { throw new Error("blocked"); };
  proto.setItem = function () { throw new Error("blocked"); };
  try {
    assertEqual(PT.store.get("x", 5), 5);
    PT.store.set("x", 1);
  } finally { proto.getItem = get; proto.setItem = set; }
});
test("store round-trips values", function () {
  PT.store.set("testValue", { a: 1 });
  assertEqual(PT.store.get("testValue", null), { a: 1 });
});
