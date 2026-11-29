// The logic of a spreadsheet exercise (@lernapps/app-templates/explainer/components/spreadsheet-logic, dec-spreadsheet):
// the functions of the exercise contract (exercise.ts), synchronous and pure, for a component whose block gives tasks
// in which the learner writes a formula into a target cell, and in a copy task it is copied into more cells:
//
//   import { spreadsheetExercise } from "@lernapps/app-templates/explainer/components/spreadsheet-logic";
//   export const { generate, check, solution, wrong, reason, describe, about, unanswered,
//     template, params, mistakes, show } = spreadsheetExercise(["de", "en"]);
//
// What is checked is not the text but what the formula works out: in the sheet shown and in hidden sheets with other
// numbers, in the target cell and in each cell it is copied to, the same values as the solution; and the functions a
// task requires must be in it. The answer is the formula as typed with the language whose notation it is in
// (FormulaAnswer), as SpreadsheetExercise (spreadsheet.ts) emits it. Ported from FormelAufgabe.ts of
// lernapps/informatik-tabellen at de43f65c52ae7c4b72b5aac6464652ebe2683cb1 (MIT), with English names.
import {
  asText,
  build,
  equal,
  formulaContent,
  functionsOf,
  nodesOf,
  notation,
  offset,
  parse,
  refText,
  refsOf,
  shift,
  sourcesOf,
  evaluator,
  write,
  type CellDef,
  type Functions,
  type Node,
  type Value,
} from "./spreadsheet-formula.ts";
import { textIn, type Texts } from "./spreadsheet-texts.ts";

export type { CellDef, Functions } from "./spreadsheet-formula.ts";

/** A task of a spreadsheet exercise, as its block gives it. */
export interface SpreadsheetTaskProps {
  /** The task as it stands above the sheet, a learner text. */
  task: string;
  cells: readonly CellDef[];
  /** The cell the formula goes into. */
  target: string;
  /** The cells the formula is copied into afterwards. */
  copyTo?: readonly string[];
  /** A right formula in English notation. */
  solution: string;
  /** A right formula in English notation whose texts are in the page's language; it replaces `solution`. */
  solutionText?: string;
  /** The functions the formula must contain, by their English names (SUM). */
  require?: readonly string[];
  /** The cells whose numbers change in the hidden sheets. */
  vary: readonly string[];
  /** The hidden sheets: a number for each cell of `vary`. */
  hidden: readonly { values: readonly number[] }[];
  /**
   * Typical mistakes with the app's message: a formula in English notation, matched by what it works out (in every
   * sheet and copied cell), or a pattern, a regular expression on the formula as typed (case ignored).
   */
  mistakes?: readonly { formula?: string; pattern?: string; message: string }[];
}

/** The props of a spreadsheet exercise component that its logic reads. */
export interface SpreadsheetProps {
  tasks: readonly SpreadsheetTaskProps[];
  /**
   * The app's own texts, in the page's language, replacing built-in ones: by id, or as a list of { id, text } (a block
   * gives them as such a list, as the component's prop texts).
   */
  texts?: Texts | readonly { id: string; text: string }[];
}

/** The texts of a block's props, by id. */
const ownTexts = (props: SpreadsheetProps | undefined): Texts => {
  const given = props?.texts;
  if (given === undefined) return {};
  return Array.isArray(given)
    ? Object.fromEntries((given as readonly { id: string; text: string }[]).map((one) => [one.id, one.text]))
    : (given as Texts);
};

/** A task: the block's task of its number, with its index. */
export interface SpreadsheetTask {
  index: number;
  task: string;
  cells: readonly CellDef[];
  target: string;
  copyTo: readonly string[];
  /** The solution in English notation: solutionText, else solution. */
  solution: string;
  require: readonly string[];
  vary: readonly string[];
  hidden: readonly { values: readonly number[] }[];
  mistakes: readonly { formula?: string; pattern?: string; message: string }[];
}

