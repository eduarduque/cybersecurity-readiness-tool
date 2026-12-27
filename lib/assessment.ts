export type Answer = "Yes" | "No";

export type Question = {
  id: string;
  prompt: string;
  description: string;
  /** What to do next when the answer is "No". */
  fix: string;
};

export const questions: Question[] = [
  {
    id: "two_factor_auth",
    prompt: "Do you enable two-factor authentication (2FA) on critical accounts?",
    description: "Covers email, banking, social, and work accounts.",
    fix: "Turn on 2FA, starting with your email account. Whoever controls your email can reset every other password.",
  },
  {
    id: "password_manager",
    prompt: "Do you use a password manager with unique passwords?",
    description: "Reused passwords let one leaked site unlock the others.",
    fix: "Set up a password manager for the team and replace any password you use in more than one place.",
  },
  {
    id: "regular_backups",
    prompt: "Do you keep regular, tested backups of important data?",
    description: "Backups are essential for ransomware and hardware recovery.",
    fix: "Schedule automatic backups, keep one copy offline, and practice restoring a file.",
  },
  {
    id: "software_updates",
    prompt: "Do you keep devices and software updated automatically?",
    description: "Many attacks use known bugs that an update already fixes.",
    fix: "Turn on automatic updates for computers, phones, browsers, and your router.",
  },
  {
    id: "phishing_checks",
    prompt: "Do you verify suspicious emails and links before clicking?",
    description: "Includes messages that ask for payments or passwords.",
    fix: "Agree on a rule: confirm any payment or password request by phone, using a number you already have.",
  },
];

const POINTS = 100 / questions.length;

export function scoreAnswers(answers: Record<string, Answer>): number {
  return questions.filter((q) => answers[q.id] === "Yes").length * POINTS;
}

export function gaps(answers: Record<string, Answer>): Question[] {
  return questions.filter((q) => answers[q.id] === "No");
}

export function rating(score: number): { label: string; summary: string } {
  if (score === 100) return { label: "Strong", summary: "You have the basics covered. Review them again in a few months." };
  if (score >= 60) return { label: "Good start", summary: "Most of the basics are in place. Close the gaps below next." };
  return { label: "At risk", summary: "Some important protections are missing. Start at the top of this list." };
}

export type Submission = {
  name: string;
  email: string;
  subscribe: boolean;
  answers: Record<string, Answer>;
};

/** Checks data from the browser. The score is never accepted from there. */
export function parseSubmission(input: unknown): { ok: true; value: Submission } | { ok: false; error: string } {
  const fail = (error: string) => ({ ok: false as const, error });
  if (typeof input !== "object" || input === null) return fail("Invalid request.");
  const body = input as Record<string, unknown>;

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name || name.length > 100) return fail("Please enter your name.");

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Please enter a valid email.");

  const raw = (typeof body.answers === "object" && body.answers !== null ? body.answers : {}) as Record<string, unknown>;
  const answers: Record<string, Answer> = {};
  for (const { id } of questions) {
    const answer = raw[id];
    if (answer !== "Yes" && answer !== "No") return fail("Please answer all questions before submitting.");
    answers[id] = answer;
  }
  return { ok: true, value: { name, email, subscribe: body.subscribe === true, answers } };
}
