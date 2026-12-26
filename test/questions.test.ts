// The contract of one question, as an archetype consumes it (@lernapps/app-templates/questions): the schema of a
// question, usable from another schema; the validation of one question, with the same messages whatever the archetype,
// at the path the consumer gives; the rendering of one question's controls and of its solution without JavaScript, a
// fragment that can sit in a <details>; the checker; the messages. The quiz and the explainer are built from the same
// exports. The fixture bank (test/fixtures/naturwunder.json) has every type of question.
import { readFileSync } from "node:fs";
import { Ajv2020 } from "ajv/dist/2020.js";
import { describe, expect, test } from "vite-plus/test";
import {
  INCOMPLETE_MESSAGE,
  isComplete,
  isCorrect,
  matchedPairs,
  optionLabel,
  placeTwice,
  messages,
  QUESTION_REF,
  questionId,
  questionIn,
  questionSchemas,
  renderQuestion,
  renderSolution,
  retryReasons,
  rightAnswer,
  validateQuestion,
  wrongAnswer,
  wrongReasons,
  type Question,
} from "../runtime/shared/questions/index.ts";
import de from "../runtime/shared/questions/messages/de.json" with { type: "json" };
import en from "../runtime/shared/questions/messages/en.json" with { type: "json" };
import { renderQuiz } from "../runtime/quiz/render.ts";
import { parseBank, problems } from "../runtime/quiz/validate.ts";

const text = readFileSync(new URL("fixtures/naturwunder.json", import.meta.url), "utf8");
const bank = parseBank(text, "src/quiz.json");
const questions = bank.questions;
/** A copy of the fixture's question `id`, to break. */
const copy = (id: string): Record<string, unknown> =>
  structuredClone(questions.find((question) => question.id === id)) as unknown as Record<string, unknown>;
/** The page as text, one line, without tags. */
const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

describe("the schema of a question, from another schema", () => {
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  for (const each of questionSchemas) ajv.addSchema(each);
  const validate = ajv.compile({
    $id: "https://example.org/exercise.schema.json",
    type: "object",
    additionalProperties: false,
    required: ["exercise"],
    properties: { exercise: { $ref: QUESTION_REF } },
  });

  test("names the question of the schema of a question", () => {
    expect(QUESTION_REF).toBe("urn:lernapps:schema:question.v1#/$defs/question");
  });

  test.each(questions.map((question) => [question.type, question] as const))("a valid %s passes", (_type, item) => {
    expect(validate({ exercise: item })).toBe(true);
  });

  test("a question of an unknown type or with a property its type does not have fails", () => {
    expect(validate({ exercise: { ...copy("totes-meer"), type: "essay" } })).toBe(false);
    expect(validate({ exercise: { ...copy("totes-meer"), options: [] } })).toBe(false);
  });
});

