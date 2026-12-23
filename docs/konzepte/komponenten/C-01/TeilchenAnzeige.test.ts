import { describe, expect, it } from "vite-plus/test";
import {
  BREITE,
  FARBEN,
  HEIGHT,
  MARKE,
  MAX,
  RADIUS,
  WIDTH,
  atomkugeln,
  atomzahlen,
  bild,
  farbe,
  kastenhoehe,
  ladungText,
  lage,
  markenplatz,
  sorten,
  umkreis,
} from "./TeilchenAnzeige.ts";
import type { Anordnung, Art, Kugel, Teilchen } from "./TeilchenAnzeige.ts";

const ALLE: Anordnung[] = ["fest", "fluessig", "gas", "geloest"];
const eine = (anzahl: number) => Array.from({ length: anzahl }, () => 0);
const zwei = [...eine(18), ...Array.from({ length: 6 }, () => 1)];
const abstand = (kugeln: Kugel[]) =>
  Math.min(...kugeln.flatMap((a, i) => kugeln.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y))));

describe("sorten", () => {
  const arten = [{ id: "wasser" }, { id: "zucker" }];

  it("lists one kind per ball in the order of the scene", () => {
    const teilchen = [
      { art: "zucker", anzahl: 1 },
      { art: "wasser", anzahl: 2 },
    ];
    expect(sorten(teilchen, arten)).toEqual([1, 0, 0]);
  });

  it("shows at most MAX balls", () => {
    expect(sorten([{ art: "wasser", anzahl: 500 }], arten)).toHaveLength(MAX);
  });
});

describe("lage", () => {
  it("keeps the number and the kinds of the balls in every arrangement and at every time", () => {
    for (const anordnung of ALLE)
      for (const zeit of [0, 0.5, 7, 100]) {
        const kugeln = lage(anordnung, zwei, zeit);
        expect(kugeln).toHaveLength(zwei.length);
        expect(kugeln.filter((each) => each.sorte === 1)).toHaveLength(6);
      }
  });

  it("keeps every ball inside the box", () => {
    for (const anordnung of ALLE)
      for (let zeit = 0; zeit < 30; zeit += 0.37)
        for (const { x, y } of lage(anordnung, eine(MAX), zeit)) {
          expect(x).toBeGreaterThanOrEqual(RADIUS);
          expect(x).toBeLessThanOrEqual(WIDTH - RADIUS);
          expect(y).toBeGreaterThanOrEqual(RADIUS);
          expect(y).toBeLessThanOrEqual(HEIGHT - RADIUS);
        }
  });

  it("never lays balls of a solid or liquid on each other, nor those of the first picture of a gas", () => {
    for (const anzahl of [8, 24, MAX]) {
      for (let zeit = 0; zeit < 12; zeit += 0.29)
        for (const anordnung of ["fest", "fluessig"] as const)
          expect(abstand(lage(anordnung, eine(anzahl), zeit))).toBeGreaterThanOrEqual(2 * RADIUS - 1);
      expect(abstand(lage("gas", eine(anzahl), 0))).toBeGreaterThanOrEqual(2 * RADIUS);
    }
  });

  it("puts a gas far apart, a solid and a liquid close together", () => {
    const naechste = (anordnung: Anordnung) => {
      const kugeln = lage(anordnung, eine(24), 0);
      const summe = kugeln.reduce(
        (sum, a) => sum + Math.min(...kugeln.filter((b) => b !== a).map((b) => Math.hypot(a.x - b.x, a.y - b.y))),
        0,
      );
      return summe / kugeln.length;
    };
    expect(naechste("fest")).toBeLessThan(26);
    expect(naechste("fluessig")).toBeLessThan(28);
    expect(naechste("gas")).toBeGreaterThan(30);
  });

  it("moves each ball of a solid only around its place, and the balls of a gas far", () => {
    const weg = (anordnung: Anordnung) => {
      const start = lage(anordnung, eine(24), 0);
      return Math.max(...lage(anordnung, eine(24), 2).map((k, i) => Math.hypot(k.x - start[i]!.x, k.y - start[i]!.y)));
    };
    expect(weg("fest")).toBeLessThan(3);
    expect(weg("gas")).toBeGreaterThan(50);
  });

  it("gives the same picture for the same input", () => {
    for (const anordnung of ALLE) expect(lage(anordnung, zwei, 3)).toEqual(lage(anordnung, zwei, 3));
  });

  it("keeps two kinds apart in a liquid and mixes them in a solution", () => {
    const unten = (anordnung: Anordnung) =>
      lage(anordnung, zwei, 0)
        .slice(0, 12)
        .filter((each) => each.sorte === 1).length;
    expect(unten("fluessig")).toBe(0);
    expect(unten("geloest")).toBeGreaterThan(0);
  });
});

