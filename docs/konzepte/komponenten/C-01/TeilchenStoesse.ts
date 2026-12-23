// The collision model of the particle magnifier (C-01, chapter "temperature"): balls fly, hit each other and the walls;
// some hits of an unreacted A and an unreacted B make product. Pure and without randomness. It uses only + - * / and
// sqrt, so every browser computes the same run. Temperature only changes how fast the run is played: the same hits in
// less time. No ball grows, appears or disappears.
import { HEIGHT, RADIUS, WIDTH, lage } from "./TeilchenAnzeige.ts";

/** 0: A, 1: B, 2: product. */
export type Sorte = 0 | 1 | 2;

export interface Teil {
  x: number;
  y: number;
  vx: number;
  vy: number;
  sorte: Sorte;
}

export interface Lauf {
  teile: Teil[];
  /** Steps of length SCHRITT done, in the time of temperature factor 1. */
  schritte: number;
  /** All hits between two balls. */
  stoesse: number;
  /** Hits of an unreacted A and an unreacted B. */
  treffer: number;
  /** Pairs that have reacted. */
  paare: number;
  ziel: number;
  /** Where and at which step balls hit lately. */
  blitze: { x: number; y: number; schritt: number }[];
}

export const SCHRITT = 0.01;
/** Of the hits of A and B, only every JEDER-th one makes product. */
export const JEDER = 3;
const TEMPO = 45;
const BLITZ = 25;
const RAND = RADIUS + 3;

function bruch(index: number, salz: number): number {
  return (((index + 1) * 7919 + salz * 104729) % 9973) / 9973;
}

export function fertig(lauf: Lauf): boolean {
  return lauf.paare >= lauf.ziel;
}

/** `anzahl` balls of A and of B, 2 to 20; the run is over once `ziel` pairs have reacted. */
export function anfang(anzahl = 10, ziel = 6): Lauf {
  const je = Math.max(2, Math.min(20, Math.floor(anzahl)));
  const liste = Array.from({ length: 2 * je }, (_, i) => i % 2);
  const teile = lage("gas", liste, 0).map(({ x, y, sorte }, index): Teil => {
    const dx = bruch(index, 7) - 0.5 || 0.1;
    const dy = bruch(index, 11) - 0.5 || 0.1;
    const faktor = (TEMPO * (0.7 + 0.6 * bruch(index, 13))) / Math.sqrt(dx * dx + dy * dy);
    return { x, y, vx: dx * faktor, vy: dy * faktor, sorte: sorte as Sorte };
  });
  return {
    teile,
    schritte: 0,
    stoesse: 0,
    treffer: 0,
    paare: 0,
    ziel: Math.max(1, Math.min(je, Math.floor(ziel))),
    blitze: [],
  };
}

function schritt(lauf: Lauf): void {
  lauf.schritte += 1;
  for (const t of lauf.teile) {
    t.x += t.vx * SCHRITT;
    t.y += t.vy * SCHRITT;
    if ((t.x < RAND && t.vx < 0) || (t.x > WIDTH - RAND && t.vx > 0)) t.vx = -t.vx;
    if ((t.y < RAND && t.vy < 0) || (t.y > HEIGHT - RAND && t.vy > 0)) t.vy = -t.vy;
  }
  for (let i = 0; i < lauf.teile.length; i++)
    for (let j = i + 1; j < lauf.teile.length; j++) {
      const a = lauf.teile[i]!;
      const b = lauf.teile[j]!;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d2 = dx * dx + dy * dy;
      if (d2 >= 4 * RADIUS * RADIUS || d2 === 0) continue;
      // equal masses: the two swap the parts of their speeds along the line between them
      const naehern = (a.vx - b.vx) * dx + (a.vy - b.vy) * dy;
      if (naehern <= 0) continue;
      const k = naehern / d2;
      a.vx -= k * dx;
      a.vy -= k * dy;
      b.vx += k * dx;
      b.vy += k * dy;
      lauf.stoesse += 1;
      lauf.blitze.push({ x: a.x + dx / 2, y: a.y + dy / 2, schritt: lauf.schritte });
      if (a.sorte + b.sorte !== 1 || a.sorte === 2 || b.sorte === 2) continue;
      lauf.treffer += 1;
      if (lauf.treffer % JEDER !== 0 || fertig(lauf)) continue;
      a.sorte = 2;
      b.sorte = 2;
      lauf.paare += 1;
    }
  lauf.blitze = lauf.blitze.filter((each) => lauf.schritte - each.schritt < BLITZ);
}

/** Plays `lauf` (changed in place) up to the model time `bis`, at the latest to the end of the reaction. */
export function weiter(lauf: Lauf, bis: number): Lauf {
  const ende = Math.min(Math.round(bis / SCHRITT), 100_000);
  while (lauf.schritte < ende && !fertig(lauf)) schritt(lauf);
  return lauf;
}

/** Seconds on the stopwatch at temperature factor `tempo`. */
export function sekunden(lauf: Lauf, tempo: number): number {
  return (lauf.schritte * SCHRITT) / tempo;
}

/** One decimal with the language's decimal sign. */
export function zahl(wert: number, dezimal = ","): string {
  return wert.toFixed(1).replace(".", dezimal);
}

/** Puts values into the {names} of a text. */
export function einsetzen(vorlage: string, werte: Record<string, string | number>): string {
  return vorlage.replace(/\{(\w+)\}/g, (ganz, name: string) => String(werte[name] ?? ganz));
}
