import { expect, test } from "vite-plus/test";
import {
  ablesungen,
  begrenzt,
  bildMasse,
  FUSS_UNTEN,
  masse,
  lampenText,
  schrittText,
  SKALA_OBEN,
  SKALA_UNTEN,
  skalaY,
  skalenstriche,
  zahl,
  type Schritt,
  type Texte,
} from "./VersuchAnzeige.ts";
import { zeichen } from "./VersuchZeichen.ts";

const texte: Texte = {
  bild: "Aufbau",
  ebene: "Stoff",
  schritt: "Schritt {n} von {m}:",
  zurueck: "Zurück",
  weiter: "Weiter",
  sicherheit: {},
  thermometer: "Thermometer: {t} °C",
  brennerAn: "Brenner an",
  brennerAus: "Brenner aus",
  lampeAn: "Lampe an",
  lampeAus: "Lampe aus",
  spanFlammt: "Der Span flammt",
  klar: "klar",
  trueb: "trüb",
  knall: "Plopp",
  waage: "Die Waage zeigt {m} g",
  offen: "Offen",
  ballonSchlaff: "Ballon schlaff",
  ballonPrall: "Ballon prall",
  stopfen: "Stopfen",
};
const schritt = (stand: Schritt["stand"], inhalt: Schritt["inhalt"] = {}): Schritt => ({ satz: "", inhalt, stand });

test("numbers are whole, with the minus sign U+2212", () => {
  expect(zahl(-10)).toBe("−10");
  expect(zahl(0)).toBe("0");
  expect(zahl(-0.4)).toBe("0");
  expect(zahl(77.6)).toBe("78");
});

test("the column stands within the scale and rises with the temperature", () => {
  expect(skalaY(-20)).toBe(SKALA_UNTEN);
  expect(skalaY(120)).toBe(SKALA_OBEN);
  expect(skalaY(-300)).toBe(SKALA_UNTEN);
  expect(skalaY(999)).toBe(SKALA_OBEN);
  expect(skalaY(100)).toBeLessThan(skalaY(0));
});

test("the scale names 0 and 100 and stays readable for wide ranges", () => {
  const zahlen = skalenstriche().flatMap((s) => (s.zahl === undefined ? [] : [s.zahl]));
  expect(zahlen).toEqual(["−20", "0", "20", "40", "60", "80", "100", "120"]);
  for (const skala of [
    { von: -20, bis: 40 },
    { von: 0, bis: 250 },
    { von: -200, bis: 900 },
  ]) {
    expect(skalenstriche(skala).length).toBeLessThanOrEqual(40);
  }
});

test("steps stay within their range and are counted from 1", () => {
  expect(begrenzt(-1, 4)).toBe(0);
  expect(begrenzt(4, 4)).toBe(3);
  expect(schrittText(texte.schritt, 1, 4)).toBe("Schritt 2 von 4:");
});

test("a screen reader reads each device that is there, and no other", () => {
  expect(
    ablesungen(["brenner", "thermometer"], schritt({ brenner: true, thermometer: -10, lampe: true }), texte),
  ).toEqual(["Thermometer: −10 °C", "Brenner an"]);
  expect(ablesungen(["leitfaehigkeit"], schritt({}), texte)).toEqual(["Lampe aus"]);
  expect(ablesungen(["glimmspan"], schritt({ span: "flammt" }), texte)).toEqual(["Der Span flammt"]);
  expect(ablesungen(["kalkwasser"], schritt({}, { trueb: true }), texte)).toEqual(["trüb"]);
  expect(ablesungen(["knallgas"], schritt({ knall: false }), texte)).toEqual([]);
  expect(ablesungen(["knallgas"], schritt({ knall: true }), texte)).toEqual(["Plopp"]);
  // a missing text leaves the device out, never "undefined"
  expect(ablesungen(["glimmspan"], schritt({ span: "glimmt" }), texte)).toEqual([]);
});

