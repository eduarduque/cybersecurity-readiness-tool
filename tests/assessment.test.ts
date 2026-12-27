import { describe, expect, it } from "vitest";
import { type Answer, gaps, parseSubmission, questions, rating, scoreAnswers } from "../lib/assessment";

const all = (answer: Answer) => Object.fromEntries(questions.map((q) => [q.id, answer]));
const valid = { name: " Ana ", email: " Ana@Example.com ", answers: all("Yes") };

describe("scoring", () => {
  it("runs from 0 to 100 in steps of 20", () => {
    expect(scoreAnswers(all("No"))).toBe(0);
    expect(scoreAnswers(all("Yes"))).toBe(100);
    expect(scoreAnswers({ ...all("No"), password_manager: "Yes" })).toBe(20);
  });

  it("lists a fix for every No", () => {
    expect(gaps({ ...all("Yes"), regular_backups: "No" }).map((q) => q.id)).toEqual(["regular_backups"]);
  });

  it("rates each score", () => {
    expect([0, 40, 60, 80, 100].map((s) => rating(s).label)).toEqual([
      "At risk", "At risk", "Good start", "Good start", "Strong",
    ]);
  });
});

describe("parseSubmission", () => {
  it("cleans up valid input and leaves out anything unexpected", () => {
    const result = parseSubmission({ ...valid, score: 100, answers: { ...valid.answers, extra: "Yes" } });
    expect(result).toEqual({
      ok: true,
      value: { name: "Ana", email: "ana@example.com", subscribe: false, answers: all("Yes") },
    });
  });

  it.each([
    ["nothing", null],
    ["no name", { ...valid, name: "  " }],
    ["a bad email", { ...valid, email: "ana@" }],
    ["an email with a line break", { ...valid, email: "a@b.com\nBcc: c@d.com" }],
    ["a missing answer", { ...valid, answers: { password_manager: "Yes" } }],
    ["an invalid answer", { ...valid, answers: { ...valid.answers, password_manager: "Maybe" } }],
  ])("rejects %s", (_label, input) => {
    expect(parseSubmission(input).ok).toBe(false);
  });

  it("only subscribes people who ticked the box", () => {
    const subscribed = (subscribe: unknown) => {
      const result = parseSubmission({ ...valid, subscribe });
      return result.ok && result.value.subscribe;
    };
    expect(subscribed(true)).toBe(true);
    expect(subscribed("yes")).toBe(false);
  });
});
