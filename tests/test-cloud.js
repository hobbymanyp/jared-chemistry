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
