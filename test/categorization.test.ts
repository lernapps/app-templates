// A categorization question: the learner puts each item into one of 2 to 5 categories, sorted by the one criterion the
// question names (docs: explainer/README.md, "Categorization").
import { describe, expect, test } from "vite-plus/test";
import { answerShown } from "../runtime/explainer/result.ts";
import {
  categoryOrder,
  isComplete,
  isCorrect,
  matchedPairs,
  questionIn,
  retryReasons,
  rightAnswer,
  wrongAnswer,
  type Categorization,
  type Question,
} from "../runtime/shared/questions/question.ts";
import { answerText, renderQuestion, renderSolution } from "../runtime/shared/questions/render.ts";
import { validateQuestion } from "../runtime/shared/questions/validate.ts";

type Item = { text: string; category: string; hint: string; reason: string; alsoAccepted?: unknown };
const entry = (text: string, category: string, extra: Partial<Item> = {}): Item => ({
  text,
  category,
  hint: `Hinweis zu ${text}.`,
  reason: `Grund zu ${text}.`,
  ...extra,
});

const base = (extra: Record<string, unknown> = {}): Record<string, unknown> => ({
  id: "winkel",
  type: "categorization",
  text: "Ordne die Winkel ein.",
  criterion: "Größe des Winkels",
  categories: ["spitz", "stumpf", "überstumpf"],
  items: [entry("30°", "spitz"), entry("80°", "spitz"), entry("120°", "stumpf"), entry("200°", "überstumpf")],
  explanation: "Die Definition legt die Grenzen fest.",
  ...extra,
});

const item = (extra?: Record<string, unknown>) =>
  questionIn(base(extra) as unknown as Question<string>, "de") as Categorization;
const problems = (value: unknown, languages?: string[]) => validateQuestion(value, "q", languages);
// as read from a file: a field set to undefined is not there
const said = (extra: Record<string, unknown>) => problems(JSON.parse(JSON.stringify(base(extra)))).join("\n");

describe("the answer of a categorization question", () => {
  test("is the category of each item; every item counts", () => {
    expect(rightAnswer(item())).toEqual([0, 0, 1, 2]);
    expect(isCorrect(item(), [0, 0, 1, 2])).toBe(true);
    expect(isCorrect(item(), [0, 1, 1, 2])).toBe(false);
    expect(matchedPairs(item(), [0, 1, 1, 2])).toEqual([true, false, true, true]);
    expect(isComplete(item(), [0, -1, 1, 2])).toBe(false);
    expect(isCorrect(item(), wrongAnswer(item()))).toBe(false);
    expect(isComplete(item(), wrongAnswer(item()))).toBe(true);
  });

  test("may be another accepted category", () => {
    const open = item({
      items: [
        entry("90°", "spitz", { alsoAccepted: [{ category: "stumpf", reason: "Grenzfall." }] }),
        entry("120°", "stumpf"),
        entry("200°", "überstumpf"),
      ],
    });
    expect(isCorrect(open, [1, 1, 2])).toBe(true);
    expect(isCorrect(open, [0, 1, 2])).toBe(true);
    expect(isCorrect(open, [2, 1, 2])).toBe(false);
    expect(matchedPairs(open, [1, 0, 2])).toEqual([true, false, true]);
    expect(isCorrect(open, wrongAnswer(open))).toBe(false);
  });

  test("a wrong one gives the hint of each wrong item, never its category or reason", () => {
    expect(retryReasons(item(), [0, 1, 1, 0])).toEqual([
      { option: "80°", text: "Hinweis zu 80°." },
      { option: "200°", text: "Hinweis zu 200°." },
    ]);
  });
});

