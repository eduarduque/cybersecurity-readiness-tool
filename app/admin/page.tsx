import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/session";
import { getDb } from "@/lib/supabase";
import { signOut } from "./actions";
import SendUpdateButton from "./send-update-button";

type Row = { id: string; name: string; email: string; score: number; created_at: string };

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Chicago" });

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");

  const db = getDb();
  const [assessments, subscribers] = db
    ? await Promise.all([
        db.from("assessments").select("id, name, email, score, created_at").order("created_at", { ascending: false }).limit(200),
        db.from("subscribers").select("email", { count: "exact", head: true }),
      ])
    : [null, null];

  const rows = (assessments?.data ?? []) as Row[];
  const average = rows.length ? Math.round(rows.reduce((sum, row) => sum + row.score, 0) / rows.length) : null;
  const problem = !db
    ? "The database isn't configured, so submissions are not being saved. See the README."
    : (assessments?.error ?? subscribers?.error)
      ? "Could not load some of the data. Check the server logs and that supabase/schema.sql has been run."
      : "";

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold">Assessments</h1>
            <p className="mt-1 text-slate-300">
              {rows.length === 0 ? "No submissions yet" : `Latest ${rows.length}, average score ${average}/100`}
            </p>
          </div>
          <form action={signOut}>
            <button className="rounded-md border border-slate-700 px-3 py-2 text-sm text-slate-200 hover:border-slate-500">
              Sign out
            </button>
          </form>
        </div>

        {problem ? (
          <p role="alert" className="mb-4 rounded-md border border-amber-500/40 bg-amber-950/40 px-3 py-2 text-sm text-amber-200">
            {problem}
          </p>
        ) : null}

        <SendUpdateButton subscribers={subscribers?.count ?? 0} />

        {rows.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
            <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
              <thead className="bg-slate-800/60 text-slate-200">
                <tr>
                  {["Name", "Email", "Score", "Date"].map((heading) => (
                    <th key={heading} scope="col" className="px-4 py-3 font-semibold">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3">{row.name}</td>
                    <td className="px-4 py-3">{row.email}</td>
                    <td className="px-4 py-3">{row.score}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-300">{formatDate(row.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </main>
  );
}
