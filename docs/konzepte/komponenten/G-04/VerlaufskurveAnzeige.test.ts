import { expect, test } from "vite-plus/test";
import { figurSatz, linie, punktSatz, stufeKlemmen, xProzent, yProzent } from "./VerlaufskurveAnzeige.ts";

const stufen = ["gemäßigt", "unruhig", "entschieden", "hart", "radikal"];

test("level 5 is on top, level 1 at the bottom", () => {
  expect(yProzent(5)).toBe(0);
  expect(yProzent(1)).toBe(100);
  expect(yProzent(3)).toBe(50);
});

test("a level outside the scale is clamped", () => {
  expect(stufeKlemmen(9)).toBe(5);
  expect(stufeKlemmen(0)).toBe(1);
  expect(stufeKlemmen(Number.NaN)).toBe(1);
});

test("the columns are even and stay inside the box", () => {
  expect(xProzent(0, 4)).toBeCloseTo(12.5);
  expect(xProzent(3, 4)).toBeCloseTo(87.5);
});

test("the line has one point for each level", () => {
  expect(linie([1, 5], 2)).toBe("25.00,100.00 75.00,0.00");
});

test("the sentence of a point names year, event, level word and number", () => {
  expect(punktSatz({ jahr: 1793, name: "Schreckensherrschaft", stufe: 5 }, stufen)).toBe(
    "1793 Schreckensherrschaft: radikal (5)",
  );
});

test("the sentence of a figure leaves out the points without a mark", () => {
  const punkte = [
    { jahr: 1789, name: "Bastille", stufe: 2 },
    { jahr: 1793, name: "Terror", stufe: 5 },
  ];
  expect(figurSatz({ name: "Bauer", kuerzel: "B", stufen: [0, 4] }, punkte, stufen)).toBe("Bauer (B): 1793 hart (4)");
});
