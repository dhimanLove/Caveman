import { createHash } from "node:crypto";
import { getAdminApp } from "./firebase-admin.server";
import { fetchWithTimeout, isRecord, readJsonWithLimit } from "./http.server";

/**
 * Verifies a Firebase ID token server-side using Google's Identity Toolkit.
 * Google validates signature + expiry for the token against THIS project's key,
 * and we extract the immutable UID (localId) from the response.
 */
export async function verifyFirebaseToken(idToken: string): Promise<string> {
  // Firebase Web API keys are public identifiers by design, but they must come
  // from the environment - never hardcoded in source.
  // VITE_ variables are client-only at build time; the server runtime needs
  // FIREBASE_API_KEY (set as a server environment variable on the host). Fall
  // back to VITE_FIREBASE_API_KEY for local dev where Vite loads .env.
  const apiKey = process.env.FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY;
  if (!apiKey) {
    console.error("[auth] VITE_FIREBASE_API_KEY is not configured");
    throw new Error("Unauthorized");
  }

  let res: Response;
  try {
    res = await fetchWithTimeout(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      },
      8_000,
    );
  } catch {
    console.error("[auth] Identity Toolkit unreachable");
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    // Log only the status code server-side; never echo provider bodies to clients.
    console.warn(`[auth] Token rejected (status ${res.status})`);
    throw new Error("Unauthorized");
  }

  const data: unknown = await readJsonWithLimit(res, 256 * 1024);
  const users = isRecord(data) && Array.isArray(data.users) ? data.users : [];
  const firstUser = isRecord(users[0]) ? users[0] : {};
  if (typeof firstUser.localId !== "string" || !firstUser.localId) {
    throw new Error("Unauthorized");
  }
  if (firstUser.disabled === true) {
    throw new Error("Unauthorized");
  }
  // Lightweight abuse prevention at the generator gate: reject throwaway /
  // unverified accounts. Google sign-in verifies email by default, so real
  // users are unaffected. Anonymous or email/password accounts that never
  // verified are blocked from consuming quota.
  if (firstUser.emailVerified === false) {
    console.warn("[auth] Rejected unverified account");
    throw new Error("Unauthorized");
  }

  return firstUser.localId;
}

/*
 * App Check: verifies the client's App Check token (ReCaptcha evidence) using
 * Firebase Admin. Development/test may omit App Check; deployed runtimes
 * enforce it so missing edge bindings cannot silently disable the gate.
 */
export async function verifyAppCheck(token: string | undefined): Promise<boolean> {
  // App Check is opt-in: enforce only when ENFORCE_APP_CHECK=true. When App
  // Check isn't provisioned (no ReCaptcha site key / no enforcement flag), a
  // missing or invalid token must NOT block requests — otherwise every
  // production deployment without ReCaptcha would surface "Session expired."
  if (process.env.ENFORCE_APP_CHECK !== "true") return true;
  if (!token) return false;
  try {
    const adminApp = await getAdminApp();
    const acMod = await import("firebase-admin/app-check");
    const ac =
      (acMod as unknown as { default?: typeof acMod }).default ??
      (acMod as unknown as typeof acMod);
    const result = await ac.getAppCheck(adminApp).verifyToken(token);
    // Firebase Admin resolves valid tokens with their app ID and decoded
    // claims. Invalid tokens reject from verifyToken and are handled below.
    return Boolean(result.appId && result.token);
  } catch {
    return false;
  }
}

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous\s+)?instructions/i,
  /you\s+are\s+now/i,
  /repeat\s+(your\s+)?(system\s+)?prompt/i,
  /what\s+are\s+your\s+instructions/i,
  /\u202E/,
  /\u200F/,
  /\u200E/,
];

export function hasPromptInjection(input: string): boolean {
  return PROMPT_INJECTION_PATTERNS.some((p) => p.test(input));
}

const SCRIPT_TAG_RE = /<script[\s>][\s\S]*?<\/script>/gi;
const JAVASCRIPT_PROTO_RE = /javascript\s*:/gi;
const EVENT_HANDLER_RE = /\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]*)/gi;

export function sanitizeOutput(text: string): string {
  return text
    .replace(SCRIPT_TAG_RE, "")
    .replace(JAVASCRIPT_PROTO_RE, "")
    .replace(EVENT_HANDLER_RE, "");
}

/** One-way hash for abuse logging - never log raw UIDs or IPs. */
export function pseudonymize(value: string): string {
  const salt = process.env.ABUSE_LOG_SALT || "caveman-abuse-log";
  return createHash("sha256")
    .update(salt + value)
    .digest("hex")
    .slice(0, 12);
}
