// Logik der pH-Skala (C-05), ohne Vue.

export const MIN = 0;
export const MAX = 14;
export const ZELLE = 22;
export const LINKS = 15;

export type Bereich = "sauer" | "neutral" | "alkalisch";

/** Ganzer pH-Wert im Bereich der Skala; unbrauchbare Werte werden neutral. */
export function begrenze(ph: number): number {
  return Number.isFinite(ph) ? Math.min(MAX, Math.max(MIN, Math.round(ph))) : 7;
}

export function bereich(ph: number): Bereich {
  return ph < 7 ? "sauer" : ph > 7 ? "alkalisch" : "neutral";
}

/**
 * Exponent n: Von einer Ionensorte gibt es 10^n-mal so viele wie von der anderen (25 °C,
 * c(H₃O⁺) · c(OH⁻) = 10⁻¹⁴ mol²/L²). Bei pH 7 ist n = 0.
 */
export function zehnerpotenz(ph: number): number {
  return Math.abs(14 - 2 * ph);
}

export function hoch(n: number): string {
  return String(n).replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)] ?? d);
}

export function fuelle(vorlage: string, werte: Record<string, string | number>): string {
  return vorlage.replace(/\{(\w+)\}/g, (alles, name: string) => String(werte[name] ?? alles));
}

/** Farbe aus der Datendatei: 0xrrggbb als Zahl, weil die Plattform jeden String als Lernertext übersetzt haben will. */
export function hex(farbe: number): string {
  return `#${farbe.toString(16).padStart(6, "0")}`;
}

export function zahl(wert: number, dezimal: string): string {
  return String(wert).replace(".", dezimal);
}

/** x-Koordinate der Mitte eines pH-Werts auf dem Band. */
export function lage(ph: number): number {
  return LINKS + ph * ZELLE + ZELLE / 2;
}

export function farbe<F extends { ph: number }>(farben: F[], ph: number): F | undefined {
  return farben.find((f) => f.ph === ph);
}

export function ionenSatz(
  ph: number,
  texte: { ionenNeutral: string; ionenSauer: string; ionenAlkalisch: string },
): string {
  const n = zehnerpotenz(ph);
  if (n === 0) return texte.ionenNeutral;
  return fuelle(ph < 7 ? texte.ionenSauer : texte.ionenAlkalisch, {
    faktor: `10${hoch(n)}`,
    nullen: n,
  });
}
