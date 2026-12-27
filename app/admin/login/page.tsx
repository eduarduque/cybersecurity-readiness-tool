"use client";

import { useActionState } from "react";
import { signIn } from "../actions";

export default function LoginPage() {
  const [error, action, pending] = useActionState(signIn, "");
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-100">
      <form action={action} className="w-full max-w-sm rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
        <h1 className="mb-5 text-2xl font-semibold">Admin sign in</h1>
        <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-200">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 outline-none ring-emerald-400 focus:ring-2"
        />
        {error ? <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p> : null}
        <button
          type="submit"
          disabled={pending}
          className="mt-5 w-full rounded-md bg-emerald-500 px-4 py-2 font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
        >
          {pending ? "Checking…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
