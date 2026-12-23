/// <reference types="vite-plus/client" />
import { describe, expect, test } from "vite-plus/test";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import {
  MAX,
  bilanz,
  eineStelle,
  massen,
  formelTeile,
  formelText,
  fuelle,
  ggt,
  schritt,
  startzahlen,
  teilchenBild,
  zaehle,
} from "./AtomBilanzAnzeige.ts";

const stoff = (formel: string, atome: Record<string, number>) => ({
  formel,
  atome: Object.entries(atome).map(([symbol, anzahl]) => ({ symbol, anzahl })),
});
// by glob, so that the type check needs no declaration for .vue files
const AtomBilanzAnzeige = Object.values(
  import.meta.glob("./AtomBilanzAnzeige.vue", { eager: true, import: "default" }),
)[0] as Parameters<typeof h>[0];
const H2 = stoff("H2", { H: 2 });
const O2 = stoff("O2", { O: 2 });
const H2O = stoff("H2O", { H: 2, O: 1 });
const CH4 = stoff("CH4", { C: 1, H: 4 });
const CO2 = stoff("CO2", { C: 1, O: 2 });

describe("counting", () => {
  test("number before the formula times index, per side and kind", () => {
    expect(zaehle([H2, O2], [H2O], [1, 1, 1])).toEqual([
      { symbol: "H", links: 2, rechts: 2 },
      { symbol: "O", links: 2, rechts: 1 },
    ]);
    expect(zaehle([CH4, O2], [CO2, H2O], [1, 2, 1, 2])).toEqual([
      { symbol: "C", links: 1, rechts: 1 },
      { symbol: "H", links: 4, rechts: 4 },
      { symbol: "O", links: 4, rechts: 4 },
    ]);
  });

  test("a kind that stands only on one side counts 0 on the other", () => {
    expect(zaehle([H2], [O2], [1, 1])).toEqual([
      { symbol: "H", links: 2, rechts: 0 },
      { symbol: "O", links: 0, rechts: 2 },
    ]);
  });
});

describe("comparison", () => {
  test("not balanced", () => {
    expect(bilanz([H2, O2], [H2O], [1, 1, 1])).toMatchObject({ ausgeglichen: false, teiler: 1 });
  });

  test("balanced with the smallest numbers", () => {
    expect(bilanz([H2, O2], [H2O], [2, 1, 2])).toMatchObject({ ausgeglichen: true, teiler: 1 });
  });

  test("balanced but all numbers divisible", () => {
    expect(bilanz([H2, O2], [H2O], [4, 2, 4])).toMatchObject({ ausgeglichen: true, teiler: 2 });
    expect(bilanz([H2, O2], [H2O], [6, 3, 6])).toMatchObject({ ausgeglichen: true, teiler: 3 });
  });

  test("divisible but not balanced says nothing about dividing", () => {
    expect(bilanz([H2, O2], [H2O], [2, 2, 2])).toMatchObject({ ausgeglichen: false, teiler: 1 });
  });
});

test("greatest common divisor", () => {
  expect(ggt([4, 2, 4])).toBe(2);
  expect(ggt([6, 6, 6])).toBe(6);
  expect(ggt([2, 3])).toBe(1);
  expect(ggt([5])).toBe(5);
  expect(ggt([])).toBe(0);
});

test("numbers at the start and steps stay within 1 and MAX", () => {
  expect(startzahlen([], 3)).toEqual([1, 1, 1]);
  expect(startzahlen([2, 9, 0], 3)).toEqual([2, MAX, 1]);
  expect(startzahlen([8], 2, true)).toEqual([8, 1]);
  expect(schritt(1, -1)).toBe(1);
  expect(schritt(MAX, 1)).toBe(MAX);
  expect(schritt(2, 1)).toBe(3);
});

test("formulas: indices low, charge high, placeholders filled", () => {
  expect(formelText("H2O")).toBe("H₂O");
  expect(formelText("C6H12O6")).toBe("C₆H₁₂O₆");
  expect(formelTeile("SO4^2-")).toEqual([
    { text: "SO", art: "normal" },
    { text: "4", art: "tief" },
    { text: "2−", art: "hoch" },
  ]);
  expect(fuelle("links fehlen {n}", { n: 2 })).toBe("links fehlen 2");
});

