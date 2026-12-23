// C-04 Atom-Bilanz: the logic of AtomBilanzAnzeige.vue, pure functions. Copy template for other chemistry apps:
// copy AtomBilanzAnzeige.{vue,ts,test.ts} into src/components/. It imports nothing but its own files.

export interface Atom {
  symbol: string;
  anzahl: number;
}

export interface Stoff {
  formel: string;
  atome: readonly Atom[];
}

/** The smallest and the largest number a learner can set before a formula. */
export const MIN = 1;
export const MAX = 6;

/**
 * The numbers at the start, one per substance, left side first. A missing number is 1. With `fest` (only shown) a number
 * may be larger than MAX.
 */
export function startzahlen(start: readonly number[] | undefined, stoffe: number, fest = false): number[] {
  return Array.from({ length: stoffe }, (_, i) => {
    const n = Math.round(start?.[i] ?? MIN);
    return Math.max(MIN, fest ? n : Math.min(MAX, n));
  });
}

/** `n` one step up or down, within MIN and MAX. */
export function schritt(n: number, richtung: 1 | -1): number {
  return Math.max(MIN, Math.min(MAX, n + richtung));
}

export interface Zeile {
  symbol: string;
  links: number;
  rechts: number;
}

/** Per kind of atom how many stand left and right, in the order the kinds first appear. `zahlen`: left side first. */
export function zaehle(links: readonly Stoff[], rechts: readonly Stoff[], zahlen: readonly number[]): Zeile[] {
  const zeilen = new Map<string, Zeile>();
  [...links, ...rechts].forEach((stoff, i) => {
    const seite = i < links.length ? "links" : "rechts";
    for (const atom of stoff.atome) {
      const zeile = zeilen.get(atom.symbol) ?? { symbol: atom.symbol, links: 0, rechts: 0 };
      zeile[seite] += atom.anzahl * (zahlen[i] ?? MIN);
      zeilen.set(atom.symbol, zeile);
    }
  });
  return [...zeilen.values()];
}

/** The greatest common divisor of all numbers; 0 for none. */
export function ggt(zahlen: readonly number[]): number {
  const zwei = (a: number, b: number): number => (b === 0 ? Math.abs(a) : zwei(b, a % b));
  return zahlen.reduce(zwei, 0);
}

export interface Ergebnis {
  zeilen: Zeile[];
  /** As many atoms of every kind left as right. */
  ausgeglichen: boolean;
  /** Balanced, but every number can still be divided by this; 1 else. */
  teiler: number;
}

export function bilanz(links: readonly Stoff[], rechts: readonly Stoff[], zahlen: readonly number[]): Ergebnis {
  const zeilen = zaehle(links, rechts, zahlen);
  const ausgeglichen = zeilen.every((z) => z.links === z.rechts);
  return { zeilen, ausgeglichen, teiler: ausgeglichen ? Math.max(1, ggt(zahlen)) : 1 };
}

// ---- the packets (mole view) -----------------------------------------------------------------------------------------

/** A mass or amount with one decimal place, written with the decimal sign of the page's language. */
export function eineStelle(wert: number, komma = "."): string {
  return (Math.round(wert * 10) / 10).toFixed(1).replace(".", komma);
}

export interface Massen {
  /** Mass in g of each substance, left side first: n mol times M. */
  stoffe: number[];
  links: number;
  rechts: number;
}

/** With one packet per particle standing for 1 mol: the mass of each substance and of each side. */
export function massen(molar: readonly number[], zahlen: readonly number[], linksAnzahl: number): Massen {
  const stoffe = zahlen.map((n, i) => n * (molar[i] ?? 0));
  const summe = (teil: readonly number[]) => Math.round(teil.reduce((a, b) => a + b, 0) * 1000) / 1000;
  return { stoffe, links: summe(stoffe.slice(0, linksAnzahl)), rechts: summe(stoffe.slice(linksAnzahl)) };
}

/** `text` with {name} replaced by the value of that name. */
export function fuelle(text: string, werte: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (ganz: string, name: string) => String(werte[name] ?? ganz));
}

