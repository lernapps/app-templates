// G-02 Karte im Wandel (KarteAnzeige): Logik ohne Oberfläche. Die Komponente zeigt nur.
// Zuerst gebaut in lernapps/geschichte-griechenland (#503, Grundkarte Mittelmeer). Kopien nennen die Herkunft im Dateikopf.

/** Die Grundkarte: Projektion (x = (Länge - west) * kx, y = (nord - Breite) * ky) und Küsten als SVG-Pfad. */
export type Grundkarte = {
  viewBox: string;
  west: number;
  nord: number;
  kx: number;
  ky: number;
  land: string;
  /** Genauere Küsten für einen Ausschnitt innerhalb der Grenzen unten. */
  detail: string;
  detailWest: number;
  detailOst: number;
  detailSued: number;
  detailNord: number;
};

/** Ein Ausschnitt in Längen- und Breitengraden. */
export type Ausschnitt = { west: number; ost: number; sued: number; nord: number };

export type Gebiet = {
  id: string;
  name: string;
  kuerzel: string;
  muster: number;
  pfad: string;
  x: number;
  y: number;
  /** Erweiterung #512: auch auf dem Wasser zeichnen (Fahrten, Handelswege). */
  meer?: boolean;
};
export type Ort = { id: string; name: string; x: number; y: number };
export type Stand = {
  id: string;
  name: string;
  gebiete: string[];
  orte?: string[];
  satz: string;
  ausschnitt?: Ausschnitt;
};

export const MUSTER = 6;
/** Schmaler als so viele Pixel: Kürzel in der Karte, Namen in der Liste. */
export const SCHMAL = 600;
/** So groß (in Pixeln) bleibt jede Schrift in der Karte. */
export const SCHRIFT = 13;

export function box(karte: Grundkarte, ausschnitt?: Ausschnitt): { x: number; y: number; w: number; h: number } {
  if (!ausschnitt) {
    const [x = 0, y = 0, w = 1, h = 1] = karte.viewBox.split(" ").map(Number);
    return { x, y, w, h };
  }
  return {
    x: (ausschnitt.west - karte.west) * karte.kx,
    y: (karte.nord - ausschnitt.nord) * karte.ky,
    w: (ausschnitt.ost - ausschnitt.west) * karte.kx,
    h: (ausschnitt.nord - ausschnitt.sued) * karte.ky,
  };
}

export function viewBox(karte: Grundkarte, ausschnitt?: Ausschnitt): string {
  const b = box(karte, ausschnitt);
  return [b.x, b.y, b.w, b.h].map((n) => Math.round(n * 100) / 100).join(" ");
}

/** Die genaueren Küsten, wenn der Ausschnitt ganz in ihrem Bereich liegt. */
export function landFuer(karte: Grundkarte, ausschnitt?: Ausschnitt): string {
  if (
    ausschnitt &&
    ausschnitt.west >= karte.detailWest &&
    ausschnitt.ost <= karte.detailOst &&
    ausschnitt.sued >= karte.detailSued &&
    ausschnitt.nord <= karte.detailNord
  ) {
    return karte.detail;
  }
  return karte.land;
}

export function standIndex(staende: Stand[], start?: string): number {
  const i = staende.findIndex((s) => s.id === start);
  return i < 0 ? 0 : i;
}

/** Die Gebiete eines Stands in der Reihenfolge der Gebiete-Daten; unbekannte Kennungen fallen weg. */
export function gebieteVon(stand: Stand, alle: Gebiet[]): Gebiet[] {
  return alle.filter((g) => stand.gebiete.includes(g.id));
}

/** Neu seit dem Stand davor: der erste Stand hat nichts Neues. */
export function neueGebiete(staende: Stand[], index: number): string[] {
  if (index <= 0) return [];
  const vorher = staende[index - 1];
  const jetzt = staende[index];
  if (!vorher || !jetzt) return [];
  const davor = new Set(vorher.gebiete);
  return jetzt.gebiete.filter((id) => !davor.has(id));
}

export function orteVon(stand: Stand, alle: Ort[]): Ort[] {
  return alle.filter((o) => (stand.orte ?? []).includes(o.id));
}

/** Pfeiltasten in der Knopfgruppe; Pos1 und Ende springen an die Enden. */
export function naechsterStand(index: number, taste: string, anzahl: number): number {
  if (taste === "ArrowRight" || taste === "ArrowDown") return (index + 1) % anzahl;
  if (taste === "ArrowLeft" || taste === "ArrowUp") return (index - 1 + anzahl) % anzahl;
  if (taste === "Home") return 0;
  if (taste === "End") return anzahl - 1;
  return index;
}

/** Schriftgröße in Karteneinheiten, damit sie auf dem Bildschirm SCHRIFT Pixel hat. */
export function schriftGroesse(breitePx: number, kartenBreite: number): number {
  const massstab = breitePx / kartenBreite;
  return Math.round((SCHRIFT / massstab) * 100) / 100;
}

/** Der Satz für Screenreader und zum Nachlesen: Stand, Gebiete, was neu ist. */
export function beschreibung(
  stand: Stand,
  gebiete: Gebiet[],
  neu: string[],
  texte: { neu: string; gebiete: string },
): string {
  const namen = gebiete.map((g) => g.name).join(", ");
  const neuNamen = gebiete
    .filter((g) => neu.includes(g.id))
    .map((g) => g.name)
    .join(", ");
  return `${stand.name}: ${texte.gebiete} ${namen}.${neuNamen ? ` ${texte.neu} ${neuNamen}.` : ""}`;
}