describe("balls", () => {
  const formeln = [
    H2,
    O2,
    H2O,
    CH4,
    CO2,
    stoff("Mg", { Mg: 1 }),
    stoff("NH3", { N: 1, H: 3 }),
    stoff("Fe2O3", { Fe: 2, O: 3 }),
    stoff("C3H8", { C: 3, H: 8 }),
    stoff("C6H12O6", { C: 6, H: 12, O: 6 }),
  ];

  test.each(formeln)("$formel: one ball per atom, inside the picture, none hidden", ({ atome }) => {
    const bild = teilchenBild(atome);
    expect(bild.kugeln).toHaveLength(atome.reduce((n, a) => n + a.anzahl, 0));
    for (const k of bild.kugeln) {
      expect(k.x - k.r).toBeGreaterThanOrEqual(0);
      expect(k.x + k.r).toBeLessThanOrEqual(bild.breite);
      expect(k.y - k.r).toBeGreaterThanOrEqual(0);
      expect(k.y + k.r).toBeLessThanOrEqual(bild.hoehe);
    }
    bild.kugeln.forEach((a, i) => {
      for (const b of bild.kugeln.slice(i + 1)) {
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(Math.max(a.r, b.r));
      }
    });
  });

  test("the same picture every time (server and browser)", () => {
    expect(teilchenBild(CH4.atome)).toEqual(teilchenBild(CH4.atome));
  });
});

describe("the equation", () => {
  const texte = Object.fromEntries(
    "formel teilchen pfeil weniger mehr atomart links rechts vergleich gleich linksFehlen rechtsFehlen ausgeglichen unausgeglichen kuerzbar"
      .split(" ")
      .map((k) => [k, k === "weniger" || k === "mehr" ? `${k} {formel}` : k]),
  );
  const html = (fest: boolean) =>
    renderToString(
      createSSRApp(() =>
        h(AtomBilanzAnzeige as string, {
          links: [H2, O2],
          rechts: [H2O],
          start: [2, 1, 2],
          fest,
          texte: texte as never,
        }),
      ),
    ).then((s) => s.replace(/<!--[^>]*-->/g, "").replace(/ data-v-\w+(="")?/g, ""));

  test("per substance: the number right before the formula, then its two buttons", async () => {
    const stoffe = (await html(false)).split('class="atom-bilanz-stoff"').slice(1);
    expect(stoffe).toHaveLength(3);
    for (const teil of stoffe) {
      expect(teil.indexOf("atom-bilanz-zahl")).toBeLessThan(teil.indexOf("atom-bilanz-formel"));
      expect(teil.indexOf("atom-bilanz-formel")).toBeLessThan(teil.indexOf("<button"));
    }
    expect((await html(false)).match(/<button/g)).toHaveLength(6);
  });

  test("the arrow stands in the group of the products, shown only: no buttons and no 1", async () => {
    const gruppen = (await html(true)).split('class="atom-bilanz-gruppe"').slice(1);
    expect(gruppen).toHaveLength(2);
    expect(gruppen[0]).not.toContain("→");
    expect(gruppen[1]).toContain("→");
    expect(await html(true)).not.toContain("<button");
    expect((await html(true)).match(/atom-bilanz-zahl/g)).toHaveLength(2);
  });
});

describe("packet view", () => {
  test("mass of each substance and side: n mol times M, equal when balanced", () => {
    const m = massen([24.3, 32, 40.3], [2, 1, 2], 2);
    expect(m.stoffe).toEqual([48.6, 32, 80.6]);
    expect(m.links).toBe(80.6);
    expect(m.rechts).toBe(80.6);
    expect(massen([24.3, 32, 40.3], [1, 1, 1], 2).links).not.toBe(40.3);
  });

  test("one decimal with the decimal sign of the language", () => {
    expect(eineStelle(80.6, ",")).toBe("80,6");
    expect(eineStelle(32)).toBe("32.0");
  });
});
