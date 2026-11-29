// The spreadsheet building block (dec-spreadsheet): its formulas in German and English notation (separators, decimal
// mark, names of the other language), copying with $, circular references and an added function; the logic of its
// exercise over the sheet shown and hidden sheets, with a required function and the reasons of typical mistakes; the
// cells, arrows and data flow views of its components; and the fixture's build with the size of the building block
// within its budget. Ported in part from the tests of lernapps/informatik-tabellen at
// de43f65c52ae7c4b72b5aac6464652ebe2683cb1 (MIT).
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, test } from "vite-plus/test";
import { build as viteBuild } from "vite-plus";
import {
  asText,
  build,
  compute,
  contentOf,
  evaluator,
  formulaContent,
  offset,
  parse,
  shift,
  sourcesOf,
  translate,
  write,
  type CellDef,
  type Functions,
  type Sheet,
} from "../runtime/explainer/components/spreadsheet-formula.ts";
import {
  spreadsheetExercise,
  type SpreadsheetProps,
  type SpreadsheetTaskProps,
} from "../runtime/explainer/components/spreadsheet-logic.ts";
import {
  arrowText,
  arrowsOf,
  cellView,
  operationView,
  shownCells,
} from "../runtime/explainer/components/spreadsheet.ts";
import { textIn } from "../runtime/explainer/components/spreadsheet-texts.ts";
import { SPREADSHEET_BUDGET } from "../runtime/explainer/components/spreadsheet-build.ts";
import {
  describedProblems,
  exampleProblems,
  propertyProblems,
  type ExerciseLogic,
} from "../runtime/explainer/components/exercise.ts";
import { explainer } from "../runtime/explainer/plugin.ts";

const sheetOf = (cells: Record<string, string>, lang = "de", functions?: Functions): Sheet =>
  Object.fromEntries(Object.entries(cells).map(([cell, input]) => [cell, contentOf(input, lang, functions)]));
const shows = (cells: Record<string, string>, cell: string, lang = "de", functions?: Functions) =>
  asText(compute(sheetOf(cells, lang, functions), cell, lang, functions), lang);
const failure = (formula: string, lang = "de") => {
  const parsed = parse(formula, lang);
  return parsed.ok ? "ok" : parsed.error.reason;
};

