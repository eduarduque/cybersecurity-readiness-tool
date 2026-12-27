import { redirect } from "next/navigation";
import { getDb } from "@/lib/supabase";
import { adminSecret, isValidUnsubscribe } from "@/lib/tokens";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const text = (value: unknown) => (typeof value === "string" ? value : "");

async function unsubscribe(form: FormData) {
  "use server";
  const email = text(form.get("email"));
  if (!isValidUnsubscribe(email, text(form.get("token")), adminSecret())) redirect("/unsubscribe");
  const result = await getDb()?.from("subscribers").delete().eq("email", email);
  redirect(result && !result.error ? "/unsubscribe?status=done" : "/unsubscribe?status=failed");
}

// Opening the link only shows a button: mail scanners open links too, and
// they shouldn't be able to unsubscribe anyone.
export default async function UnsubscribePage({ searchParams }: Props) {
  const params = await searchParams;
  const [email, token, status] = [text(params.email), text(params.token), text(params.status)];
  const valid = isValidUnsubscribe(email, token, adminSecret());

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-100">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
        <h1 className="mb-3 text-2xl font-semibold">Weekly security tips</h1>
        {status === "done" ? (
          <p>You&apos;re unsubscribed. You won&apos;t get any more tips.</p>
        ) : status === "failed" ? (
          <p>That didn&apos;t work. Open the link in your email and try again.</p>
        ) : valid ? (
          <form action={unsubscribe}>
            <input type="hidden" name="email" value={email} />
            <input type="hidden" name="token" value={token} />
            <p className="mb-5 text-slate-300">Stop sending tips to {email}?</p>
            <button className="rounded-md bg-emerald-500 px-4 py-2 font-semibold text-slate-950 hover:bg-emerald-400">
              Unsubscribe
            </button>
          </form>
        ) : (
          <p>This link isn&apos;t valid. Use the one at the bottom of your latest email.</p>
        )}
      </div>
    </main>
  );
}
