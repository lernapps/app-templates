import { describe, expect, it } from "vite-plus/test";
import { parse } from "yaml";

import { bilanzProblem, zaehle, type Seite } from "./UebergabeAnzeige.ts";

const seite = (vorher: string, nachher: string): Seite => ({ vorher, nachher });

describe("zaehle", () => {
  it("liest Atome, Klammern, Faktor, Zustand und Ladung", () => {
    expect(zaehle("CuO")).toEqual({ atome: { Cu: 1, O: 1 }, ladung: 0 });
    expect(zaehle("2 H₂O")).toEqual({ atome: { H: 4, O: 2 }, ladung: 0 });
    expect(zaehle("Cu(OH)₂")).toEqual({ atome: { Cu: 1, O: 2, H: 2 }, ladung: 0 });
    expect(zaehle("SO₄²⁻")).toEqual({ atome: { S: 1, O: 4 }, ladung: -2 });
    expect(zaehle("Cu²⁺(aq)")).toEqual({ atome: { Cu: 1 }, ladung: 2 });
    expect(zaehle("H⁺")).toEqual({ atome: { H: 1 }, ladung: 1 });
    expect(zaehle("2 e⁻")).toEqual({ atome: {}, ladung: -2 });
  });
  it("wirft bei Unlesbarem", () => {
    for (const falsch of ["", "kupfer", "Cu(", "Cu)", "Fe + O"]) expect(() => zaehle(falsch)).toThrow();
  });
});

describe("bilanzProblem", () => {
  it("lässt Sauerstoff, Elektronen und Protonen aufgehen", () => {
    expect(bilanzProblem(seite("CuO", "Cu"), seite("Fe", "FeO"), "O")).toBeUndefined();
    expect(bilanzProblem(seite("Fe", "Fe²⁺"), seite("Cu²⁺", "Cu"), "2 e⁻")).toBeUndefined();
    expect(bilanzProblem(seite("H₃O⁺", "H₂O"), seite("OH⁻", "H₂O"), "H⁺")).toBeUndefined();
    expect(bilanzProblem(seite("Zn", "Zn²⁺"), seite("2 Ag⁺", "2 Ag"), "2 e⁻")).toBeUndefined();
  });
  it("findet verlorene Atome und falsche Ladung", () => {
    expect(bilanzProblem(seite("CuO", "Cu"), seite("Fe", "Fe₂O₃"), "O")).toMatch(/Nehmer/);
    expect(bilanzProblem(seite("Fe", "Fe⁺"), seite("Cu²⁺", "Cu"), "2 e⁻")).toMatch(/Geber/);
    expect(bilanzProblem(seite("Fe", "Fe²⁺"), seite("Cu⁺", "Cu"), "2 e⁻")).toMatch(/Nehmer/);
  });
});

type Block = { component?: string; props?: { geber: Seite; nehmer: Seite; was: unknown; saetze: unknown[] } };

/** Alle C-06-Blöcke der Seiten, wo immer sie in der YAML stehen. */
function bloecke(wert: unknown): Block[] {
  if (typeof wert !== "object" || wert === null) return [];
  const hier = (wert as Block).component === "UebergabeAnzeige" ? [wert as Block] : [];
  return [...hier, ...Object.values(wert).flatMap(bloecke)];
}

/** Ein Text ist ein String oder je Sprache einer. */
const texte = (wert: unknown): string[] =>
  typeof wert === "string" ? [wert] : Object.values(wert as Record<string, string>);

describe("Seiten der App", () => {
  // Vite liest die Dateien ein, so braucht der Test keine Node-Typen.
  const dateien = import.meta.glob<string>("../**/*.yaml", { query: "?raw", import: "default", eager: true });
  it("Atome und Ladung stimmen in jedem Block; drei Sätze", () => {
    for (const [datei, inhalt] of Object.entries(dateien)) {
      for (const { props } of bloecke(parse(inhalt))) {
        expect(props?.saetze, datei).toHaveLength(3);
        const [g, n] = [props!.geber, props!.nehmer];
        for (const was of texte(props!.was)) {
          {
            const geber = seite(texte(g.vorher)[0]!, texte(g.nachher)[0]!);
            const nehmer = seite(texte(n.vorher)[0]!, texte(n.nachher)[0]!);
            expect(bilanzProblem(geber, nehmer, was), datei).toBeUndefined();
          }
        }
      }
    }
  });
});
