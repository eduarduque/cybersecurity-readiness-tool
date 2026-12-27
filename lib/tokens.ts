import { createHmac, timingSafeEqual } from "node:crypto";

// Signed tokens for the admin session and the unsubscribe links. Nothing is stored:
// a token is valid if it was signed with ADMIN_SECRET.

export const MIN_SECRET_LENGTH = 16;
export const SESSION_HOURS = 8;

/** The admin secret, or null when it is missing or too short to be safe. */
export function adminSecret(value = process.env.ADMIN_SECRET): string | null {
  return value && value.length >= MIN_SECRET_LENGTH ? value : null;
}

const sign = (secret: string, purpose: string, data: string) =>
  createHmac("sha256", secret).update(`${purpose}:${data}`).digest("base64url");

/** Compares digests, so neither the length nor the first wrong character leaks through timing. */
function sameText(a: string, b: string): boolean {
  const digest = (s: string) => createHmac("sha256", "compare").update(s).digest();
  return timingSafeEqual(digest(a), digest(b));
}

export function isAdminPassword(input: string, secret: string | null): boolean {
  return secret !== null && sameText(input, secret);
}

export function createSession(secret: string, now = Date.now()): string {
  const expires = String(now + SESSION_HOURS * 3_600_000);
  return `${expires}.${sign(secret, "session", expires)}`;
}

export function isValidSession(token: string | undefined, secret: string | null, now = Date.now()): boolean {
  if (!token || !secret) return false;
  const [expires, signature, ...rest] = token.split(".");
  if (!expires || !signature || rest.length > 0) return false;
  return sameText(signature, sign(secret, "session", expires)) && Number(expires) > now;
}

export const unsubscribeToken = (email: string, secret: string) => sign(secret, "unsubscribe", email);

export function isValidUnsubscribe(email: string, token: string, secret: string | null): boolean {
  return secret !== null && email !== "" && sameText(token, unsubscribeToken(email, secret));
}
