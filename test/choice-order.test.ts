// The pages show the options of a choice mixed, the same on every build (lernapps/app-templates#308).
import { expect, test } from "vite-plus/test";
import { placeNamed, positionHint } from "../runtime/shared/questions/position-hint.ts";
import { choiceOrder, type Question } from "../runtime/shared/questions/question.ts";
import { renderQuestion } from "../runtime/shared/questions/render.ts";

/** A single choice whose right option is written first, as authors tend to. */
const choice = (id: string): Question => ({
  id,
  type: "single-choice",
  text: "Frage?",
  explanation: "",
  options: ["richtig", "falsch 1", "falsch 2", "falsch 3"].map((text, index) => ({
    text,
    correct: index === 0,
    info: `Zu ${text}.`,
  })),
});
const ids = Array.from({ length: 24 }, (_value, index) => `uebung-${index + 1}`);
const inputs = (html: string) => [...html.matchAll(/name="[^"]*" value="(\d)"/g)].map((match) => Number(match[1]));
const solutions = (html: string) => [...html.matchAll(/data-option="(\d)"/g)].map((match) => Number(match[1]));

test("the right option, written first, shows at changing places", () => {
  const places = ids.map((id) => inputs(renderQuestion(choice(id))).indexOf(0));
  expect(new Set(places)).toEqual(new Set([0, 1, 2, 3]));
});

test("the order is stable per exercise, and the solution lists the options in the order of the controls", () => {
  for (const id of ids) {
    const html = renderQuestion(choice(id));
    expect(renderQuestion(choice(id))).toBe(html);
    expect(inputs(html)).toEqual(choiceOrder(4, id));
    expect(solutions(html)).toEqual(inputs(html));
  }
  // pinned: a change of the order would move the options of every published app
  expect(choiceOrder(4, "uebung-1")).toEqual([3, 2, 1, 0]);
});

test("a choice of two does not always swap", () => {
  expect(new Set(ids.map((id) => choiceOrder(2, id)[0]))).toEqual(new Set([0, 1]));
});

test("the hint names the texts that point at an option by its place", () => {
  expect(placeNamed("Die dritte Option zählt doppelt.")).toBe("dritte Option");
  expect(placeNamed("Compare with the last answer.")).toBe("last answer");
  expect(placeNamed("Antwort B vergisst den Rest.")).toBe("Antwort B");
  expect(placeNamed("Die erste Ableitung ist null.")).toBeUndefined();
  expect(placeNamed("Every option a learner picks has a reason.")).toBeUndefined();
  expect(positionHint("quiz", [{ place: "questions[0]", texts: ["Wie oben.", undefined] }], ["de"])).toBeUndefined();
  expect(
    positionHint("quiz", [{ place: "questions[0]", texts: [{ de: "Gut.", en: "See option 2" }] }], ["de", "en"]),
  ).toContain("questions[0] („option 2“)");
});