describe("the order of the items", () => {
  const grouped = (categories: string[]) =>
    categories.filter((category, index) => category !== categories[index - 1]).length === new Set(categories).size;

  test.each([
    [["a", "a", "b"]],
    [["a", "a", "b", "b"]],
    [["a", "a", "a", "b", "b", "c", "c"]],
    [["a", "b", "b", "b", "b", "b", "b", "b", "b", "b"]],
  ])("is never grouped by category, however written: %j", (categories) => {
    for (let n = 0; n < 500; n++) {
      const order = categoryOrder(categories, `frage-${n}`);
      expect([...order].sort((a, b) => a - b)).toEqual(categories.map((_category, index) => index));
      expect(grouped(order.map((index) => categories[index]!)), `frage-${n}: ${order.join()}`).toBe(false);
      expect(categoryOrder(categories, `frage-${n}`)).toEqual(order);
    }
  });

  test("is mixed also where no order could be ungrouped", () => {
    expect(categoryOrder(["a", "b", "c"], "x").join()).not.toBe("0,1,2");
    expect(categoryOrder(["a", "a", "a"], "x").join()).not.toBe("0,1,2");
  });
});

describe("the page of a categorization question", () => {
  const html = renderQuestion(item());

  test("names the criterion and offers the categories in the author's order for each item, one radio group each", () => {
    expect(html).toContain("Größe des Winkels");
    for (let index = 0; index < 4; index++) {
      expect(html.split(`name="frage-winkel-${index}"`).length - 1).toBe(3);
    }
    const first = html.slice(html.indexOf("<fieldset", html.indexOf("question-categorization")));
    expect(first.indexOf("spitz")).toBeLessThan(first.indexOf("stumpf"));
    expect(first.indexOf("stumpf")).toBeLessThan(first.indexOf("überstumpf"));
  });

  test("keeps hints out of the page's controls; the solution gives each item its category and reason", () => {
    const controls = html.slice(0, html.indexOf("question-reveal"));
    expect(controls).not.toContain("Grund zu");
    expect(controls).not.toContain("Hinweis zu");
    const solution = renderSolution(item());
    for (const text of ["30°", "80°", "120°", "200°"]) expect(solution).toContain(`Grund zu ${text}.`);
    expect(solution).toContain("überstumpf");
    expect(solution).not.toContain("Hinweis zu");
  });

  test("the solution gives each other accepted category with its reason", () => {
    const solution = renderSolution(
      item({
        items: [
          entry("90°", "spitz", { alsoAccepted: [{ category: "stumpf", reason: "Sonderfall." }] }),
          entry("120°", "stumpf"),
          entry("200°", "überstumpf"),
        ],
      }),
    );
    expect(solution).toContain("Sonderfall.");
    expect(solution).toContain("auch richtig");
  });

  test("the answer as text", () => {
    expect(answerText(item())).toBe("30° – spitz; 80° – spitz; 120° – stumpf; 200° – überstumpf");
    expect(answerShown(item(), [0, 1, 1, 2], "de")).toBe("30° → spitz; 80° → stumpf; 120° → stumpf; 200° → überstumpf");
  });

  test("another language gives its names; items still belong by the German name", () => {
    const two = (de: string, en: string) => ({ de, en });
    const question = base({
      text: two("Ordne.", "Sort."),
      criterion: two("Größe", "Size"),
      categories: [two("spitz", "acute"), two("stumpf", "obtuse")],
      items: [
        { text: two("eins", "one"), category: "spitz", hint: two("h", "h"), reason: two("r", "r") },
        { text: two("zwei", "two"), category: "spitz", hint: two("h", "h"), reason: two("r", "r") },
        { text: two("drei", "three"), category: "stumpf", hint: two("h", "h"), reason: two("r", "r") },
      ],
      explanation: two("So.", "So."),
    }) as unknown as Question<string>;
    expect(problems(question, ["de", "en"])).toEqual([]);
    const english = questionIn(question, "en") as Categorization;
    expect(english.categories).toEqual(["acute", "obtuse"]);
    expect(rightAnswer(english)).toEqual([0, 0, 1]);
  });
});

