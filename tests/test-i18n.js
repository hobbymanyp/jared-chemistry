test("i18n: t() fills in values and falls back to English", function () {
  assertEqual(t("quiz.count", { n: 3, total: 10 }), "Question 3 of 10");
  window.I18N.xx = { ui: { "quiz.next": "Suivante" } };
  i18n.setLang("xx");
  try {
    assertEqual(t("quiz.next"), "Suivante");
    assertEqual(t("quiz.again"), "Play again", "missing keys fall back to English");
  } finally { i18n.setLang("en"); delete window.I18N.xx; }
  assertEqual(t("no.such.key"), "no.such.key");
});
test("i18n: localized elements keep numbers and English name", function () {
  var pack = { common: { "No Nobel. That prize didn’t exist until 1901.": "PAS DE NOBEL" },
    el: { 26: ["Fer", "Résumé", ["a", "b", "c"], "Drôle", "Indice", null, null, "Légende"] } };
  var loc = i18n.localizeElements(ELEMENTS, pack);
  var fe = loc[25], li = loc[2];
  assertEqual([fe.name, fe.nameEn, fe.number, fe.symbol, fe.summary, fe.caption], ["Fer", "Iron", 26, "Fe", "Résumé", "Légende"]);
  assertEqual(li.prize, "PAS DE NOBEL", "common phrases are translated");
  assertEqual(li.name, "Lithium", "untranslated elements stay English");
  assertEqual(ELEMENTS[25].name, "Iron", "the English data is not changed");
  assert(PT.searchElements(loc, "fer").indexOf(26) >= 0, "search finds the translated name");
  assert(PT.searchElements(loc, "iron").indexOf(26) >= 0, "search still finds the English name");
});
test("i18n: pronunciation is passed through when a language has it", function () {
  var loc = i18n.localizeElements(ELEMENTS, { pron: { 26: "tiě" }, el: {} });
  assertEqual([loc[25].pron, loc[0].pron], ["tiě", undefined]);
  assertEqual(i18n.localizeElements(ELEMENTS, window.I18N.en)[25].pron, undefined, "English has no pronunciation line");
});
test("i18n: localized bank keeps answers", function () {
  var loc = i18n.localizeBank(QUIZ_BANK, { bank: [["Énoncé", "Explication"]] });
  assertEqual([loc[0].statement, loc[0].explain, loc[0].answer, loc[0].element],
    ["Énoncé", "Explication", QUIZ_BANK[0].answer, QUIZ_BANK[0].element]);
  assertEqual(loc[1].statement, QUIZ_BANK[1].statement);
});
test("i18n: every supported language is listed once", function () {
  var codes = i18n.LANGS.map(function (l) { return l.code; });
  assertEqual(codes, ["en", "zh", "es", "fr"]);
});