describe("the validation of one question", () => {
  /** The problems the quiz reports for `question` as its first question. */
  const inBank = (question: unknown) => problems({ ...JSON.parse(text), questions: [question] });
  const broken: [string, Record<string, unknown>][] = [
    ["two correct options in a single choice", { ...copy("grand-canyon"), options: copy("weltnaturerbe")["options"] }],
    ["a missing property", (({ options: _options, ...rest }) => rest)(copy("weltnaturerbe"))],
    ["an unknown type", { ...copy("totes-meer"), type: "essay" }],
    ["an id that is not lower case", { ...copy("totes-meer"), id: "Totes Meer" }],
    ["a property its type does not have", { ...copy("everest-hoehe"), options: [] }],
    [
      "an empty option",
      {
        ...copy("galapagos"),
        options: [
          { text: "", correct: true, info: "x" },
          { text: "b", correct: false, info: "y" },
        ],
      },
    ],
    ["a link that is not https", { ...copy("uluru"), links: [{ title: "Uluru", url: "http://example.org" }] }],
    [
      "a link to the learning map",
      {
        ...copy("uluru"),
        links: [{ title: "Lernlandkarte", url: "https://lernapps.net/apps/map/geografie/c/orientierung/" }],
      },
    ],
    ["an item twice", { ...copy("berge-ordnen"), items: ["Zugspitze", "Zugspitze"] }],
    ["an empty hint", { ...copy("berge-ordnen"), hint: "" }],
    [
      "a number's mistake that counts as right",
      { ...copy("everest-hoehe"), mistakes: [{ answer: 8800, message: "x" }] },
    ],
    [
      "a number's mistake twice",
      {
        ...copy("everest-hoehe"),
        mistakes: [
          { answer: 8000, message: "x" },
          { answer: 8000, message: "y" },
        ],
      },
    ],
    ["a mistake on a type without it", { ...copy("berge-ordnen"), mistakes: [{ answer: 1, message: "x" }] }],
    [
      "a right entry twice",
      {
        ...copy("wasserfaelle-laender"),
        pairs: [
          { left: "a", right: "c" },
          { left: "b", right: "c" },
        ],
      },
    ],
  ];

  test.each(questions.map((question) => [question.id, question] as const))("%s is valid", (_id, item) => {
    expect(validateQuestion(item, "questions[0]")).toEqual([]);
  });

  test.each(broken)("%s: the same messages as in the quiz", (_name, item) => {
    const found = validateQuestion(item, "questions[0]");
    expect(found.length).toBeGreaterThan(0);
    expect(found).toEqual(inBank(item));
  });

  test("a link for further reading does not point to the learning map, but another page of lernapps.net may", () => {
    const linked = (url: string) => ({ ...copy("uluru"), links: [{ title: "Mehr", url }] });
    expect(validateQuestion(linked("https://lernapps.net/apps/map/geografie/"), "questions[0]")).toEqual([
      'questions[0] (question "uluru"): a link for further reading must not point to the learning map (https://lernapps.net/apps/map/geografie/): the map is an index of competencies, not a source on this question; link a page that explains exactly what the question asks, e.g. an encyclopedia article or a textbook page, or leave the link out',
    ]);
    expect(validateQuestion(linked("https://lernapps.net/apps/map"), "questions[0]")).toHaveLength(1);
    expect(validateQuestion(linked("https://lernapps.net/apps/other-app/"), "questions[0]")).toEqual([]);
    // an option's link and the address of one language are checked too
    const option = copy("galapagos");
    const options = (option["options"] as Record<string, unknown>[]).map((o, index) =>
      index === 0 ? { ...o, link: { title: "Karte", url: "https://lernapps.net/apps/map/x/c/y/" } } : o,
    );
    expect(validateQuestion({ ...option, options }, "questions[0]")).toHaveLength(1);
  });

  test("a number's mistake names its number", () => {
    expect(validateQuestion(broken.find(([name]) => name.includes("counts as right"))?.[1], "blocks[2]")).toEqual([
      'blocks[2] (question "everest-hoehe"): the mistake 8800 counts as right: it is within the tolerance of the answer 8848; give the wrong number the mistake leads to',
    ]);
  });

  test("at the consumer's path, naming the question", () => {
    expect(validateQuestion(broken[0]?.[1], "blocks[2]")).toEqual([
      'blocks[2] (question "grand-canyon"): a single-choice question needs exactly one correct option; it has 3. Mark one option "correct": true, or make it "multiple-choice"',
    ]);
    expect(validateQuestion(broken[5]?.[1], "blocks[2]")).toContain(
      'blocks[2].options[0].text (question "galapagos"): must not be empty',
    );
    expect(validateQuestion("frage", "blocks[2]")).toEqual(["blocks[2]: must be object"]);
  });
});

