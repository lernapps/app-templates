// The demo of VersuchAnzeige: the experiments of versuche.js, one after the other, in the language of ?lang=de|en.
import { createApp, h } from "vue";
import VersuchAnzeige from "../../src/components/VersuchAnzeige.vue";
import { versuche } from "./versuche.js";

const lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "de";
document.documentElement.lang = lang;

/** What the explainer's build does: each text { de, en } in the page's language. */
const inLanguage = (value) => {
  if (Array.isArray(value)) return value.map(inLanguage);
  if (typeof value !== "object" || value === null) return value;
  if ("de" in value) return value[lang];
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, inLanguage(item)]));
};

createApp({
  render: () =>
    versuche.map((v) =>
      h("section", { id: v.id }, [h("h2", inLanguage(v.titel)), h(VersuchAnzeige, inLanguage(v.props))]),
    ),
}).mount("#demo");
