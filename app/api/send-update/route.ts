import { NextResponse } from "next/server";
import { Resend } from "resend";
import { isAdmin } from "@/lib/session";
import { getDb } from "@/lib/supabase";
import { tipForWeek } from "@/lib/tips";
import { adminSecret, unsubscribeToken } from "@/lib/tokens";

export async function POST() {
  const secret = adminSecret();
  if (!secret || !(await isAdmin())) {
    return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  }

  const db = getDb();
  const { RESEND_API_KEY: apiKey, RESEND_FROM_EMAIL: from, SITE_URL: siteUrl } = process.env;
  if (!db || !apiKey || !from || !siteUrl) {
    return NextResponse.json(
      { error: "Email isn't set up. See the environment variables in the README." },
      { status: 503 }
    );
  }

  const { data, error } = await db.from("subscribers").select("email");
  if (error) {
    console.error("Loading subscribers failed:", error.message);
    return NextResponse.json({ error: "Could not load the subscriber list." }, { status: 500 });
  }

  const resend = new Resend(apiKey);
  const tip = tipForWeek();
  let sent = 0;
  for (const { email } of data as { email: string }[]) {
    const link = new URL("/unsubscribe", siteUrl);
    link.searchParams.set("email", email);
    link.searchParams.set("token", unsubscribeToken(email, secret));

    const { error: sendError } = await resend.emails.send({
      from,
      to: email,
      subject: "Security tip of the week",
      text: `${tip}\n\nYou asked for weekly tips after taking the Hunter Cyber Assessment.\nUnsubscribe: ${link}`,
      headers: { "List-Unsubscribe": `<${link}>` },
    });
    if (sendError) console.error("Sending an update failed:", sendError.message);
    else sent += 1;
  }
  return NextResponse.json({ sent, total: data.length });
}
