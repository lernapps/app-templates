import { expect, test } from "vite-plus/test";
import { check, describe, generate, reason, solution, unanswered, wrong } from "./SqlUebung.ts";

const props = {
  database: "staedte",
  hidden: "staedte-verdeckt",
  tasks: [
    {
      task: "Welche Städte haben mehr als eine Million Einwohner?",
      solution: "SELECT name FROM stadt WHERE einwohner > 1000000",
      mistakes: [{ sql: "SELECT name FROM stadt WHERE einwohner >= 100000", message: "Sechs Nullen." }],
    },
  ],
};

test("the solution is right on both databases, its typical mistake wrong with its message", () => {
  const task = generate(1, props);
  expect(task.expected.visible.rows.map((row) => String(row[0])).sort()).toEqual(
    ["Berlin", "Hamburg", "München", "Köln", "Wien"].sort(),
  );
  expect(task.expected.hidden.rows).toEqual([["Mailand"]]);
  expect(check(task, solution(task))).toBe(true);
  expect(check(task, wrong(task))).toBe(false);
  expect(reason(task, wrong(task), props, "de")).toBe("Sechs Nullen.");
});

test("a query that gives only the rows shown is wrong on the hidden database", () => {
  const task = generate(1, props);
  const typed = { ...solution(task), sql: "SELECT 'Berlin' …", hidden: task.expected.visible };
  expect(check(task, typed)).toBe(false);
  expect(reason(task, typed, props, "de")).toContain("anderen Daten");
});

test("an error, describe and the text before an answer, in the page's language", () => {
  const task = generate(1, props);
  const failed = { sql: "SELEC", visible: { error: "Parser Error" }, hidden: { error: "Parser Error" } };
  expect(check(task, failed)).toBe(false);
  expect(reason(task, failed, props, "en")).toContain("Parser Error");
  expect(describe(task, props, "de").solution).toContain("1000000");
  expect(unanswered(props, "de")).toContain("Ausführen");
});

test("an error: the app's message for its pattern, else what the error means, with the engine's words as code", () => {
  const withError = {
    ...props,
    tasks: [
      {
        ...props.tasks[0]!,
        mistakes: [
          ...props.tasks[0]!.mistakes,
          { error: 'Referenced column "AT"', message: "Einfache Anführungszeichen." },
        ],
      },
    ],
  };
  const task = generate(1, withError);
  const error = (message: string) => ({ sql: "…", visible: { error: message }, hidden: { error: message } });
  expect(reason(task, error('Binder Error: Referenced column "AT" not found in FROM clause!'), withError, "de")).toBe(
    "Einfache Anführungszeichen.",
  );
  const unknown = reason(
    task,
    error('Binder Error: Referenced column "landd" not found in FROM clause!'),
    withError,
    "de",
  );
  expect(unknown).toContain("Die Spalte „landd“ gibt es nicht");
  expect(unknown).toContain("`Binder Error: Referenced column");
  expect(reason(task, error("Something Else: odd"), withError, "en")).toBe(
    "The query does not run. The database says: `Something Else: odd`",
  );
});