describe("formulas", () => {
  test("arithmetic, precedence and the decimal mark of each language", () => {
    expect(shows({ A1: "2,5", B1: "4", C1: "=A1*B1+1" }, "C1")).toBe("11");
    expect(shows({ A1: "2.5", B1: "4", C1: "=A1*B1+1" }, "C1", "en")).toBe("11");
    expect(shows({ A1: "=1+2*3" }, "A1")).toBe("7");
    expect(shows({ A1: "=(1+2)*3" }, "A1")).toBe("9");
    expect(shows({ A1: "=0,1+0,2" }, "A1")).toBe("0,3");
    expect(shows({ A1: "=0.1+0.2" }, "A1", "en")).toBe("0.3");
    expect(shows({ A1: "=-2*3" }, "A1")).toBe("-6");
    // another language than de and en takes the English notation
    expect(shows({ A1: "=SUM(1,2.5)" }, "A1", "fr")).toBe("3.5");
  });

  test("types and error values, with their reasons", () => {
    expect(shows({ A1: "Waffel", B1: "=A1+2" }, "B1")).toBe("#WERT!");
    expect(shows({ A1: "Waffle", B1: "=A1+2" }, "B1", "en")).toBe("#VALUE!");
    expect(shows({ A1: "=WAHR+1" }, "A1")).toBe("#WERT!");
    expect(shows({ A1: "=1/0" }, "A1", "en")).toBe("#DIV/0!");
    expect(shows({ A1: "=B1", B1: "=A1" }, "A1")).toBe("#ZIRKEL!");
    expect(shows({ A1: "=A1+1" }, "A1", "en")).toBe("#CIRC!");
    expect(shows({ A1: "=3>2" }, "A1")).toBe("WAHR");
    expect(shows({ A1: "=3>2" }, "A1", "en")).toBe("TRUE");
    expect(shows({ A1: '="a"=1' }, "A1")).toBe("#WERT!");
    expect(shows({ A1: '="Saft"="saft"' }, "A1")).toBe("WAHR");
    expect(shows({ A1: "Saft", B1: '=A1&" 2"' }, "B1")).toBe("Saft 2");
    expect(shows({ A1: "2,5", B1: '=A1&" €"' }, "B1")).toBe("2,5 €");
    expect(shows({ A1: "=B1:B3" }, "A1")).toBe("#WERT!");
    const reason = (cells: Record<string, string>, lang = "de") => {
      const value = compute(sheetOf(cells, lang), "A1", lang);
      return value.type === "error" ? [value.reason, value.info] : [];
    };
    expect(reason({ A1: "=B1", B1: "=A1" })).toEqual(["circular", "A1"]);
    expect(reason({ A1: "=B1:B3" })).toEqual(["range", undefined]);
    expect(reason({ A1: "=WENN(1;2;3)" })).toEqual(["condition", undefined]);
  });

  test("a function of the other language is #NAME? with its name in this one", () => {
    const de = compute(sheetOf({ A1: "=SUM(1;2)" }), "A1", "de");
    expect(de).toMatchObject({ type: "error", error: "name", reason: "name-language", info: "SUMME" });
    const en = compute(sheetOf({ A1: "=MITTELWERT(1,2)" }, "en"), "A1", "en");
    expect(en).toMatchObject({ type: "error", reason: "name-language", info: "AVERAGE" });
    expect(compute(sheetOf({ A1: "=FOO(1)" }), "A1", "de")).toMatchObject({ reason: "name-unknown", info: "FOO" });
  });

  test("functions, among them ROUND, COUNT and ABS", () => {
    const cells = {
      A1: "10",
      A2: "20",
      A3: "",
      A4: "x",
      B1: "=SUMME(A1:A4)",
      B2: "=MITTELWERT(A1:A4)",
      B3: '=WENN(B1>=30;"Ziel";"weiter")',
      B4: "=ANZAHL(A1:A4)",
    };
    expect(shows(cells, "B1")).toBe("30");
    expect(shows(cells, "B2")).toBe("15");
    expect(shows(cells, "B3")).toBe("Ziel");
    expect(shows(cells, "B4")).toBe("2");
    expect(shows({ A1: "=UND(WAHR;3>4)" }, "A1")).toBe("FALSCH");
    expect(shows({ A1: "=ODER(WAHR;3>4)" }, "A1")).toBe("WAHR");
    expect(shows({ A1: "=NICHT(3>4)" }, "A1")).toBe("WAHR");
    expect(shows({ A1: "=UND(1;WAHR)" }, "A1")).toBe("#WERT!");
    expect(shows({ A1: "=MITTELWERT(B1:B3)" }, "A1")).toBe("#DIV/0!");
    expect(shows({ A1: "=IF(AND(TRUE,2>1),SUM(1,2.5),0)" }, "A1", "en")).toBe("3.5");
    expect(shows({ A1: "=MAX(3;7;2)" }, "A1")).toBe("7");
    expect(shows({ A1: "=RUNDEN(2,345;2)" }, "A1")).toBe("2,35");
    expect(shows({ A1: "=ROUND(-2.5,0)" }, "A1", "en")).toBe("-3");
    expect(shows({ A1: "=ROUND(1234,-2)" }, "A1", "en")).toBe("1200");
    expect(shows({ A1: "=ABS(3-5)" }, "A1", "en")).toBe("2");
    expect(failure("=RUNDEN(2,5)")).toBe("arguments");
  });

  test("an added function, in both languages, and in the other language's name", () => {
    const functions: Functions = {
      DOUBLE: {
        de: "DOPPELT",
        en: "DOUBLE",
        args: [1, 1],
        evaluate: ([value]) =>
          value?.type === "number"
            ? { type: "number", value: value.value * 2 }
            : { type: "error", error: "value", reason: "text-argument" },
      },
    };
    expect(shows({ A1: "4", B1: "=DOPPELT(A1)" }, "B1", "de", functions)).toBe("8");
    expect(shows({ A1: "4", B1: "=DOUBLE(A1)" }, "B1", "en", functions)).toBe("8");
    const parsed = parse("=DOPPELT(A1)", "de", functions);
    expect(parsed.ok && write(parsed.node, "en", functions)).toBe("DOUBLE(A1)");
    const other = { B1: contentOf("=DOUBLE(4)", "de", functions) };
    expect(compute(other, "B1", "de", functions)).toMatchObject({ reason: "name-language", info: "DOPPELT" });
    expect(failure("=DOPPELT(1;2)")).toBe("ok"); // without the function it is just an unknown name
    expect(parse("=DOPPELT(1;2)", "de", functions)).toMatchObject({ ok: false, error: { reason: "arguments" } });
  });

  test("errors in reading, with the separator and the decimal mark of the language", () => {
    expect(failure("B2*C2")).toBe("no-equals");
    expect(failure("=")).toBe("empty");
    expect(failure("=SUMME(A1;A2")).toBe("bracket-close");
    expect(failure("=SUMME(A1,A2)")).toBe("separator");
    expect(failure("=SUM(A1;A2)", "en")).toBe("separator");
    expect(failure("=2.5*3")).toBe("character");
    expect(failure("=2,5*3", "en")).toBe("character");
    expect(failure("=2+")).toBe("value-expected");
    expect(failure("=2)")).toBe("bracket-open");
    expect(failure("=2 3")).toBe("too-much");
    expect(failure("=NICHT(1;2)")).toBe("arguments");
    expect(failure('="abc')).toBe("text-open");
    expect(failure("=SUM(A1,5)", "en")).toBe("ok");
    expect(failure("=10%")).toBe("character");
  });

  test("copying moves the relative parts; a reference off the sheet is #REF!", () => {
    const parsed = parse("=B2*$F$1+C$1+$D2", "de");
    if (!parsed.ok) throw new Error("not read");
    expect(write(shift(parsed.node, 0, 3), "de")).toBe("B5*$F$1+C$1+$D5");
    expect(write(shift(parsed.node, 2, 0), "de")).toBe("D2*$F$1+E$1+$D2");
    expect(sourcesOf(parsed.node)).toEqual(["B2", "F1", "C1", "D2"]);
    const up = parse("=A1", "de");
    if (!up.ok) throw new Error("not read");
    const sheet: Sheet = { X1: formulaContent(shift(up.node, 0, -1), "de") };
    expect(shows({}, "X1")).toBe("");
    expect(asText(compute(sheet, "X1", "de"), "de")).toBe("#BEZUG!");
    expect(asText(compute(sheet, "X1", "en"), "en")).toBe("#REF!");
    expect(offset("C3", "D5")).toEqual([1, 2]);
  });

  test("translating between the notations", () => {
    expect(translate('=IF(SUM(D2:D5)>=300,"ok",2.5)', "en", "de")).toBe('=WENN(SUMME(D2:D5)>=300;"ok";2,5)');
    expect(translate("=AND(TRUE,NOT(FALSE))", "en", "de")).toBe("=UND(WAHR;NICHT(FALSCH))");
    expect(translate("=RUNDEN(MITTELWERT(A1:A3);1)", "de", "en")).toBe("=ROUND(AVERAGE(A1:A3),1)");
  });

  test("a sheet of a block's cells, with numbers replaced for a hidden sheet", () => {
    const cells: CellDef[] = [
      { cell: "a1", text: "Preis" },
      { cell: "B1", value: 2.5 },
      { cell: "C1", bool: true },
      { cell: "D1", formula: "=B1*2" },
    ];
    const sheet = build(cells, "de", { B1: 4 });
    expect(sheet["A1"]).toEqual({ kind: "value", value: { type: "text", value: "Preis" } });
    expect(sheet["D1"]).toMatchObject({ kind: "formula", text: "=B1*2" });
    const run = evaluator(sheet, "de");
    expect(asText(run.value("D1"), "de")).toBe("8");
    expect(asText(run.value("C1"), "de")).toBe("WAHR");
  });
});