describe("the build's checks of a categorization question", () => {
  test("a good one has no problem", () => {
    expect(problems(base())).toEqual([]);
  });

  test.each([
    ["criterion is missing", { criterion: undefined }],
    [".categories", { categories: ["spitz"] }],
    [".categories", { categories: ["a", "b", "c", "d", "e", "f"] }],
    [".items", { items: [entry("30°", "spitz"), entry("120°", "stumpf")] }],
    ["hint is missing", { items: [{ text: "30°", category: "spitz", reason: "r" }] }],
    ["reason is missing", { items: [{ text: "30°", category: "spitz", hint: "h" }] }],
  ])("the schema: %s", (message, extra) => {
    expect(said(extra)).toContain(message);
  });

  const items = (...last: Item[]) => ({
    items: [entry("30°", "spitz"), entry("120°", "stumpf"), entry("200°", "überstumpf"), ...last],
  });

  test.each([
    ['the category "Spitz" appears twice', { categories: ["spitz", "stumpf", "überstumpf", "Spitz"] }],
    ['the item "30°" appears twice', items(entry("30°", "spitz"))],
    ['"recht" is no category', items(entry("90°", "recht"))],
    ['"recht" is no category', items(entry("90°", "spitz", { alsoAccepted: [{ category: "recht", reason: "r" }] }))],
    [
      '"spitz" is its category already',
      items(entry("40°", "spitz", { alsoAccepted: [{ category: "spitz", reason: "r" }] })),
    ],
    [
      'the other category "stumpf" appears twice',
      items(
        entry("90°", "spitz", {
          alsoAccepted: [
            { category: "stumpf", reason: "r" },
            { category: "stumpf", reason: "r" },
          ],
        }),
      ),
    ],
    [
      "every category counts as right",
      items(
        entry("90°", "spitz", {
          alsoAccepted: [
            { category: "stumpf", reason: "r" },
            { category: "überstumpf", reason: "r" },
          ],
        }),
      ),
    ],
    ['no item belongs to "recht"', { categories: ["spitz", "stumpf", "überstumpf", "recht"] }],
    ["use matching", { items: [entry("30°", "spitz"), entry("120°", "stumpf"), entry("200°", "überstumpf")] }],
    ['the item names its category "spitz"', items(entry("ein spitz Winkel", "spitz"))],
    ['the hint names the category "stumpf"', items(entry("150°", "stumpf", { hint: "Er ist Stumpf." }))],
    ["at most 40 characters", { categories: ["spitz", "stumpf", "überstumpf", "x".repeat(41)] }],
  ])("%s", (message, extra) => {
    expect(said(extra)).toContain(message);
  });

  test("an item or a hint that names another category too, or only as a part of a word, is fine", () => {
    expect(problems(base(items(entry("nicht spitz, sondern stumpf", "stumpf"))))).toEqual([]);
    expect(problems(base(items(entry("150°", "stumpf", { hint: "Ist er spitz oder stumpf?" }))))).toEqual([]);
    expect(problems(base(items(entry("zugespitzt", "spitz"))))).toEqual([]);
  });

  test("a category that only accepts counts as used, and is then no matching", () => {
    expect(
      problems(
        base({
          items: [
            entry("90°", "spitz", { alsoAccepted: [{ category: "stumpf", reason: "r" }] }),
            entry("30°", "spitz"),
            entry("200°", "überstumpf"),
          ],
        }),
      ),
    ).toEqual([]);
  });

  test("the 40 characters count in each language", () => {
    const two = (de: string, en: string) => ({ de, en });
    const question = base({
      text: two("a", "a"),
      criterion: two("a", "a"),
      categories: [two("spitz", "x".repeat(41)), two("stumpf", "b")],
      items: ["eins", "zwei", "drei"].map((text, index) => ({
        text: two(text, text),
        category: index < 2 ? "spitz" : "stumpf",
        hint: two("h", "h"),
        reason: two("r", "r"),
      })),
      explanation: two("So.", "So."),
    });
    expect(problems(question, ["de", "en"]).join()).toContain("(en)");
    expect(problems(question, ["de", "en"]).join()).toContain("at most 40 characters");
  });

  test("examples give a category per item, in the order written, by name or index", () => {
    expect(
      problems(
        base({
          examples: {
            accepted: [["spitz", "spitz", "stumpf", "überstumpf"]],
            rejected: [[0, 1, 1, 2]],
          },
        }),
      ),
    ).toEqual([]);
    expect(said({ examples: { accepted: [["spitz"]] } })).toContain("a category for each of the 4 items");
    expect(said({ examples: { rejected: [[0, 0, 1, 2]] } })).toContain("examples");
  });
});
