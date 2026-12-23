// The types and the pure logic of VersuchAnzeige (C-02): what the step shows, what a screen reader reads of the devices
// and the scale of the thermometer. A new device: a name in Geraet, its field in Stand, its texts in Texte, a line in
// ablesungen and a layer in the .vue file.
import type { Zeichen } from "./VersuchZeichen.ts";

export type Gefaess = "becherglas" | "reagenzglas" | "erlenmeyerkolben";
export type Geraet = "brenner" | "thermometer" | "leitfaehigkeit" | "glimmspan" | "kalkwasser" | "knallgas" | "waage";
export type Sicherheit = Zeichen | "abzug";
export type Farbe = "farblos" | "wasser" | "blau" | "gelb" | "rot" | "violett" | "gruen";
export type Feststoff = "weiss" | "grau" | "schwarz" | "braun";

export interface Inhalt {
  /** Level of the liquid, 0 (empty) to 1 (full). */
  fluessig?: number;
  farbe?: Farbe;
  /** A solid at the bottom: the substance before it dissolves, or a precipitate. */
  feststoff?: Feststoff;
  eis?: "viel" | "wenig";
  blasen?: boolean;
  /** The liquid is cloudy. */
  trueb?: boolean;
  /** The solid glows, e.g. burning steel wool. */
  glut?: boolean;
  /** The solid is one piece that the rods touch, not a heap of powder. */
  stueck?: boolean;
  /** The label of the sample, written below the vessel. */
  name?: string;
}

export interface Stand {
  /** Temperature in °C, whole degrees. */
  thermometer?: number;
  brenner?: boolean;
  /** "schwach": the lamp glows, but less than with true. */
  lampe?: boolean | "schwach";
  span?: "glimmt" | "flammt" | "aus";
  /** The splint is still above the mouth of the tube. */
  spanOben?: boolean;
  /** Gas bubbles out of the delivery tube. */
  gas?: boolean;
  knall?: boolean;
  /** What the balance shows, in grams; shown with one decimal. */
  waage?: number;
  /** A balloon closes the mouth: slack or blown up. Without it the vessel is open. Not on a beaker. */
  ballon?: "schlaff" | "prall";
  /** A rigid stopper closes the mouth: nothing gets in or out, the volume stays. Not on a beaker, not with a balloon. */
  stopfen?: boolean;
}

export interface Schritt {
  satz: string;
  inhalt: Inhalt;
  stand: Stand;
}

export interface Texte {
  bild: string;
  ebene: string;
  /** With {n} and {m}. */
  schritt: string;
  zurueck: string;
  weiter: string;
  sicherheit: {
    schutzbrille?: string;
    handschuhe?: string;
    abzug?: string;
    ghs02?: string;
    ghs03?: string;
    ghs05?: string;
    ghs07?: string;
    ghs08?: string;
  };
  /** With {t}. */
  thermometer?: string;
  brennerAn?: string;
  brennerAus?: string;
  lampeAn?: string;
  lampeAus?: string;
  lampeSchwach?: string;
  /** Writing on the power source, else "6 V ~". */
  quelle?: string;
  spanGlimmt?: string;
  spanFlammt?: string;
  spanAus?: string;
  kalkwasser?: string;
  gas?: string;
  klar?: string;
  trueb?: string;
  knall?: string;
  /** With {m}. */
  waage?: string;
  /** The decimal sign of the balance: "," (default) or ".". */
  dezimal?: string;
  /** Read for an Erlenmeyer flask without a balloon. */
  offen?: string;
  ballonSchlaff?: string;
  ballonPrall?: string;
  /** Read while a stopper closes the vessel. */
  stopfen?: string;
}

export interface Skala {
  von: number;
  bis: number;
}

export const STANDARD_SKALA: Skala = { von: -20, bis: 120 };

/** The y of the lowest and highest mark of the thermometer in the drawing. */
export const SKALA_UNTEN = 172;
export const SKALA_OBEN = 30;

/** A number as a learner reads it: whole, with the minus sign U+2212. */
export function zahl(wert: number): string {
  const n = Math.round(wert);
  return n < 0 ? `−${-n}` : String(n);
}

/** A mass as the balance shows it: one decimal, with the language's decimal sign. */
export function masse(gramm: number, dezimal = ","): string {
  const zehntel = Math.round(gramm * 10);
  return `${zehntel < 0 ? "−" : ""}${(Math.abs(zehntel) / 10).toFixed(1).replace(".", dezimal)}`;
}