// tasks as an app's block gives them, in the page's language (here German texts)
const SV: CellDef[] = [
  { cell: "A1", text: "Stand" },
  { cell: "B1", text: "Einnahmen" },
  { cell: "B2", value: 340 },
  { cell: "B3", value: 180 },
  { cell: "B4", value: 260 },
  { cell: "B5", value: 120 },
  { cell: "A7", text: "Anteil SV" },
  { cell: "B7", value: 0.1 },
];
const TASKS: SpreadsheetTaskProps[] = [
  {
    task: "Schreib in C2 eine Formel für den Betrag der SV und kopiere sie nach unten.",
    cells: SV,
    target: "C2",
    copyTo: ["C3", "C4", "C5"],
    solution: "=B2*$B$7",
    vary: ["B2", "B3", "B4", "B5", "B7"],
    hidden: [{ values: [410, 95, 230, 175, 0.15] }, { values: [120, 300, 80, 45, 0.2] }],
    mistakes: [{ formula: "=B2*B$8", message: "In B8 steht nichts." }],
  },
  {
    task: "Schreib in B6 eine Formel mit SUMME für die Einnahmen.",
    cells: SV,
    target: "B6",
    solution: "=SUM(B2:B5)",
    require: ["SUM"],
    vary: ["B2", "B3", "B4", "B5"],
    hidden: [{ values: [1, 2, 3, 4] }],
    mistakes: [{ pattern: "^=B2\\+B3\\+B4$", message: "B5 fehlt noch." }],
  },
  {
    task: "Schreib in C2 eine Formel, die „Ziel“ zeigt, wenn B2 mindestens 300 ist, sonst „weiter“.",
    cells: SV,
    target: "C2",
    solution: '=IF(B2>=300,"goal","go on")',
    solutionText: '=IF(B2>=300,"Ziel","weiter")',
    vary: ["B2"],
    hidden: [{ values: [100] }],
  },
];
const props: SpreadsheetProps = { tasks: TASKS };
const logic = spreadsheetExercise(["de", "en"]);
const { generate, check, solution, wrong, reason, describe: described, mistakes, show, about } = logic;
const answer = (formula: string, lang = "de") => ({ formula, lang });

