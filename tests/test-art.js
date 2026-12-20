function artEl(n) { return ELEMENTS.filter(function (e) { return e.number === n; })[0]; }

test("art: every element gets a discovery drawing and a sample drawing", function () {
  for (var n = 1; n <= 118; n++) {
    var e = artEl(n), d = Art.discovery(e, "#ffd23f"), s = Art.sample(e, "#ffd23f");
    assert(d.indexOf("<svg") === 0 && d.indexOf("</svg>") > 0, "discovery drawing for " + n);
    assert(s.indexOf("<svg") === 0 && s.indexOf(">" + e.symbol + "<") > 0, "sample drawing shows the symbol of " + n);
  }
});
test("art: ancient elements, lab teams and single discoverers get different scenes", function () {
  assertEqual(Art.kind(artEl(79)), "ancient", "gold");
  assertEqual(Art.kind(artEl(6)), "ancient", "carbon");
  assertEqual(Art.kind(artEl(108)), "team", "hassium");
  assertEqual(Art.kind(artEl(53)), "person", "iodine");
  assertEqual(Art.kind(artEl(83)), "person", "bismuth (Geoffroy proved it was an element)");
});
test("art: every element without a free portrait is covered by a drawing kind", function () {
  for (var n = 1; n <= 118; n++) {
    var pics = (window.IMAGES || {})[n] || {};
    if (!(pics.people || []).length) assert(["ancient", "team", "person"].indexOf(Art.kind(artEl(n))) >= 0, "element " + n);
  }
});