/** The y of a temperature, kept within the scale. */
export function skalaY(t: number, skala: Skala = STANDARD_SKALA): number {
  const anteil = (Math.min(skala.bis, Math.max(skala.von, t)) - skala.von) / (skala.bis - skala.von);
  return SKALA_UNTEN - anteil * (SKALA_UNTEN - SKALA_OBEN);
}

/** The marks of the scale: at most about 40, every fourth or fifth with its number. */
export function skalenstriche(skala: Skala = STANDARD_SKALA): { wert: number; zahl?: string }[] {
  const spanne = skala.bis - skala.von;
  const [fein, grob] = spanne <= 60 ? [2, 10] : spanne <= 160 ? [5, 20] : spanne <= 400 ? [10, 50] : [50, 200];
  const striche: { wert: number; zahl?: string }[] = [];
  for (let wert = Math.ceil(skala.von / fein) * fein; wert <= skala.bis; wert += fein) {
    striche.push(wert % grob === 0 ? { wert, zahl: zahl(wert) } : { wert });
  }
  return striche;
}

/** The lower edge of the feet of tripod, clamp, burner and balance (with their stroke). */
export const FUSS_UNTEN = 248;

/**
 * The height of the drawing and the baseline of the label of the sample. With a label the drawing is taller, so that the
 * 13 px text stands below the feet; in every step the same, so that nothing jumps.
 */
export function bildMasse(schritte: readonly Schritt[]): { hoehe: number; nameY: number } {
  return schritte.some((s) => s.inhalt.name) ? { hoehe: 272, nameY: 266 } : { hoehe: 260, nameY: 257 };
}

/** The index within 0 … anzahl - 1. */
export function begrenzt(index: number, anzahl: number): number {
  return Math.max(0, Math.min(anzahl - 1, index));
}

export function schrittText(vorlage: string, index: number, anzahl: number): string {
  return vorlage.replace("{n}", String(index + 1)).replace("{m}", String(anzahl));
}

/** The word for the lamp. Without `lampeSchwach` a weak glow is read as on. */
export function lampenText(lampe: Stand["lampe"], texte: Texte): string | undefined {
  if (lampe === "schwach") return texte.lampeSchwach ?? texte.lampeAn;
  return lampe ? texte.lampeAn : texte.lampeAus;
}

/** What the devices of a step show, in words, for screen readers. A device without a text is left out. */
export function ablesungen(geraete: readonly Geraet[], schritt: Schritt, texte: Texte, gefaess?: Gefaess): string[] {
  const { stand, inhalt } = schritt;
  const hat = (g: Geraet): boolean => geraete.includes(g);
  const zeilen: (string | undefined)[] = [];
  if (hat("thermometer") && stand.thermometer !== undefined) {
    zeilen.push(texte.thermometer?.replace("{t}", zahl(stand.thermometer)));
  }
  if (hat("waage") && stand.waage !== undefined) {
    zeilen.push(texte.waage?.replace("{m}", masse(stand.waage, texte.dezimal)));
  }
  if (stand.ballon !== undefined && gefaess !== "becherglas") {
    zeilen.push(stand.ballon === "prall" ? texte.ballonPrall : texte.ballonSchlaff);
  } else if (stand.stopfen && gefaess !== "becherglas") zeilen.push(texte.stopfen);
  else if (gefaess === "erlenmeyerkolben") zeilen.push(texte.offen);
  if (hat("brenner")) zeilen.push(stand.brenner ? texte.brennerAn : texte.brennerAus);
  if (inhalt.name !== undefined) zeilen.unshift(inhalt.name);
  if (hat("leitfaehigkeit")) zeilen.push(lampenText(stand.lampe, texte));
  if (hat("glimmspan") && stand.span !== undefined) {
    zeilen.push({ glimmt: texte.spanGlimmt, flammt: texte.spanFlammt, aus: texte.spanAus }[stand.span]);
  }
  if (hat("kalkwasser")) zeilen.push(stand.gas ? texte.gas : undefined, inhalt.trueb ? texte.trueb : texte.klar);
  if (hat("knallgas") && stand.knall) zeilen.push(texte.knall);
  return zeilen.filter((z): z is string => z !== undefined && z !== "");
}