describe("the logic of a spreadsheet exercise", () => {
  test("meets the exercise contract: the property test, describe, the table and examples", () => {
    const exercise = logic as unknown as ExerciseLogic;
    expect(propertyProblems(exercise, props)).toEqual([]);
    expect(describedProblems(exercise, () => props, ["de", "en"]).problems).toEqual([]);
    expect(about.mistakes).toHaveLength(3);
    expect(Object.keys(about.task)).toEqual(["de", "en"]);
    const examples = {
      accepted: [
        { seed: 1, answer: answer("=$B$7*B2") },
        { seed: 2, answer: answer("=SUMME(B2:B5)") },
      ],
      rejected: [
        { seed: 1, answer: answer("=B2*B7") },
        { seed: 3, answer: answer('=WENN(B2>=300;"weiter";"Ziel")') },
      ],
    };
    expect(exampleProblems(exercise, props, examples)).toEqual([]);
  });

  test("the solution passes in every sheet and copied cell; other ways to write it too", () => {
    const task = generate(1, props);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, answer("=(B2)*B$7"))).toBe(true);
    expect(check(task, answer("=B2*$B$7"))).toBe(true);
    expect(check(task, answer("=B2*$B$7", "en"))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    expect(check(task, undefined)).toBe(false);
    expect(check(task, "=B2*$B$7")).toBe(false);
    for (const one of mistakes(task)) if (one) expect(check(task, one)).toBe(false);
    expect(mistakes(task)).toHaveLength(3);
  });

  test("a fixed number is right only for the numbers shown: the hidden sheet rejects it", () => {
    const task = generate(1, props);
    expect(check(task, answer("=34"))).toBe(false);
    expect(reason(task, answer("=34"), props, "de")).toContain("festen Zahlen");
    expect(reason(task, answer("=B2*0,1"), props, "de")).toContain("für die Zahlen hier");
    expect(reason(task, answer("=B2*0.1", "en"), props, "en")).toContain("right for these numbers");
  });

  test("reasons: $ missing, $ too many, the copy, =, an error value, the other language", () => {
    const task = generate(1, props);
    const why = (formula: string, lang = "de") => reason(task, answer(formula, lang), props, lang) ?? "";
    expect(why("=B2*B7")).toContain("B7 ganz mit");
    expect(why("=$B$2*$B$7")).toContain("mitwandern");
    // a dollar sign in feedback is \$, no formula
    expect(why("=$B$2*$B$7")).toContain("\\$");
    expect(why("B2*$B$7")).toContain("beginnt mit =");
    expect(why("=B2*$A$7")).toContain("#WERT!");
    expect(why("=B2*$A$7", "en")).toContain("#VALUE!");
    expect(why("=B2.5")).toContain("„B2.5“");
    expect(why("=B2*0.1")).toContain("„.“");
    expect(why("=B2*(B7")).toContain("Klammer");
    expect(why("=SUM(B2;B7)")).toContain("SUMME");
    // the app's message for its typical mistake, by what the formula works out
    expect(why("=B$8*B2")).toBe("In B8 steht nichts.");
  });

  test("a required function: the same values without it are wrong", () => {
    const task = generate(2, props);
    expect(check(task, answer("=SUMME(B2:B5)"))).toBe(true);
    expect(check(task, answer("=SUM(B2:B5)", "en"))).toBe(true);
    expect(check(task, answer("=B2+B3+B4+B5"))).toBe(false);
    expect(reason(task, answer("=B2+B3+B4+B5"), props, "de")).toContain("SUMME");
    expect(reason(task, answer("=B2+B3+B4+B5", "en"), props, "en")).toContain("with SUM");
    // the app's message for a pattern of the formula
    expect(reason(task, answer("=B2+B3+B4"), props, "de")).toBe("B5 fehlt noch.");
  });

  test("a text formula: solutionText in the page's language; a different text has its reason", () => {
    const task = generate(3, props);
    expect(task.solution).toBe('=IF(B2>=300,"Ziel","weiter")');
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, answer('=WENN(B2>=300;"Ziel";"weiter")'))).toBe(true);
    expect(check(task, answer('=WENN(B2>=300;"ziel";"weiter")'))).toBe(true);
    expect(check(task, answer('=WENN(B2>300;"Ziel";"weiter")'))).toBe(true); // 340 and 100: no number shows it
    expect(reason(task, answer('=WENN(B2>=300;"weiter";"Ziel")'), props, "de")).toContain("anderen Text");
    expect(check(task, answer('="Ziel"'))).toBe(false);
  });

  test("describe: restricted Markdown with \\$ and the solution in the page's notation; show", () => {
    const task = generate(1, props);
    const de = described(task, props, "de");
    expect(de.task).toContain("- B7: 0,1");
    expect(de.task).toContain("- C2: deine Formel");
    expect(de.solution).toBe("=B2\\*\\$B\\$7 Kopiert nach C3 bis C5.");
    expect(described(task, props, "en").solution).toContain("Copied to C3 to C5.");
    expect(described(generate(3, props), props, "de").solution).toBe('=WENN(B2\\>=300;"Ziel";"weiter")');
    expect(show(solution(generate(2, props)), task, props, "de")).toBe("=SUMME(B2:B5)");
    expect(show(answer("=SUMME(B2:B5)"), task, props, "de")).toBe("=SUMME(B2:B5)");
  });

  test("an added function and the app's own texts, through the options", () => {
    const functions: Functions = {
      HALF: {
        de: "HALB",
        en: "HALF",
        args: [1, 1],
        evaluate: ([v]) => (v?.type === "number" ? { type: "number", value: v.value / 2 } : { type: "empty" }),
      },
    };
    const own = spreadsheetExercise({
      languages: ["de"],
      functions,
      texts: { de: { "no-reference": "Nimm Bezüge!" } },
    });
    const half: SpreadsheetProps = {
      tasks: [
        {
          task: "Die Hälfte von B1",
          cells: [{ cell: "B1", value: 8 }],
          target: "C1",
          solution: "=HALF(B1)",
          require: ["HALF"],
          vary: ["B1"],
          hidden: [{ values: [3] }],
        },
      ],
    };
    const task = own.generate(1, half);
    expect(own.check(task, answer("=HALB(B1)"))).toBe(true);
    expect(own.check(task, answer("=B1/2"))).toBe(false);
    expect(own.reason(task, answer("=4"), half, "de")).toBe("Nimm Bezüge!");
    expect(own.reason(task, answer("=B1/2"), half, "de")).toContain("HALB");
    expect(Object.keys(own.about.task)).toEqual(["de"]);
  });

  test("the texts: German, English for every other language, an app's own first", () => {
    expect(textIn("de", "reset")).toBe("Zurücksetzen");
    expect(textIn("fr", "reset")).toBe("Reset");
    expect(textIn("de", "shows", { cell: "A1", value: "3", type: "Zahl" })).toBe("A1 zeigt 3. Typ: Zahl.");
    expect(textIn("de", "reset", {}, { reset: "Neu" })).toBe("Neu");
  });
});

