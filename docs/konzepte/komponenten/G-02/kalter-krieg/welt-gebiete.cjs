// Erzeugt src/data/kk-welt-gebiete.yaml, kk-europa-gebiete.yaml und kk-orte.yaml (Länder als Gebiete für KarteAnzeige).
// Aufruf in einem leeren Ordner: npm i world-atlas@2.0.2 topojson-client@3 polygon-clipping yaml; node welt-gebiete.cjs
// Daten: Natural Earth (gemeinfrei) über world-atlas. Nicht Teil der App; keine Abhängigkeit des Repos.
const t = require("topojson-client");
const pc = require("polygon-clipping");
const YAML = require("yaml");
const fs = require("fs");
function feats(f) {
  const w = require(f);
  return t.feature(w, w.objects.countries).features;
}
const F110 = feats("world-atlas/countries-110m.json"),
  F50 = feats("world-atlas/countries-50m.json");
const proj = {
  welt: (lo, la) => [(lo + 180) * 2.7778, (84 - la) * 2.2],
  eu: (lo, la) => [(lo + 11) * 19.6, (60 - la) * 29.0],
};
function polys(f, name, opt = {}) {
  const x = f.find((a) => a.properties.name === name);
  if (!x) throw new Error("no " + name);
  let g = x.geometry;
  let ps = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  if (opt.minLon !== undefined) ps = ps.filter((p) => p[0].every((c) => c[0] >= opt.minLon));
  if (opt.maxLon !== undefined) ps = ps.filter((p) => p[0].every((c) => c[0] <= opt.maxLon));
  return ps;
}
const DDR = [
  [
    [10.9, 54.2],
    [10.85, 53.7],
    [10.65, 53.35],
    [10.95, 53.0],
    [11.1, 52.8],
    [10.95, 52.45],
    [10.85, 52.1],
    [10.6, 51.95],
    [10.65, 51.65],
    [10.3, 51.5],
    [10.0, 51.4],
    [9.95, 51.0],
    [10.15, 50.7],
    [10.25, 50.45],
    [10.1, 50.3],
    [10.5, 50.3],
    [11.05, 50.2],
    [11.4, 50.35],
    [11.9, 50.4],
    [12.2, 50.2],
    [15, 50.2],
    [15, 56],
    [10.9, 56],
    [10.9, 54.2],
  ],
];
function clipBox(ps, [w, s, e, n], keep = true) {
  const box = [
    [
      [w, s],
      [e, s],
      [e, n],
      [w, n],
      [w, s],
    ],
  ];
  return keep ? pc.intersection(ps, box) : pc.difference(ps, box);
}
function path(mp, pr, minD = 1.7) {
  let d = "";
  for (const poly of mp) {
    for (const ring of poly) {
      const wrap = Math.max(...ring.map((c) => c[0])) - Math.min(...ring.map((c) => c[0])) > 180;
      let pts = ring.map((c) => pr(wrap && c[0] < 0 ? c[0] + 360 : c[0], c[1]));
      let o = [pts[0]];
      for (let i = 1; i < pts.length - 1; i++) {
        const l = o[o.length - 1];
        if (Math.hypot(pts[i][0] - l[0], pts[i][1] - l[1]) >= minD) o.push(pts[i]);
      }
      if (o.length < 3) continue;
      d += "M" + o.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z";
    }
  }
  return d;
}
const R = (a) => a.map((x) => x);
function get(F, names, opt) {
  let ps = [];
  for (const n of names) {
    const o = (opt && opt[n]) || {};
    ps = ps.concat(polys(F, n, o));
  }
  return ps;
}
const SOV = [
  "Russia",
  "Ukraine",
  "Belarus",
  "Moldova",
  "Lithuania",
  "Latvia",
  "Estonia",
  "Georgia",
  "Armenia",
  "Azerbaijan",
  "Kazakhstan",
  "Uzbekistan",
  "Turkmenistan",
  "Tajikistan",
  "Kyrgyzstan",
];
const OSTE = ["Poland", "Czechia", "Slovakia", "Hungary", "Romania", "Bulgaria"];
const de = () => pc.intersection(polys(F110, "Germany"), DDR);
const brd = () => pc.difference(polys(F110, "Germany"), DDR);
const NATO49 = [
  "United States of America",
  "Canada",
  "Iceland",
  "Norway",
  "Denmark",
  "Greenland",
  "Netherlands",
  "Belgium",
  "Luxembourg",
  "France",
  "United Kingdom",
  "Portugal",
  "Italy",
];
const o110 = { France: { minLon: -20 } };
const G = [];
function add(id, de_, en, muster, kz, mp, lo, la, pr = "welt", extra = {}) {
  const [x, y] = proj[pr](lo, la);
  G.push({
    id,
    name: { de: de_, en },
    kuerzel: kz,
    muster,
    pfad: path(mp, proj[pr]),
    x: +x.toFixed(1),
    y: +y.toFixed(1),
    ...extra,
  });
}
// WELT Blöcke
add("nato-49", "NATO", "NATO", 1, "N", get(F110, NATO49, o110), -100, 46);
add("nato-52", "NATO seit 1952", "NATO since 1952", 1, "N", get(F110, ["Greece", "Turkey"]), 30, 33);
add("nato-55", "NATO seit 1955 (BRD)", "NATO since 1955 (West Germany)", 1, "N", brd(), -12, 47);
add("nato-82", "NATO seit 1982", "NATO since 1982", 1, "N", get(F110, ["Spain"]), -4, 40);
const OST = () => [].concat(get(F110, SOV.concat(OSTE)), de());
add("ost-49", "Sowjetischer Machtbereich", "Soviet sphere of influence", 2, "S", OST(), 85, 62);
add("wp-55", "Warschauer Pakt", "Warsaw Pact", 2, "W", OST(), 85, 62);
add(
  "komm-49",
  "Kommunistisch, nicht im Pakt",
  "Communist, not in the Pact",
  5,
  "K",
  get(F110, ["China", "Mongolia"]),
  103,
  35,
);
const NV = () => clipBox(polys(F110, "Vietnam"), [100, 17, 115, 25]);
const SV = () => clipBox(polys(F110, "Vietnam"), [100, 5, 115, 17]);
add(
  "komm-62",
  "Weitere kommunistische Staaten",
  "More communist-ruled states",
  5,
  "K",
  [].concat(get(F110, ["Cuba", "North Korea"]), NV()),
  -70,
  15,
);
// Kuba-Seite
add("k-usa", "USA", "USA", 1, "US", get(F110, ["United States of America"]), -98, 39, "welt");
add("k-kuba", "Kuba", "Cuba", 5, "K", get(F110, ["Cuba"]), -79, 21.5);
add("k-udssr", "Sowjetunion", "Soviet Union", 2, "S", get(F110, SOV), 60, 60);
add(
  "k-raketen-nato",
  "Türkei und Italien (US-Raketen)",
  "Turkey and Italy (US missiles)",
  1,
  "T",
  get(F110, ["Turkey", "Italy"]),
  30,
  39,
);
// Reichweite 2000 km um Havanna als Polygon (meer)
function circle(lo, la, km, n = 72) {
  const r = km / 6371,
    p = [];
  for (let i = 0; i <= n; i++) {
    const b = (2 * Math.PI * i) / n;
    const l1 = (la * Math.PI) / 180,
      o1 = (lo * Math.PI) / 180;
    const l2 = Math.asin(Math.sin(l1) * Math.cos(r) + Math.cos(l1) * Math.sin(r) * Math.cos(b));
    const o2 = o1 + Math.atan2(Math.sin(b) * Math.sin(r) * Math.cos(l1), Math.cos(r) - Math.sin(l1) * Math.sin(l2));
    p.push([(o2 * 180) / Math.PI, (l2 * 180) / Math.PI]);
  }
  return [[p]];
}
add(
  "k-reichweite",
  "Reichweite der Raketen auf Kuba (rund 2000 km)",
  "Range of the missiles on Cuba (about 2,000 km)",
  6,
  "R",
  circle(-82.4, 23.1, 2000),
  -82.4,
  12,
  "welt",
  { meer: true },
);
// Stellvertreter
add("s-nordkorea", "Nordkorea", "North Korea", 2, "NK", get(F110, ["North Korea"]), 127, 40);
add("s-suedkorea", "Südkorea", "South Korea", 1, "SK", get(F110, ["South Korea"]), 128, 36);
add("s-china", "China", "China", 5, "C", get(F110, ["China"]), 105, 35);
add("s-vietnam-nord", "Nordvietnam", "North Vietnam", 2, "NV", NV(), 105.5, 21);
add("s-vietnam-sued", "Südvietnam", "South Vietnam", 1, "SV", SV(), 107.5, 12);
add("s-afghanistan", "Afghanistan", "Afghanistan", 3, "A", get(F110, ["Afghanistan"]), 66, 34);
add("s-udssr", "Sowjetunion", "Soviet Union", 2, "S", get(F110, SOV), 60, 57);
add("g-indien", "Indien", "India", 3, "IN", get(F110, ["India"]), 78, 22);
add("g-china", "China", "China", 5, "CN", get(F110, ["China"]), 103, 35);
add("g-bangladesch", "Bangladesch", "Bangladesh", 6, "BD", get(F110, ["Bangladesh"]), 90, 24.5);
add("g-deutschland", "Deutschland", "Germany", 1, "DE", get(F110, ["Germany"]), 10, 51);
// Entkolonialisierung: Wellen
const W60 = [
  "Philippines",
  "Vietnam",
  "Malaysia",
  "Cyprus",
  "N. Cyprus",
  "S. Sudan",
  "Somaliland",
  "Sri Lanka",
  "Myanmar",
  "India",
  "Pakistan",
  "Bangladesh",
  "Indonesia",
  "Syria",
  "Lebanon",
  "Jordan",
  "Israel",
  "Cambodia",
  "Laos",
  "Libya",
  "Sudan",
  "Morocco",
  "Tunisia",
  "Ghana",
  "Guinea",
  "Cameroon",
  "Togo",
  "Madagascar",
  "Dem. Rep. Congo",
  "Somalia",
  "Benin",
  "Niger",
  "Burkina Faso",
  "Côte d'Ivoire",
  "Chad",
  "Central African Rep.",
  "Congo",
  "Gabon",
  "Nigeria",
  "Mali",
  "Senegal",
  "Mauritania",
];
const W75 = [
  "Fiji",
  "Sierra Leone",
  "Tanzania",
  "Algeria",
  "Uganda",
  "Rwanda",
  "Burundi",
  "Kenya",
  "Malawi",
  "Zambia",
  "Gambia",
  "Botswana",
  "Lesotho",
  "Eq. Guinea",
  "eSwatini",
  "Guinea-Bissau",
  "Angola",
  "Mozambique",
  "Papua New Guinea",
  "Kuwait",
  "Qatar",
  "United Arab Emirates",
];
const W90 = ["Zimbabwe", "Namibia", "Djibouti", "Brunei", "Vanuatu", "Solomon Is.", "Oman"];
// Oman nie Kolonie -> raus
W90.splice(W90.indexOf("Oman"), 1);
const w = (a) => get(F110, a);
[
  [60, W60, 15, 5],
  [75, W75, 15, 0],
  [90, W90, 20, -15],
].forEach(([k, a, lo, la]) => {
  add(`w${k}-kol`, "Noch Kolonie", "Still a colony", 5, "K", w(a), lo, la);
  add(
    `w${k}-frei`,
    `Unabhängig bis ${k == 60 ? 1960 : k == 75 ? 1975 : 1990}`,
    `Independent by ${k == 60 ? 1960 : k == 75 ? 1975 : 1990}`,
    k == 60 ? 3 : k == 75 ? 6 : 4,
    "U",
    w(a),
    lo,
    la,
  );
});
fs.writeFileSync(
  "welt.yaml",
  "# Gebiete der Weltkarten (Kalter Krieg, Entkolonialisierung)\n# Länder: Natural Earth 1:110m (gemeinfrei) über world-atlas 2.0.2, Projektion der Grundkarte Welt. Erzeugt für lernapps/geschichte-kalter-krieg.\n# Grenzen vereinfacht; die innerdeutsche Grenze ist grob von Hand gezogen, Reichweite als Kreis um Havanna.\n" +
    YAML.stringify(G, { lineWidth: 0 }),
);
console.log("welt", G.length, fs.statSync("welt.yaml").size);
// EUROPA 50m
const E = [];
function adde(id, de_, en, muster, kz, names, lo, la, opt) {
  const mp = [].concat(...names.map((n) => (n === "DDR" ? [] : polys(F50, n, (opt && opt[n]) || {}))));
  E.push({
    id,
    name: { de: de_, en },
    kuerzel: kz,
    muster,
    pfad: path(clipBox(mp, [-12, 34, 41, 61]), proj.eu, 0.7),
    x: +proj.eu(lo, la)[0].toFixed(1),
    y: +proj.eu(lo, la)[1].toFixed(1),
  });
}
const o50 = {
  France: { minLon: -10 },
  Portugal: { minLon: -12 },
  Spain: { minLon: -12 },
  Netherlands: { minLon: -5 },
  Norway: { minLon: -12 },
  Denmark: { minLon: -12 },
};
const EU = [
  [
    "eu-57",
    "Gründungsstaaten",
    "Founding states",
    1,
    "G",
    ["Germany", "France", "Italy", "Belgium", "Netherlands", "Luxembourg"],
    8,
    49,
  ],
  [
    "eu-73",
    "Beitritt 1973 (Dänemark, Irland)",
    "Joined 1973 (Denmark, Ireland)",
    2,
    "B",
    ["Denmark", "Ireland"],
    -8,
    53.5,
  ],
  ["eu-uk", "Vereinigtes Königreich (1973–2020)", "United Kingdom (1973–2020)", 5, "UK", ["United Kingdom"], -2, 54],
  [
    "eu-81",
    "Beitritt 1981 und 1986 (Griechenland, Spanien, Portugal)",
    "Joined 1981 and 1986 (Greece, Spain, Portugal)",
    3,
    "C",
    ["Greece", "Spain", "Portugal"],
    -3.5,
    40,
  ],
  [
    "eu-95",
    "Beitritt 1995 (Österreich, Finnland, Schweden)",
    "Joined 1995 (Austria, Finland, Sweden)",
    4,
    "D",
    ["Austria", "Finland", "Sweden"],
    16,
    62,
  ],
  [
    "eu-04",
    "Beitritt 2004 und 2007 (Osteuropa, Zypern)",
    "Joined 2004 and 2007 (Eastern Europe, Cyprus)",
    6,
    "E",
    [
      "Poland",
      "Czechia",
      "Slovakia",
      "Hungary",
      "Slovenia",
      "Estonia",
      "Latvia",
      "Lithuania",
      "Cyprus",
      "Romania",
      "Bulgaria",
    ],
    20,
    51.5,
  ],
  ["eu-13", "Beitritt 2013 (Kroatien)", "Joined 2013 (Croatia)", 1, "F", ["Croatia"], 16, 45.3],
];
EU.forEach(([id, d, e, m, k, n, lo, la]) => adde(id, d, e, m, k, n, lo, la, o50));
// Deutschland ganz in eu-57 (50m)
fs.writeFileSync(
  "europa.yaml",
  "# Gebiete der Europakarte (europäische Einigung)\n# Länder: Natural Earth 1:50m (gemeinfrei) über world-atlas 2.0.2, Projektion der Grundkarte Europa. Erzeugt für lernapps/geschichte-kalter-krieg.\n" +
    YAML.stringify(E, { lineWidth: 0 }),
);
console.log("eu", E.length, fs.statSync("europa.yaml").size);
// Orte
const O = [];
function o(id, d, e, lo, la, pr = "welt") {
  const [x, y] = proj[pr](lo, la);
  O.push({ id, name: { de: d, en: e }, x: +x.toFixed(1), y: +y.toFixed(1) });
}
o("washington", "Washington", "Washington", -77, 38.9);
o("havanna", "Havanna", "Havana", -82.4, 23.1);
o("moskau", "Moskau", "Moscow", 37.6, 55.8);
o("izmir", "Izmir", "Izmir", 27.1, 38.4);
o("seoul", "Seoul", "Seoul", 127, 37.6);
o("pjoengjang", "Pjöngjang", "Pyongyang", 125.7, 39);
o("hanoi", "Hanoi", "Hanoi", 105.8, 21);
o("saigon", "Saigon", "Saigon", 106.7, 10.8);
o("kabul", "Kabul", "Kabul", 69.2, 34.5);
o("berlin", "Berlin", "Berlin", 13.4, 52.5);
o("new-york", "New York", "New York", -74, 40.7);
o("dhaka", "Dhaka", "Dhaka", 90.4, 23.8);
o("accra", "Accra", "Accra", -0.2, 5.6);
o("algier", "Algier", "Algiers", 3.1, 36.7);
o("delhi", "Delhi", "Delhi", 77.2, 28.6);
o("jakarta", "Jakarta", "Jakarta", 106.8, -6.2);
// Globalisierung T-Shirt
o("baumwolle", "Baumwollfeld in Indien", "Cotton field in India", 75, 21);
o("spinnerei", "Spinnerei in China", "Spinning mill in China", 121, 31);
o("naeherei", "Näherei in Bangladesch", "Sewing factory in Bangladesh", 90.4, 23.8);
o("hafen-chittagong", "Hafen Chittagong", "Port of Chittagong", 91.8, 22.3);
o("hamburg", "Hamburg", "Hamburg", 10, 53.5);
fs.writeFileSync("orte.yaml", "# Orte der Weltkarten\n" + YAML.stringify(O, { lineWidth: 0 }));
const OE = [];
