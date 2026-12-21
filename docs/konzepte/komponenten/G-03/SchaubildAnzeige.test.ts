import { expect, test } from "vite-plus/test";
import {
  fehler,
  fuelle,
  lege,
  linie,
  randPunkt,
  saetze,
  SONNE_R,
  strahlen,
  schneidet,
  verbText,
  versaetze,
  type Kasten,
  type Pfeil,
  type Texte,
  type Verb,
} from "./SchaubildAnzeige.ts";

const kaesten: Kasten[] = [
  {
    id: "volk",
    art: "volk",
    platz: "unten",
    name: "Bürger",
    satzVon: "Die Bürger",
    satzNach: "die Bürger",
    mehrzahl: true,
  },
  { id: "rat", art: "versammlung", platz: "links", name: "Rat", satzVon: "Der Rat", satzNach: "den Rat" },
  { id: "rechts", art: "amt", platz: "rechts", name: "Amt", satzVon: "Das Amt", satzNach: "das Amt" },
  { id: "oben", art: "amt", platz: "oben", name: "Oben", satzVon: "Oben", satzNach: "oben" },
  { id: "mitte", art: "versammlung", platz: "mitte", name: "Mitte", satzVon: "Die Mitte", satzNach: "die Mitte" },
];
const verben: Verb[] = [
  { id: "waehlt", text: "wählt", mehr: "wählen" },
  { id: "kontrolliert", text: "kontrolliert" },
];
const texte: Texte = { satz: "{von} {verb} {nach}.", wegSatz: "{satz} (Nicht mehr seit {datum}.)", weg: "bis" };

test("Sätze: Nominativ vorn, Akkusativ hinten; verlorene Pfeile nennen das Datum", () => {
  const pfeile: Pfeil[] = [
    { von: "volk", nach: "rat", verb: "waehlt" },
    { von: "rat", nach: "volk", verb: "kontrolliert", weg: "1933" },
  ];
  expect(saetze(kaesten, pfeile, verben, texte)).toEqual([
    "Die Bürger wählen den Rat.",
    "Der Rat kontrolliert die Bürger. (Nicht mehr seit 1933.)",
  ]);
});

test("Sätze: ein Partikel steht hinter dem Objekt (Erweiterung #520)", () => {
  const v = [...verben, { id: "loest-auf", text: "löst", mehr: "lösen", partikel: "auf" }];
  expect(saetze(kaesten, [{ von: "volk", nach: "rat", verb: "loest-auf" }], v, texte)).toEqual([
    "Die Bürger lösen den Rat auf.",
  ]);
});

test("Fehler der Daten: fehlender Kasten, Verb ohne Text, zwei Kästen auf einem Platz", () => {
  expect(fehler(kaesten, [{ von: "volk", nach: "rat", verb: "waehlt" }], verben)).toEqual([]);
  expect(fehler(kaesten, [{ von: "volk", nach: "nix", verb: "waehlt" }], verben)[0]).toContain("Kasten fehlt");
  expect(fehler(kaesten, [{ von: "volk", nach: "rat", verb: "singt" }], verben)[0]).toContain("Verb singt");
  expect(
    fehler(
      [...kaesten, { id: "zwei", art: "volk", platz: "unten", name: "Zwei", satzVon: "Zwei", satzNach: "zwei" }],
      [],
      verben,
    ),
  ).toContain("zwei Kästen auf einem Platz");
});

test("feste Plätze: jeder Platz hat seine Stelle, zwei Kästen überdecken sich nicht", () => {
  const g = lege(kaesten);
  for (const a of g)
    for (const b of g) if (a.id < b.id) expect(Math.abs(a.x - b.x) >= a.w || Math.abs(a.y - b.y) >= a.h).toBe(true);
});

