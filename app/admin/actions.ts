"use server";

import { redirect } from "next/navigation";
import { endSession, startSession } from "@/lib/session";
import { adminSecret, isAdminPassword } from "@/lib/tokens";

export async function signIn(_previous: string, form: FormData): Promise<string> {
  const secret = adminSecret();
  if (!secret) return "The dashboard is locked: ADMIN_SECRET is missing or shorter than 16 characters.";
  if (!isAdminPassword(String(form.get("password") ?? ""), secret)) return "Wrong password.";
  await startSession(secret);
  redirect("/admin");
}

export async function signOut() {
  await endSession();
  redirect("/admin/login");
}