describe("the components' views", () => {
  const say = (id: string, values?: Record<string, string>) => textIn("de", id, values);
  const till: CellDef[] = [
    { cell: "A2", text: "Waffeln" },
    { cell: "B2", value: 2.5 },
    { cell: "C2", value: 40 },
    { cell: "D2", formula: "=B2*C2" },
    { cell: "B3", value: 1.5 },
    { cell: "C3", value: 62 },
    { cell: "D3", formula: "=B3*C3" },
    { cell: "D4", formula: "=D2+D3" },
  ];

  test("cells with value, symbol and label; arrows from the cells a formula reads", () => {
    const sheet = build(
      [
        { cell: "A1", text: "Saft" },
        { cell: "B1", value: 3 },
        { cell: "B2", formula: "=B1*$B$1" },
      ],
      "de",
    );
    const cells = shownCells(sheet, evaluator(sheet, "de"), "de", say, 2, 2);
    expect(cells.map((c) => c.cell)).toEqual(["A1", "B1", "A2", "B2"]);
    expect(cells[0]).toMatchObject({ text: "Saft", kind: "text", symbol: "Abc", label: "– A1, Text" });
    expect(cells[3]).toMatchObject({ text: "9", kind: "number", symbol: "#", label: "– B2, Zahl, Formel =B1*$B$1" });
    expect(arrowsOf(sheet, "B2")).toEqual([
      { from: "B1", to: "B2", fixed: false },
      { from: "B1", to: "B2", fixed: true },
    ]);
    expect(arrowsOf(sheet, "A1")).toEqual([]);
    const sum = build([{ cell: "A5", formula: "=SUM(A1:A3)" }], "de");
    expect(arrowsOf(sum, "A5").map((a) => a.from)).toEqual(["A1", "A2", "A3"]);
  });

  test("the view per cell: values at the top, formulas below, arrows from source to target, also as text", () => {
    const view = cellView(till, "de", [{ cell: "B2", text: "Preis" }]);
    expect(view.boxes.map((b) => b.id)).toEqual(["B2", "C2", "D2", "B3", "C3", "D3", "D4"]);
    const y = (id: string) => view.boxes.find((b) => b.id === id)?.y ?? -1;
    expect(y("B2")).toBe(y("C3"));
    expect(y("D2")).toBeGreaterThan(y("B2"));
    expect(y("D4")).toBeGreaterThan(y("D2"));
    expect(view.arrows).toContainEqual({ from: "B2", to: "D2" });
    expect(view.arrows).not.toContainEqual({ from: "D2", to: "B2" });
    expect(view.boxes.find((b) => b.id === "B2")?.line2).toBe("Preis");
    expect(view.boxes.find((b) => b.id === "D4")?.line3).toBe("=D2+D3");
    expect(arrowText(view)).toContain("B2, C2 → D2");
  });

  test("the view per step: SUM, the comparison and IF from the inside out, in the page's language", () => {
    const cells: CellDef[] = [
      { cell: "D2", value: 100 },
      { cell: "D3", value: 93 },
      { cell: "D4", value: 120 },
      { cell: "D6", formulaText: '=IF(SUM(D2:D4)>=300,"Ziel","weiter")' },
    ];
    const view = operationView(cells, "de", "D6", "Ergebnis");
    const box = (title: string) => view.boxes.find((b) => b.title === title);
    expect(box("SUMME")?.line3).toBe("313");
    expect(box(">=")?.line3).toBe("WAHR");
    expect(box("WENN")?.line3).toBe("Ziel");
    expect((box("SUMME")?.y ?? 0) < (box(">=")?.y ?? 0)).toBe(true);
    expect((box(">=")?.y ?? 0) < (box("WENN")?.y ?? 0)).toBe(true);
    expect(view.boxes.at(-1)).toMatchObject({ title: "D6", line2: "Ergebnis", line3: "Ziel" });
    expect(operationView(cells, "de", "D2", "").boxes).toEqual([]);
  });
});

