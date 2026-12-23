// C-03 Periodensystem (PeriodensystemAnzeige): Logik ohne Vue. Herkunft: lernapps/anorganische-chemie
// (PeriodicTable.ts), Spezifikation lernapps/apps, Branch konzepte/chemie, C-03-periodensystem.md.
// In sich geschlossen: Wer kopiert, nimmt PeriodensystemAnzeige.{vue,ts,test.ts} und src/data/elemente.yaml.

export type Sicht = "art" | "masse" | "en";

export interface Eintrag {
  symbol: string;
  name: string;
  nummer: number;
  periode: number;
  gruppe: number;
  masse?: number;
  en?: number;
  art: string;
}

/** The IUPAC groups of the main groups, and their roman numbers. */
export const HAUPTGRUPPEN: Readonly<Record<number, string>> = {
  1: "I",
  2: "II",
  13: "III",
  14: "IV",
  15: "V",
  16: "VI",
  17: "VII",
  18: "VIII",
};

/** The columns of the map, left to right. */
export const spalten = (alle: boolean): number[] =>
  Array.from({ length: 18 }, (_, index) => index + 1).filter((gruppe) => alle || gruppe in HAUPTGRUPPEN);

export const sichtbar = <T extends Eintrag>(elemente: readonly T[], alle: boolean): T[] => {
  const gruppen = spalten(alle);
  return elemente.filter((element) => gruppen.includes(element.gruppe));
};

export type Taste = "ArrowLeft" | "ArrowRight" | "ArrowUp" | "ArrowDown" | "Home" | "End";

export const TASTEN: readonly string[] = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];

/** The element an arrow key leads to among the shown ones, jumping over gaps; the same one at the edge. */
export function ziel<T extends Eintrag>(gezeigt: readonly T[], von: T, taste: Taste): T {
  const waagrecht = taste !== "ArrowUp" && taste !== "ArrowDown";
  const linie = gezeigt
    .filter((element) => (waagrecht ? element.periode === von.periode : element.gruppe === von.gruppe))
    .sort((a, b) => (waagrecht ? a.gruppe - b.gruppe : a.periode - b.periode));
  if (taste === "Home") return linie[0] ?? von;
  if (taste === "End") return linie[linie.length - 1] ?? von;
  const schritt = taste === "ArrowLeft" || taste === "ArrowUp" ? -1 : 1;
  return linie[linie.findIndex((element) => element.symbol === von.symbol) + schritt] ?? von;
}

/** Fills of the view by kind; the text on them is TEXT. */
export const ARTFARBEN: Readonly<Record<string, string>> = {
  metall: "#bcd4f5",
  nichtmetall: "#f7d3a6",
  grenzfall: "#c9e8b5",
  unbekannt: "#e5e7eb",
};

/** Fills of the view by electronegativity, from small to large. */
export const EN_FARBEN = ["#fff7ed", "#fed7aa", "#fdba74", "#fb923c"] as const;
export const OHNE_WERT = "#e5e7eb";
export const TEXT = "#111111";

export function enFarbe(wert: number | undefined): string {
  if (wert === undefined) return OHNE_WERT;
  const stufe = Math.min(3, Math.max(0, Math.floor((wert - 0.7) / 0.83)));
  return EN_FARBEN[stufe] ?? OHNE_WERT;
}

/** A number with the decimal sign of the page's language. */
export const zahl = (wert: number, komma: string): string => String(wert).replace(".", komma);

/** What a cell shows under the symbol in a view. */
export function feldwert(element: Eintrag, sicht: Sicht, komma: string): string {
  if (sicht === "art") return String(element.nummer);
  const wert = sicht === "masse" ? element.masse : element.en;
  return wert === undefined ? "–" : zahl(wert, komma);
}

/** What the list for narrow screens says about an element: its kind, or the value of the view. */
export function listenwert(element: Eintrag, sicht: Sicht, texte: Satztexte): string {
  if (sicht === "art") return artName(element.art, texte);
  return (sicht === "masse" ? element.masse : element.en) === undefined
    ? texte.ohne
    : feldwert(element, sicht, texte.komma);
}

export interface Satztexte {
  nummer: string;
  periode: string;
  hauptgruppe: string;
  nebengruppe: string;
  masseName?: string;
  enName?: string;
  ohne: string;
  komma: string;
  metall: string;
  nichtmetall: string;
  grenzfall: string;
  unbekannt: string;
}

export const artName = (art: string, texte: Satztexte): string =>
  art === "metall" || art === "nichtmetall" || art === "grenzfall" ? texte[art] : texte.unbekannt;

/** The sentence under the map about the chosen element; mass and electronegativity only if the view is offered. */
export function satz(element: Eintrag, sichten: readonly Sicht[], texte: Satztexte): string {
  const roemisch = HAUPTGRUPPEN[element.gruppe];
  const teile = [
    `${texte.nummer} ${element.nummer}`,
    texte.periode.replace("{n}", String(element.periode)),
    roemisch === undefined
      ? texte.nebengruppe
      : texte.hauptgruppe.replace("{n}", roemisch).replace("{g}", String(element.gruppe)),
    artName(element.art, texte),
  ];
  const werte: string[] = [];
  const nenne = (name: string | undefined, wert: number | undefined, einheit: string) =>
    werte.push(`${name ?? ""} ${wert === undefined ? texte.ohne : zahl(wert, texte.komma) + einheit}.`);
  if (sichten.includes("masse")) nenne(texte.masseName, element.masse, "\u00a0u");
  if (sichten.includes("en")) nenne(texte.enName, element.en, "");
  return [`${teile.join(", ")}.`, ...werte].join(" ");
}
