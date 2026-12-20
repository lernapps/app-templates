// Pure helpers of VerlaufskurveAnzeige (G-04), the display of a course with five named levels.
// Origin: lernapps/geschichte-aufklaerung-revolution, src/components/VerlaufskurveAnzeige.ts (first built there, #515).

export type Punkt = { jahr: number; name: string; stufe: number };
export type Figur = { name: string; kuerzel: string; stufen: number[] };

/** Number of levels of the scale. */
export const STUFEN = 5;

/** Level clamped to 1…5 and rounded. */
export function stufeKlemmen(stufe: number): number {
  if (!Number.isFinite(stufe)) return 1;
  return Math.min(STUFEN, Math.max(1, Math.round(stufe)));
}

/** Vertical position of a level in per cent from the top: level 5 on top (0 %), level 1 at the bottom (100 %). */
export function yProzent(stufe: number): number {
  return ((STUFEN - stufeKlemmen(stufe)) / (STUFEN - 1)) * 100;
}

/** Horizontal position of the point i of n (plus the open point as the last one), in per cent. The columns are even. */
export function xProzent(i: number, n: number): number {
  return ((i + 0.5) / Math.max(1, n)) * 100;
}

/** The points of the line as an SVG polyline in a box of 100 × 100 for the given number of columns. */
export function linie(stufen: number[], spalten: number): string {
  return stufen.map((s, i) => `${xProzent(i, spalten).toFixed(2)},${yProzent(s).toFixed(2)}`).join(" ");
}

/** One sentence for a point: "1793 Schreckensherrschaft: radikal (5)". */
export function punktSatz(p: Punkt, stufen: string[]): string {
  const s = stufeKlemmen(p.stufe);
  return `${p.jahr} ${p.name}: ${stufen[s - 1] ?? ""} (${s})`;
}

/** One sentence for a figure: "Adliger (A): 1789 gemäßigt (1), 1793 radikal (5)". A level of 0 means no mark. */
export function figurSatz(f: Figur, punkte: Punkt[], stufen: string[]): string {
  const teile = punkte
    .map((p, i) => ({ p, s: f.stufen[i] ?? 0 }))
    .filter(({ s }) => s >= 1)
    .map(({ p, s }) => `${p.jahr} ${stufen[stufeKlemmen(s) - 1] ?? ""} (${stufeKlemmen(s)})`);
  return `${f.name} (${f.kuerzel}): ${teile.join(", ")}`;
}

/** Shapes of the marks of the figures; the shape and the letter carry the meaning, not the colour. */
export const FORMEN = ["kreis", "quadrat", "raute", "sechseck"] as const;