export interface Teil {
  text: string;
  art: "normal" | "tief" | "hoch";
}

/** The parts of a formula such as "H2O" or "SO4^2-": indices low, a charge after ^ high. */
export function formelTeile(formel: string): Teil[] {
  const [rumpf = "", ladung] = formel.split("^");
  const teile: Teil[] = (rumpf.match(/\d+|\D+/g) ?? []).map((text, i) => ({
    text,
    // a leading number is no index
    art: /^\d/.test(text) && i > 0 ? "tief" : "normal",
  }));
  if (ladung !== undefined) teile.push({ text: ladung.replace("-", "−"), art: "hoch" });
  return teile;
}

/** A formula as plain text with Unicode indices, for names that screen readers read. */
export function formelText(formel: string): string {
  return formelTeile(formel)
    .map((teil) => (teil.art === "tief" ? teil.text.replace(/\d/g, (d) => "₀₁₂₃₄₅₆₇₈₉".charAt(Number(d))) : teil.text))
    .join("");
}

// ---- the balls -------------------------------------------------------------------------------------------------------

export interface Element {
  farbe: string;
  schrift: string;
  groesse: number;
}

const e = (farbe: string, schrift: string, groesse: number): Element => ({ farbe, schrift, groesse });
const HELL = "#ffffff";
const DUNKEL = "#111111";

/** The colours of the atom balls, the same in all chemistry explainers (konzepte/daten/elementfarben.yaml). */
export const ELEMENTE: Record<string, Element> = {
  H: e("#ffffff", DUNKEL, 1),
  C: e("#3f3f46", HELL, 2),
  N: e("#2f5fb3", HELL, 2),
  O: e("#c62828", HELL, 2),
  F: e("#b7e08a", DUNKEL, 2),
  Na: e("#7e57c2", HELL, 3),
  Mg: e("#4b7f52", HELL, 3),
  Al: e("#b0b7c3", DUNKEL, 3),
  P: e("#e07b24", DUNKEL, 3),
  S: e("#f2d230", DUNKEL, 3),
  Cl: e("#2e7d32", HELL, 3),
  K: e("#a78bda", DUNKEL, 4),
  Ca: e("#8fa3b8", DUNKEL, 4),
  Fe: e("#8d5a3b", HELL, 3),
  Cu: e("#d08850", DUNKEL, 3),
  Zn: e("#7a93ac", DUNKEL, 3),
  Br: e("#7f1d1d", HELL, 4),
  Ag: e("#d7dbe2", DUNKEL, 4),
  I: e("#5b2a86", HELL, 4),
  Pb: e("#4a5568", HELL, 4),
};

/** An element without a colour of its own. */
const SONST = e("#d4d4d8", DUNKEL, 3);

export interface Kugel extends Element {
  symbol: string;
  x: number;
  y: number;
  r: number;
}

export interface Bild {
  kugeln: Kugel[];
  breite: number;
  hoehe: number;
}

/** How far touching balls overlap. */
const NAH = 2;

function kugel(symbol: string): Kugel {
  const element = ELEMENTE[symbol] ?? SONST;
  return { ...element, symbol, x: 0, y: 0, r: 9 + 2 * element.groesse };
}

/** `b` put at the angle `grad` (0 = right, 90 = down) from `a`, `weiter` away from touching. */
function neben(a: Kugel, b: Kugel, grad: number, weiter = 0): Kugel {
  const d = a.r + b.r - NAH + weiter;
  const bogen = (grad * Math.PI) / 180;
  return { ...b, x: a.x + d * Math.cos(bogen), y: a.y + d * Math.sin(bogen) };
}

/** How much `k` overlaps the balls placed so far, beyond touching. */
function enge(k: Kugel, gesetzt: readonly Kugel[]): number {
  return gesetzt.reduce((summe, a) => summe + Math.max(0, a.r + k.r - NAH - Math.hypot(a.x - k.x, a.y - k.y)), 0);
}

