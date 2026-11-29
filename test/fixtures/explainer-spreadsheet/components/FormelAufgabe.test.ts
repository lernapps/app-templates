import { expect, test } from "vite-plus/test";
import { check, describe, generate, reason, solution, unanswered, wrong } from "./FormelAufgabe.ts";

const props = {
  tasks: [
    {
      task: "Schreib in C3 eine Formel für die Einnahmen der Stunde.",
      cells: [
        { cell: "B1", value: 2.5 },
        { cell: "B2", text: "verkauft" },
        { cell: "B3", value: 18 },
        { cell: "B4", value: 25 },
      ],
      target: "C3",
      copyTo: ["C4"],
      solution: "=B3*$B$1",
      vary: ["B1", "B3", "B4"],
      hidden: [{ values: [2, 15, 28] }],
    },
  ],
};

test("the solution is right in every sheet, a fixed number and a formula without $ are not", () => {
  const task = generate(1, props);
  expect(check(task, solution(task))).toBe(true);
  expect(check(task, { formula: "=$B$1*B3", lang: "de" })).toBe(true);
  expect(check(task, wrong(task))).toBe(false);
  expect(check(task, { formula: "=45", lang: "de" })).toBe(false);
  expect(reason(task, { formula: "=B3*B1", lang: "de" }, props, "de")).toContain("B1");
});

test("describe and the text before an answer, in the page's language", () => {
  const task = generate(1, props);
  expect(describe(task, props, "de").solution).toContain("=B3\\*\\$B\\$1");
  expect(unanswered(props, "en")).toContain("formula");
});
