// An ordering whose items show what the learner orders by (lernapps/apps#546): „Karl wird Kaiser (800)“. The learner
// then sorts numbers instead of using knowledge. The build notes it as a hint; an ordering of numbers gives none.
import { describe, expect, test } from "vite-plus/test";
import { itemsShowOrder, orderingHint } from "../runtime/shared/questions/ordering-hint.ts";

describe("the hint on an ordering whose items show the order", () => {
  test("notes items that each end in a year or another number in brackets", () => {
    expect(itemsShowOrder(["Gründung Roms (753 v. Chr.)", "Karl wird Kaiser (800)", "Mauerfall (1989)"], "de")).toBe(
      true,
    );
    expect(itemsShowOrder(["Zugspitze (2962 m)", "Mont Blanc (4807 m)"], "de")).toBe(true);
  });

  test("notes none when the items name only what is ordered", () => {
    expect(itemsShowOrder(["Gründung Roms", "Karl wird Kaiser", "Mauerfall"], "de")).toBe(false);
    expect(itemsShowOrder(["die Geistlichen", "der Adel", "alle anderen"], "de")).toBe(false);
  });

  test("notes none when only some items carry a number", () => {
    expect(itemsShowOrder(["Karl wird Kaiser (800)", "Mauerfall"], "de")).toBe(false);
  });

  test("notes none for an ordering of numbers, which is the task in maths", () => {
    expect(itemsShowOrder(["1,5 km", "900 m", "1200 m"], "de")).toBe(false);
    expect(itemsShowOrder(["$\\frac{1}{2}$", "$\\frac{3}{4}$", "(2)"], "de")).toBe(false);
    expect(itemsShowOrder(["f(2)", "f(3)"], "de")).toBe(false);
  });

  test("looks at each language of the app", () => {
    const items = [
      { de: "Karl wird Kaiser", en: "Charlemagne crowned (800)" },
      { de: "Mauerfall", en: "Fall of the Wall (1989)" },
    ];
    expect(itemsShowOrder(items, "de")).toBe(false);
    expect(itemsShowOrder(items, "en")).toBe(true);
    expect(orderingHint("explainer", [{ place: "src/a/b.yaml", items }], ["de", "en"])).toContain("src/a/b.yaml");
  });

  test("names each ordering and what to write instead, or says nothing", () => {
    const shown = { place: "questions[2] (kaiser)", items: ["Karl wird Kaiser (800)", "Otto wird Kaiser (962)"] };
    const fine = { place: "questions[3]", items: ["Karl wird Kaiser", "Otto wird Kaiser"] };
    const hint = orderingHint("quiz", [shown, fine], ["de"]);
    expect(hint).toMatch(/^lernapps quiz: an ordering shows/);
    expect(hint).toContain("questions[2] (kaiser)");
    expect(hint).not.toContain("questions[3]");
    expect(hint).toContain("„Karl wird Kaiser“");
    expect(orderingHint("quiz", [fine], ["de"])).toBeUndefined();
  });
});
