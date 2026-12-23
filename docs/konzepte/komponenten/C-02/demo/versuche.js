// The experiments of the demo, as the props of a block give them (texts in de and en). Also a source to copy from.
const t = (de, en) => ({ de, en });

export const texte = {
  bild: t(
    "Aufbau des Versuchs. Was man sieht, steht im Satz darunter.",
    "Set-up of the experiment. The sentence below says what you see.",
  ),
  ebene: t("Stoff", "Substance"),
  schritt: t("Schritt {n} von {m}:", "Step {n} of {m}:"),
  zurueck: t("Zurück", "Back"),
  weiter: t("Nächster Schritt", "Next step"),
  sicherheit: {
    schutzbrille: t("Schutzbrille tragen", "Wear safety goggles"),
    handschuhe: t("Schutzhandschuhe tragen", "Wear protective gloves"),
    abzug: t("Unter dem Abzug arbeiten", "Work in the fume cupboard"),
    ghs02: t("entzündbar", "flammable"),
    ghs03: t("brandfördernd", "oxidising"),
    ghs05: t("ätzend", "corrosive"),
    ghs07: t("reizend", "irritant"),
    ghs08: t("kann die Gesundheit schwer schädigen", "can seriously damage your health"),
  },
  thermometer: t("Thermometer: {t} °C", "Thermometer: {t} °C"),
  brennerAn: t("Brenner an", "Burner on"),
  brennerAus: t("Brenner aus", "Burner off"),
  lampeAn: t("Lampe an", "Lamp on"),
  lampeAus: t("Lampe aus", "Lamp off"),
  lampeSchwach: t("Lampe schwach", "Lamp dim"),
  spanGlimmt: t("Span glimmt", "Splint glows"),
  spanFlammt: t("Span flammt", "Splint flames"),
  spanAus: t("Span ist aus", "Splint is out"),
  kalkwasser: t("Kalkwasser", "Limewater"),
  gas: t("Gas", "Gas"),
  klar: t("Die Flüssigkeit ist klar", "The liquid is clear"),
  trueb: t("Die Flüssigkeit ist trüb", "The liquid is cloudy"),
  knall: t("Plopp!", "Pop!"),
  waage: t("Die Waage zeigt {m} g", "The balance shows {m} g"),
  dezimal: t(",", "."),
  offen: t("Der Kolben ist offen", "The flask is open"),
  ballonSchlaff: t("Der Ballon ist schlaff", "The balloon is limp"),
  ballonPrall: t("Der Ballon ist aufgeblasen", "The balloon is blown up"),
  stopfen: t("Ein Stopfen verschließt den Kolben", "A stopper closes the flask"),
};

const s = (de, en, inhalt, stand) => ({ satz: t(de, en), inhalt, stand });
const v = (id, de, en, gefaess, geraete, sicherheit, schritte) => ({
  id,
  titel: t(de, en),
  props: { gefaess, geraete, sicherheit, schritte, texte },
});
const eis = (inhalt, th, brenner) => [
  { fluessig: 0.7, farbe: "wasser", ...inhalt },
  { thermometer: th, brenner },
];

