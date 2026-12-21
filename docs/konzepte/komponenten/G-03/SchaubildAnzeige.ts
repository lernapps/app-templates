// G-03 Schaubild: Wer bestimmt? (SchaubildAnzeige): Logik ohne Oberfläche. Die Komponente zeigt nur.
// Zuerst gebaut in lernapps/geschichte-griechenland (#503, Branch work, Commit fd1543a). Kopie nach lernapps/geschichte-absolutismus (#514), erweitert um die Form sonne (Sonne und Strahlen). Kopien nennen die Herkunft im Dateikopf.

export type Art = "volk" | "amt" | "versammlung" | "herrscher";
export type Platz = "oben" | "links" | "rechts" | "mitte" | "unten" | "unten-links" | "unten-rechts";

export type Kasten = {
  id: string;
  art: Art;
  platz: Platz;
  name: string;
  zeile?: string;
  /** Der Name als Satzglied, das handelt ("Die Volksversammlung"). */
  satzVon: string;
  /** Der Name als Satzglied, das etwas erleidet ("die Volksversammlung", "den Rat"). */
  satzNach: string;
  /** Erweiterung (#514): der Name im Dativ ("dem König") für Verben, die den Dativ verlangen (gehorcht, zahlt). */
  satzDat?: string;
  /** Der Name steht in der Mehrzahl ("Die Bürger"): das Verb im Satz hat dann seine Mehrzahlform. */
  mehrzahl?: boolean;
};
export type Pfeil = { von: string; nach: string; verb: string; weg?: string };
/** Ein Verb: im Bild steht text, im Satz mit einem Namen in der Mehrzahl mehr (sonst auch text). */
/** `partikel`: Wortteil nach dem Objekt („löst den Reichstag auf“), Erweiterung aus #520. */
export type Verb = { id: string; text: string; mehr?: string; dativ?: boolean; partikel?: string };
export type Texte = {
  /** Satzvorlage mit {von}, {verb} und {nach}. */
  satz: string;
  /** Satzvorlage für einen verlorenen Pfeil, mit {satz} und {datum}. */
  wegSatz: string;
  /** Vor dem Datum im Bild bei einem verlorenen Pfeil. */
  weg: string;
};

/** Die feste Liste der Verben für alle Explainer; weitere nur über die Beschreibung G-03. */
export const VERBEN = [
  "waehlt",
  "ernennt",
  "entlaesst",
  "kontrolliert",
  "beschliesst",
  "loest-auf",
  "beraet",
  "setzt-ein",
  "gehorcht",
  "zahlt",
] as const;

export const BREITE = 620;
export const HOEHE = 390;
export const SONNE_HOEHE = 500;
export const SONNE_BREITE = 760;
export const KASTEN_B = 160;
export const KASTEN_H = 60;
/** Schmaler als so viele Pixel: die Kästen stehen untereinander, die Liste trägt die Pfeile. */
export const SCHMAL = 600;

const PLAETZE: Record<Platz, [number, number]> = {
  oben: [310, 44],
  links: [85, 195],
  mitte: [310, 195],
  rechts: [535, 195],
  unten: [310, 346],
  "unten-links": [85, 346],
  "unten-rechts": [535, 346],
};
export const REIHENFOLGE: Platz[] = ["oben", "links", "mitte", "rechts", "unten-links", "unten", "unten-rechts"];

export type Gelegt = Kasten & { x: number; y: number; w: number; h: number };

/** Kästen auf ihre Plätze; in der Form "sonne" steht der Herrscher in der Mitte und die anderen im Kreis. */
export function lege(kaesten: Kasten[], form: "standard" | "sonne" = "standard"): Gelegt[] {
  if (form === "standard") {
    return kaesten.map((k) => ({ ...k, x: PLAETZE[k.platz][0], y: PLAETZE[k.platz][1], w: KASTEN_B, h: KASTEN_H }));
  }
  const mitte = kaesten.filter((k) => k.art === "herrscher");
  const rand = kaesten.filter((k) => k.art !== "herrscher");
  const gelegt: Gelegt[] = mitte.map((k) => ({
    ...k,
    x: SONNE_BREITE / 2,
    y: SONNE_HOEHE / 2,
    w: KASTEN_B - 20,
    h: KASTEN_H + 10,
  }));
  rand.forEach((k, i) => {
    const winkel = -Math.PI / 2 + (2 * Math.PI * i) / rand.length;
    gelegt.push({
      ...k,
      x: SONNE_BREITE / 2 + Math.cos(winkel) * 295,
      y: SONNE_HOEHE / 2 + Math.sin(winkel) * 200,
      w: KASTEN_B - 30,
      h: KASTEN_H - 4,
    });
  });
  return gelegt;
}

