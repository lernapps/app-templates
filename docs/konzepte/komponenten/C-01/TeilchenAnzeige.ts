// Where the particles of the particle magnifier (C-01) are: a pure function of the arrangement, the kinds and the time.
// Nothing is drawn at random, so server and browser show the same first picture. lage() places the plain balls of the
// model "kugel", bild() the particles made of atom balls of the models "atom" and "ion".

export type Anordnung = "fest" | "fluessig" | "gas" | "geloest" | "gitter";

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
    if (anordnung === "fest" || anordnung === "gitter") {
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

// ---- models "atom" and "ion" ----

export interface Atom {
  symbol: string;
  /** Centre of the ball, seen from the centre of the particle, in picture units. */
  x: number;
  y: number;
}
export interface Art {
  id: string;
  kugeln?: readonly Atom[];
  /** Charge of the whole particle: 1, -1, 2, ... */
  ladung?: number;
}
export interface Teilchen {
  x: number;
  y: number;
  sorte: number;
  /** Turn of the particle in radians; the symbols stay upright. */
  winkel: number;
}

/** Narrower than the kugel box, so that the symbols stay readable on a narrow screen. The height follows the scenes. */
export const BREITE = 300;
export const MINDESTHOEHE = 200;
const RAND = 4;

/** Copy of konzepte/daten/elementfarben.yaml: colour of the ball, colour of the symbol, size step 1 to 4. */
export const FARBEN: Record<string, readonly [string, string, number]> = {
  H: ["#ffffff", "#111111", 1],
  C: ["#3f3f46", "#ffffff", 2],
  N: ["#2f5fb3", "#ffffff", 2],
  O: ["#c62828", "#ffffff", 2],
  F: ["#b7e08a", "#111111", 2],
  Na: ["#7e57c2", "#ffffff", 3],
  Mg: ["#4b7f52", "#ffffff", 3],
  Al: ["#b0b7c3", "#111111", 3],
  P: ["#e07b24", "#111111", 3],
  S: ["#f2d230", "#111111", 3],
  Cl: ["#2e7d32", "#ffffff", 3],
  K: ["#a78bda", "#111111", 4],
  Ca: ["#8fa3b8", "#111111", 4],
  Fe: ["#8d5a3b", "#ffffff", 3],
  Cu: ["#d08850", "#111111", 3],
  Zn: ["#7a93ac", "#111111", 3],
  Br: ["#7f1d1d", "#ffffff", 4],
  Ag: ["#d7dbe2", "#111111", 4],
  I: ["#5b2a86", "#ffffff", 4],
  Pb: ["#4a5568", "#ffffff", 4],
};
const UNBEKANNT = ["#d4d4d8", "#111111", 2] as const;

export function farbe(symbol: string): { fuellung: string; schrift: string; radius: number } {
  const [fuellung, schrift, groesse] = FARBEN[symbol] ?? UNBEKANNT;
  return { fuellung, schrift, radius: 9 + 2 * groesse };
}

/** "+", "−", "2+", "2−"; empty for a neutral particle. */
export function ladungText(ladung: number | undefined): string {
  if (!ladung) return "";
  const betrag = Math.abs(ladung);
  return `${betrag > 1 ? betrag : ""}${ladung > 0 ? "+" : "−"}`;
}

/** The balls of a kind; a kind without any is one ball without a symbol. */
export function bau(art: Art | undefined): readonly Atom[] {
  return art?.kugeln?.length ? art.kugeln : [{ symbol: "", x: 0, y: 0 }];
}

/** Radius of the circle around the centre that holds the whole particle. */
export function umkreis(art: Art | undefined): number {
  return Math.max(...bau(art).map((k) => Math.hypot(k.x, k.y) + farbe(k.symbol).radius));
}

function drehen(x: number, y: number, winkel: number): [number, number] {
  return [x * Math.cos(winkel) - y * Math.sin(winkel), x * Math.sin(winkel) + y * Math.cos(winkel)];
}

/** The balls of one particle at their places in the picture. */
export function atomkugeln(art: Art | undefined, teilchen: Teilchen): Atom[] {
  return bau(art).map((k) => {
    const [x, y] = drehen(k.x, k.y, teilchen.winkel);
    return { symbol: k.symbol, x: rund(teilchen.x + x), y: rund(teilchen.y + y) };
  });
}

/** Radius of the round mark with the charge of a particle of several balls. */
export const MARKE = 9;

/**
 * Where that mark sits: at the upper right of the particle, turned as little as needed until it covers none of the
 * particle's balls (or as little of them as possible), inside the box.
 */
export function markenplatz(
  art: Art | undefined,
  mitte: { x: number; y: number },
  atome: readonly Atom[],
  kasten: { breite: number; hoehe: number },
): { x: number; y: number } {
  const ab = umkreis(art) * 0.99;
  const innen = (wert: number, bis: number) => rund(Math.max(MARKE + 1, Math.min(bis - MARKE - 1, wert)));
  let beste = { x: 0, y: 0, frei: -Infinity };
  for (let schritt = 0; schritt < 72; schritt++) {
    // -45°, -40°, -50°, -35°, ...
    const winkel = ((-45 + (schritt % 2 ? 1 : -1) * Math.ceil(schritt / 2) * 5) * Math.PI) / 180;
    const x = innen(mitte.x + ab * Math.cos(winkel), kasten.breite);
    const y = innen(mitte.y + ab * Math.sin(winkel), kasten.hoehe);
    const frei = Math.min(...atome.map((k) => Math.hypot(k.x - x, k.y - y) - farbe(k.symbol).radius - MARKE));
    if (frei > beste.frei) beste = { x, y, frei };
    if (frei >= 1) break;
  }
  return { x: beste.x, y: beste.y };
}

/** How many atoms of each element a scene holds: before and after a reaction they must be the same. */
export function atomzahlen(
  teilchen: readonly { art: string; anzahl: number }[],
  arten: readonly Art[],
): Record<string, number> {
  const zahlen: Record<string, number> = {};
  for (const { art, anzahl } of teilchen)
    for (const { symbol } of arten.find((each) => each.id === art)?.kugeln ?? [])
      zahlen[symbol] = (zahlen[symbol] ?? 0) + anzahl;
  return zahlen;
}

function rund(wert: number): number {
  return Math.round(wert * 10) / 10;
}

/** Places of equal cells around circles of radius `radius`. */
function raster(anzahl: number, radius: number, luft: number) {
  const zelle = 2 * radius + luft;
  const spalten = Math.max(1, Math.floor((BREITE - 2 * RAND) / zelle));
  return { zelle, spalten, reihen: Math.ceil(anzahl / spalten) };
}

/** A solid or a liquid: rows from the bottom, the first listed particle at the bottom left. */
function dicht(liste: number[], arten: readonly Art[], zeit: number, hoehe: number, fest: boolean) {
  const radius = Math.max(0, ...liste.map((sorte) => umkreis(arten[sorte])));
  const { zelle, spalten, reihen } = raster(liste.length, radius, 2);
  const frei = BREITE - 2 * RAND - spalten * zelle;
  const teilchen = liste.map((sorte, index): Teilchen => {
    const reihe = Math.floor(index / spalten);
    let x = RAND + frei / 2 + ((index % spalten) + 0.5) * zelle;
    let y = hoehe - RAND - (reihe + 0.5) * zelle;
    let winkel = 0;
    if (fest) {
      x += Math.sin(zeit * 14 + index * 1.7) * 0.9;
      y += Math.cos(zeit * 12 + index) * 0.9 * Math.sign(zeit);
    } else {
      // whole rows drift one way, the next the other way, within the free width
      const spiel = Math.min(7, frei / 4);
      x += (zufall(reihe, 4) - 0.5) * (frei - 2 * spiel) + Math.sin(zeit * 1.2) * (reihe % 2 === 0 ? spiel : -spiel);
      winkel = (zufall(index, 6) - 0.5) * 2 * Math.PI;
    }
    return { x, y, sorte, winkel };
  });
  return { teilchen, hoehe: reihen * zelle + 2 * RAND };
}

/** A gas: one particle to a cell, the cells spread over the whole box. */
function gas(liste: number[], arten: readonly Art[], zeit: number, hoehe: number) {
  const radius = Math.max(0, ...liste.map((sorte) => umkreis(arten[sorte])));
  const { zelle, spalten, reihen } = raster(liste.length, radius, 8);
  const zeilen = Math.max(reihen, Math.floor((hoehe - 2 * RAND) / zelle));
  const zellen = spalten * zeilen;
  const teiler = (a: number, b: number): number => (b === 0 ? a : teiler(b, a % b));
  let schritt = Math.max(1, Math.round(zellen * 0.618));
  while (teiler(zellen, schritt) !== 1) schritt++;
  const breit = (BREITE - 2 * RAND) / spalten;
  const hoch = (hoehe - 2 * RAND) / zeilen;
  const teilchen = liste.map((sorte, index): Teilchen => {
    const platz = (index * schritt) % zellen;
    const eigen = umkreis(arten[sorte]);
    const flug = index * 2.4;
    const tempo = 35 + zufall(index, 3) * 25;
    const x = RAND + ((platz % spalten) + 0.5) * breit + (zufall(index, 1) - 0.5) * (breit - 2 * radius);
    const y = RAND + (Math.floor(platz / spalten) + 0.5) * hoch + (zufall(index, 2) - 0.5) * (hoch - 2 * radius);
    return {
      x: spiegeln(x + Math.cos(flug) * tempo * zeit, eigen, BREITE - eigen),
      y: spiegeln(y + Math.sin(flug) * tempo * zeit, eigen, hoehe - eigen),
      sorte,
      winkel: (zufall(index, 6) - 0.5) * 2 * Math.PI,
    };
  });
  return { teilchen, hoehe: reihen * zelle + 2 * RAND };
}

/** The order on a lattice: two kinds take turns like a chess board (1 : 1) or in diagonals (1 : 2). */
function gitterfolge(liste: number[], spalten: number): number[] {
  const vorrat = [...new Set(liste)].map((sorte) => liste.filter((each) => each === sorte));
  if (vorrat.length === 2) vorrat.sort((a, b) => b.length - a.length);
  const abstand = vorrat.length === 2 ? Math.max(2, Math.round(liste.length / vorrat[1]!.length)) : vorrat.length;
  return liste.map((_, index) => {
    const diagonale = ((index % spalten) + Math.floor(index / spalten)) % abstand;
    const wahl = vorrat.length === 2 ? Number(diagonale === abstand - 1) : diagonale;
    return (vorrat[wahl]?.length ? vorrat[wahl] : vorrat.find((each) => each.length)!).pop()!;
  });
}

/** A lattice: the particles touch, in the middle of the box. */
function gitter(liste: number[], arten: readonly Art[], zeit: number, hoehe: number) {
  const radius = Math.max(0, ...liste.map((sorte) => umkreis(arten[sorte])));
  const passend = raster(liste.length, radius, 0);
  const spalten = Math.max(1, Math.min(passend.spalten, Math.ceil(Math.sqrt(liste.length * 1.5))));
  const reihen = Math.ceil(liste.length / spalten);
  const zelle = passend.zelle;
  const teilchen = gitterfolge(liste, spalten).map((sorte, index): Teilchen => ({
    x: (BREITE - spalten * zelle) / 2 + ((index % spalten) + 0.5) * zelle + Math.sin(zeit * 14 + index * 1.7) * 0.7,
    y:
      (hoehe - reihen * zelle) / 2 +
      (Math.floor(index / spalten) + 0.5) * zelle +
      Math.cos(zeit * 12 + index) * 0.7 * Math.sign(zeit),
    sorte,
    winkel: 0,
  }));
  return { teilchen, hoehe: reihen * zelle + 2 * RAND };
}

/**
 * How a molecule of the solvent lies at an ion: its O atom touches a positive ion, one H atom a negative one. Seen
 * from the ion, with the molecule in the direction `richtung`.
 */
function anlagern(ion: Art, molekuel: Art, richtung: number): Teilchen {
  const kugeln = bau(molekuel);
  const positiv = (ion.ladung ?? 0) > 0;
  const kontakt = kugeln.find((k) => k.symbol === (positiv ? "O" : "H"));
  const radius = farbe(bau(ion)[0]!.symbol).radius;
  if (!kontakt) {
    const [x, y] = drehen(radius + umkreis(molekuel), 0, richtung);
    return { x, y, sorte: 0, winkel: 0 };
  }
  // away from the ion: for O the middle of the other atoms, for H the O atom, so that the bond points at the ion
  const andere = kugeln.filter((k) => k !== kontakt);
  const o = positiv ? undefined : andere.find((k) => k.symbol === "O");
  const ziel = o ? [o] : andere;
  const dx = ziel.reduce((sum, k) => sum + k.x - kontakt.x, 0);
  const dy = ziel.reduce((sum, k) => sum + k.y - kontakt.y, 0);
  const winkel = ziel.length ? richtung - Math.atan2(dy, dx) : 0;
  const [ax, ay] = drehen(radius + farbe(kontakt.symbol).radius, 0, richtung);
  const [kx, ky] = drehen(kontakt.x, kontakt.y, winkel);
  return { x: ax - kx, y: ay - ky, sorte: 0, winkel };
}

/** How many molecules of the solvent fit around an ion. */
function platzAm(ion: Art, molekuel: Art): number {
  const halb = Math.max(
    ...atomkugeln(molekuel, anlagern(ion, molekuel, 0)).map((k) =>
      Math.atan2(Math.abs(k.y) + farbe(k.symbol).radius, k.x),
    ),
  );
  return Math.max(1, Math.floor(Math.PI / halb));
}

/** Dissolved ions, each wrapped in molecules of the solvent; molecules left over lie at the bottom. */
function huelle(liste: number[], arten: readonly Art[], zeit: number, hoehe: number) {
  const plus = liste.filter((sorte) => (arten[sorte]?.ladung ?? 0) > 0);
  const minus = liste.filter((sorte) => (arten[sorte]?.ladung ?? 0) < 0);
  const ionen = Array.from({ length: Math.max(plus.length, minus.length) }, (_, i) => [plus[i], minus[i]])
    .flat()
    .filter((sorte): sorte is number => sorte !== undefined);
  const wasser = liste.filter((sorte) => !arten[sorte]?.ladung);
  const jeIon = Math.ceil(wasser.length / ionen.length);
  const hoechstens = ionen.map((ion) => Math.min(jeIon, platzAm(arten[ion]!, arten[wasser[0]!]!)));
  const huellen: number[][] = ionen.map(() => []);
  const rest = [...wasser];
  for (let runde = 0; runde < jeIon; runde++)
    huellen.forEach((h, i) => runde < hoechstens[i]! && rest.length && h.push(rest.shift()!));
  // every ion with its molecules, seen from the ion
  const gruppen = ionen.map((ion, i) => {
    const anzahl = huellen[i]!.length;
    const beginn = -Math.PI / 2 + (anzahl === 4 ? Math.PI / 4 : anzahl === 2 ? Math.PI / 2 : 0);
    const molekuele = huellen[i]!.map((sorte, j) => ({
      ...anlagern(arten[ion]!, arten[sorte]!, beginn + (j * 2 * Math.PI) / anzahl),
      sorte,
    }));
    return [...molekuele, { x: 0, y: 0, sorte: ion, winkel: 0 }];
  });
  const kugeln = gruppen.flat().flatMap((t) => atomkugeln(arten[t.sorte], t));
  const halbX = Math.max(...kugeln.map((k) => Math.abs(k.x) + farbe(k.symbol).radius));
  const halbY = Math.max(...kugeln.map((k) => Math.abs(k.y) + farbe(k.symbol).radius));
  const passend = Math.max(1, Math.floor((BREITE - 2 * RAND) / (2 * halbX + 6)));
  const spalten = Math.min(passend, Math.ceil(Math.sqrt(gruppen.length)));
  const reihen = Math.ceil(gruppen.length / spalten);
  const unten = rest.length ? dicht(rest, arten, zeit, hoehe, false) : undefined;
  const restHoehe = unten ? unten.hoehe - 2 * RAND : 0;
  const breit = (BREITE - 2 * RAND) / spalten;
  const hoch = (hoehe - 2 * RAND - restHoehe) / reihen;
  const teilchen = gruppen.flatMap((gruppe, i) => {
    const x = RAND + ((i % spalten) + 0.5) * breit + Math.sin(zeit * 0.8 + i * 2) * Math.sign(zeit) * 2.5;
    const y = RAND + (Math.floor(i / spalten) + 0.5) * hoch + Math.sin(zeit * 0.7 + i) * Math.sign(zeit) * 2.5;
    return gruppe.map((t) => ({ ...t, x: x + t.x, y: y + t.y }));
  });
  return {
    teilchen: [...teilchen, ...(unten?.teilchen ?? [])],
    hoehe: reihen * (2 * halbY + 6) + restHoehe + 2 * RAND,
  };
}

function anordnen(anordnung: Anordnung, liste: number[], arten: readonly Art[], zeit: number, hoehe: number) {
  if (anordnung === "gas") return gas(mischen(liste), arten, zeit, hoehe);
  if (anordnung === "gitter") return gitter(liste, arten, zeit, hoehe);
  const ladungen = liste.map((sorte) => Boolean(arten[sorte]?.ladung));
  if (anordnung === "geloest" && ladungen.includes(true) && ladungen.includes(false))
    return huelle(liste, arten, zeit, hoehe);
  return dicht(anordnung === "geloest" ? mischen(liste) : liste, arten, zeit, hoehe, anordnung === "fest");
}

/** The height of the box: the same for all scenes, so that nothing changes size. */
export function kastenhoehe(
  szenen: readonly { anordnung: Anordnung; teilchen: readonly { art: string; anzahl: number }[] }[],
  arten: readonly Art[],
): number {
  return Math.ceil(
    Math.max(
      MINDESTHOEHE,
      ...szenen.map((s) => anordnen(s.anordnung, sorten(s.teilchen, arten), arten, 0, MINDESTHOEHE).hoehe),
    ),
  );
}

/**
 * The particles at `zeit` seconds in a box of BREITE by `hoehe`. fest, fluessig, gas as in lage(). gitter: the particles
 * touch, two kinds take turns. geloest: charged particles are wrapped in the neutral ones (water); without both, a
 * mixed liquid.
 */
export function bild(
  anordnung: Anordnung,
  liste: number[],
  arten: readonly Art[],
  zeit: number,
  hoehe: number,
): Teilchen[] {
  return anordnen(anordnung, liste, arten, zeit, hoehe).teilchen.map((t) => ({ ...t, x: rund(t.x), y: rund(t.y) }));
}
