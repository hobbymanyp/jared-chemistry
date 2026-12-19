/* Tiny browser test harness: test(), assert(), assertEqual(); results go into #results. */
(function () {
  var tests = [];
  window.test = function (name, fn) { tests.push({ name: name, fn: fn }); };
  window.assert = function (cond, msg) { if (!cond) throw new Error(msg || "assertion failed"); };
  window.assertEqual = function (actual, expected, msg) {
    var a = JSON.stringify(actual), e = JSON.stringify(expected);
    if (a !== e) throw new Error((msg ? msg + ": " : "") + "expected " + e + " but got " + a);
  };
  window.addEventListener("load", function () {
    var failed = [], out = document.getElementById("results");
    tests.forEach(function (t) {
      try { t.fn(); } catch (err) { failed.push(t.name + " -> " + err.message); }
    });
    var lines = failed.length
      ? ["FAILED: " + failed.length + " of " + tests.length].concat(failed)
      : ["ALL TESTS PASSED (" + tests.length + ")"];
    out.textContent = lines.join("\n");
  });
})();
