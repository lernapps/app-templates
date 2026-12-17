import { expect, test } from "vite-plus/test";
import {
  beschreibung,
  box,
  gebieteVon,
  landFuer,
  naechsterStand,
  neueGebiete,
  orteVon,
  schriftGroesse,
  standIndex,
  viewBox,
  type Gebiet,
  type Grundkarte,
  type Stand,
} from "./KarteAnzeige.ts";

const karte: Grundkarte = {
  viewBox: "0 0 1000 500",
  west: -10,
  nord: 56,
  kx: 10,
  ky: 20,
  land: "grob",
  detail: "fein",
  detailWest: 18,
  detailOst: 30,
  detailSued: 34,
  detailNord: 42,
};
const gebiete: Gebiet[] = [
  { id: "a", name: "Alpha", kuerzel: "A", muster: 1, pfad: "M0 0Z", x: 1, y: 1 },
  { id: "b", name: "Beta", kuerzel: "B", muster: 2, pfad: "M0 0Z", x: 2, y: 2 },
  { id: "c", name: "Gamma", kuerzel: "C", muster: 3, pfad: "M0 0Z", x: 3, y: 3 },
];
const stand = (i: number): Stand => staende[i] as Stand;
const staende: Stand[] = [
  { id: "eins", name: "Um 700", gebiete: ["a"], satz: "Nur Alpha." },
  { id: "zwei", name: "Um 550", gebiete: ["a", "b"], orte: ["x"], satz: "Dazu Beta." },
  { id: "drei", name: "323", gebiete: ["b", "c"], satz: "Gamma statt Alpha." },
];

test("der erste Stand hat nichts Neues, später zählt nur, was im Stand davor fehlt", () => {
  expect(neueGebiete(staende, 0)).toEqual([]);
  expect(neueGebiete(staende, 1)).toEqual(["b"]);
  expect(neueGebiete(staende, 2)).toEqual(["c"]);
});

test("ein unbekannter Start fällt auf den ersten Stand", () => {
  expect(standIndex(staende, "zwei")).toBe(1);
  expect(standIndex(staende, "nirgends")).toBe(0);
  expect(standIndex(staende)).toBe(0);
});

test("Gebiete und Orte eines Stands bleiben in der Reihenfolge der Daten, Unbekanntes fällt weg", () => {
  expect(gebieteVon({ ...stand(2), gebiete: ["c", "a", "q"] }, gebiete).map((g) => g.id)).toEqual(["a", "c"]);
  expect(orteVon(stand(1), [{ id: "x", name: "X", x: 0, y: 0 }]).length).toBe(1);
  expect(orteVon(stand(0), [{ id: "x", name: "X", x: 0, y: 0 }]).length).toBe(0);
});

test("Ausschnitt in Grad wird in Karteneinheiten umgerechnet", () => {
  expect(box(karte)).toEqual({ x: 0, y: 0, w: 1000, h: 500 });
  expect(viewBox(karte, { west: 0, ost: 10, sued: 46, nord: 50 })).toBe("100 120 100 80");
});

test("genauere Küsten nur, wenn der Ausschnitt ganz im Bereich liegt", () => {
  expect(landFuer(karte)).toBe("grob");
  expect(landFuer(karte, { west: 20, ost: 28, sued: 35, nord: 40 })).toBe("fein");
  expect(landFuer(karte, { west: 10, ost: 28, sued: 35, nord: 40 })).toBe("grob");
});

test("Pfeiltasten gehen im Kreis, Pos1 und Ende an die Enden, andere Tasten ändern nichts", () => {
  expect(naechsterStand(0, "ArrowRight", 3)).toBe(1);
  expect(naechsterStand(2, "ArrowRight", 3)).toBe(0);
  expect(naechsterStand(0, "ArrowLeft", 3)).toBe(2);
  expect(naechsterStand(1, "Home", 3)).toBe(0);
  expect(naechsterStand(1, "End", 3)).toBe(2);
  expect(naechsterStand(1, "a", 3)).toBe(1);
});

test("Schrift bleibt auf dem Bildschirm gleich groß, auch bei stark vergrößertem Ausschnitt", () => {
  expect(schriftGroesse(1000, 1000)).toBe(13);
  expect(schriftGroesse(1000, 100)).toBeCloseTo(1.3, 2);
  expect(schriftGroesse(360, 1000)).toBeCloseTo(36.11, 2);
});

test("der Satz nennt Stand, Gebiete und das Neue", () => {
  const texte = { neu: "Neu:", gebiete: "Gebiete:" };
  expect(beschreibung(stand(1), gebiete.slice(0, 2), ["b"], texte)).toBe("Um 550: Gebiete: Alpha, Beta. Neu: Beta.");
  expect(beschreibung(stand(0), gebiete.slice(0, 1), [], texte)).toBe("Um 700: Gebiete: Alpha.");
});