describe("a question's examples run through its checker", () => {
  /** The fixture's question `id` with `examples`. */
  const withExamples = (id: string, examples: unknown) => ({ ...copy(id), examples });

  test.each([
    ["grand-canyon", { accepted: ["Colorado"], rejected: [1, "Nil"] }],
    [
      "weltnaturerbe",
      {
        accepted: [["Victoriafälle", 1, 0]],
        rejected: [
          [0, 1],
          [0, 1, 2, 3],
        ],
      },
    ],
    ["totes-meer", { accepted: [true], rejected: [false] }],
    ["everest-hoehe", { accepted: [8800, "8 900"], rejected: [8700, "8.900"] }],
    [
      "berge-ordnen",
      { accepted: [[0, 1, 2, 3]], rejected: [["Mont Blanc", "Zugspitze", "Kilimandscharo", "Mount Everest"]] },
    ],
    [
      "wasserfaelle-laender",
      {
        accepted: [
          [
            ["Victoriafälle", "Simbabwe und Sambia"],
            [0, 0],
            [2, 2],
          ],
        ],
        rejected: [
          [
            [0, 1],
            [1, 0],
            [2, 2],
          ],
        ],
      },
    ],
  ])("%s: each as it is listed", (id, examples) => {
    expect(validateQuestion(withExamples(id, examples), "questions[0]")).toEqual([]);
  });

  test("one the checker judges otherwise, or that no learner could give, names its place", () => {
    expect(
      validateQuestion(
        withExamples("berge-ordnen", { accepted: [[1, 0, 2, 3]], rejected: [[0, 1, 2]] }),
        "questions[4]",
      ),
    ).toEqual([
      'questions[4].examples.accepted[0] (question "berge-ordnen"): the check rejects [1,0,2,3], but it is listed as accepted; if the task\'s text allows it, change the question (e.g. another type, a tolerance) so that its check accepts it, else move it to rejected',
      'questions[4].examples.rejected[0] (question "berge-ordnen"): give each of the 4 items once, in the learner\'s order',
    ]);
    expect(validateQuestion(withExamples("everest-hoehe", { rejected: [8900] }), "blocks[2]")).toEqual([
      'blocks[2].examples.rejected[0] (question "everest-hoehe"): the check accepts 8900, but it is listed as rejected; if the task\'s text rules it out, change the question (e.g. another type, a tolerance) so that its check rejects it, else move it to accepted',
    ]);
  });

  test("the quiz in a language has none of them", () => {
    expect(
      questionIn(withExamples("totes-meer", { accepted: [true] }) as unknown as Question, "de"),
    ).not.toHaveProperty("examples");
  });
});