test("a screen reader reads the gas from the delivery tube, in German and English", () => {
  for (const [gas, klar] of [
    ["Gas", "klar"],
    ["Gas", "clear"],
  ] as const) {
    expect(ablesungen(["kalkwasser"], schritt({ gas: true }), { ...texte, gas, klar })).toEqual([gas, klar]);
    expect(ablesungen(["kalkwasser"], schritt({ gas: false }), { ...texte, gas, klar })).toEqual([klar]);
  }
});

test("the balance shows one decimal with the language's sign", () => {
  expect(masse(25)).toBe("25,0");
  expect(masse(25.44, ".")).toBe("25.4");
  expect(masse(-0.04)).toBe("0,0");
  expect(masse(-1.26)).toBe("−1,3");
});

test("a screen reader reads the balance and whether the vessel is open or closed", () => {
  const lies = (stand: Schritt["stand"], gefaess: "erlenmeyerkolben" | "reagenzglas" | "becherglas") =>
    ablesungen(["waage"], schritt(stand), texte, gefaess);
  expect(lies({ waage: 120 }, "erlenmeyerkolben")).toEqual(["Die Waage zeigt 120,0 g", "Offen"]);
  expect(lies({ waage: 120, ballon: "prall" }, "erlenmeyerkolben")).toEqual([
    "Die Waage zeigt 120,0 g",
    "Ballon prall",
  ]);
  expect(lies({ ballon: "schlaff" }, "reagenzglas")).toEqual(["Ballon schlaff"]);
  // a beaker takes no balloon, and only the flask is read as open
  expect(lies({ ballon: "prall" }, "becherglas")).toEqual([]);
  expect(lies({}, "reagenzglas")).toEqual([]);
});

test("a screen reader reads the stopper instead of the open flask", () => {
  const lies = (stand: Schritt["stand"], gefaess: "erlenmeyerkolben" | "reagenzglas" | "becherglas") =>
    ablesungen(["waage"], schritt(stand), texte, gefaess);
  expect(lies({ waage: 120, stopfen: true }, "erlenmeyerkolben")).toEqual(["Die Waage zeigt 120,0 g", "Stopfen"]);
  expect(lies({ stopfen: true }, "reagenzglas")).toEqual(["Stopfen"]);
  expect(lies({ stopfen: false }, "erlenmeyerkolben")).toEqual(["Offen"]);
  expect(lies({ stopfen: true }, "becherglas")).toEqual([]);
  expect(lies({ stopfen: true, ballon: "schlaff" }, "erlenmeyerkolben")).toEqual(["Ballon schlaff"]);
});

test("every safety sign has paths", () => {
  for (const z of Object.values(zeichen)) expect(z.pfade.length).toBeGreaterThan(0);
});

test("a weak glow has its own word, and counts as on without one", () => {
  expect(lampenText("schwach", { ...texte, lampeSchwach: "Lampe leuchtet schwach" })).toBe("Lampe leuchtet schwach");
  expect(lampenText("schwach", texte)).toBe("Lampe an");
  expect(lampenText(true, texte)).toBe("Lampe an");
  expect(lampenText(undefined, texte)).toBe("Lampe aus");
});

test("a screen reader reads the label of the sample first", () => {
  expect(ablesungen(["leitfaehigkeit"], schritt({}, { name: "Kochsalz" }), texte)).toEqual(["Kochsalz", "Lampe aus"]);
});

test("the label of the sample stands below the feet, in a drawing of the same height in every step", () => {
  const mit = bildMasse([schritt({}), schritt({ brenner: true }, { name: "Salz" })]);
  // 13 px text: at most 12.5 above and 4 below the baseline
  expect(mit.nameY - 12.5).toBeGreaterThan(FUSS_UNTEN);
  expect(mit.nameY + 4).toBeLessThanOrEqual(mit.hoehe);
  expect(bildMasse([schritt({})])).toEqual({ hoehe: 260, nameY: 257 });
});
