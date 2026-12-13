// The annotated text building block (dec-annotated-text): the model of a text (lines, words, quotations, marks) and the
// logic of its marking exercise, which is judged like every exercise of a component (exercise.ts).
import { describe, expect, test } from "vite-plus/test";
import {
  addMark,
  copyText,
  findQuote,
  isMarkList,
  keysOf,
  markdownOf,
  parseText,
  stretch,
  where,
} from "../runtime/explainer/components/annotated-text-model.ts";
import { markingExercise, type MarkingProps } from "../runtime/explainer/components/annotated-text-logic.ts";
import { propertyProblems, describedProblems } from "../runtime/explainer/components/exercise.ts";

const POEM = `Wer reitet so spät durch Nacht und Wind?
Es ist der Vater mit seinem Kind;
Er hat den Knaben wohl in dem Arm,
Er faßt ihn sicher, er hält ihn warm.

Mein Sohn, was birgst du so bang dein Gesicht? –
Siehst, Vater, du den Erlkönig nicht?
Den Erlenkönig mit Kron’ und Schweif? –
Mein Sohn, es ist ein Nebelstreif. –`;

const props: MarkingProps = {
  text: POEM,
  tasks: [
    {
      task: "Markiere, wie das Kind sich fühlt.",
      category: "Gefühl des Kindes",
      passages: ["was birgst du so bang dein Gesicht", "Siehst, Vater, du den Erlkönig nicht"],
    },
    { task: "Markiere den Ort.", category: "Ort", passages: ["durch Nacht und Wind"], extra: 1 },
  ],
};

const logic = markingExercise(["de", "en"]);

describe("the model of a text", () => {
  const model = parseText(POEM);

  test("each text line is a line, a blank line starts a stanza, line numbers count the lines", () => {
    expect(model.lines).toHaveLength(8);
    expect(model.lines.filter((line) => line.stanza).map((line) => line.number)).toEqual([5]);
    expect(model.words[0]).toEqual({ text: "Wer", line: 1 });
    expect(model.words.at(-1)).toEqual({ text: "–", line: 8 });
  });

  test("a quotation is found by its words, punctuation at its ends does not matter, twice or never is no match", () => {
    const keys = keysOf(model);
    const found = findQuote(keys, "Er faßt ihn sicher, er hält ihn warm");
    expect(found).toEqual({ from: model.lines[3]?.first, to: model.lines[3]?.last });
    expect(findQuote(keys, "Mein Sohn")).toBe("ambiguous");
    expect(findQuote(keys, "Mein Vater")).toBe("missing");
    expect(findQuote(keys, "  ")).toBe("missing");
  });

  test("lines are cited in the language of the page, a span over two lines as a range", () => {
    expect(where(model, { from: 0, to: 2 }, "de")).toBe("Z. 1");
    const last = model.words.length - 1;
    expect(where(model, { from: 0, to: last }, "en")).toBe("ll. 1–8");
  });

  test("a stretch of lines is the stanza of a line, or five lines where the text has no stanzas", () => {
    expect(stretch(model, 2)).toEqual([1, 4]);
    expect(stretch(model, 7)).toEqual([5, 8]);
    const prose = parseText(Array.from({ length: 20 }, (_, i) => `line ${i + 1} of prose`).join("\n"));
    expect(stretch(prose, 7)).toEqual([6, 10]);
  });

  test("a new mark replaces the marks it overlaps and the marks stay in the text's order", () => {
    const first = addMark([], { from: 10, to: 12 }, "a");
    const second = addMark(first, { from: 2, to: 3 }, "b");
    expect(second.map((mark) => mark.from)).toEqual([2, 10]);
    expect(addMark(second, { from: 3, to: 11 }, "c")).toEqual([{ from: 3, to: 11, category: "c" }]);
  });

  test("the marks as a text to copy, with a note below its mark", () => {
    const marks = [{ from: 0, to: 2, category: "ort", note: "dunkel" }];
    expect(copyText(model, marks, { ort: "Ort" }, "de")).toBe("Z. 1 [Ort]: „Wer reitet so“\n   Notiz: dunkel");
  });

  test("stored marks are checked against the text and the categories", () => {
    expect(isMarkList([{ from: 0, to: 1, category: "a" }], 10, ["a"])).toBe(true);
    expect(isMarkList([{ from: 0, to: 11, category: "a" }], 10, ["a"])).toBe(false);
    expect(isMarkList([{ from: 0, to: 1, category: "x" }], 10, ["a"])).toBe(false);
    expect(isMarkList([{ from: 0, to: 1, category: "a", note: "x".repeat(301) }], 10, ["a"])).toBe(false);
  });

  test("the text as restricted Markdown for the page without JavaScript", () => {
    expect(markdownOf(parseText("a *b*\nc\n\nd"))).toBe("a \\*b\\*  \nc\n\nd");
  });
});