describe("the spreadsheet fixture", { timeout: 120_000 }, () => {
  const roots: string[] = [];
  afterAll(() => {
    for (const root of roots) rmSync(root, { recursive: true, force: true });
  });

  test("builds, and the build reports the building block's size within its budget", async () => {
    const root = mkdtempSync(join(import.meta.dirname, ".spreadsheet-app-"));
    roots.push(root);
    cpSync(join(import.meta.dirname, "fixtures/explainer-spreadsheet"), join(root, "src"), { recursive: true });
    writeFileSync(
      join(root, "index.html"),
      `<!doctype html>\n<html lang="de">\n  <head>\n    <meta charset="utf-8" />\n    <script type="module" src="/src/main.ts"></script>\n  </head>\n  <body>\n    <!-- explainer -->\n  </body>\n</html>\n`,
    );
    writeFileSync(join(root, "src/main.ts"), `document.documentElement.dataset["js"] = "on";\n`);
    const info: string[] = [];
    await viteBuild({
      root,
      base: "./",
      logLevel: "silent",
      configFile: false,
      plugins: [explainer()],
      build: { write: false, rollupOptions: { onLog: (_level, log) => void info.push(log.message) } },
    });
    const line = info.find((one) => one.includes("the spreadsheet building block"));
    expect(line).toMatch(/is [\d.]+ kB gzipped, of its budget of 20 kB/);
    const kb = Number(/is ([\d.]+) kB/.exec(line ?? "")?.[1]);
    expect(kb).toBeGreaterThan(1);
    expect(kb * 1000).toBeLessThan(SPREADSHEET_BUDGET);
  });
});

describe("found in #494", () => {
  test("the block's texts reach the feedback, a list of { id, text } as the component's prop", () => {
    const task = generate(1, props);
    const own = { ...props, texts: [{ id: "no-reference", text: "Nimm einen Zellbezug." }] };
    expect(reason(task, answer("=1+1"), own, "de")).toBe("Nimm einen Zellbezug.");
    expect(reason(task, answer("=1+1"), props, "de")).not.toBe("Nimm einen Zellbezug.");
  });

  test("a formula written for reading: a space after each separator, the same formula", () => {
    const parsed = parse("=SUM(B2,C2,D2)", "en");
    if (!parsed.ok) throw new Error("does not parse");
    expect(write(parsed.node, "de", {}, true)).toBe("SUMME(B2; C2; D2)");
    expect(write(parsed.node, "de")).toBe("SUMME(B2;C2;D2)");
    const spaced = spreadsheetExercise({ languages: ["de", "en"], spaced: true });
    const task = spaced.generate(2, props);
    expect(spaced.describe(task, props, "de").solution).toMatch(/; |SUMME\(B2:B5\)/);
  });
});
