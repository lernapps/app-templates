import { describe, expect, it } from "vitest";
import {
  ARTFARBEN,
  EN_FARBEN,
  OHNE_WERT,
  TEXT,
  enFarbe,
  feldwert,
  listenwert,
  satz,
  sichtbar,
  spalten,
  ziel,
  type Eintrag,
} from "./PeriodensystemAnzeige.ts";

const e = (symbol: string, nummer: number, periode: number, gruppe: number, extra: Partial<Eintrag> = {}): Eintrag => ({
  symbol,
  name: symbol,
  nummer,
  periode,
  gruppe,
  art: "metall",
  ...extra,
});

const H = e("H", 1, 1, 1);
const He = e("He", 2, 1, 18);
const Na = e("Na", 11, 3, 1, { masse: 22.99, en: 0.93 });
const Mg = e("Mg", 12, 3, 2);
const Fe = e("Fe", 26, 4, 8);
const Ca = e("Ca", 20, 4, 2);
const alle = [H, He, Na, Mg, Ca, Fe];

const texte = {
  nummer: "Ordnungszahl",
  periode: "{n}. Periode",
  hauptgruppe: "{n}. Hauptgruppe (Gruppe {g})",
  nebengruppe: "Nebengruppe",
  masseName: "Atommasse",
  enName: "Elektronegativität",
  ohne: "nicht angegeben",
  komma: ",",
  metall: "Metall",
  nichtmetall: "Nichtmetall",
  grenzfall: "Grenzfall",
  unbekannt: "nicht erforscht",
};

const helligkeit = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const wert = parseInt(hex.slice(start, start + 2), 16) / 255;
    return wert <= 0.03928 ? wert / 12.92 : ((wert + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
};

describe("columns", () => {
  it("shows the eight main groups, or all eighteen", () => {
    expect(spalten(false)).toEqual([1, 2, 13, 14, 15, 16, 17, 18]);
    expect(spalten(true)).toHaveLength(18);
    expect(sichtbar(alle, false).map((x) => x.symbol)).not.toContain("Fe");
    expect(sichtbar(alle, true)).toHaveLength(6);
  });
});

describe("arrow keys", () => {
  it("jump over gaps and stop at the edge", () => {
    expect(ziel(alle, H, "ArrowRight")).toBe(He);
    expect(ziel(alle, H, "ArrowDown")).toBe(Na);
    expect(ziel(alle, Na, "ArrowUp")).toBe(H);
    expect(ziel(alle, H, "ArrowUp")).toBe(H);
    expect(ziel(alle, He, "ArrowRight")).toBe(He);
    expect(ziel(alle, Ca, "ArrowRight")).toBe(Fe);
    expect(ziel(alle, Fe, "Home")).toBe(Ca);
    expect(ziel(alle, H, "End")).toBe(He);
  });
});

describe("colours", () => {
  it("keeps the text readable on every fill", () => {
    for (const fill of [...Object.values(ARTFARBEN), ...EN_FARBEN, OHNE_WERT])
      expect((helligkeit(fill) + 0.05) / (helligkeit(TEXT) + 0.05)).toBeGreaterThanOrEqual(7);
  });

  it("steps electronegativity from light to strong", () => {
    expect(enFarbe(0.7)).toBe(EN_FARBEN[0]);
    expect(enFarbe(3.98)).toBe(EN_FARBEN[3]);
    expect(enFarbe(undefined)).toBe(OHNE_WERT);
  });
});

describe("texts", () => {
  it("writes the value of a cell per view", () => {
    expect(feldwert(Na, "art", ",")).toBe("11");
    expect(feldwert(Na, "masse", ",")).toBe("22,99");
    expect(feldwert(Na, "en", ".")).toBe("0.93");
    expect(feldwert(H, "en", ",")).toBe("–");
  });

  it("names the kind or the value in the list for narrow screens", () => {
    expect(listenwert(Na, "art", texte)).toBe("Metall");
    expect(listenwert(Na, "masse", texte)).toBe("22,99");
    expect(listenwert(Na, "en", texte)).toBe("0,93");
    expect(listenwert(H, "en", texte)).toBe("nicht angegeben");
  });

  it("describes an element, with values only for the offered views", () => {
    expect(satz(Na, ["art"], texte)).toBe("Ordnungszahl 11, 3. Periode, I. Hauptgruppe (Gruppe 1), Metall.");
    expect(satz(Na, ["art", "masse", "en"], texte)).toBe(
      "Ordnungszahl 11, 3. Periode, I. Hauptgruppe (Gruppe 1), Metall. Atommasse 22,99\u00a0u. Elektronegativität 0,93.",
    );
    expect(satz(Fe, ["masse"], texte)).toBe(
      "Ordnungszahl 26, 4. Periode, Nebengruppe, Metall. Atommasse nicht angegeben.",
    );
  });
});
