// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

const cfg = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID,
};

// Guard: prevent running with placeholder/missing keys
if (!cfg.apiKey || cfg.apiKey === "YOUR_KEY") {
  throw new Error("Firebase apiKey is missing. Put real values in .env.local and restart npm start.");
}
if (!cfg.authDomain || !cfg.projectId) {
  throw new Error("Firebase authDomain/projectId missing in .env.local.");
}

export const app = initializeApp(cfg);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Quick runtime check in dev
if (process.env.NODE_ENV !== "production") {
  // eslint-disable-next-line no-console
  console.info("Firebase loaded:", { projectId: app.options.projectId, authDomain: app.options.authDomain });
}

export const analyticsPromise = isSupported().then(ok => (ok ? getAnalytics(app) : null));
