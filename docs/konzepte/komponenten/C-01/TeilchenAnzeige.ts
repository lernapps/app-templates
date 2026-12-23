// Where the balls of the particle magnifier (C-01, model "kugel") are: a pure function of the arrangement, the kinds and
// the time. Nothing is drawn at random, so server and browser show the same first picture.

export type Anordnung = "fest" | "fluessig" | "gas" | "geloest";

export interface Kugel {
  x: number;
  y: number;
  /** Index of the kind in the component's prop arten. */
  sorte: number;
}

export const WIDTH = 360;
export const HEIGHT = 220;
/** Every ball has this radius in every scene: particles never grow. */
export const RADIUS = 11;
export const MAX = 40;

/** A number from 0 to below 1 that depends only on its two arguments, the same in every engine. */
function zufall(index: number, salz: number): number {
  return (((index + 1) * 7919 + salz * 104729) % 9973) / 9973;
}

/** `wert` moving between `von` and `bis`, turning back at each wall. */
function spiegeln(wert: number, von: number, bis: number): number {
  const weite = bis - von;
  const lauf = (((wert - von) % (2 * weite)) + 2 * weite) % (2 * weite);
  return von + (lauf <= weite ? lauf : 2 * weite - lauf);
}

/** The kind of each ball in the order of the scene's list, at most MAX balls. */
export function sorten(
  teilchen: readonly { art: string; anzahl: number }[],
  arten: readonly { id: string }[],
): number[] {
  return teilchen
    .flatMap(({ art, anzahl }) => {
      const sorte = Math.max(
        0,
        arten.findIndex((each) => each.id === art),
      );
      return Array.from({ length: Math.max(0, Math.min(MAX, Math.floor(anzahl))) }, () => sorte);
    })
    .slice(0, MAX);
}

/** The kinds spread evenly over the places, for a gas and a solution. */
function mischen(liste: number[]): number[] {
  const plaetze = liste.map((_, index) => index).sort((a, b) => ((a * 0.618034) % 1) - ((b * 0.618034) % 1));
  const gemischt = [...liste];
  plaetze.forEach((platz, index) => (gemischt[platz] = liste[index]!));
  return gemischt;
}

/**
 * The balls at `zeit` seconds. fest: a tight ordered block, each ball swings at its place. fluessig: nearly as tight,
 * irregular, the layers glide past each other; the kinds stay in the order listed, the first at the bottom. geloest:
 * like fluessig, the kinds mixed. gas: far apart, flying straight and bouncing off the walls, mixed.
 */
export function lage(anordnung: Anordnung, liste: number[], zeit: number): Kugel[] {
  const art = anordnung === "gas" || anordnung === "geloest" ? mischen(liste) : liste;
  let x = 0;
  return art.map((sorte, index) => {
    let px: number;
    let py: number;
    if (anordnung === "fest") {
      px = 96 + (index % 8) * 24 + Math.sin(zeit * 14 + index * 1.7) * 0.9;
      py = 206 - Math.floor(index / 8) * 24 + Math.cos(zeit * 12 + index) * 0.9 * Math.sign(zeit);
    } else if (anordnung === "gas") {
      // one ball to a cell of a 9 by 5 grid, so that none overlaps another in the first picture
      const zelle = (index * 17) % 45;
      const winkel = index * 2.4;
      const tempo = 45 + zufall(index, 3) * 30;
      px = 36 + (zelle % 9) * 36 + (zufall(index, 1) - 0.5) * 12;
      py = 36 + Math.floor(zelle / 9) * 37 + (zufall(index, 2) - 0.5) * 12;
      px = spiegeln(px + Math.cos(winkel) * tempo * zeit, RADIUS + 3, WIDTH - RADIUS - 3);
      py = spiegeln(py + Math.sin(winkel) * tempo * zeit, RADIUS + 3, HEIGHT - RADIUS - 3);
    } else {
      // twelve to a row with irregular gaps; a whole row drifts one way, the next the other way
      const reihe = Math.floor(index / 12);
      x = index % 12 === 0 ? 24 + zufall(reihe, 4) * 10 : x + 23 + zufall(index, 5) * 4;
      px = x + Math.sin(zeit * 1.2) * (reihe % 2 === 0 ? 7 : -7);
      px += Math.sin(zeit * 3 + index * 2.1) * 0.4 * Math.sign(zeit);
      py = 206 - reihe * 24 + (zufall(index, 6) - 0.5) * 2;
    }
    return { x: Math.round(px * 10) / 10, y: Math.round(py * 10) / 10, sorte };
  });
}
