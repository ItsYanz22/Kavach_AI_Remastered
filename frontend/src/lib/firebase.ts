/**
 * Firebase App & App Check Initialization for Kavach AI Remastered
 * Target: Google #BuildHybridAI 2026 Hackathon
 */

import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
  CustomProvider,
  AppCheck,
} from "firebase/app-check";

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "",
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.apiKey !== "AIzaSyPlaceholderApiKey123456789" &&
  firebaseConfig.projectId &&
  firebaseConfig.projectId !== "your-project-id"
);

// Initialize Firebase App instance
export const app: FirebaseApp = getApps().length > 0
  ? getApp()
  : initializeApp(firebaseConfig);

// Initialize Firebase App Check
export let appCheck: AppCheck | null = null;

if (typeof window !== "undefined" && isFirebaseConfigured) {
  const isLocalhost =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

  try {
    if (isLocalhost || import.meta.env.DEV) {
      // Fact F14: Enable debug token generation on localhost before initializeAppCheck
      (self as any).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
      appCheck = initializeAppCheck(app, {
        provider: new CustomProvider({
          getToken: async () => {
            const debugToken = (self as any).FIREBASE_APPCHECK_DEBUG_TOKEN;
            return {
              token: typeof debugToken === "string" ? debugToken : "local-debug-token",
              expireTimeMillis: Date.now() + 60 * 60 * 1000,
            };
          },
        }),
        isTokenAutoRefreshEnabled: true,
      });
      console.info("[AppCheck] Initialized debug provider for local development");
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
