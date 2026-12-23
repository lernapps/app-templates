// Instances of the three models with the props a page would give, in German or, with ?lang=en, in English.
import { createApp, h } from "vue";
import TeilchenAnzeige from "../../src/components/TeilchenAnzeige.vue";

const lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "de";
document.documentElement.lang = lang;
const t = (de, en) => (lang === "en" ? en : de);
const texte = {
  ebene: t("Teilchen", "Particles"),
  wahl: t("Zustand", "State"),
  pause: "Pause",
  weiter: t("Bewegen", "Move"),
};
const szene = (id, name, anordnung, satz, teilchen) => ({ id, name, anordnung, satz, teilchen });
const wasser = [{ art: "wasser", anzahl: 24 }];

const zustaende = {
  modell: "kugel",
  texte,
  arten: [{ id: "wasser", name: t("Wasser-Teilchen", "water particles") }],
  szenen: [
    szene(
      "fest",
      t("fest", "solid"),
      "fest",
      t(
        "Die Teilchen liegen eng und geordnet. Jedes bleibt an seinem Platz und schwingt ein wenig.",
        "The particles are close together and in order. Each stays in its place and swings a little.",
      ),
      wasser,
    ),
    szene(
      "fluessig",
      t("flüssig", "liquid"),
      "fluessig",
      t(
        "Die Teilchen liegen eng, aber ungeordnet. Sie gleiten aneinander vorbei.",
        "The particles are close together but not in order. They slide past each other.",
      ),
      wasser,
    ),
    szene(
      "gas",
      t("gasförmig", "gas"),
      "gas",
      t(
        "Die Teilchen sind weit voneinander entfernt. Sie fliegen frei durch den ganzen Raum. Dazwischen ist nichts.",
        "The particles are far apart. They fly freely through the whole space. There is nothing between them.",
      ),
      wasser,
    ),
  ],
};
const gemisch = [
  { art: "wasser", anzahl: 24 },
  { art: "tinte", anzahl: 6 },
];
const loesen = {
  modell: "kugel",
  texte: { ...texte, wahl: t("Zeitpunkt", "Time") },
  start: "danach",
  arten: [
    { id: "wasser", name: t("Wasser-Teilchen", "water particles") },
    { id: "tinte", name: t("Tinten-Teilchen", "ink particles") },
  ],
  szenen: [
    szene(
      "vorher",
      t("gerade getropft", "just dropped in"),
      "fluessig",
      t("Die Tinten-Teilchen liegen noch beieinander.", "The ink particles are still together."),
      gemisch,
    ),
    szene(
      "danach",
      t("später", "later"),
      "geloest",
      t("Die Teilchen haben sich von selbst verteilt.", "The particles have spread out on their own."),
      gemisch,
    ),
  ],
};

// model "atom": the same atoms before and after a reaction
const atom = (symbol, x = 0, y = 0) => ({ symbol, x, y });
const reaktion = {
  modell: "atom",
  texte: { ...texte, wahl: t("Zeitpunkt", "Time") },
  arten: [
    { id: "h2", name: t("Wasserstoff-Molekül", "hydrogen molecule"), kugeln: [atom("H", -9), atom("H", 9)] },
    { id: "o2", name: t("Sauerstoff-Molekül", "oxygen molecule"), kugeln: [atom("O", -11), atom("O", 11)] },
    {
      id: "h2o",
      name: t("Wasser-Molekül", "water molecule"),
      kugeln: [atom("H", -18, 13), atom("H", 18, 13), atom("O")],
    },
  ],
  szenen: [
    szene(
      "vorher",
      t("vor der Reaktion", "before the reaction"),
      "gas",
      t(
        "4 Wasserstoff-Moleküle und 2 Sauerstoff-Moleküle: zusammen 8 H-Atome und 4 O-Atome.",
        "4 hydrogen molecules and 2 oxygen molecules: 8 H atoms and 4 O atoms in total.",
      ),
      [
        { art: "h2", anzahl: 4 },
        { art: "o2", anzahl: 2 },
      ],
    ),
    szene(
      "nachher",
      t("nach der Reaktion", "after the reaction"),
      "gas",
      t(
        "4 Wasser-Moleküle: zusammen 8 H-Atome und 4 O-Atome. Die Atome sind neu verbunden.",
        "4 water molecules: 8 H atoms and 4 O atoms in total. The atoms are combined in a new way.",
      ),
      [{ art: "h2o", anzahl: 4 }],
    ),
  ],
};
// model "ion": a salt crystal and the same ions in water; sulfate shows the charge of a particle of several atoms
const ionen = [
  { id: "na", name: t("Natrium-Ion", "sodium ion"), ladung: 1, kugeln: [atom("Na")] },
  { id: "cl", name: t("Chlorid-Ion", "chloride ion"), ladung: -1, kugeln: [atom("Cl")] },
  {
    id: "h2o",
    name: t("Wasser-Molekül", "water molecule"),
    kugeln: [atom("H", -18, 13), atom("H", 18, 13), atom("O")],
  },
];
const salz = {
  modell: "ion",
  texte: { ...texte, wahl: t("Salz", "Salt") },
  arten: ionen,
  szenen: [
    szene(
      "kristall",
      t("Salzkristall", "salt crystal"),
      "gitter",
      t("Natrium-Ionen und Chlorid-Ionen wechseln sich ab.", "Sodium ions and chloride ions take turns."),
      [
        { art: "na", anzahl: 12 },
        { art: "cl", anzahl: 12 },
      ],
    ),
    szene(
      "loesung",
      t("in Wasser gelöst", "dissolved in water"),
      "geloest",
      t(
        "Wasser-Moleküle umhüllen jedes Ion. Zum Natrium-Ion zeigt ihr Sauerstoff-Atom, zum Chlorid-Ion ein Wasserstoff-Atom.",
        "Water molecules surround each ion. Their oxygen atom points to the sodium ion, a hydrogen atom to the chloride ion.",
      ),
      [
        { art: "na", anzahl: 2 },
        { art: "cl", anzahl: 2 },
        { art: "h2o", anzahl: 16 },
      ],
    ),
  ],
};
const sulfat = {
  modell: "ion",
  texte,
  arten: [
    { id: "mg", name: t("Magnesium-Ion", "magnesium ion"), ladung: 2, kugeln: [atom("Mg")] },
    {
      id: "so4",
      name: t("Sulfat-Ion", "sulfate ion"),
      ladung: -2,
      kugeln: [atom("O", -23), atom("O", 23), atom("O", 0, 23), atom("O", 0, -23), atom("S")],
    },
  ],
  szenen: [
    szene(
      "fluessig",
      t("Schmelze", "melt"),
      "fluessig",
      t("Die Ionen liegen eng, aber ungeordnet.", "The ions are close together but not in order."),
      [
        { art: "mg", anzahl: 3 },
        { art: "so4", anzahl: 3 },
      ],
    ),
  ],
};

createApp({
  render: () => [
    h("h1", t("Teilchen-Lupe", "Particle magnifier")),
    h("p", [h("a", { href: t("?lang=en", "?lang=de") }, t("English", "Deutsch"))]),
    h("p", t("Das Bild ist kein Maßstab.", "The picture is not to scale.")),
    h(TeilchenAnzeige, zustaende),
    h("hr"),
    h(TeilchenAnzeige, loesen),
    h("hr"),
    h(TeilchenAnzeige, reaktion),
    h("hr"),
    h(TeilchenAnzeige, salz),
    h("hr"),
    h(TeilchenAnzeige, sulfat),
  ],
}).mount("#demo");