const mol = (id: string, ...kugeln: [string, number, number][]): Art => ({
  id,
  kugeln: kugeln.map(([symbol, x, y]) => ({ symbol, x, y })),
});
const h2 = mol("h2", ["H", -9, 0], ["H", 9, 0]);
const o2 = mol("o2", ["O", -11, 0], ["O", 11, 0]);
const wasser = mol("wasser", ["H", -18, 13], ["H", 18, 13], ["O", 0, 0]);
const na: Art = { ...mol("na", ["Na", 0, 0]), ladung: 1 };
const cl: Art = { ...mol("cl", ["Cl", 0, 0]), ladung: -1 };
const salz = [na, cl, wasser];
const zahl = (art: string, anzahl: number) => ({ art, anzahl });
const abstandVon = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

describe("atom balls", () => {
  it("takes colour and size of each element from elementfarben.yaml", () => {
    expect(Object.keys(FARBEN)).toHaveLength(20);
    expect(farbe("H")).toEqual({ fuellung: "#ffffff", schrift: "#111111", radius: 11 });
    expect(farbe("Pb").radius).toBe(17);
    expect(farbe("Xx").radius).toBe(13);
  });

  it("gives every symbol a contrast of at least 4.5 to its ball", () => {
    const hell = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((at) => {
        const c = parseInt(hex.slice(at, at + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    for (const [fuellung, schrift] of Object.values(FARBEN)) {
      const [a, b] = [hell(fuellung), hell(schrift)].sort((x, y) => y - x);
      expect((a! + 0.05) / (b! + 0.05), fuellung).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("writes charges with sign, never by colour alone", () => {
    expect([1, -1, 2, -2, 0].map(ladungText)).toEqual(["+", "−", "2+", "2−", ""]);
  });

  it("counts the atoms of a scene: a reaction keeps them", () => {
    const arten = [h2, o2, wasser];
    expect(atomzahlen([zahl("h2", 4), zahl("o2", 2)], arten)).toEqual({ H: 8, O: 4 });
    expect(atomzahlen([zahl("wasser", 4)], arten)).toEqual({ H: 8, O: 4 });
  });
});

describe("bild", () => {
  const arten = [h2, o2, wasser];
  const teilchen = [zahl("h2", 4), zahl("o2", 2), zahl("wasser", 6)];
  const liste = sorten(teilchen, arten);
  const szenen = ALLE.concat("gitter").map((anordnung) => ({ anordnung, teilchen }));
  const hoehe = kastenhoehe(szenen, arten);
  const drin = (alle: Art[], gebilde: Teilchen[], bis: number) => {
    for (const t of gebilde)
      for (const k of atomkugeln(alle[t.sorte], t)) {
        const r = farbe(k.symbol).radius;
        expect(Math.min(k.x, k.y)).toBeGreaterThanOrEqual(r - 1);
        expect(k.x).toBeLessThanOrEqual(BREITE - r + 1);
        expect(k.y).toBeLessThanOrEqual(bis - r + 1);
      }
  };

  it("keeps every particle, inside the box, in every arrangement and at every time", () => {
    for (const { anordnung } of szenen)
      for (let zeit = 0; zeit < 20; zeit += 0.73) {
        const gebilde = bild(anordnung, liste, arten, zeit, hoehe);
        const zahlen = (a: number[]) => a.toSorted((x, y) => x - y);
        expect(zahlen(gebilde.map((t) => t.sorte))).toEqual(zahlen(liste));
        drin(arten, gebilde, hoehe);
      }
  });

  it("keeps particles apart in a solid, a liquid and the first picture of a gas", () => {
    for (const anordnung of ["fest", "fluessig", "gas"] as const) {
      const gebilde = bild(anordnung, liste, arten, 0, hoehe);
      gebilde.forEach((a, i) =>
        gebilde
          .slice(i + 1)
          .forEach((b) =>
            expect(abstandVon(a, b)).toBeGreaterThanOrEqual(umkreis(arten[a.sorte]) + umkreis(arten[b.sorte]) - 1),
          ),
      );
    }
  });

  it("turns a molecule without changing its shape", () => {
    for (const t of bild("gas", liste, arten, 0, hoehe)) {
      const [a, b] = atomkugeln(arten[t.sorte], t);
      const [c, d] = arten[t.sorte]!.kugeln!;
      expect(abstandVon(a!, b!)).toBeCloseTo(abstandVon(c!, d!), 0);
    }
  });

  it("lets two kinds of ions take turns on a lattice", () => {
    const ionen = sorten([zahl("na", 12), zahl("cl", 12)], salz);
    const gitter = bild("gitter", ionen, salz, 0, 200);
    for (const a of gitter) {
      const nachbarn = gitter.filter((b) => b !== a && abstandVon(a, b) < 32);
      expect(nachbarn.length).toBeGreaterThanOrEqual(2);
      for (const b of nachbarn) expect(b.sorte).not.toBe(a.sorte);
    }
  });

  it("puts a 1 : 2 salt on a lattice too", () => {
    const ca: Art = { ...mol("ca", ["Ca", 0, 0]), ladung: 2 };
    const ionen = sorten([zahl("ca", 6), zahl("cl", 12)], [ca, cl]);
    expect(bild("gitter", ionen, [ca, cl], 0, 200).filter((t) => t.sorte === 0)).toHaveLength(6);
  });

  it("turns the O of water to a positive ion and an H to a negative one", () => {
    const loesung = [zahl("na", 2), zahl("cl", 2), zahl("wasser", 16)];
    const ionen = sorten(loesung, salz);
    const hoch = kastenhoehe([{ anordnung: "geloest", teilchen: loesung }], salz);
    const gebilde = bild("geloest", ionen, salz, 0, hoch);
    expect(gebilde).toHaveLength(20);
    drin(salz, gebilde, hoch);
    for (const ion of gebilde.filter((t) => salz[t.sorte]!.ladung)) {
      const huelle = gebilde
        .filter((t) => t.sorte === 2)
        .map((t) => atomkugeln(wasser, t))
        .filter((k) => Math.min(...k.map((each) => abstandVon(ion, each))) < 30);
      expect(huelle).toHaveLength(4);
      for (const kugeln of huelle) {
        const naechste = kugeln.toSorted((a, b) => abstandVon(ion, a) - abstandVon(ion, b))[0]!;
        expect(naechste.symbol).toBe(salz[ion.sorte]!.ladung! > 0 ? "O" : "H");
      }
    }
  });

  it("keeps water that finds no place at an ion", () => {
    const viele = sorten([zahl("na", 1), zahl("wasser", 12)], salz);
    expect(bild("geloest", viele, salz, 0, 400)).toHaveLength(13);
  });

  it("uses one box height for all scenes and gives the same picture for the same input", () => {
    expect(hoehe).toBeGreaterThanOrEqual(200);
    for (const { anordnung } of szenen)
      expect(bild(anordnung, liste, arten, 2, hoehe)).toEqual(bild(anordnung, liste, arten, 2, hoehe));
  });
});

describe("markenplatz", () => {
  const sulfat: Art = {
    id: "so4",
    ladung: -2,
    kugeln: [
      { symbol: "O", x: -23, y: 0 },
      { symbol: "O", x: 23, y: 0 },
      { symbol: "O", x: 0, y: 23 },
      { symbol: "O", x: 0, y: -23 },
      { symbol: "S", x: 0, y: 0 },
    ],
  };

  it("covers no ball of the particle, however it is turned", () => {
    for (let grad = 0; grad < 360; grad++) {
      const teilchen = { x: 150, y: 100, sorte: 0, winkel: (grad * Math.PI) / 180 };
      const atome = atomkugeln(sulfat, teilchen);
      const marke = markenplatz(sulfat, teilchen, atome, { breite: BREITE, hoehe: 200 });
      for (const k of atome)
        expect(Math.hypot(k.x - marke.x, k.y - marke.y)).toBeGreaterThanOrEqual(farbe(k.symbol).radius + MARKE);
    }
  });
});
