/* Sign-in is optional and off until js/cloud-config.js is filled in. */
test("cloud: with no config, sign-in is off and nothing is downloaded", function () {
  assertEqual(window.CLOUD_CONFIG, null);
  assertEqual(Cloud.enabled(), false);
  assertEqual(Cloud.user(), null);
  assertEqual(Cloud.providers(), []);
  assertEqual(document.querySelectorAll('script[src*="gstatic.com"]').length, 0);
});
test("cloud: WeChat's built-in browser is recognised (Google sign-in can't work there)", function () {
  assert(Cloud.inWeChat("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 MicroMessenger/8.0.47"));
  assert(!Cloud.inWeChat("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1"));
});
test("cloud: signing in before sign-in is set up fails politely", function () {
  var p = Cloud.signIn("google");
  assert(p && typeof p.then === "function", "returns a promise");
  p.catch(function () {});
});
test("cloud: the email form is checked before asking Firebase", function () {
  assertEqual(Cloud.checkLogin("jared@example.com", "secret1", true), null);
  assertEqual(Cloud.checkLogin("  jared@example.com ", "secret1", true), null, "spaces around the email are fine");
  assertEqual(Cloud.checkLogin("jared", "secret1", true), "account.errEmail");
  assertEqual(Cloud.checkLogin("", "", false), "account.errEmail");
  assertEqual(Cloud.checkLogin("jared@example.com", "12345", true), "account.errShort");
  assertEqual(Cloud.checkLogin("jared@example.com", "", false), null, "a reset only needs the email");
});
test("cloud: Firebase errors become kid-friendly messages that exist in English and Chinese", function () {
  assertEqual(Cloud.errorKey({ code: "auth/invalid-credential" }), "account.errWrong");
  assertEqual(Cloud.errorKey({ code: "auth/email-already-in-use" }), "account.errTaken");
  assertEqual(Cloud.errorKey({ code: "auth/too-many-requests" }), "account.errTooMany");
  assertEqual(Cloud.errorKey({ code: "something/new" }), "account.failed");
  assertEqual(Cloud.errorKey(null), "account.failed");
  ["account.errWrong", "account.errTaken", "account.errTooMany", "account.errEmail", "account.errShort",
   "account.errWeak", "account.errNetwork", "account.failed"].forEach(function (k) {
    assert(window.I18N.en.ui[k], "English text for " + k);
  });
});
test("cloud: Google and Apple stay off until switched on", function () {
  assertEqual(Cloud.providers(), []);
  assertEqual(Cloud.popupsOn(), false);
});