describe("a marking exercise", () => {
  test("the task of a number is the block's task, around again after the last", () => {
    expect(logic.generate(1, props).category).toContain("Gefühl");
    expect(logic.generate(3, props).index).toBe(0);
    expect(logic.generate(2, props).category).toBe("Ort");
  });

  test("the build learns of a passage that is missing or occurs twice", () => {
    const wrongProps = { ...props, tasks: [{ task: "t", category: "c", passages: ["nicht im Text"] }] };
    expect(() => logic.generate(1, wrongProps)).toThrow("is not in the text");
    expect(() =>
      logic.generate(1, { ...props, tasks: [{ task: "t", category: "c", passages: ["Mein Sohn"] }] }),
    ).toThrow("more than once");
  });

  test("the solution passes, the wrong answer does not, nothing else is needed for the property test", () => {
    expect(propertyProblems(logic, props, 10)).toEqual([]);
    const task = logic.generate(1, props);
    expect(logic.check(task, logic.solution(task))).toBe(true);
    expect(logic.check(task, logic.wrong(task))).toBe(false);
  });

  test("a mark may be a little longer or shorter than the passage, but not far", () => {
    const task = logic.generate(1, props);
    const [one, two] = task.passages;
    if (one === undefined || two === undefined) throw new Error("two passages");
    expect(logic.check(task, [{ from: one.from + 1, to: one.to }, two])).toBe(true);
    expect(logic.check(task, [{ from: one.from - 1, to: one.to + 1 }, two])).toBe(true);
    // everything marked: it shares most words with a passage, but a passage is only a part of the mark
    expect(logic.check(task, [{ from: 0, to: task.keys.length - 1 }])).toBe(false);
    // one word of a long passage is too little
    expect(logic.check(task, [{ from: one.from, to: one.from }, two])).toBe(false);
  });

  test("a mark that fits no passage fails the answer, unless the task allows some", () => {
    const task = logic.generate(1, props);
    expect(logic.check(task, [...logic.solution(task), { from: 0, to: 1 }])).toBe(false);
    const lenient = logic.generate(2, props);
    expect(logic.check(lenient, [...logic.solution(lenient), { from: 20, to: 21 }])).toBe(true);
    expect(logic.check(lenient, [...logic.solution(lenient), { from: 20, to: 21 }, { from: 24, to: 25 }])).toBe(false);
  });

  test("an answer may quote, as an example of a block does, and what is no answer is wrong", () => {
    const task = logic.generate(1, props);
    expect(
      logic.check(task, [
        { quote: "was birgst du so bang dein Gesicht" },
        { quote: "Siehst, Vater, du den Erlkönig nicht" },
      ]),
    ).toBe(true);
    expect(logic.check(task, [{ quote: "not in the text" }])).toBe(false);
    expect(logic.check(task, "no")).toBe(false);
    expect(logic.check(task, [{ from: -1, to: 2 }])).toBe(false);
  });

  test("the message says how many passages are found, where the missing ones roughly are, and the extra marks", () => {
    const task = logic.generate(1, props);
    const [one] = task.passages;
    if (one === undefined) throw new Error("a passage");
    const message = logic.reason(task, [one, { from: 0, to: 1 }], props, "de") ?? "";
    expect(message).toContain("1 von 2 Stellen gefunden.");
    expect(message).toContain("Eine Stelle fehlt noch in Z. 5–8.");
    expect(message).toContain("Z. 1 „Wer reitet“");
    expect(message).not.toContain("Erlkönig");
    expect(logic.reason(task, [], props, "de")).toBeUndefined();
    expect(logic.reason(task, [one], props, "en")).toContain("1 of 2 passages found.");
  });

  test("the app may replace a text by its id", () => {
    const own = { ...props, texts: [{ id: "found", text: "{found}/{total}" }] };
    const task = logic.generate(1, own);
    expect(logic.reason(task, [{ from: 0, to: 0 }], own, "de")).toContain("0/2");
    expect(logic.unanswered(own, "en")).toContain("at least one");
  });

  test("describe gives the text with the task and the solution as a list, for the page without JavaScript", () => {
    const task = logic.generate(1, props);
    const described = logic.describe(task, props, "de");
    expect(described.task).toContain("Markiere, wie das Kind sich fühlt.");
    expect(described.task).toContain("Er faßt ihn sicher, er hält ihn warm.");
    expect(described.task).toContain("  \n");
    expect(described.solution).toContain("- Z. 5: „was birgst du so bang dein Gesicht");
  });

  test("the build's checks of an exercise component's logic pass", () => {
    const result = describedProblems(logic, () => props, ["de", "en"]);
    expect(result.problems).toEqual([]);
    expect(result.description?.seeds).toEqual([1, 2]);
  });
});
