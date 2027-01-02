// The website's own entry in the Firebase project, for signing in on /admin.
// The key is read from .env.production.local when the site is built. Without it
// the admin page says that signing in isn't set up; the rest of the site works.
export const FIREBASE = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "",
  authDomain: "halal-world-dc9dd.firebaseapp.com",
  projectId: "halal-world-dc9dd",
  appId: "1:333105150176:web:c2cd19bae83e799b527885",
};
