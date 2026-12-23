import { expect, test } from "vite-plus/test";
import yaml from "../data/indikatoren.yaml?raw";
import { begrenze, bereich, fuelle, hoch, ionenSatz, lage, zahl, zehnerpotenz, hex } from "./PhSkalaAnzeige.ts";

const texte = {
  ionenNeutral: "gleich viele",
  ionenSauer: "H3O+ {faktor} ({nullen})",
  ionenAlkalisch: "OH- {faktor} ({nullen})",
};

test("the scale is 0 to 14 in whole steps; 7 is neutral", () => {
  expect([begrenze(-3), begrenze(20), begrenze(6.6), begrenze(Number.NaN)]).toEqual([0, 14, 7, 7]);
  expect([bereich(0), bereich(6), bereich(7), bereich(8), bereich(14)]).toEqual([
    "sauer",
    "sauer",
    "neutral",
    "alkalisch",
    "alkalisch",
  ]);
});

test("one step changes c(H3O+) tenfold, so the ratio of the ions changes a hundredfold", () => {
  expect([zehnerpotenz(7), zehnerpotenz(6), zehnerpotenz(8), zehnerpotenz(0)]).toEqual([0, 2, 2, 14]);
  expect(hoch(14)).toBe("¹⁴");
  expect(ionenSatz(7, texte)).toBe("gleich viele");
  expect(ionenSatz(3, texte)).toBe("H3O+ 10⁸ (8)");
  expect(ionenSatz(11, texte)).toBe("OH- 10⁸ (8)");
});

test("templates, decimal sign and positions", () => {
  expect(fuelle("pH {ph}: {x}", { ph: 3 })).toBe("pH 3: {x}");
  expect(zahl(6.5, ",")).toBe("6,5");
  expect(lage(0)).toBe(26);
  expect(lage(7)).toBe(180);
  expect([hex(0x055368), hex(0xd7191c)]).toEqual(["#055368", "#d7191c"]);
});

test("every indicator has one colour with a word in both languages for each step", () => {
  const records = yaml.split(/^- name: /m).slice(1);
  expect(records.map((r: string) => r.split(",")[0])).toEqual(["{ de: Universalindikator", "{ de: Rotkohlsaft"]);
  for (const record of records) {
    const zeilen = [...record.matchAll(/ph: (\d+), farbe: 0x[0-9a-f]{6}, wort: \{ de: [a-zäöü]+, en: [a-z -]+ \}/g)];
    expect(zeilen.map((z) => Number(z[1]))).toEqual(Array.from({ length: 15 }, (_, i) => i));
  }
});
