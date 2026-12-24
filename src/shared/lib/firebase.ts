import { initializeApp, getApps, type FirebaseOptions } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
  getToken as getAppCheckRawToken,
  type AppCheck,
} from "firebase/app-check";

// ── Reload once on stale chunk (vite preload failure), with loop protection ──
if (typeof window !== "undefined") {
  window.addEventListener("vite:preloadError", (event) => {
    const last = Number(sessionStorage.getItem("chunk-reload") || 0);
    if (Date.now() - last < 10_000) return; // reload loop se bachao
    sessionStorage.setItem("chunk-reload", String(Date.now()));
    event.preventDefault();
    window.location.reload();
  });
}

const env = import.meta.env;

// ── Validate Firebase config ─────────────────────────────────────────────────
const requiredConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: env.VITE_FIREBASE_APP_ID as string | undefined,
};

const missingFields = Object.entries(requiredConfig)
  .filter(([, v]) => !v)
  .map(([k]) => k);

if (missingFields.length > 0) {
  throw new Error(
    `Firebase config missing: ${missingFields.join(", ")}. Add the VITE_FIREBASE_* variables to your .env file.`,
  );
}

const firebaseConfig: FirebaseOptions = requiredConfig;

// ── 1. Initialize Firebase app ──────────────────────────────────────────────
let app: ReturnType<typeof initializeApp>;
try {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
} catch (err) {
  console.error("[firebase] Initialization failed:", err);
  throw new Error(
    `Firebase initialization failed: ${err instanceof Error ? err.message : "unknown error"}`,
  );
}

// ── 2. Initialize App Check — MUST run before any other Firebase service ────
// ReCaptchaEnterpriseProvider requires VITE_RECAPTCHA_SITE_KEY. When the key
// is absent (local dev without a provisioned project), App Check is skipped
// and no token is sent — enforcement is only active server-side when enabled.
let appCheck: AppCheck | null = null;
const recaptchaSiteKey = env.VITE_RECAPTCHA_SITE_KEY as string | undefined;

if (typeof window !== "undefined" && recaptchaSiteKey) {
  try {
    appCheck = initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(recaptchaSiteKey),
      isTokenAutoRefreshEnabled: true,
    });
    console.log("[firebase] App Check initialized ✅");
  } catch (err) {
    console.error("[firebase] App Check initialization failed:", err);
    appCheck = null;
  }
}

// ── 3. Initialize Auth — AFTER App Check so tokens attach to auth requests ───
let auth: ReturnType<typeof getAuth>;
try {
  auth = getAuth(app);
} catch (err) {
  console.error("[firebase] Auth initialization failed:", err);
  throw new Error("Firebase auth initialization failed. Check your project configuration.");
}

// ── 4. Google provider ──────────────────────────────────────────────────────
let googleProvider: GoogleAuthProvider;
try {
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: "select_account" });
} catch (err) {
  console.error("[firebase] Google provider init failed:", err);
  throw new Error("Failed to initialize Google sign-in provider.");
}

// ── 5. App Check token helper ───────────────────────────────────────────────
/** Returns an App Check attestation token, or "" when App Check is unavailable. */
export async function getAppCheckFrontendToken(): Promise<string> {
  if (!appCheck) return "";
  try {
    const state = await getAppCheckRawToken(appCheck, false);
    return state.token;
  } catch (err) {
    console.error("[firebase] App Check token fetch failed:", err);
    return "";
  }
}

export { auth, googleProvider };
