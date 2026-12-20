/* Optional sign-in (email and password; Google and Apple when switched on) that keeps a kid's progress
   in their account, so they can pick up where they left off on any device.
   Off until js/cloud-config.js is filled in: then the Firebase SDK
   is loaded from Google's CDN and one document per kid (users/{uid}) holds the same data as
   Progress.snapshot(). Guests never need any of this. Needs js/progress.js first. */
(function () {
  "use strict";

  var SDK = "https://www.gstatic.com/firebasejs/10.14.1/";
  var cfg = window.CLOUD_CONFIG;
  var auth = null, db = null, user = null, listeners = [], timer = null;

  function enabled() { return !!(cfg && cfg.firebase && cfg.firebase.apiKey); }
  /* Google refuses to sign in inside WeChat's built-in browser, and its pop-ups don't work there. */
  function inWeChat(ua) { return /MicroMessenger/i.test(ua == null ? navigator.userAgent : ua); }
  /* Pop-up sign-ins, each switched on in js/cloud-config.js. Email and password needs no switch. */
  function providers() {
    if (!enabled() || inWeChat()) return [];
    return ["google", "apple"].filter(function (p) { return cfg[p] === true; });
  }
  function popupsOn() { return !!(enabled() && (cfg.google === true || cfg.apple === true)); }

  /* Checks a form before asking Firebase: returns a text key for the problem, or null. */
  function checkLogin(email, password, needPassword) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim())) return "account.errEmail";
    if (needPassword && String(password || "").length < 6) return "account.errShort";
    return null;
  }
  /* Firebase's error codes, as kid-friendly text keys. */
  var ERRORS = {
    "auth/invalid-credential": "account.errWrong", "auth/invalid-login-credentials": "account.errWrong",
    "auth/wrong-password": "account.errWrong", "auth/user-not-found": "account.errWrong",
    "auth/invalid-email": "account.errEmail", "auth/missing-email": "account.errEmail",
    "auth/email-already-in-use": "account.errTaken", "auth/weak-password": "account.errWeak",
    "auth/too-many-requests": "account.errTooMany", "auth/network-request-failed": "account.errNetwork"
  };
  function errorKey(err) { return ERRORS[err && err.code] || "account.failed"; }

  function notify() { listeners.forEach(function (fn) { fn(user); }); }

  function load(file) {
    return new Promise(function (ok, fail) {
      var s = document.createElement("script");
      s.src = SDK + file;
      s.onload = ok;
      s.onerror = fail;
      document.head.appendChild(s);
    });
  }

  /* Read the account's copy, merge it with this device, save the result in both places. */
  function sync() {
    if (!user) return Promise.resolve();
    var ref = db.collection("users").doc(user.uid);
    return ref.get().then(function (doc) {
      var remote = (doc.exists && doc.data().progress) || {};
      var merged = Progress.merge(Progress.snapshot(), remote);
      Progress.apply(merged);
      notify();
      if (JSON.stringify(merged) === JSON.stringify(Progress.merge(remote, {}))) return;
      return ref.set({ progress: merged, updated: firebase.firestore.FieldValue.serverTimestamp() });
    });
  }
  function syncSoon() {
    clearTimeout(timer);
    timer = setTimeout(function () { sync().catch(function () { /* offline: the next sync catches up */ }); }, 3000);
  }

  function start() {
    load("firebase-app-compat.js")
      .then(function () { return Promise.all([load("firebase-auth-compat.js"), load("firebase-firestore-compat.js")]); })
      .then(function () {
        firebase.initializeApp(cfg.firebase);
        auth = firebase.auth();
        db = firebase.firestore();
        auth.onAuthStateChanged(function (u) {
          user = u ? { uid: u.uid, name: u.displayName || (u.email || "").split("@")[0] || "you" } : null;
          notify();
          if (user) sync().catch(function () { /* offline: try again on the next change */ });
        });
        Progress.onChange(function () { if (user) syncSoon(); });
        document.addEventListener("visibilitychange", function () {
          if (document.visibilityState === "visible" && user) sync().catch(function () {});
        });
      })
      .catch(function () { cfg = null; notify(); }); // the SDK couldn't load (offline, or blocked): stay a guest
  }

  /* Must run straight from a tap: Safari blocks pop-ups that open later. */
  function signIn(kind) {
    if (!auth) return Promise.reject(new Error("not ready"));
    var p = kind === "apple" ? new firebase.auth.OAuthProvider("apple.com") : new firebase.auth.GoogleAuthProvider();
    return auth.signInWithPopup(p);
  }
  function signInEmail(email, password) {
    if (!auth) return Promise.reject(new Error("not ready"));
    return auth.signInWithEmailAndPassword(String(email).trim(), password);
  }
  function signUpEmail(email, password) {
    if (!auth) return Promise.reject(new Error("not ready"));
    return auth.createUserWithEmailAndPassword(String(email).trim(), password);
  }
  /* Firebase emails a link to choose a new password (in the page's language); afterwards its
     "Continue" button comes back to My progress. */
  function resetPassword(email, lang) {
    if (!auth) return Promise.reject(new Error("not ready"));
    auth.languageCode = lang === "zh" ? "zh-CN" : lang || "en";
    return auth.sendPasswordResetEmail(String(email).trim(), { url: location.origin + location.pathname + "?me=1" });
  }

  /* Save to the account first, then forget this device's copy (a shared iPad shouldn't carry one kid's
     progress into the next kid's account). If saving fails, stay signed in and keep everything. */
  function signOut() {
    if (!auth) return Promise.resolve();
    clearTimeout(timer);
    return sync().then(function () {
      Progress.clear();
      return auth.signOut();
    });
  }

  if (enabled()) start();

  window.Cloud = {
    enabled: function () { return enabled() && !!auth; },
    user: function () { return user; },
    providers: providers,
    popupsOn: popupsOn,
    inWeChat: inWeChat,
    checkLogin: checkLogin,
    errorKey: errorKey,
    signIn: signIn,
    signInEmail: signInEmail,
    signUpEmail: signUpEmail,
    resetPassword: resetPassword,
    signOut: signOut,
    onUser: function (fn) { listeners.push(fn); }
  };
})();
