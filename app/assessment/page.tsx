"use client";

import { type FormEvent, useState } from "react";
import { ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { type Answer, questions } from "@/lib/assessment";
import Results from "./results";

const inputClass =
  "w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none ring-emerald-400 placeholder:text-slate-500 focus:ring-2";

export default function AssessmentPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subscribe, setSubscribe] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ score: number; saved: boolean } | null>(null);

  // One step per question, then a last step for contact details
  const isContactStep = step === questions.length;
  const question = questions[step];
  const totalSteps = questions.length + 1;

  function go(to: number) {
    setError("");
    setStep(to);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isContactStep) {
      if (answers[question.id]) go(step + 1);
      else setError("Select an answer before continuing.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subscribe, answers }),
      });
      const data = await response.json();
      if (response.ok) setResult(data);
      else setError(data.error ?? "Something went wrong. Please try again.");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <Results
        {...result}
        answers={answers}
        onRestart={() => {
          setAnswers({});
          setResult(null);
          setStep(0);
        }}
      />
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-4 text-slate-100 sm:p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl sm:p-7"
      >
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          <ShieldCheck aria-hidden className="h-6 w-6 text-emerald-400" />
          Cybersecurity assessment
        </h1>
        <p className="mb-3 mt-2 text-sm text-slate-300">
          Step {step + 1} of {totalSteps}
        </p>
        <div aria-hidden className="mb-7 h-2 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
          />
        </div>

        {isContactStep ? (
          <div className="space-y-5">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-200">Your name</label>
              <input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                maxLength={100}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-200">Your email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                maxLength={254}
                placeholder="name@company.com"
                className={inputClass}
                required
              />
            </div>
            <label className="flex items-start gap-3 text-sm text-slate-200">
              <input
                type="checkbox"
                checked={subscribe}
                onChange={(event) => setSubscribe(event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-emerald-500"
              />
              Email me one security tip a week. You can unsubscribe at any time.
            </label>
          </div>
        ) : (
          <fieldset key={question.id}>
            <legend className="text-lg font-semibold">{question.prompt}</legend>
            <p className="mb-5 mt-2 text-sm text-slate-300">{question.description}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {(["Yes", "No"] as const).map((option) => (
                <label
                  key={option}
                  className="flex cursor-pointer items-center gap-3 rounded-md border border-slate-700 bg-slate-950 px-4 py-3 font-medium hover:border-slate-500 has-[:checked]:border-emerald-400 has-[:checked]:bg-emerald-500/20 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-400"
                >
                  <input
                    type="radio"
                    name={question.id}
                    checked={answers[question.id] === option}
                    onChange={() => {
                      setAnswers((previous) => ({ ...previous, [question.id]: option }));
                      setError("");
                    }}
                    className="h-4 w-4 accent-emerald-500"
                  />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {error ? (
          <p role="alert" className="mt-4 rounded-md border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-sm text-rose-200">
            {error}
          </p>
        ) : null}

        <div className="mt-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => go(step - 1)}
            disabled={step === 0 || submitting}
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-3 py-2 text-sm text-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronLeft aria-hidden className="h-4 w-4" />
            Back
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1 rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? "Scoring…" : isContactStep ? "See my score" : "Next"}
            {isContactStep ? null : <ChevronRight aria-hidden className="h-4 w-4" />}
          </button>
        </div>
      </form>
    </main>
  );
}