/** Form sonne: ein Strahl vom Rand der Sonne (um den Herrscher) bis zum Rand jedes anderen Kastens. */
export type Strahl = { id: string; x1: number; y1: number; x2: number; y2: number };
export const SONNE_R = 76;
export function strahlen(gelegt: Gelegt[]): Strahl[] {
  const mitte = gelegt.find((k) => k.art === "herrscher");
  if (!mitte) return [];
  return gelegt
    .filter((k) => k.id !== mitte.id)
    .map((k) => {
      const dx = k.x - mitte.x;
      const dy = k.y - mitte.y;
      const len = Math.hypot(dx, dy) || 1;
      const a: [number, number] = [mitte.x + (dx / len) * SONNE_R, mitte.y + (dy / len) * SONNE_R];
      const b = randPunkt(k, [mitte.x, mitte.y], 2);
      return { id: k.id, x1: r(a[0]), y1: r(a[1]), x2: r(b[0]), y2: r(b[1]) };
    });
}

/** Schneidet die Strecke das Rechteck (mit Rand)? Slab-Verfahren. */
export function schneidet(a: [number, number], b: [number, number], k: Gelegt, rand = 4): boolean {
  const x0 = k.x - k.w / 2 - rand;
  const x1 = k.x + k.w / 2 + rand;
  const y0 = k.y - k.h / 2 - rand;
  const y1 = k.y + k.h / 2 + rand;
  let t0 = 0;
  let t1 = 1;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const grenzen: [number, number][] = [
    [-dx, a[0] - x0],
    [dx, x1 - a[0]],
    [-dy, a[1] - y0],
    [dy, y1 - a[1]],
  ];
  for (const [p, q] of grenzen) {
    if (p === 0) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        t0 = Math.max(t0, r);
      } else {
        if (r < t0) return false;
        t1 = Math.min(t1, r);
      }
    }
  }
  return t0 <= t1;
}

/** Der Punkt, an dem die Gerade vom Mittelpunkt zum Ziel den Rand des Kastens verlässt, plus ein Abstand. */
export function randPunkt(k: Gelegt, ziel: [number, number], abstand = 6): [number, number] {
  const dx = ziel[0] - k.x;
  const dy = ziel[1] - k.y;
  const len = Math.hypot(dx, dy) || 1;
  const sx = dx === 0 ? Infinity : (k.w / 2 + abstand) / Math.abs(dx);
  const sy = dy === 0 ? Infinity : (k.h / 2 + abstand) / Math.abs(dy);
  const s = Math.min(sx, sy);
  void len;
  return [k.x + dx * s, k.y + dy * s];
}

export type Linie = { d: string; lx: number; ly: number; kurve: boolean };

/**
 * Die Linie eines Pfeils. Zwei Pfeile zwischen denselben Kästen (hin und zurück) laufen nebeneinander, ein Pfeil,
 * der durch einen anderen Kasten ginge, biegt aus.
 */
export function linie(von: Gelegt, nach: Gelegt, alle: Gelegt[], versatz = 0, anteil = 0.5): Linie {
  const nx = nach.y - von.y;
  const ny = von.x - nach.x;
  const nl = Math.hypot(nx, ny) || 1;
  const ox = (nx / nl) * versatz;
  const oy = (ny / nl) * versatz;
  const m1: [number, number] = [von.x + ox, von.y + oy];
  const m2: [number, number] = [nach.x + ox, nach.y + oy];
  const a = randPunkt(von, m2);
  const b = randPunkt(nach, m1);
  const hindernis = alle.some((k) => k.id !== von.id && k.id !== nach.id && schneidet(a, b, k));
  if (!hindernis) {
    return {
      d: `M${r(a[0])} ${r(a[1])}L${r(b[0])} ${r(b[1])}`,
      lx: r(a[0] + (b[0] - a[0]) * anteil),
      ly: r(a[1] + (b[1] - a[1]) * anteil),
      kurve: false,
    };
  }
  // ausbiegen: auf die Seite des Bildes, die mehr Platz hat
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dist = 95;
  const vorzeichen = (s: number) => {
    const px = mx + (nx / nl) * dist * s;
    const py = my + (ny / nl) * dist * s;
    const treffer = alle.filter((k) => Math.abs(px - k.x) < k.w / 2 && Math.abs(py - k.y) < k.h / 2).length;
    const aussen = px < 0 || px > BREITE || py < 0 || py > HOEHE ? 5 : 0;
    return treffer + aussen;
  };
  const s = vorzeichen(1) <= vorzeichen(-1) ? 1 : -1;
  const cx = mx + (nx / nl) * dist * s;
  const cy = my + (ny / nl) * dist * s;
  const a2 = randPunkt(von, [cx, cy]);
  const b2 = randPunkt(nach, [cx, cy]);
  return {
    d: `M${r(a2[0])} ${r(a2[1])}Q${r(cx)} ${r(cy)} ${r(b2[0])} ${r(b2[1])}`,
    lx: r(0.25 * a2[0] + 0.5 * cx + 0.25 * b2[0]),
    ly: r(0.25 * a2[1] + 0.5 * cy + 0.25 * b2[1]),
    kurve: true,
  };
}