/** A formula as the learner typed it, and the language whose notation it is in. */
export interface FormulaAnswer {
  formula: string;
  lang: string;
}

export interface SpreadsheetOptions {
  /** The app's languages, for about. */
  languages: readonly string[];
  /** Functions beyond the built-in ones, which the component gets too. */
  functions?: Functions;
  /** The app's own texts by language and id, replacing built-in ones. */
  texts?: Readonly<Record<string, Texts>>;
  /** Whether formulas the page shows (solution, tutor) have a space after each separator, for reading. */
  spaced?: boolean;
}

export const isFormulaAnswer = (answer: unknown): answer is FormulaAnswer =>
  typeof answer === "object" &&
  answer !== null &&
  typeof (answer as FormulaAnswer).formula === "string" &&
  typeof (answer as FormulaAnswer).lang === "string";

/** Characters that restricted Markdown would read as markup, escaped; a dollar sign too (\$). */
export const escapeMarkdown = (text: string): string => text.replace(/[\\`*_[\]<>#|~$]/g, "\\$&");

/** A dollar sign in a feedback text as \$, so that it is no formula. */
const dollars = (text: string) => text.replace(/(^|[^\\])\$/g, "$1\\$");

/** Whether `pattern` matches `text` (a regular expression, case ignored). */
function matches(pattern: string, text: string): boolean {
  try {
    return new RegExp(pattern, "i").test(text);
  } catch {
    return false;
  }
}

/** The exercise functions of a spreadsheet exercise, with `about` in the app's languages. */
export function spreadsheetExercise(options: readonly string[] | SpreadsheetOptions = ["de"]) {
  const {
    languages,
    functions = {},
    texts = {},
    spaced = false,
  } = Array.isArray(options) ? { languages: options as readonly string[] } : (options as SpreadsheetOptions);
  // the block's texts before the module's, before the built-in ones
  const t = (lang: string, id: string, values?: Record<string, string>, props?: SpreadsheetProps) =>
    textIn(lang, id, values, { ...texts[lang], ...ownTexts(props) });
  const targets = (task: SpreadsheetTask) => [task.target, ...task.copyTo].map((cell) => cell.toUpperCase());

  /** The numbers of each sheet: the one shown first, then the hidden ones. */
  const sheets = (task: SpreadsheetTask): Record<string, number>[] => [
    {},
    ...task.hidden.map((sheet) =>
      Object.fromEntries(task.vary.map((cell, i) => [cell.toUpperCase(), sheet.values[i] ?? 0])),
    ),
  ];

  /** The values of the target cells when `node` goes into the target and is copied from there. */
  function results(task: SpreadsheetTask, node: Node, values: Record<string, number>, lang: string): Value[] {
    const sheet = build(task.cells, lang, values, functions);
    for (const cell of targets(task)) {
      const [dc, dr] = offset(task.target, cell);
      sheet[cell] = formulaContent(shift(node, dc, dr), lang, functions);
    }
    const run = evaluator(sheet, lang, functions);
    return targets(task).map((cell) => run.value(cell));
  }

  const solutionNode = (task: SpreadsheetTask): Node => {
    const parsed = parse(task.solution, "en", functions);
    if (!parsed.ok) throw new Error(`the solution ${task.solution} cannot be read: ${parsed.error.reason}`);
    return parsed.node;
  };

  /** For each sheet and target cell: whether `node` gives the value of `other` (the solution's by default). */
  function compare(task: SpreadsheetTask, node: Node, lang: string, other = solutionNode(task)): boolean[][] {
    return sheets(task).map((values) => {
      const expected = results(task, other, values, lang);
      const given = results(task, node, values, lang);
      return expected.map((value, i) => equal(value, given[i] ?? { type: "empty" }));
    });
  }

  const missing = (task: SpreadsheetTask, node: Node) => {
    const present = functionsOf(node);
    return task.require.filter((name) => !present.includes(name.toUpperCase()));
  };

  /** The task of `seed`: task number n is the block's task n, around again after the last. */
  function generate(seed: number, props: SpreadsheetProps): SpreadsheetTask {
    const count = props.tasks.length;
    const index = ((((Math.trunc(seed) - 1) % count) + count) % count) | 0;
    const task = props.tasks[index];
    if (task === undefined) throw new Error("the block gives no tasks");
    return {
      index,
      task: task.task,
      cells: task.cells,
      target: task.target.toUpperCase(),
      copyTo: (task.copyTo ?? []).map((cell) => cell.toUpperCase()),
      solution: task.solutionText ?? task.solution,
      require: task.require ?? [],
      vary: task.vary,
      hidden: task.hidden,
      mistakes: task.mistakes ?? [],
    };
  }

  function check(task: SpreadsheetTask, answer: unknown): boolean {
    if (!isFormulaAnswer(answer)) return false;
    const parsed = parse(answer.formula, answer.lang, functions);
    if (!parsed.ok || missing(task, parsed.node).length > 0) return false;
    return compare(task, parsed.node, answer.lang).every((row) => row.every(Boolean));
  }

  /** The solution in English notation. */
  function solution(task: SpreadsheetTask): FormulaAnswer {
    return { formula: "=" + write(solutionNode(task), "en", functions), lang: "en" };
  }

  /** The value of the target in the sheet shown, typed as a fixed number. */
  const fixed = (task: SpreadsheetTask): FormulaAnswer => {
    const value = results(task, solutionNode(task), {}, "en")[0];
    const shown = value?.type === "text" ? `"${value.value}"` : value === undefined ? "0" : asText(value, "en");
    return { formula: "=" + (shown === "" ? "0" : shown), lang: "en" };
  };
  const rejected = (task: SpreadsheetTask, answer: FormulaAnswer) => (check(task, answer) ? undefined : answer);
  const withoutEquals = (task: SpreadsheetTask): FormulaAnswer => ({
    formula: solution(task).formula.slice(1),
    lang: "en",
  });

  /** A wrong answer: the result as a fixed number, else the solution without its "=". */
  function wrong(task: SpreadsheetTask): FormulaAnswer {
    return rejected(task, fixed(task)) ?? withoutEquals(task);
  }

  /** For each typical mistake of about.mistakes the answer that makes it, undefined where none does. */
  function mistakes(task: SpreadsheetTask): (FormulaAnswer | undefined)[] {
    const formula = solution(task).formula;
    return [
      rejected(task, fixed(task)),
      formula.includes("$") ? rejected(task, { formula: formula.replace(/\$/g, ""), lang: "en" }) : undefined,
      withoutEquals(task),
    ];
  }

  const same = (a: { col: number; row: number }, b: { col: number; row: number }) => a.col === b.col && a.row === b.row;

  /** The message for a wrong answer: the app's for its mistake, else what is wrong with it. */
  function reason(task: SpreadsheetTask, answer: unknown, props: SpreadsheetProps, lang: string): string | undefined {
    if (!isFormulaAnswer(answer)) return undefined;
    const say = (id: string, values?: Record<string, string>) => dollars(t(lang, id, values, props));
    const own = task.mistakes.find((one) => one.pattern !== undefined && matches(one.pattern, answer.formula));
    if (own !== undefined && own.message.trim() !== "") return own.message;
    const parsed = parse(answer.formula, answer.lang, functions);
    const n = notation(answer.lang, functions);
    if (!parsed.ok) {
      return say(`parse-${parsed.error.reason}`, { info: parsed.error.info ?? "", separator: n.separator });
    }
    const node = parsed.node;
    for (const mistake of task.mistakes) {
      if (mistake.formula === undefined || mistake.message.trim() === "") continue;
      const other = parse(mistake.formula, "en", functions);
      if (other.ok && compare(task, node, answer.lang, other.node).every((row) => row.every(Boolean))) {
        return mistake.message;
      }
    }
    const shown = results(task, node, {}, answer.lang)[0];
    if (shown?.type === "error") {
      return say(`error-${shown.reason}`, { code: asText(shown, lang), info: shown.info ?? "" });
    }
    if (sourcesOf(node).length === 0) return say("no-reference");
    const absent = missing(task, node);
    if (absent.length > 0) {
      const names = notation(lang, functions).names;
      return say("function-missing", { function: absent.map((name) => names[name.toUpperCase()] ?? name).join(", ") });
    }
    const rows = compare(task, node, answer.lang);
    const targetRight = rows.every((row) => row[0]);
    if (!targetRight && rows[0]?.[0]) return say("only-these-numbers");
    if (targetRight) {
      const model = refsOf(solutionNode(task));
      const mine = refsOf(node);
      const moves = model.find(
        (ref) => (ref.absRow || ref.absCol) && mine.some((x) => same(x, ref) && !x.absRow && !x.absCol),
      );
      if (moves) return say("dollar-missing", { ref: refText({ ...moves, absCol: false, absRow: false }) });
      if (mine.some((x) => (x.absRow || x.absCol) && model.some((ref) => same(x, ref) && !ref.absRow && !ref.absCol)))
        return say("dollar-too-many");
      return say("copy-wrong");
    }
    const expected = results(task, solutionNode(task), {}, answer.lang)[0];
    if (expected?.type === "text" && shown?.type === "text") return say("text-differs");
    if (nodesOf(node).some((k) => k.kind === "number")) return say("number-instead-of-reference");
    return say("other-cells", { cells: sourcesOf(node).join(", ") });
  }

  /** The sheet as a list and the task's solution, in restricted Markdown, for the page without JavaScript. */
  function describe(task: SpreadsheetTask, props: SpreadsheetProps, lang: string) {
    const sheet = build(task.cells, lang, {}, functions);
    const run = evaluator(sheet, lang, functions);
    const lines = task.cells.map((def) => {
      const cell = def.cell.toUpperCase();
      const content = sheet[cell];
      const value = asText(run.value(cell), lang);
      return content?.kind === "formula" ? `- ${cell}: ${content.text} (${value})` : `- ${cell}: ${value}`;
    });
    lines.push(`- ${task.target}: ${t(lang, "your-formula", undefined, props)}`);
    const [first, last] = [task.copyTo[0], task.copyTo.at(-1)];
    const copied = first === undefined ? "" : " " + t(lang, "copied", { from: first, to: last ?? first }, props);
    return {
      task: escapeMarkdown(task.task) + "\n\n" + lines.map(escapeMarkdown).join("\n"),
      solution: escapeMarkdown("=" + write(solutionNode(task), lang, functions, spaced) + copied),
    };
  }

  /** What "Prüfen" says before the learner typed a formula. */
  const unanswered = (props: SpreadsheetProps, lang: string): string => t(lang, "unanswered", undefined, props);

  /** For a tutor's table of the tasks: the task once, with its text as the input. */
  const template = (_props: SpreadsheetProps, _lang: string): string => "{task}";
  const params = (task: SpreadsheetTask, _props: SpreadsheetProps, _lang: string): Record<string, string> => ({
    task: task.task,
  });
  /** An answer as the learner writes it on a page in `lang`. */
  function show(answer: FormulaAnswer, _task?: SpreadsheetTask, _props?: SpreadsheetProps, lang = answer.lang): string {
    const parsed = parse(answer.formula, answer.lang, functions);
    return parsed.ok && (answer.lang !== lang || spaced)
      ? "=" + write(parsed.node, lang, functions, spaced)
      : answer.formula;
  }

  const inLanguages = (id: string) => Object.fromEntries(languages.map((lang) => [lang, t(lang, id)]));
  const about = {
    task: inLanguages("about-task"),
    answer: inLanguages("about-answer"),
    correct: inLanguages("about-correct"),
    mistakes: ["about-fixed", "about-dollar", "about-equals"].map(inLanguages),
  };
  return { generate, check, solution, wrong, reason, describe, about, unanswered, template, params, mistakes, show };
}
