/* Sign-in is on: email and password, and Google. Set this to null to turn sign-in off again (everyone
   plays as a guest and progress stays on each device). See "Sign-in" in README.md.
   This web config is public by design: Firebase's security rules (firestore.rules) protect the data. */
window.CLOUD_CONFIG = {
  firebase: {
    apiKey: "AIzaSyAh3ml0hHjwbVnTt-WHLWPUhy3VXiwhlQQ",
    authDomain: "element-explorers-c1a3d.firebaseapp.com",
    projectId: "element-explorers-c1a3d",
    appId: "1:782965074920:web:87f708231607b7517e925d"
  },
  google: true,  // Google is turned on in Firebase's sign-in methods
  apple: false   // set to true once Sign in with Apple is set up (needs an Apple Developer membership)
};