test("Form sonne: der Herrscher in der Mitte, die anderen im Kreis darum", () => {
  const k: Kasten[] = [
    { id: "k", art: "herrscher", platz: "mitte", name: "König", satzVon: "Der König", satzNach: "den König" },
    { id: "a", art: "amt", platz: "oben", name: "A", satzVon: "A", satzNach: "A" },
    { id: "b", art: "amt", platz: "links", name: "B", satzVon: "B", satzNach: "B" },
    { id: "c", art: "amt", platz: "rechts", name: "C", satzVon: "C", satzNach: "C" },
  ];
  const g = lege(k, "sonne");
  expect(g[0]?.x).toBe(380);
  expect(g[0]?.y).toBe(250);
  const abstand = g.slice(1).map((x) => Math.hypot((x.x - 380) / 295, (x.y - 250) / 200));
  for (const a of abstand) expect(a).toBeCloseTo(1, 5);
});

test("Form sonne: ein Strahl je Kasten außer dem Herrscher, er beginnt am Rand der Sonne", () => {
  const k: Kasten[] = [
    { id: "k", art: "herrscher", platz: "mitte", name: "König", satzVon: "Der König", satzNach: "den König" },
    { id: "a", art: "amt", platz: "oben", name: "A", satzVon: "A", satzNach: "A" },
    { id: "b", art: "amt", platz: "links", name: "B", satzVon: "B", satzNach: "B" },
  ];
  const s = strahlen(lege(k, "sonne"));
  expect(s.map((x) => x.id)).toEqual(["a", "b"]);
  for (const x of s) expect(Math.hypot(x.x1 - 380, x.y1 - 250)).toBeCloseTo(SONNE_R, 5);
  expect(strahlen(lege(k.slice(1), "sonne"))).toEqual([]);
});

test("ein Pfeil geht gerade, wenn nichts im Weg steht, und biegt aus, wenn ein Kasten im Weg steht", () => {
  const g = lege(kaesten);
  const von = g.find((k) => k.id === "volk")!;
  const rat = g.find((k) => k.id === "rat")!;
  const oben = g.find((k) => k.id === "oben")!;
  expect(linie(von, rat, g).kurve).toBe(false);
  expect(linie(von, oben, g).kurve).toBe(true);
});

test("Randpunkt liegt außerhalb des Kastens; die Strecke schneidet nur, was dazwischen liegt", () => {
  const g = lege(kaesten);
  const volk = g.find((k) => k.id === "volk")!;
  const [x, y] = randPunkt(volk, [310, 100]);
  expect(y).toBeLessThan(volk.y - volk.h / 2);
  expect(x).toBeCloseTo(310, 5);
  const mitte = g.find((k) => k.id === "mitte")!;
  expect(schneidet([310, 320], [310, 70], mitte)).toBe(true);
  expect(schneidet([100, 320], [100, 70], mitte)).toBe(false);
});

test("hin und zurück laufen nebeneinander, ein einzelner Pfeil ohne Versatz", () => {
  expect(
    versaetze([
      { von: "a", nach: "b", verb: "x" },
      { von: "b", nach: "a", verb: "y" },
      { von: "a", nach: "c", verb: "z" },
    ]),
  ).toEqual([-9, -9, 0]);
});

test("Verbtext und Vorlage", () => {
  expect(verbText(verben, "waehlt")).toBe("wählt");
  expect(verbText(verben, "waehlt", true)).toBe("wählen");
  expect(verbText(verben, "unbekannt")).toBe("unbekannt");
  expect(fuelle("{a} und {b}", { a: "x" })).toBe("x und {b}");
});

test("ein Verb mit Dativ nimmt satzDat des Ziels (Erweiterung für die Form sonne)", () => {
  const k: Kasten[] = [
    {
      id: "k",
      art: "herrscher",
      platz: "mitte",
      name: "König",
      satzVon: "Der König",
      satzNach: "den König",
      satzDat: "dem König",
    },
    { id: "v", art: "volk", platz: "oben", name: "Volk", satzVon: "Das Volk", satzNach: "das Volk" },
  ];
  const verben2: Verb[] = [{ id: "gehorcht", text: "gehorcht", mehr: "gehorchen", dativ: true }];
  const s = saetze(k, [{ von: "v", nach: "k", verb: "gehorcht" }], verben2, {
    satz: "{von} {verb} {nach}.",
    wegSatz: "",
    weg: "",
  });
  expect(s).toEqual(["Das Volk gehorcht dem König."]);
});
