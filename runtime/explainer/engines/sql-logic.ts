// The logic of an SQL exercise component (@lernapps/app-templates/explainer/engines/sql-logic, dec-vetted-engine): the
// functions of the exercise contract (exercise.ts), synchronous and pure, for a component whose block gives a database,
// a hidden database with the same tables, and its tasks, each with a solution query and its typical mistakes:
//
//   import { sqlExercise } from "@lernapps/app-templates/explainer/engines/sql-logic";
//   export const { generate, check, solution, wrong, reason, describe, about, unanswered } = sqlExercise(["de", "en"]);
//
// The build runs each task's solution and mistakes on both databases with the engine in Node (sql-build.ts) and hands
// the results to this module (virtual:lernapps/sql-results); generate gives the task of a number with them. The
// component runs the learner's query on both databases in the browser and emits the query with its two results
// (SqlAnswer); check compares them with those of the solution. The hidden database is what the learner does not see:
// a query that only gives the visible result (the rows typed in) is wrong on it. It is not secret: the page ships it.
// the types of the modules the build writes, for an app's type check too, which reads this file from node_modules
// oxlint-disable-next-line typescript/triple-slash-reference
/// <reference path="./virtual.d.ts" />
import results, { tables } from "virtual:lernapps/sql-results";
import { explainError } from "./sql-errors.ts";
import { difference, isSqlAnswer, isTable, resultKey, type Result, type SqlAnswer, type Table } from "./sql-result.ts";

export type { SqlAnswer, Table } from "./sql-result.ts";

/** A task of an SQL exercise, as its block gives it. */
export interface SqlTaskProps {
  /** The task, a learner text. */
  task: string;
  /** The query that solves it. */
  solution: string;
  /** Whether the order of the rows counts ("exact", for a task with ORDER BY) or not ("any", the default). */
  order?: "any" | "exact";
  /** The tables the field lists, when the task needs only some (SqlQuery's prop tables). */
  tables?: readonly string[];
  /**
   * The typical mistakes, each with the app's message for it: a query (sql), whose results the build computes, or a
   * pattern of the engine's error (error, a regular expression, case ignored), for a mistake that does not run.
   */
  mistakes?: readonly { sql?: string; error?: string; message: string }[];
}

/** The props of an SQL exercise component that its logic reads. */
export interface SqlProps {
  /** The database the learner sees (src/datasets/<database>/). */
  database: string;
  /** The database with the same tables that the learner does not see. */
  hidden: string;
  tasks: readonly SqlTaskProps[];
}

/** A task: its index in the block's tasks, its solution, and the results of the solution and of each mistake. */
export interface SqlTask {
  index: number;
  database: string;
  hidden: string;
  solution: string;
  order: "any" | "exact";
  expected: { visible: Table; hidden: Table };
  /** The typical mistakes that are queries, with their results, by their index in the block's mistakes. */
  mistakes: (SqlAnswer & { index: number })[];
  /** The typical mistakes that are errors: the pattern of the engine's message, by their index. */
  errors: { index: number; pattern: string }[];
}

