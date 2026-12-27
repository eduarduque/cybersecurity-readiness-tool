import { type Answer, gaps, rating } from "@/lib/assessment";

type Props = {
  score: number;
  saved: boolean;
  answers: Record<string, Answer>;
  onRestart: () => void;
};

export default function Results({ score, saved, answers, onRestart }: Props) {
  const { label, summary } = rating(score);
  const missing = gaps(answers);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-4 text-slate-100 sm:p-6">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl sm:p-7">
        <h1 className="text-2xl font-semibold">Your score: {score} out of 100</h1>
        <p className="mt-2 text-slate-300">
          <strong className="text-slate-100">{label}.</strong> {summary}
        </p>

        {missing.length > 0 ? (
          <>
            <h2 className="mb-3 mt-7 text-lg font-semibold">What to do next</h2>
            <ol className="list-decimal space-y-3 pl-5 text-slate-200 marker:text-emerald-400">
              {missing.map((question) => (
                <li key={question.id}>{question.fix}</li>
              ))}
            </ol>
          </>
        ) : null}

        {saved ? null : (
          <p className="mt-6 text-sm text-slate-400">This result wasn&apos;t saved, so keep a copy if you need it.</p>
        )}

        <button
          type="button"
          onClick={onRestart}
          className="mt-7 rounded-md border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:border-slate-500"
        >
          Take it again
        </button>
      </div>
    </main>
  );
}
