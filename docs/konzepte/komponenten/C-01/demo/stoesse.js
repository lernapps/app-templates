// TeilchenStoesse with the props a page would give, in German or, with ?lang=en, in English.
import { createApp, h } from "vue";
import TeilchenStoesse from "../../src/components/TeilchenStoesse.vue";

const lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "de";
document.documentElement.lang = lang;
const t = (de, en) => (lang === "en" ? en : de);

const props = {
  arten: [
    { name: t("Teilchen A", "particle A") },
    { name: t("Teilchen B", "particle B") },
    { name: t("Teilchen des neuen Stoffs", "particle of the new substance") },
  ],
  stufen: [
    { name: t("kalt", "cold"), tempo: 0.5 },
    { name: t("lauwarm", "lukewarm"), tempo: 1 },
    { name: t("warm", "warm"), tempo: 2 },
  ],
  texte: {
    ebene: t("Teilchen", "Particles"),
    regler: t("Temperatur", "Temperature"),
    starten: t("Start", "Start"),
    pause: "Pause",
    weiter: t("Weiter", "Continue"),
    neu: t("Zurücksetzen", "Reset"),
    sofort: t("Ohne Bewegung messen", "Measure without motion"),
    uhr: t("Stoppuhr: {t} s", "Stopwatch: {t} s"),
    stoesse: t("Zusammenstöße: {s}", "Collisions: {s}"),
    reagiert: t("Reagiert: {n} von {m} Paaren", "Reacted: {n} of {m} pairs"),
    bereit: t(
      "Stelle die Temperatur ein und starte die Messung.",
      "Set the temperature and start the measurement.",
    ),
    laeuft: t(
      "Die Teilchen fliegen und stoßen zusammen. Manche Stöße machen neue Teilchen.",
      "The particles fly and collide. Some collisions make new particles.",
    ),
    angehalten: t("Angehalten.", "Paused."),
    fertig: t(
      "Fertig. Temperatur {temperatur}: {n} Paare haben nach {t} s reagiert, bei {s} Zusammenstößen.",
      "Done. Temperature {temperatur}: {n} pairs reacted after {t} s, with {s} collisions.",
    ),
    messungen: t("Deine Messungen", "Your measurements"),
    messung: t("{temperatur}: {t} s, {j} Zusammenstöße je Sekunde", "{temperatur}: {t} s, {j} collisions per second"),
    dezimal: t(",", "."),
  },
};

createApp({ render: () => h(TeilchenStoesse, props) }).mount("#demo");
