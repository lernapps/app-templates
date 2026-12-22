import { expect, test } from "vite-plus/test";
import { ausschnitt, balkenAnker, jahrText, kaestchen, marken, xVonJahr } from "./ZeitstrahlAnzeige.ts";

test("the epoch boundaries sit where the beam draws them", () => {
  expect(xVonJahr(-3000)).toBeCloseTo(20);
  expect(xVonJahr(500)).toBeCloseTo(52);
  expect(xVonJahr(1500)).toBeCloseTo(76);
  expect(xVonJahr(2026)).toBeCloseTo(100);
  expect(xVonJahr(5000)).toBeCloseTo(100);
});

test("Christi Geburt lies inside the Antike, Rome between 753 BC and 476", () => {
  expect(xVonJahr(0)).toBeGreaterThan(20);
  expect(xVonJahr(0)).toBeLessThan(52);
  expect(xVonJahr(-753)).toBeLessThan(xVonJahr(-509));
  expect(xVonJahr(476)).toBeLessThan(xVonJahr(500));
});

test("the Urgeschichte is drawn left of the break and never leaves the beam", () => {
  expect(xVonJahr(-10000)).toBeLessThan(20);
  expect(xVonJahr(-10000)).toBeGreaterThan(0);
  expect(xVonJahr(-3_000_000)).toBe(0);
  expect(xVonJahr(-100000)).toBeLessThan(xVonJahr(-10000));
});

test("years before Christ read with the suffix of the language", () => {
  expect(jahrText(-753, "v. Chr.")).toBe("753 v. Chr.");
  expect(jahrText(-753, "BC")).toBe("753 BC");
  expect(jahrText(476, "v. Chr.")).toBe("476");
  expect(jahrText(-9500, "v. Chr.")).toBe("9500 v. Chr.");
  expect(jahrText(-2600000, "BC")).toBe("2\u00a0600\u00a0000 BC");
});

test("marks that would touch go to another row; the last one is right-aligned", () => {
  const liste = marken({ schrift: "ca. 3000 v. Chr.", christi: "Christi Geburt", heute: "heute" });
  expect(liste.map((m) => m.text)).toEqual(["ca. 3000 v. Chr.", "Christi Geburt", "500", "1500", "heute"]);
  const reihen = liste.map((m) => m.reihe);
  expect(reihen[1]).not.toBe(reihen[2]);
  expect(reihen[2]).toBe(0);
  for (const a of liste)
    for (const b of liste) if (a !== b && a.reihe === b.reihe) expect(Math.abs(a.x - b.x)).toBeGreaterThanOrEqual(14);
  expect(liste.at(-1)?.rechts).toBe(true);
  expect(liste[0]?.rechts).toBe(false);
});

test("leben: a box a year, the event box is marked, only first and last box show the full year", () => {
  const felder = kaestchen("leben", 2015, 2026, [2021]);
  expect(felder).toHaveLength(12);
  expect(felder.map((f) => f.text).slice(0, 3)).toEqual(["2015", "16", "17"]);
  expect(felder.at(-1)?.text).toBe("2026");
  expect(felder.filter((f) => f.ereignis).map((f) => f.jahr)).toEqual([2021]);
});

test("familie: a box a decade, an event belongs to its decade", () => {
  const felder = kaestchen("familie", 1953, 2026, [1953, 1999]);
  expect(felder.map((f) => f.jahr)).toEqual([1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020]);
  expect(felder.filter((f) => f.ereignis).map((f) => f.jahr)).toEqual([1950, 1990]);
  expect(felder.map((f) => f.text)[5]).toBe("2000");
});

test("the zoomed axis puts events in order, numbers them and spreads pins that would touch", () => {
  const a = ausschnitt(1948, 1990, [
    { jahr: 1968, name: "c" },
    { jahr: 1948, name: "a" },
    { jahr: 1949, name: "b" },
  ]);
  expect(a.pins.map((p) => [p.nr, p.jahr])).toEqual([
    [1, 1948],
    [2, 1949],
    [3, 1968],
  ]);
  expect(a.pins[0]?.reihe).not.toBe(a.pins[1]?.reihe);
  expect(a.reihen).toBe(2);
  expect(a.ticks.map((t) => t.jahr)).toEqual([1950, 1960, 1970, 1980, 1990]);
  for (const p of a.pins) expect(p.x).toBeGreaterThan(0);
  for (const p of a.pins) expect(p.x).toBeLessThan(100);
});

test("the axis also holds events before Christ and a single event", () => {
  const rom = ausschnitt(-753, 476, [{ jahr: -753, name: "x" }]);
  expect(rom.ticks.some((t) => t.jahr === 0)).toBe(true);
  expect(ausschnitt(1500, 1500, [{ jahr: 1500, name: "x" }]).ticks).toHaveLength(1);
});

test("the label of the bar stays inside the beam", () => {
  expect(balkenAnker(0, 10)).toBe("links");
  expect(balkenAnker(40, 12)).toBe("mitte");
  expect(balkenAnker(90, 10)).toBe("rechts");
});

test("a span of millions of years keeps only a few ticks", () => {
  const a = ausschnitt(-4000000, -10000, [{ jahr: -300000, name: "x" }]);
  expect(a.ticks.map((t) => t.jahr)).toEqual([-2000000]);
});
