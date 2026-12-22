// Pure helpers of ZeitstrahlAnzeige (G-01), the display of the timeline of the history explainers.
// Origin: lernapps/geschichte-zeit-und-quellen, src/components/ZeitstrahlAnzeige.ts (first built there, #497).

export type Massstab = "leben" | "familie" | "gross";

/** The epochs from left to right with their share of the beam in per cent. Approximate, not to scale. */
export const EPOCHEN = [
  { id: "ur", von: 0, bis: 20 },
  { id: "antike", von: 20, bis: 52 },
  { id: "mittelalter", von: 52, bis: 76 },
  { id: "neuzeit", von: 76, bis: 100 },
] as const;

/** Year of the end of the beam ("heute"). */
export const HEUTE = 2026;
const SCHRIFT = -3000;
const ANTIKE_ENDE = 500;
const NEUZEIT_ANFANG = 1500;
/** The Urgeschichte is much longer than the beam shows: it is drawn with a break and a compressed scale. */
const UR_SPANNE = 300000;

/** Position of a year on the beam of the large scale, in per cent from the left (0 to 100). */
export function xVonJahr(jahr: number): number {
  if (jahr <= SCHRIFT) {
    const abstand = Math.min(1, (SCHRIFT - jahr) / UR_SPANNE);
    return 20 * (1 - Math.sqrt(abstand));
  }
  if (jahr < ANTIKE_ENDE) return 20 + (32 * (jahr - SCHRIFT)) / (ANTIKE_ENDE - SCHRIFT);
  if (jahr < NEUZEIT_ANFANG) return 52 + (24 * (jahr - ANTIKE_ENDE)) / (NEUZEIT_ANFANG - ANTIKE_ENDE);
  return 76 + (24 * (Math.min(jahr, HEUTE) - NEUZEIT_ANFANG)) / (HEUTE - NEUZEIT_ANFANG);
}

/** A year as text: "753 v. Chr." or "476"; the suffix comes from the texts of the language. */
export function jahrText(jahr: number, vChr: string): string {
  // from five digits on, groups of three with a non-breaking space, which reads in German and English alike
  const betrag = String(Math.abs(jahr));
  const zahl = Math.abs(jahr) < 10000 ? betrag : betrag.replace(/\B(?=(\d{3})+$)/g, "\u00a0");
  return jahr < 0 ? `${zahl} ${vChr}` : zahl;
}

export type Marke = { x: number; text: string; fett: boolean; reihe: number; rechts: boolean };

/** The marks under the large beam. A long label that would touch a mark of its row moves one row down. */
export function marken(texte: { schrift: string; christi: string; heute: string }): Marke[] {
  const roh = [
    { x: xVonJahr(SCHRIFT), text: texte.schrift, fett: false },
    { x: xVonJahr(0), text: texte.christi, fett: true },
    { x: xVonJahr(ANTIKE_ENDE), text: String(ANTIKE_ENDE), fett: false },
    { x: xVonJahr(NEUZEIT_ANFANG), text: String(NEUZEIT_ANFANG), fett: false },
    { x: 100, text: texte.heute, fett: false },
  ];
  // short labels first: they stay in the top row, a longer label moves down so that no tick cuts through a label
  const belegt: number[][] = [];
  const reihen = new Map<number, number>();
  [...roh]
    .sort((a, b) => a.text.length - b.text.length)
    .forEach((marke) => {
      let reihe = 0;
      while ((belegt[reihe] ?? []).some((x) => Math.abs(x - marke.x) < 14)) reihe++;
      (belegt[reihe] ??= []).push(marke.x);
      reihen.set(marke.x, reihe);
    });
  return roh.map((marke) => ({ ...marke, reihe: reihen.get(marke.x) ?? 0, rechts: marke.x >= 100 }));
}

export type Kaestchen = { text: string; ereignis: boolean; jahr: number };

/** The boxes of the scales "leben" (one box a year) and "familie" (one box a decade) from `von` to `bis`. */
export function kaestchen(massstab: "leben" | "familie", von: number, bis: number, ereignisse: number[]): Kaestchen[] {
  const schritt = massstab === "leben" ? 1 : 10;
  const anfang = massstab === "leben" ? von : Math.floor(von / 10) * 10;
  const liste: Kaestchen[] = [];
  for (let jahr = anfang; jahr <= bis; jahr += schritt) {
    const erstes = liste.length === 0;
    const letztes = jahr + schritt > bis;
    const lang = String(jahr);
    liste.push({
      jahr,
      // a year box shows the short year after the first; a decade box always the full year ("00" would be unclear)
      text: massstab === "familie" || erstes || letztes ? lang : lang.slice(-2),
      ereignis: ereignisse.some((e) => e >= jahr && e < jahr + schritt),
    });
  }
  return liste;
}

const SCHRITTE = [
  1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000,
  2000000,
];

export type Ausschnitt = {
  ticks: { x: number; jahr: number }[];
  pins: { x: number; nr: number; jahr: number; name: string; reihe: number }[];
  reihen: number;
};

/**
 * The zoomed axis under the large beam: a linear scale from the section (and its events) with round years as ticks
 * and numbered pins for the events. Pins that would touch go to another row.
 */
export function ausschnitt(von: number, bis: number, ereignisse: { jahr: number; name: string }[]): Ausschnitt {
  const jahre = ereignisse.map((e) => e.jahr);
  const min = Math.min(von, ...jahre);
  const max = Math.max(bis, ...jahre);
  const rand = Math.max(1, (max - min) * 0.04);
  const a = min - rand;
  const b = max + rand;
  const x = (jahr: number) => ((jahr - a) / (b - a)) * 100;
  // years of five digits and more are wide labels: fewer of them, and none at the edges, so that they stay apart at 360 px
  const lang = Math.max(Math.abs(min), Math.abs(max)) >= 10000;
  const schritt = SCHRITTE.find((s) => (max - min) / s <= (lang ? 2 : 4.5)) ?? SCHRITTE[SCHRITTE.length - 1]!;
  const ticks: { x: number; jahr: number }[] = [];
  for (let jahr = Math.ceil(min / schritt) * schritt; jahr <= max; jahr += schritt) {
    // There is no year zero.
    if (jahr !== 0) ticks.push({ x: x(jahr), jahr });
  }
  if (ticks.length === 0) ticks.push({ x: x(min), jahr: min }, { x: x(max), jahr: max });
  if (lang) ticks.splice(0, ticks.length, ...ticks.filter((t) => t.x > 15 && t.x < 85));
  const belegt: number[][] = [];
  const pins = [...ereignisse]
    .sort((p, q) => p.jahr - q.jahr)
    .map((e, i) => {
      let reihe = 0;
      while ((belegt[reihe] ?? []).some((px) => Math.abs(px - x(e.jahr)) < 9)) reihe++;
      (belegt[reihe] ??= []).push(x(e.jahr));
      return { x: x(e.jahr), nr: i + 1, jahr: e.jahr, name: e.name, reihe };
    });
  return { ticks, pins, reihen: Math.max(1, ...pins.map((p) => p.reihe + 1)) };
}

/** Where the label of the highlighted bar sits so that it stays inside the beam: left, centre or right. */
export function balkenAnker(links: number, breite: number): "links" | "mitte" | "rechts" {
  const mitte = links + breite / 2;
  return mitte < 20 ? "links" : mitte > 80 ? "rechts" : "mitte";
}
