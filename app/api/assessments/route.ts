import { NextResponse } from "next/server";
import { parseSubmission, scoreAnswers } from "@/lib/assessment";
import { getDb } from "@/lib/supabase";

export async function POST(request: Request) {
  const parsed = parseSubmission(await request.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const { name, email, subscribe, answers } = parsed.value;
  const score = scoreAnswers(answers);

  const db = getDb();
  if (!db) return NextResponse.json({ score, saved: false });

  const { error } = await db.from("assessments").insert({ name, email, score, answers });
  if (error) {
    console.error("Saving the assessment failed:", error.message);
    return NextResponse.json({ score, saved: false });
  }

  if (subscribe) {
    const { error: subscribeError } = await db
      .from("subscribers")
      .upsert({ email }, { onConflict: "email", ignoreDuplicates: true });
    if (subscribeError) console.error("Subscribing failed:", subscribeError.message);
  }
  return NextResponse.json({ score, saved: true });
}
