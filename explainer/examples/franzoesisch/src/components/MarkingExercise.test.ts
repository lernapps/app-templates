import { expect, test } from "vite-plus/test";
import { check, describe, generate, reason, solution, unanswered, wrong } from "./MarkingExercise.ts";

const props = {
  text: "Wer reitet so spät?\nEs ist der Vater.\n\nMein Sohn, was birgst du?",
  tasks: [
    { task: "Markiere, wer reitet.", category: "Figur", passages: ["der Vater"] },
    { task: "Markiere die Frage.", category: "Frage", passages: ["was birgst du"] },
  ],
};

test("the passages are right, nothing else is", () => {
  for (const seed of [1, 2, 3]) {
    const task = generate(seed, props);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
  }
  expect(check(generate(1, props), [{ quote: "Wer reitet" }])).toBe(false);
});

test("the message says how many passages are found, describe the task with the text, unanswered what to do", () => {
  const task = generate(1, props);
  expect(reason(task, [{ quote: "Wer reitet" }], props, "de")).toContain("0 von 1 Stellen gefunden.");
  expect(describe(task, props, "de").solution).toContain("Z. 2");
  expect(unanswered(props, "de")).toContain("Markiere");
});
