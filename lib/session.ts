import "server-only";
import { cookies } from "next/headers";
import { adminSecret, createSession, isValidSession, SESSION_HOURS } from "./tokens";

const COOKIE = "admin_session";

export async function isAdmin(): Promise<boolean> {
  return isValidSession((await cookies()).get(COOKIE)?.value, adminSecret());
}

export async function startSession(secret: string) {
  (await cookies()).set(COOKIE, createSession(secret), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_HOURS * 3600,
    path: "/",
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}