describe("one question's controls", () => {
  const count = (html: string, pattern: RegExp) => html.match(pattern)?.length ?? 0;

  test.each(questions.map((question) => [question.type, question] as const))(
    "%s: its text, its controls and the button to check, in an element of its own",
    (_type, item) => {
      const html = renderQuestion(item);
      expect(html.startsWith(`<div class="question" id="${questionId(item)}" data-id="${item.id}"`)).toBe(true);
      expect(html.endsWith("</div>")).toBe(true);
      expect(html).toContain(`<legend class="question-text">`);
      expect(html).toContain(`>${messages.check}</button>`);
      expect(html).not.toContain("question-next");
      const controls = {
        "single-choice": [/type="radio"/g, item.type === "single-choice" ? item.options.length : 0],
        "multiple-choice": [/type="checkbox"/g, item.type === "multiple-choice" ? item.options.length : 0],
        "true-false": [/type="radio"/g, 2],
        number: [/inputmode="decimal"/g, 1],
        ordering: [/<li data-item="/g, item.type === "ordering" ? item.items.length : 0],
        matching: [/<select /g, item.type === "matching" ? item.pairs.length : 0],
        categorization: [
          /type="radio"/g,
          item.type === "categorization" ? item.items.length * item.categories.length : 0,
        ],
      } as const;
      const [pattern, expected] = controls[item.type];
      expect(count(html, pattern)).toBe(expected);
    },
  );

  test("an ordering is a list to arrange: a handle and two buttons per entry, hidden until the engine shows them", () => {
    const item = questions.find((entry) => entry.type === "ordering") as Question;
    if (item.type !== "ordering") throw new Error("the fixture bank has an ordering question");
    const html = renderQuestion(item);
    expect(html).not.toContain("<select");
    expect(count(html, /<button type="button" class="question-handle"[^>]* hidden>/g)).toBe(item.items.length);
    expect(count(html, /<button type="button" class="question-move" data-move="-1"[^>]* hidden>/g)).toBe(
      item.items.length,
    );
    expect(count(html, /<button type="button" class="question-move" data-move="1"[^>]* hidden>/g)).toBe(
      item.items.length,
    );
    expect(html).toContain('class="question-order-status question-sr" role="status"');
    // every entry's controls name the entry, in the language of the page
    const first = item.items[0] as string;
    expect(renderQuestion(item, { lang: "en" })).toContain(`aria-label="Move ${first} up"`.replace(/&/g, "&amp;"));
  });

  test("in a list item and with the button to the next question, as in the quiz", () => {
    const item = questions[0] as Question;
    const html = renderQuestion(item, { element: "li", next: true });
    expect(html.startsWith(`<li class="question"`)).toBe(true);
    expect(html.endsWith("</li>")).toBe(true);
    expect(html).toContain(`class="question-next" hidden>${messages.next}</button>`);
  });
});

describe("one question's solution without JavaScript", () => {
  const solution = (id: string) => renderSolution(questions.find((question) => question.id === id) as Question);

  test("the right answer of every type, the right options marked", () => {
    expect(plain(solution("grand-canyon"))).toContain(`Colorado ${messages.rightOption}`);
    expect(plain(solution("weltnaturerbe"))).toContain(messages.rightOption);
    expect(plain(solution("totes-meer"))).toContain(`${messages.rightAnswer} ${messages.statementTrue}`);
    expect(plain(solution("uluru"))).toContain(`${messages.rightAnswer} ${messages.statementFalse}`);
    expect(plain(solution("everest-hoehe"))).toContain("Richtige Antwort: 8848 m (erlaubte Abweichung: 100 m)");
    expect(plain(solution("berge-ordnen"))).toContain(
      "Richtige Antwort: 1. Zugspitze, 2. Mont Blanc, 3. Kilimandscharo, 4. Mount Everest",
    );
    expect(plain(solution("wasserfaelle-laender"))).toContain("Niagarafälle – USA und Kanada");
  });

  test.each(questions.map((question) => [question.id, question] as const))(
    "%s: the background of every option, the explanation and the links",
    (_id, item) => {
      const html = renderSolution(item);
      if (item.type === "single-choice" || item.type === "multiple-choice") {
        for (const option of item.options) expect(plain(html)).toContain(plain(option.info));
      }
      expect(plain(html)).toContain(plain(item.explanation));
      const links = item.links ?? [];
      if (links.length === 0) expect(html).not.toContain("question-more");
      for (const link of links) {
        expect(html).toContain(
          `<a class="question-more-link" href="${link.url}" rel="noopener" title="${link.title}">`,
        );
        expect(plain(html)).toContain(`${messages.moreReading} ${link.title}`);
      }
    },
  );

  test("links are optional: a question without them is valid and its solution has no further reading", () => {
    const [first] = questions;
    if (first === undefined) throw new Error("no question");
    const { links: _links, ...without } = first;
    expect(validateQuestion(without, "questions[0]")).toEqual([]);
    expect(renderSolution(without)).not.toContain("question-more");
  });

  test.each(questions.map((question) => [question.id, question] as const))(
    "%s: a fragment that can sit in a <details>: no ids, no controls, nothing hidden",
    (_id, item) => {
      const html = renderSolution(item);
      expect(html).not.toMatch(/\sid="/);
      expect(html).not.toMatch(/<(input|select|button|form|details|summary)\b/);
      expect(html).not.toMatch(/\shidden\b/);
      expect(`<details><summary>${messages.solution}</summary>${html}</details>`).toContain(
        "<summary>Lösung</summary>",
      );
    },
  );
});

describe("the quiz is built from the same exports", () => {
  const { body } = renderQuiz({ quiz: bank });

  test.each(questions.map((question) => [question.id, question] as const))(
    "%s: its question and its solution",
    (_id, item) => {
      expect(body).toContain(renderQuestion(item, { element: "li", next: true }));
      expect(body).toContain(renderSolution(item));
    },
  );
});

test.each(questions.map((question) => [question.id, question] as const))(
  "the checker: %s counts its right answer and not its wrong one",
  (_id, item) => {
    expect(isCorrect(item, rightAnswer(item))).toBe(true);
    expect(isCorrect(item, wrongAnswer(item))).toBe(false);
  },
);

describe("why a wrong answer is wrong", () => {
  const question = (id: string) => questions.find((item) => item.id === id) as Question;

  test("a choice: the background of each wrong option chosen, with the option", () => {
    const item = question("grand-canyon");
    if (item.type !== "single-choice") throw new Error("grand-canyon is a single choice");
    const wrong = item.options.findIndex((option) => !option.correct);
    expect(wrongReasons(item, wrong)).toEqual([{ option: item.options[wrong]?.text, text: item.options[wrong]?.info }]);
    expect(wrongReasons(item, rightAnswer(item))).toEqual([]);
  });

  test("a number: the message of the mistake it matches, within the tolerance; else the hint", () => {
    const item = {
      ...question("everest-hoehe"),
      hint: "Schau dir die Höhe in Metern an.",
      mistakes: [{ answer: 29_032, message: "Das ist die Höhe in Fuß." }],
    } as Question;
    expect(wrongReasons(item, "29000")).toEqual([{ text: "Das ist die Höhe in Fuß." }]);
    expect(wrongReasons(item, "5000")).toEqual([{ text: "Schau dir die Höhe in Metern an." }]);
  });

  test("other types: the hint, or nothing", () => {
    const item = question("berge-ordnen");
    expect(wrongReasons(item, wrongAnswer(item))).toEqual([]);
    expect(wrongReasons({ ...item, hint: "Der höchste Berg kommt zuletzt." }, wrongAnswer(item))).toEqual([
      { text: "Der höchste Berg kommt zuletzt." },
    ]);
  });
});

describe("a multiple choice that may be tried again gives no option away (lernapps/apps#417)", () => {
  const found = questions.find((one) => one.type === "multiple-choice") as Extract<
    Question,
    { type: "multiple-choice" }
  >;
  // with a second wrong option, so that the feedback could name more than one
  const item = {
    ...found,
    options: [
      ...found.options,
      { text: "Mount Rushmore", correct: false, info: "Das ist ein Denkmal, kein Naturwunder." },
    ],
  };
  const all = item.options.map((_option, index) => index);
  const right = item.options.flatMap((option, index) => (option.correct ? [index] : []));
  const wrong = item.options.flatMap((option, index) => (option.correct ? [] : [index]));

  test("the fixture has right and wrong options, each wrong one with its background", () => {
    expect(right.length).toBeGreaterThan(1);
    expect(wrong.length).toBeGreaterThan(1);
    expect(wrong.every((index) => item.options[index]?.info !== "")).toBe(true);
  });

  test("every option chosen: the background of one wrong option, not of each, so the others stay open", () => {
    const reasons = retryReasons(item, all);
    expect(reasons).toHaveLength(1);
    expect(wrong.map((index) => item.options[index]?.text)).toContain(reasons[0]?.option);
  });

  test("only right options chosen, one missing: nothing that says the chosen ones are right", () => {
    const reasons = retryReasons(item, right.slice(1));
    expect(reasons.every((reason) => reason.option === undefined)).toBe(true);
  });

  test("a right and a wrong option chosen: the wrong one's background alone, as with a single choice", () => {
    const chosen = [right[0] ?? 0, wrong[0] ?? 0].sort((a, b) => a - b);
    expect(retryReasons(item, chosen)).toEqual([
      { option: item.options[wrong[0] ?? 0]?.text, text: item.options[wrong[0] ?? 0]?.info },
    ]);
  });

  test("a single choice gives the background of its one chosen option, as before", () => {
    const choice = questions.find((one) => one.type === "single-choice") as Question;
    const answer = wrongAnswer(choice);
    expect(retryReasons(choice, answer)).toEqual(wrongReasons(choice, answer));
  });

  test("the feedback says that something is wrong without saying what: a message in every language", () => {
    expect(de.checkEachChoice).toMatch(/\S/);
    expect(en.checkEachChoice).toMatch(/\S/);
    expect(de.checkEachChoice).not.toBe(de.missingRight);
  });
});

describe("an ordering answer, place by place (#209)", () => {
  const item = questions.find((entry) => entry.type === "ordering") as Question;
  if (item.type !== "ordering") throw new Error("the fixture bank has an ordering question");

  test("a place given twice is no complete answer, and says so", () => {
    const twice = item.items.map(() => 0);
    expect(isComplete(item, twice)).toBe(false);
    expect(placeTwice(item, twice)).toBe(true);
    expect(
      placeTwice(
        item,
        item.items.map(() => -1),
      ),
    ).toBe(false);
    expect(isComplete(item, wrongAnswer(item))).toBe(true);
    expect(placeTwice(item, wrongAnswer(item))).toBe(false);
  });

  test("each item in its place or not, as a matching's pairs", () => {
    expect(matchedPairs(item, rightAnswer(item))).toEqual(item.items.map(() => true));
    const swapped = item.items.map((_item, index) => (index < 2 ? 1 - index : index));
    expect(matchedPairs(item, swapped)).toEqual(item.items.map((_item, index) => index >= 2));
    expect(messages.placesRight).toContain("{right}");
    expect(en.placesRight).toContain("{total}");
  });
});

describe("what the feedback says without an answer, by type (#209)", () => {
  test("a text for each type, in every language", () => {
    for (const key of Object.values(INCOMPLETE_MESSAGE)) {
      expect(messages[key]).not.toBe("");
      expect(en[key]).not.toBe("");
    }
  });

  test("an unreadable number gets an example of the kind asked for", () => {
    expect(messages.unreadableNumber).toContain("{example}");
    expect(messages.unreadableWholeNumber).toContain("{example}");
    expect(en.unreadableWholeNumber).toContain("{example}");
  });
});

describe("a reason names its option (#209)", () => {
  test("with a colon, none after the end of a sentence", () => {
    expect(optionLabel("Hardware")).toBe("Hardware:");
    expect(optionLabel("Software ist ein Programm.")).toBe("Software ist ein Programm.");
    expect(optionLabel("Ist das ein Programm?")).toBe("Ist das ein Programm?");
  });
});

describe("a matching answer, pair by pair (#151)", () => {
  const item = questions.find((entry) => entry.type === "matching") as Question;
  if (item.type !== "matching") throw new Error("the fixture bank has a matching question");

  test("each pair right or wrong, without the right entry", () => {
    expect(matchedPairs(item, rightAnswer(item))).toEqual(item.pairs.map(() => true));
    const swapped = item.pairs.map((_pair, index) => (index < 2 ? 1 - index : index));
    expect(matchedPairs(item, swapped)).toEqual(item.pairs.map((_pair, index) => index >= 2));
  });

  test("none for another type or an answer of the wrong shape", () => {
    expect(matchedPairs(item, 0)).toEqual([]);
    expect(matchedPairs(questions.find((entry) => entry.type === "single-choice") as Question, [0])).toEqual([]);
  });

  test("the feedback says how many pairs are right, in every language", () => {
    expect(messages.pairsRight).toContain("{right}");
    expect(messages.pairsRight).toContain("{total}");
    expect(en.pairsRight).toContain("{right}");
    expect(en.pairsRight).toContain("{total}");
  });
});
