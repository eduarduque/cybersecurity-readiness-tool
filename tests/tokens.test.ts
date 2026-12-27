import { describe, expect, it } from "vitest";
import {
  adminSecret, createSession, isAdminPassword, isValidSession, isValidUnsubscribe, SESSION_HOURS, unsubscribeToken,
} from "../lib/tokens";

const SECRET = "test-secret-test-secret";
const NOW = 1_800_000_000_000;

describe("admin access", () => {
  it("stays locked when the secret is missing, empty or short", () => {
    for (const value of [undefined, "", "short"]) {
      const secret = adminSecret(value);
      expect(secret).toBeNull();
      expect(isAdminPassword(value ?? "", secret)).toBe(false);
      expect(isValidSession(createSession("", NOW), secret, NOW)).toBe(false);
    }
  });

  it("accepts only the exact password", () => {
    expect(isAdminPassword(SECRET, SECRET)).toBe(true);
    expect(isAdminPassword(SECRET + "x", SECRET)).toBe(false);
    expect(isAdminPassword("", SECRET)).toBe(false);
  });

  it("expires sessions", () => {
    const token = createSession(SECRET, NOW);
    const end = NOW + SESSION_HOURS * 3_600_000;
    expect(isValidSession(token, SECRET, end - 1)).toBe(true);
    expect(isValidSession(token, SECRET, end)).toBe(false);
  });

  it("rejects tokens that were changed or signed with another secret", () => {
    const [expires, signature] = createSession(SECRET, NOW).split(".");
    expect(isValidSession(`${Number(expires) + 1}.${signature}`, SECRET, NOW)).toBe(false);
    expect(isValidSession(createSession("another-secret-entirely", NOW), SECRET, NOW)).toBe(false);
    for (const junk of [undefined, "", ".", expires, `${expires}.`, `${expires}.${signature}.x`]) {
      expect(isValidSession(junk, SECRET, NOW)).toBe(false);
    }
  });
});

describe("unsubscribe links", () => {
  it("work for one address only", () => {
    const token = unsubscribeToken("a@example.com", SECRET);
    expect(isValidUnsubscribe("a@example.com", token, SECRET)).toBe(true);
    expect(isValidUnsubscribe("b@example.com", token, SECRET)).toBe(false);
    expect(isValidUnsubscribe("a@example.com", "", SECRET)).toBe(false);
    expect(isValidUnsubscribe("a@example.com", token, null)).toBe(false);
  });

  it("can't be used as an admin session", () => {
    const expires = String(NOW + 1000);
    expect(isValidSession(`${expires}.${unsubscribeToken(expires, SECRET)}`, SECRET, NOW)).toBe(false);
  });
});