/** The texts of the logic, in German and English; another language gets the English ones. */
const TEXTS = {
  de: {
    error: "Die Abfrage läuft nicht. Die Datenbank meldet:",
    hiddenOnly:
      "Auf den sichtbaren Daten stimmt das Ergebnis, auf anderen Daten nicht. Schreibe die Abfrage so, dass sie für alle Daten gilt.",
    columns: (given: number, expected: number) =>
      `Das Ergebnis hat ${given} ${given === 1 ? "Spalte" : "Spalten"}, gesucht ${expected === 1 ? "ist" : "sind"} ${expected}.`,
    rows: (given: number, expected: number) =>
      `Das Ergebnis hat ${given} ${given === 1 ? "Zeile" : "Zeilen"}, gesucht ${expected === 1 ? "ist" : "sind"} ${expected}.`,
    values: "Das Ergebnis hat die richtige Größe, aber andere Werte.",
    tables: "Die Tabellen",
    unanswered: "Schreibe zuerst eine Abfrage, führe sie mit „Ausführen“ aus und warte auf ihr Ergebnis.",
    about: {
      task: "Die Lernenden schreiben eine SQL-Abfrage zu einer Aufgabe und führen sie auf einer Datenbank aus.",
      answer:
        "Die Abfrage mit ihrem Ergebnis auf der sichtbaren und auf einer verdeckten Datenbank mit denselben Tabellen.",
      correct:
        "Richtig ist eine Abfrage, deren Ergebnis auf beiden Datenbanken dem der Musterlösung gleicht: gleich viele Spalten, dieselben Zeilen (die Namen der Spalten zählen nicht).",
      mistakes: [
        "Die Abfrage hat einen Fehler und läuft nicht.",
        "Die Abfrage gibt nur das Ergebnis der sichtbaren Daten wieder.",
        "Das Ergebnis hat zu viele oder zu wenige Spalten oder Zeilen.",
      ],
    },
  },
  en: {
    error: "The query does not run. The database says:",
    hiddenOnly:
      "The result is right on the data you see, but not on other data. Write the query so that it works for any data.",
    columns: (given: number, expected: number) =>
      `The result has ${given} ${given === 1 ? "column" : "columns"}; ${expected} ${expected === 1 ? "is" : "are"} asked for.`,
    rows: (given: number, expected: number) =>
      `The result has ${given} ${given === 1 ? "row" : "rows"}; ${expected} ${expected === 1 ? "is" : "are"} asked for.`,
    values: "The result has the right size, but other values.",
    tables: "The tables",
    unanswered: "First write a query, run it with “Run” and wait for its result.",
    about: {
      task: "Learners write an SQL query for a task and run it on a database.",
      answer: "The query with its result on the database they see and on a hidden database with the same tables.",
      correct:
        "A query is right when its result on both databases equals that of the solution: as many columns, the same rows (the names of the columns do not count).",
      mistakes: [
        "The query has an error and does not run.",
        "The query only gives back the result of the data shown.",
        "The result has too many or too few columns or rows.",
      ],
    },
  },
} as const;

/** Whether the engine's `error` matches the `pattern` of a typical mistake (a regular expression, case ignored). */
function matches(pattern: string, error: string): boolean {
  try {
    return new RegExp(pattern, "i").test(error);
  } catch {
    return false;
  }
}

/** The texts of `lang`. */
const textsOf = (lang: string) => (lang === "de" ? TEXTS.de : TEXTS.en);

