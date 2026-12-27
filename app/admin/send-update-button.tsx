"use client";

import { useState } from "react";

export default function SendUpdateButton({ subscribers }: { subscribers: number }) {
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const people = `${subscribers} subscriber${subscribers === 1 ? "" : "s"}`;

  async function send() {
    if (!window.confirm(`Send this week's tip to ${people}?`)) return;
    setLoading(true);
    setStatus("");
    try {
      const response = await fetch("/api/send-update", { method: "POST" });
      const data = (await response.json()) as { error?: string; sent?: number; total?: number };
      setStatus(data.error ?? `Sent ${data.sent} of ${data.total} emails.`);
    } catch {
      setStatus("Could not reach the server. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium text-slate-200">Weekly security tip</p>
        <p className="text-sm text-slate-400">{people}</p>
      </div>
      <div className="sm:text-right">
        <button
          type="button"
          onClick={send}
          disabled={loading || subscribers === 0}
          className="rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Sending…" : "Send this week's tip"}
        </button>
        <p role="status" className="mt-1 text-sm text-slate-300">{status}</p>
      </div>
    </div>
  );
}