/** The angles around a centre with `n` neighbours. */
function winkel(mitte: string, aussen: readonly string[]): number[] {
  const n = aussen.length;
  // bent: water, hydrogen sulfide, sulfur dioxide
  if (n === 2) return mitte === "O" || (mitte === "S" && aussen[0] !== "C") ? [38, 142] : [180, 0];
  if (n === 4) return [-135, -45, 45, 135];
  return Array.from({ length: n }, (_, i) => -90 + (i * 360) / n);
}

function anordnen(atome: readonly Atom[]): Kugel[] {
  const alle = atome.flatMap((a) => Array.from({ length: a.anzahl }, () => a.symbol));
  const [erstes, zweites] = alle;
  if (erstes === undefined) return [];
  if (zweites === undefined) return [kugel(erstes)];
  if (alle.length === 2) {
    const a = kugel(erstes);
    return [a, neben(a, kugel(zweites), 0)];
  }

  // one atom in the middle, the others around it: H2O, CO2, NH3, CH4, SO3
  const mitte = atome.find((a) => a.anzahl === 1 && a.symbol !== "H");
  if (mitte !== undefined && alle.length <= 7) {
    const aussen = alle.filter((s) => s !== mitte.symbol);
    const m = kugel(mitte.symbol);
    const grad = winkel(mitte.symbol, aussen);
    const sehne = Math.sin(Math.PI / Math.max(2, aussen.length));
    return [
      m,
      ...aussen.map((s, i) => {
        const k = kugel(s);
        return neben(m, k, grad[i] ?? 0, Math.max(0, (k.r - NAH / 2) / sehne - (m.r + k.r - NAH)));
      }),
    ];
  }

  // else: a zigzag chain of the other atoms, alternating their kinds, with the hydrogen atoms around them
  const rest = atome.filter((a) => a.symbol !== "H").map((a) => ({ ...a }));
  const kette: string[] = [];
  while (rest.some((a) => a.anzahl > 0)) {
    for (const a of [...rest].sort((x, y) => y.anzahl - x.anzahl)) {
      if (a.anzahl > 0) {
        kette.push(a.symbol);
        a.anzahl--;
      }
    }
  }
  let wasserstoff = alle.length - kette.length;
  if (kette.length === 0) {
    kette.push("H");
    wasserstoff--;
  }
  const gesetzt: Kugel[] = [];
  kette.forEach((symbol, i) => {
    const vorher = gesetzt[i - 1];
    gesetzt.push(vorher === undefined ? kugel(symbol) : neben(vorher, kugel(symbol), i % 2 === 1 ? 30 : -30));
  });
  const geruest = [...gesetzt];
  const richtungen = [-90, 90, 180, 0, -135, 135, -45, 45, -60, 60, -120, 120, -30, 30, -150, 150];
  for (let i = 0; i < wasserstoff; i++) {
    const orte = geruest.map((_, j) => geruest[(i + j) % geruest.length] as Kugel);
    let bester: Kugel | undefined;
    for (const weiter of [0, 12, 24]) {
      for (const an of orte) {
        for (const grad of richtungen) {
          const k = neben(an, kugel("H"), grad, weiter);
          if (bester === undefined || enge(k, gesetzt) < enge(bester, gesetzt) - 0.5) bester = k;
        }
      }
    }
    gesetzt.push(bester as Kugel);
  }
  return gesetzt;
}

/** The picture of one particle of a substance: its balls, placed from 0/0, and its size. Computed, never drawn by chance. */
export function teilchenBild(atome: readonly Atom[]): Bild {
  const kugeln = anordnen(atome);
  if (kugeln.length === 0) return { kugeln, breite: 0, hoehe: 0 };
  const RAND = 3;
  const x0 = Math.min(...kugeln.map((k) => k.x - k.r)) - RAND;
  const y0 = Math.min(...kugeln.map((k) => k.y - k.r)) - RAND;
  const runde = (z: number): number => Math.round(z * 10) / 10;
  return {
    kugeln: kugeln.map((k) => ({ ...k, x: runde(k.x - x0), y: runde(k.y - y0) })),
    breite: Math.ceil(Math.max(...kugeln.map((k) => k.x + k.r)) + RAND - x0),
    hoehe: Math.ceil(Math.max(...kugeln.map((k) => k.y + k.r)) + RAND - y0),
  };
}
