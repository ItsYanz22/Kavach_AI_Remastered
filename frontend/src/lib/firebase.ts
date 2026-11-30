/**
 * Firebase App & App Check Initialization for Kavach AI Remastered
 * Target: Google #BuildHybridAI 2026 Hackathon
 */

import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
  AppCheck,
} from "firebase/app-check";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";
import { getRemoteConfig, RemoteConfig } from "firebase/remote-config";

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDevPlaceholderKey123456789",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "kavach-ai-remastered.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "kavach-ai-remastered",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "kavach-ai-remastered.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789012",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:123456789012:web:abcdef1234567890",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-XXXXXXXXXX",
};

export const isFirebaseConfigured = Boolean(
  import.meta.env.VITE_FIREBASE_API_KEY &&
  import.meta.env.VITE_FIREBASE_API_KEY !== "AIzaSyDevPlaceholderKey123456789" &&
  import.meta.env.VITE_FIREBASE_API_KEY !== "AIzaSyPlaceholderApiKey123456789" &&
  import.meta.env.VITE_FIREBASE_PROJECT_ID &&
  import.meta.env.VITE_FIREBASE_PROJECT_ID !== "your-project-id"
);

// Initialize Firebase App instance
export const app: FirebaseApp = getApps().length > 0
  ? getApp()
  : initializeApp(firebaseConfig);

// Initialize Firebase Core Services (Auth, Firestore, Remote Config)
export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);
export const remoteConfig: RemoteConfig | null =
  typeof window !== "undefined" ? getRemoteConfig(app) : null;

// Initialize Firebase App Check
export let appCheck: AppCheck | null = null;

if (typeof window !== "undefined" && isFirebaseConfigured) {
  const isLocalhost =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

  try {
    const debugToken = import.meta.env.VITE_FIREBASE_APPCHECK_DEBUG_TOKEN;
    if (isLocalhost || import.meta.env.DEV || debugToken) {
      // Fact F14: Enable debug token generation on localhost before initializeAppCheck
      (self as any).FIREBASE_APPCHECK_DEBUG_TOKEN = debugToken || true;

      appCheck = initializeAppCheck(app, {
        provider: new ReCaptchaEnterpriseProvider(
          import.meta.env.VITE_FIREBASE_RECAPTCHA_SITE_KEY || "6LfPlaceholderDebugKey"
        ),
        isTokenAutoRefreshEnabled: true,
      });
      console.info("[AppCheck] Initialized App Check with debug token enabled");
    } else {
      // Production: ReCaptchaEnterpriseProvider using site key
      const siteKey = import.meta.env.VITE_FIREBASE_RECAPTCHA_SITE_KEY;
      if (siteKey) {
        appCheck = initializeAppCheck(app, {
          provider: new ReCaptchaEnterpriseProvider(siteKey),
          isTokenAutoRefreshEnabled: true,
        });
        console.info("[AppCheck] Initialized ReCaptchaEnterpriseProvider for production");
      } else {
        console.warn("[AppCheck] VITE_FIREBASE_RECAPTCHA_SITE_KEY missing for production");
      }
    }
  } catch (err) {
    console.warn("[AppCheck] Initialization error (debug/provider):", err);
  }
}
