// An ordering with a number in an item (lernapps/apps#546): „Karl wird Kaiser (800)“. The learner then sorts numbers
// instead of using knowledge. An item has no number of any kind; the build notes every ordering with a digit in an item.
import { describe, expect, test } from "vite-plus/test";
import { itemsWithNumbers, orderingHint } from "../runtime/shared/questions/ordering-hint.ts";

describe("the hint on an ordering with a number in an item", () => {
  test("finds a year, an amount, a size, a rank or an ordinal, in brackets or in the text", () => {
    expect(itemsWithNumbers(["Gründung Roms (753 v. Chr.)", "Karl wird Kaiser (800)"], "de")).toHaveLength(2);
    expect(itemsWithNumbers(["Mount Everest, 8849 m", "Zugspitze"], "de")).toEqual(["Mount Everest, 8849 m"]);
    expect(itemsWithNumbers(["3. Platz", "der Sieger"], "de")).toEqual(["3. Platz"]);
    expect(itemsWithNumbers(["1,5 km", "900 m"], "de")).toHaveLength(2);
  });

  test("finds none when the items have no digit", () => {
    expect(itemsWithNumbers(["Gründung Roms", "Karl wird Kaiser", "Mauerfall"], "de")).toEqual([]);
    expect(itemsWithNumbers(["die Geistlichen", "der Adel", "alle anderen"], "de")).toEqual([]);
  });

  test("notes an ordering when only one item has a number", () => {
    const hint = orderingHint(
      "quiz",
      [{ place: "questions[1]", items: ["Karl wird Kaiser (800)", "Mauerfall"] }],
      ["de"],
    );
    expect(hint).toContain("questions[1] („Karl wird Kaiser (800)“)");
  });

  test("looks at each language of the app", () => {
    const items = [
      { de: "Karl wird Kaiser", en: "Charlemagne crowned (800)" },
      { de: "Mauerfall", en: "Fall of the Wall" },
    ];
    expect(itemsWithNumbers(items, "de")).toEqual([]);
    expect(itemsWithNumbers(items, "en")).toEqual(["Charlemagne crowned (800)"]);
    expect(orderingHint("explainer", [{ place: "src/a/b.yaml", items }], ["de", "en"])).toContain("src/a/b.yaml");
  });

  test("names each ordering with its items and what to write instead, or says nothing", () => {
    const shown = { place: "questions[2] (kaiser)", items: ["Karl wird Kaiser (800)", "Otto wird Kaiser (962)"] };
    const fine = { place: "questions[3]", items: ["Karl wird Kaiser", "Otto wird Kaiser"] };
    const hint = orderingHint("quiz", [shown, fine], ["de"]);
    expect(hint).toMatch(/^lernapps quiz: an ordering has a number in an item/);
    expect(hint).toContain("questions[2] (kaiser) („Karl wird Kaiser (800)“, „Otto wird Kaiser (962)“)");
    expect(hint).not.toContain("questions[3]");
    expect(hint).toContain("explanation or the feedback");
    expect(orderingHint("quiz", [fine], ["de"])).toBeUndefined();
  });
});
