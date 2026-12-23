import { describe, expect, it } from "vite-plus/test";
import { HEIGHT, RADIUS, WIDTH } from "./TeilchenAnzeige.ts";
import { JEDER, anfang, einsetzen, fertig, sekunden, weiter, zahl } from "./TeilchenStoesse.ts";

const ende = (anzahl?: number, ziel?: number) => weiter(anfang(anzahl, ziel), 1000);

describe("collisions", () => {
  it("starts with as many A as B and no product, the same every time", () => {
    const lauf = anfang(8);
    expect(lauf.teile.filter((each) => each.sorte === 0)).toHaveLength(8);
    expect(lauf.teile.filter((each) => each.sorte === 1)).toHaveLength(8);
    expect(anfang(8)).toEqual(lauf);
    expect(anfang(99).teile).toHaveLength(40);
  });

  it("keeps every ball, inside the box, and makes product only in pairs", () => {
    const lauf = anfang(20, 20);
    for (let t = 0.5; t <= 20; t += 0.5) {
      weiter(lauf, t);
      expect(lauf.teile).toHaveLength(40);
      expect(lauf.teile.filter((each) => each.sorte === 2)).toHaveLength(2 * lauf.paare);
      for (const { x, y } of lauf.teile) {
        expect(x).toBeGreaterThanOrEqual(RADIUS);
        expect(x).toBeLessThanOrEqual(WIDTH - RADIUS);
        expect(y).toBeGreaterThanOrEqual(RADIUS);
        expect(y).toBeLessThanOrEqual(HEIGHT - RADIUS);
      }
    }
    expect(lauf.stoesse).toBeGreaterThan(0);
  });

  it("ends the reaction, and not every hit of A and B reacts", () => {
    const lauf = ende();
    expect(fertig(lauf)).toBe(true);
    expect(lauf.paare).toBe(6);
    expect(lauf.treffer).toBe(6 * JEDER);
    expect(lauf.stoesse).toBeGreaterThan(lauf.treffer);
    expect(weiter(lauf, 2000).schritte).toBe(ende().schritte);
  });

  it("does not depend on the size of the pieces it is played in", () => {
    const stueckweise = anfang();
    for (let t = 0; !fertig(stueckweise); t += 0.07) weiter(stueckweise, t);
    expect(stueckweise).toEqual(ende());
  });

  it("warmer: more hits in the same time and a shorter time on the stopwatch", () => {
    const stoesse = (tempo: number) => weiter(anfang(), 2 * tempo).stoesse;
    expect(stoesse(2)).toBeGreaterThan(stoesse(1));
    expect(stoesse(1)).toBeGreaterThan(stoesse(0.5));
    expect(sekunden(ende(), 2)).toBeCloseTo(sekunden(ende(), 1) / 2);
    // short enough to watch, long enough to read
    expect(sekunden(ende(), 0.5)).toBeLessThan(40);
    expect(sekunden(ende(), 2)).toBeGreaterThan(2);
  });
});

describe("words", () => {
  it("writes one decimal with the language's sign and fills in names", () => {
    expect(zahl(7)).toBe("7,0");
    expect(zahl(7.25, ".")).toBe("7.3");
    expect(einsetzen("{n} von {m} {x}", { n: 1, m: 6 })).toBe("1 von 6 {x}");
  });
});