/** Characters that restricted Markdown would read as markup, escaped. */
const escapeMarkdown = (text: string) => text.replace(/[\\`*_[\]<>#|~]/g, "\\$&");

/** The result of `sql` on `database`, as the build computed it. */
function computed(database: string, sql: string): Result {
  const result = (results as Readonly<Record<string, Result>>)[resultKey(database, sql)];
  if (result === undefined) {
    throw new Error(
      `the build computed no result of "${sql}" on the database ${database}; declare engines: [sql] in src/app.yaml and give the query in the block (dec-vetted-engine)`,
    );
  }
  return result;
}

/** The table of the solution, which the build checked to run. */
function expectedTable(database: string, sql: string): Table {
  const result = computed(database, sql);
  if (!isTable(result)) throw new Error(`the solution "${sql}" does not run on ${database}: ${result.error}`);
  return result;
}

/** The exercise functions of an SQL exercise, with `about` in `languages` (the app's languages). */
export function sqlExercise(languages: readonly string[] = ["de"]) {
  const inLanguages = <T>(pick: (texts: (typeof TEXTS)["de"] | (typeof TEXTS)["en"]) => T) =>
    Object.fromEntries(languages.map((lang) => [lang, pick(textsOf(lang))])) as Record<string, T>;
  /** The task of `seed`: task number n is the block's task n, around again after the last. */
  function generate(seed: number, props: SqlProps): SqlTask {
    const count = props.tasks.length;
    const index = ((((Math.trunc(seed) - 1) % count) + count) % count) | 0;
    const task = props.tasks[index];
    if (task === undefined) throw new Error("the block gives no tasks");
    return {
      index,
      database: props.database,
      hidden: props.hidden,
      solution: task.solution,
      order: task.order ?? "any",
      expected: {
        visible: expectedTable(props.database, task.solution),
        hidden: expectedTable(props.hidden, task.solution),
      },
      mistakes: (task.mistakes ?? []).flatMap((mistake, index) =>
        mistake.sql === undefined
          ? []
          : [
              {
                index,
                sql: mistake.sql,
                visible: computed(props.database, mistake.sql),
                hidden: computed(props.hidden, mistake.sql),
              },
            ],
      ),
      errors: (task.mistakes ?? []).flatMap((mistake, index) =>
        mistake.error === undefined ? [] : [{ index, pattern: mistake.error }],
      ),
    };
  }
  /** Whether the answer's results on both databases are those of the solution. */
  function check(task: SqlTask, answer: unknown): boolean {
    if (!isSqlAnswer(answer) || !isTable(answer.visible) || !isTable(answer.hidden)) return false;
    return (
      difference(answer.visible, task.expected.visible, task.order) === undefined &&
      difference(answer.hidden, task.expected.hidden, task.order) === undefined
    );
  }
  /** The solution's query with its results. */
  function solution(task: SqlTask): SqlAnswer {
    return { sql: task.solution, visible: task.expected.visible, hidden: task.expected.hidden };
  }
  /** A wrong answer: the first typical mistake, else a result with one column more. */
  function wrong(task: SqlTask): SqlAnswer {
    const first = task.mistakes[0];
    if (first !== undefined) return { sql: first.sql, visible: first.visible, hidden: first.hidden };
    const wider = (table: Table): Table => ({ columns: [...table.columns, "?"], rows: [], count: table.count });
    return { sql: "SELECT NULL", visible: wider(task.expected.visible), hidden: wider(task.expected.hidden) };
  }
  /** The message for a wrong answer: its error, its typical mistake, else how its result differs. */
  function reason(task: SqlTask, answer: unknown, props: SqlProps, lang: string): string | undefined {
    if (!isSqlAnswer(answer)) return undefined;
    const texts = textsOf(lang);
    const given = props.tasks[task.index]?.mistakes ?? [];
    for (const result of [answer.visible, answer.hidden]) {
      if (isTable(result)) continue;
      // the app's message for this error, else what the error means, with the engine's own words as code
      const own = task.errors.find((one) => matches(one.pattern, result.error));
      const message = own === undefined ? undefined : given[own.index]?.message;
      if (message !== undefined && message.trim() !== "") return message;
      const engine = `\`${result.error.replaceAll("`", "'")}\``;
      const explained = explainError(result.error, lang);
      return explained === undefined ? `${texts.error} ${engine}` : `${explained} ${engine}`;
    }
    const visible = answer.visible as Table;
    const hidden = answer.hidden as Table;
    const mistake = task.mistakes.findIndex(
      (one) =>
        isTable(one.visible) &&
        isTable(one.hidden) &&
        difference(visible, one.visible, task.order) === undefined &&
        difference(hidden, one.hidden, task.order) === undefined,
    );
    const message = mistake < 0 ? undefined : given[task.mistakes[mistake]?.index ?? -1]?.message;
    if (message !== undefined && message.trim() !== "") return message;
    const seen = difference(visible, task.expected.visible, task.order);
    if (seen === undefined) return texts.hiddenOnly;
    if (seen === "columns") return texts.columns(visible.columns.length, task.expected.visible.columns.length);
    if (seen === "rows") return texts.rows(visible.count, task.expected.visible.count);
    return texts.values;
  }
  /** The task as a learner reads it, with the tables of its database, and its solution query. */
  function describe(task: SqlTask, props: SqlProps, lang: string): { task: string; solution: string } {
    const shown = Object.entries(tables[task.database] ?? {})
      .map(([table, columns]) => `${table} (${columns.join(", ")})`)
      .join("; ");
    const text = props.tasks[task.index]?.task ?? "";
    return {
      task: escapeMarkdown(shown === "" ? text : `${text} ${textsOf(lang).tables}: ${shown}.`),
      solution: escapeMarkdown(task.solution),
    };
  }
  /** What "Prüfen" says before the learner ran a query. */
  function unanswered(_props: SqlProps, lang: string): string {
    return textsOf(lang).unanswered;
  }
  const about = {
    task: inLanguages((texts) => texts.about.task),
    answer: inLanguages((texts) => texts.about.answer),
    correct: inLanguages((texts) => texts.about.correct),
    mistakes: [0, 1, 2].map((index) => inLanguages((texts) => texts.about.mistakes[index] ?? "")),
  };
  return { generate, check, solution, wrong, reason, describe, about, unanswered };
}
