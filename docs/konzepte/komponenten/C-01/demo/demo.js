// Two instances with the props a page would give, in German or, with ?lang=en, in English.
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

createApp({
  render: () => [
    h("h1", t("Teilchen-Lupe", "Particle magnifier")),
    h("p", [h("a", { href: t("?lang=en", "?lang=de") }, t("English", "Deutsch"))]),
    h("p", t("Das Bild ist kein Maßstab.", "The picture is not to scale.")),
    h(TeilchenAnzeige, zustaende),
    h("hr"),
    h(TeilchenAnzeige, loesen),
  ],
}).mount("#demo");
