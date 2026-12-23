import { describe, expect, it } from "vite-plus/test";
import { HEIGHT, MAX, RADIUS, WIDTH, lage, sorten } from "./TeilchenAnzeige.ts";
import type { Anordnung, Kugel } from "./TeilchenAnzeige.ts";

const ALLE: Anordnung[] = ["fest", "fluessig", "gas", "geloest"];
const eine = (anzahl: number) => Array.from({ length: anzahl }, () => 0);
const zwei = [...eine(18), ...Array.from({ length: 6 }, () => 1)];
const abstand = (kugeln: Kugel[]) =>
  Math.min(...kugeln.flatMap((a, i) => kugeln.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y))));

describe("sorten", () => {
  const arten = [{ id: "wasser" }, { id: "zucker" }];

  it("lists one kind per ball in the order of the scene", () => {
    const teilchen = [
      { art: "zucker", anzahl: 1 },
      { art: "wasser", anzahl: 2 },
    ];
    expect(sorten(teilchen, arten)).toEqual([1, 0, 0]);
  });

  it("shows at most MAX balls", () => {
    expect(sorten([{ art: "wasser", anzahl: 500 }], arten)).toHaveLength(MAX);
  });
});

describe("lage", () => {
  it("keeps the number and the kinds of the balls in every arrangement and at every time", () => {
    for (const anordnung of ALLE)
      for (const zeit of [0, 0.5, 7, 100]) {
        const kugeln = lage(anordnung, zwei, zeit);
        expect(kugeln).toHaveLength(zwei.length);
        expect(kugeln.filter((each) => each.sorte === 1)).toHaveLength(6);
      }
  });

  it("keeps every ball inside the box", () => {
    for (const anordnung of ALLE)
      for (let zeit = 0; zeit < 30; zeit += 0.37)
        for (const { x, y } of lage(anordnung, eine(MAX), zeit)) {
          expect(x).toBeGreaterThanOrEqual(RADIUS);
          expect(x).toBeLessThanOrEqual(WIDTH - RADIUS);
          expect(y).toBeGreaterThanOrEqual(RADIUS);
          expect(y).toBeLessThanOrEqual(HEIGHT - RADIUS);
        }
  });

  it("never lays balls of a solid or liquid on each other, nor those of the first picture of a gas", () => {
    for (const anzahl of [8, 24, MAX]) {
      for (let zeit = 0; zeit < 12; zeit += 0.29)
        for (const anordnung of ["fest", "fluessig"] as const)
          expect(abstand(lage(anordnung, eine(anzahl), zeit))).toBeGreaterThanOrEqual(2 * RADIUS - 1);
      expect(abstand(lage("gas", eine(anzahl), 0))).toBeGreaterThanOrEqual(2 * RADIUS);
    }
  });

  it("puts a gas far apart, a solid and a liquid close together", () => {
    const naechste = (anordnung: Anordnung) => {
      const kugeln = lage(anordnung, eine(24), 0);
      const summe = kugeln.reduce(
        (sum, a) => sum + Math.min(...kugeln.filter((b) => b !== a).map((b) => Math.hypot(a.x - b.x, a.y - b.y))),
        0,
      );
      return summe / kugeln.length;
    };
    expect(naechste("fest")).toBeLessThan(26);
    expect(naechste("fluessig")).toBeLessThan(28);
    expect(naechste("gas")).toBeGreaterThan(30);
  });

  it("moves each ball of a solid only around its place, and the balls of a gas far", () => {
    const weg = (anordnung: Anordnung) => {
      const start = lage(anordnung, eine(24), 0);
      return Math.max(...lage(anordnung, eine(24), 2).map((k, i) => Math.hypot(k.x - start[i]!.x, k.y - start[i]!.y)));
    };
    expect(weg("fest")).toBeLessThan(3);
    expect(weg("gas")).toBeGreaterThan(50);
  });

  it("gives the same picture for the same input", () => {
    for (const anordnung of ALLE) expect(lage(anordnung, zwei, 3)).toEqual(lage(anordnung, zwei, 3));
  });

  it("keeps two kinds apart in a liquid and mixes them in a solution", () => {
    const unten = (anordnung: Anordnung) =>
      lage(anordnung, zwei, 0)
        .slice(0, 12)
        .filter((each) => each.sorte === 1).length;
    expect(unten("fluessig")).toBe(0);
    expect(unten("geloest")).toBeGreaterThan(0);
  });
});