function r(n: number): number {
  return Math.round(n * 10) / 10;
}

/** Der Text eines Verbs; ist die Kennung unbekannt, steht sie selbst da (der Test der Daten fängt das ab). */
export function verbText(verben: Verb[], id: string, mehrzahl = false): string {
  const v = verben.find((x) => x.id === id);
  if (!v) return id;
  return mehrzahl && v.mehr ? v.mehr : v.text;
}

export function fuelle(vorlage: string, werte: Record<string, string>): string {
  return vorlage.replace(/\{(\w+)\}/g, (_, k: string) => werte[k] ?? `{${k}}`);
}

/** Die Pfeile als Sätze, für Screenreader und zum Nachlesen. */
export function saetze(kaesten: Kasten[], pfeile: Pfeil[], verben: Verb[], texte: Texte): string[] {
  return pfeile.map((p) => {
    const von = kaesten.find((k) => k.id === p.von);
    const nach = kaesten.find((k) => k.id === p.nach);
    const satz = fuelle(texte.satz, {
      von: von?.satzVon ?? p.von,
      verb: verbText(verben, p.verb, von?.mehrzahl === true),
      nach:
        ((verben.find((v) => v.id === p.verb)?.dativ ? nach?.satzDat : undefined) ?? nach?.satzNach ?? p.nach) +
        (verben.find((v) => v.id === p.verb)?.partikel ? ` ${verben.find((v) => v.id === p.verb)?.partikel}` : ""),
    });
    return p.weg ? fuelle(texte.wegSatz, { satz, datum: p.weg }) : satz;
  });
}

/** Pfeile, deren Kasten fehlt, oder deren Verb nicht in der Liste der Texte steht: Fehler der Daten. */
export function fehler(kaesten: Kasten[], pfeile: Pfeil[], verben: Verb[]): string[] {
  const out: string[] = [];
  const ids = new Set(kaesten.map((k) => k.id));
  if (ids.size !== kaesten.length) out.push("Kästen mit gleicher Kennung");
  const plaetze = kaesten.map((k) => k.platz);
  if (new Set(plaetze).size !== plaetze.length) out.push("zwei Kästen auf einem Platz");
  for (const p of pfeile) {
    if (!ids.has(p.von) || !ids.has(p.nach)) out.push(`Pfeil ${p.von} → ${p.nach}: Kasten fehlt`);
    if (!verben.some((v) => v.id === p.verb)) out.push(`Pfeil ${p.von} → ${p.nach}: Verb ${p.verb} ohne Text`);
  }
  return out;
}

/**
 * Mehrere Pfeile zwischen denselben zwei Kästen (hin und zurück, oder zwei Verben) laufen nebeneinander. Der Versatz
 * gilt im Rahmen des Pfeils (die Normale kehrt sich mit der Richtung um); der Anteil verschiebt das Verb entlang der
 * Linie, damit sich die Verben nicht überdecken.
 */
export function versaetze(pfeile: Pfeil[]): number[] {
  return versatzUndAnteil(pfeile).map((x) => x.versatz);
}

export function versatzUndAnteil(pfeile: Pfeil[]): { versatz: number; anteil: number }[] {
  const schluessel = (p: Pfeil) => [p.von, p.nach].sort().join("|");
  const gruppen = new Map<string, number[]>();
  pfeile.forEach((p, i) => gruppen.set(schluessel(p), [...(gruppen.get(schluessel(p)) ?? []), i]));
  return pfeile.map((p, i) => {
    const g = gruppen.get(schluessel(p)) ?? [i];
    if (g.length < 2) return { versatz: 0, anteil: 0.5 };
    const idx = g.indexOf(i);
    const mitteIdx = (g.length - 1) / 2;
    const kanonisch = p.von < p.nach ? 1 : -1;
    return { versatz: (idx - mitteIdx) * 18 * kanonisch, anteil: 0.5 + (idx - mitteIdx) * 0.26 * kanonisch };
  });
}