export const versuche = [
  v(
    "erhitzen",
    "Wasser erhitzen",
    "Heating water",
    "becherglas",
    ["brenner", "thermometer"],
    ["schutzbrille"],
    [
      s(
        "Im Becherglas ist Eis. Das Thermometer zeigt −10 °C.",
        "There is ice in the beaker. The thermometer shows −10 °C.",
        ...eis({ fluessig: 0.75, farbe: "farblos", eis: "viel" }, -10, false),
      ),
      s(
        "Der Brenner ist an. Das Eis schmilzt. Das Thermometer bleibt bei 0 °C stehen.",
        "The burner is on. The ice melts. The thermometer stays at 0 °C.",
        ...eis({ eis: "wenig" }, 0, true),
      ),
      s(
        "Alles ist flüssig. Das Thermometer steigt auf 50 °C.",
        "Everything is liquid. The thermometer rises to 50 °C.",
        ...eis({}, 50, true),
      ),
      s(
        "Im Wasser steigen große Blasen auf. Das Thermometer bleibt bei 100 °C stehen.",
        "Large bubbles rise in the water. The thermometer stays at 100 °C.",
        ...eis({ fluessig: 0.6, blasen: true }, 100, true),
      ),
    ],
  ),
  v(
    "leitet",
    "Leitet Salzwasser Strom?",
    "Does salt water conduct electricity?",
    "becherglas",
    ["leitfaehigkeit"],
    ["schutzbrille"],
    [
      s(
        "Beide Stäbe stecken in trockenem Salz. Die Lampe bleibt aus.",
        "Both rods are in dry salt. The lamp stays off.",
        { feststoff: "weiss" },
        { lampe: false },
      ),
      s(
        "Beide Stäbe stecken in reinem Wasser. Die Lampe bleibt aus.",
        "Both rods are in pure water. The lamp stays off.",
        { fluessig: 0.8, farbe: "wasser" },
        { lampe: false },
      ),
      s(
        "Das Salz ist nicht mehr zu sehen. Die Lampe leuchtet.",
        "You can no longer see the salt. The lamp lights up.",
        { fluessig: 0.82, farbe: "wasser" },
        { lampe: true },
      ),
      s(
        "In Wasser gerührter Gips: Die Lampe leuchtet schwach.",
        "Gypsum stirred into water: the lamp glows weakly.",
        { fluessig: 0.8, farbe: "wasser", feststoff: "weiss", name: t("Gips", "Gypsum") },
        { lampe: "schwach" },
      ),
    ],
  ),
  v(
    "glimmspan",
    "Glimmspanprobe",
    "Glowing splint test",
    "reagenzglas",
    ["glimmspan"],
    ["schutzbrille"],
    [
      s(
        "Der Holzspan glimmt. Er hängt über dem Reagenzglas.",
        "The wooden splint glows. It is above the test tube.",
        {},
        { span: "glimmt", spanOben: true },
      ),
      s(
        "Der Span ist im Reagenzglas. Er flammt hell auf.",
        "The splint is in the test tube. It bursts into flame.",
        {},
        { span: "flammt" },
      ),
    ],
  ),
  v(
    "kalkwasser",
    "Kalkwasserprobe",
    "Limewater test",
    "reagenzglas",
    ["kalkwasser"],
    ["schutzbrille", "handschuhe", "ghs05"],
    [
      s(
        "Im Reagenzglas ist klares Kalkwasser.",
        "There is clear limewater in the test tube.",
        { fluessig: 0.6 },
        { gas: false },
      ),
      s(
        "Gas strömt durch das Rohr. Blasen steigen auf. Das Kalkwasser wird trüb.",
        "Gas flows through the tube. Bubbles rise. The limewater turns cloudy.",
        { fluessig: 0.6, trueb: true },
        { gas: true },
      ),
      s(
        "Weißer Stoff liegt am Boden des Reagenzglases.",
        "A white substance lies at the bottom of the test tube.",
        { fluessig: 0.6, feststoff: "weiss" },
        { gas: false },
      ),
    ],
  ),
  v(
    "knallgas",
    "Knallgasprobe",
    "Squeaky pop test",
    "reagenzglas",
    ["brenner", "knallgas"],
    ["schutzbrille", "ghs02"],
    [
      s(
        "Das Reagenzglas mit dem Gas zeigt mit der Öffnung nach unten.",
        "The test tube with the gas points its mouth downwards.",
        {},
        { brenner: false },
      ),
      s(
        "Die Öffnung ist an der Flamme. Du hörst einen Knall.",
        "The mouth is at the flame. You hear a bang.",
        {},
        { brenner: true, knall: true },
      ),
    ],
  ),
  v("stahlwolle-offen", "Stahlwolle verbrennt: offen", "Burning steel wool: open", "erlenmeyerkolben", ["waage"], ["schutzbrille"], [
    s("Im offenen Kolben liegt graue Stahlwolle. Die Waage zeigt 120,0 g.", "Grey steel wool lies in the open flask. The balance shows 120.0 g.", { feststoff: "grau" }, { waage: 120 }),
    s("Die Stahlwolle glüht.", "The steel wool glows.", { feststoff: "grau", glut: true }, { waage: 120.2 }),
    s("Die Stahlwolle ist jetzt schwarz. Die Waage zeigt 120,4 g.", "The steel wool is now black. The balance shows 120.4 g.", { feststoff: "schwarz" }, { waage: 120.4 }),
  ]),
  v("stahlwolle-zu", "Stahlwolle verbrennt: geschlossen", "Burning steel wool: closed", "erlenmeyerkolben", ["waage"], ["schutzbrille"], [
    s("Ein Ballon verschließt den Kolben mit der Stahlwolle. Die Waage zeigt 121,5 g.", "A balloon closes the flask with the steel wool. The balance shows 121.5 g.", { feststoff: "grau" }, { waage: 121.5, ballon: "schlaff" }),
    s("Die Stahlwolle glüht. Der Ballon bläht sich auf.", "The steel wool glows. The balloon blows up.", { feststoff: "grau", glut: true }, { waage: 121.5, ballon: "prall" }),
    s("Die Stahlwolle glüht nicht mehr und ist schwarz. Die Waage zeigt wieder 121,5 g.", "The steel wool no longer glows and is black. The balance shows 121.5 g again.", { feststoff: "schwarz" }, { waage: 121.5, ballon: "schlaff" }),
  ]),
  v("stahlwolle-stopfen", "Stahlwolle verbrennt: mit Stopfen", "Burning steel wool: with a stopper", "erlenmeyerkolben", ["waage"], ["schutzbrille"], [
    s("Ein Stopfen verschließt den Kolben mit der Stahlwolle. Die Waage zeigt 135,0 g.", "A stopper closes the flask with the steel wool. The balance shows 135.0 g.", { feststoff: "grau" }, { waage: 135, stopfen: true }),
    s("Die Stahlwolle glüht. Der Stopfen bleibt im Kolben.", "The steel wool glows. The stopper stays in the flask.", { feststoff: "grau", glut: true }, { waage: 135, stopfen: true }),
    s("Die Stahlwolle glüht nicht mehr und ist schwarz. Die Waage zeigt 135,0 g.", "The steel wool no longer glows and is black. The balance shows 135.0 g.", { feststoff: "schwarz" }, { waage: 135, stopfen: true }),
  ]),
];
