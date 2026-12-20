/* Sign-in is off while this is null: everyone plays as a guest and progress stays on each device.
   To turn on email-and-password sign-in, follow "Sign-in" in README.md and paste your Firebase web app's config:

window.CLOUD_CONFIG = {
  firebase: { apiKey: "…", authDomain: "your-project.firebaseapp.com", projectId: "your-project", appId: "…" },
  google: false,  // set to true once Google is turned on in Firebase's sign-in methods
  apple: false    // set to true once Sign in with Apple is set up (needs an Apple Developer membership)
};
*/
window.CLOUD_CONFIG = null;
