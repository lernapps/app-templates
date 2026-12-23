<script setup lang="ts">
// C-03 Periodensystem. Herkunft: lernapps/anorganische-chemie (PeriodicTable.vue), Spezifikation C-03.
// Zeigt nur (kein `answer`). Schnittstelle: Props unten; Texte je Sprache; `nojs` am Block beschreibt das Bild.
import { computed, ref } from "vue";
import {
  ARTFARBEN,
  EN_FARBEN,
  HAUPTGRUPPEN,
  OHNE_WERT,
  TASTEN,
  TEXT,
  artName,
  enFarbe,
  feldwert,
  listenwert,
  satz,
  sichtbar,
  spalten,
  ziel,
  type Sicht,
  type Taste,
} from "./PeriodensystemAnzeige.ts";

type Element = {
  symbol: string;
  name: string;
  nummer: number;
  periode: number;
  gruppe: number;
  masse?: number;
  en?: number;
  art: string;
};

const props = defineProps<{
  elemente: Element[];
  sichten: ("art" | "masse" | "en")[];
  nebengruppen?: "aus" | "zuschaltbar" | "an";
  /** @verbatim the symbol of the element chosen first */
  auswahl?: string;
  texte: {
    tafel: string;
    hinweis: string;
    nummer: string;
    periode: string;
    hauptgruppe: string;
    nebengruppe: string;
    ohne: string;
    komma: string;
    metall: string;
    nichtmetall: string;
    grenzfall: string;
    unbekannt: string;
    sichtFrage?: string;
    sichtArt?: string;
    sichtMasse?: string;
    sichtEn?: string;
    gruppenFrage?: string;
    nurHaupt?: string;
    mitNeben?: string;
    waehlen?: string;
    masseName?: string;
    enName?: string;
    enKlein?: string;
    enGross?: string;
    keinWert?: string;
  };
}>();

const modus = computed(() => props.nebengruppen ?? "zuschaltbar");
const sicht = ref<Sicht>(props.sichten[0] ?? "art");
const alle = ref(modus.value === "an");
const gewaehlt = ref<string | undefined>(props.auswahl);
const felder = new Map<string, HTMLButtonElement>();

const gruppen = computed(() => spalten(alle.value));
const gezeigt = computed(() => sichtbar(props.elemente, alle.value));
const alleElemente = computed(() => sichtbar(props.elemente, modus.value !== "aus"));
const element = computed(() => props.elemente.find((e) => e.symbol === gewaehlt.value));
const tabZiel = computed(() =>
  gezeigt.value.some((e) => e.symbol === gewaehlt.value) ? gewaehlt.value : gezeigt.value[0]?.symbol,
);
const hatUnbekannte = computed(() => gezeigt.value.some((e) => e.art === "unbekannt"));
const sichtNamen = computed(() => ({
  art: props.texte.sichtArt,
  masse: props.texte.sichtMasse,
  en: props.texte.sichtEn,
}));
const sichtWahl = computed(() => props.sichten.map((wert) => ({ wert, name: sichtNamen.value[wert] })));
const gruppenWahl = computed(() => [
  { wert: false, name: props.texte.nurHaupt },
  { wert: true, name: props.texte.mitNeben },
]);
const legende = computed(() => {
  const t = props.texte;
  if (sicht.value === "en")
    return [
      { name: t.enKlein, farbe: EN_FARBEN[0], klasse: "" },
      { name: t.enGross, farbe: EN_FARBEN[3], klasse: "" },
      { name: t.keinWert, farbe: OHNE_WERT, klasse: "" },
    ];
  const arten = ["metall", "nichtmetall", "grenzfall", ...(hatUnbekannte.value ? ["unbekannt"] : [])];
  return arten.map((art) => ({ name: artName(art, t), farbe: ARTFARBEN[art], klasse: `ps-${art}` }));
});

function merke(symbol: string, knopf: unknown) {
  if (knopf instanceof HTMLButtonElement) felder.set(symbol, knopf);
  else felder.delete(symbol);
}

const farbe = (e: Element) => (sicht.value === "en" ? enFarbe(e.en) : ARTFARBEN[e.art]);

// Teil des Namens eines Felds nach dem sichtbaren Text (axe label-content-name-mismatch).
const name = (e: Element) => `${e.name}, ${artName(e.art, props.texte)}`;

function taste(event: KeyboardEvent, von: Element) {
  if (!TASTEN.includes(event.key)) return;
  event.preventDefault();
  const nach = ziel(gezeigt.value, von, event.key as Taste);
  gewaehlt.value = nach.symbol;
  felder.get(nach.symbol)?.focus();
}

// Radiogruppen: Pfeiltasten wählen den Nachbarn und setzen den Fokus dorthin.
function radioTaste(event: KeyboardEvent, index: number, anzahl: number, setze: (index: number) => void) {
  const schritt = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  if (schritt === undefined) return;
  event.preventDefault();
  const neu = (index + schritt + anzahl) % anzahl;
  setze(neu);
  const gruppe = (event.currentTarget as HTMLElement).parentElement;
  (gruppe?.children[neu] as HTMLElement | undefined)?.focus();
}

const setzeSicht = (index: number) => (sicht.value = props.sichten[index] ?? sicht.value);
const setzeGruppen = (index: number) => (alle.value = index === 1);
</script>

<template>
  <div class="ps">
    <div v-if="sichten.length > 1" class="ps-block">
      <span class="ps-frage">{{ texte.sichtFrage }}</span>
      <div class="ps-wahl" role="radiogroup" :aria-label="texte.sichtFrage">
        <button
          v-for="(wahl, index) in sichtWahl"
          :key="wahl.wert"
          type="button"
          role="radio"
          class="ps-radio"
          :aria-checked="sicht === wahl.wert"
          :tabindex="sicht === wahl.wert ? 0 : -1"
          @click="sicht = wahl.wert"
          @keydown="radioTaste($event, index, sichtWahl.length, setzeSicht)"
        >
          {{ wahl.name }}
        </button>
      </div>
    </div>
    <div v-if="modus === 'zuschaltbar'" class="ps-block">
      <span class="ps-frage">{{ texte.gruppenFrage }}</span>
      <div class="ps-wahl" role="radiogroup" :aria-label="texte.gruppenFrage">
        <button
          v-for="(wahl, index) in gruppenWahl"
          :key="index"
          type="button"
          role="radio"
          class="ps-radio"
          :aria-checked="alle === wahl.wert"
          :tabindex="alle === wahl.wert ? 0 : -1"
          @click="alle = wahl.wert"
          @keydown="radioTaste($event, index, 2, setzeGruppen)"
        >
          {{ wahl.name }}
        </button>
      </div>
    </div>
    <label v-if="alle" class="ps-liste">
      <span class="ps-frage">{{ texte.waehlen }}</span>
      <select :value="gewaehlt ?? ''" @change="gewaehlt = ($event.target as HTMLSelectElement).value || undefined">
        <option value="">–</option>
        <option v-for="e in alleElemente" :key="e.symbol" :value="e.symbol">{{ e.name }} ({{ e.symbol }})</option>
      </select>
    </label>
    <div
      class="ps-tafel"
      :class="{ 'ps-alle': alle }"
      role="group"
      :aria-label="texte.tafel"
      :style="{ gridTemplateColumns: `repeat(${gruppen.length}, minmax(0, 1fr))` }"
    >
      <div
        v-for="(gruppe, index) in gruppen"
        :key="gruppe"
        class="ps-kopf"
        aria-hidden="true"
        :style="{ gridArea: `1 / ${index + 1}` }"
      >
        <b v-if="HAUPTGRUPPEN[gruppe]">{{ HAUPTGRUPPEN[gruppe] }}</b>
        <span>{{ gruppe }}</span>
      </div>
      <button
        v-for="e in gezeigt"
        :key="e.symbol"
        :ref="(knopf) => merke(e.symbol, knopf)"
        type="button"
        class="ps-feld"
        :class="sicht === 'en' ? '' : `ps-${e.art}`"
        :style="{ gridArea: `${e.periode + 1} / ${gruppen.indexOf(e.gruppe) + 1}`, background: farbe(e), color: TEXT }"
        :aria-pressed="gewaehlt === e.symbol"
        :tabindex="tabZiel === e.symbol ? 0 : -1"
        @click="gewaehlt = e.symbol"
        @keydown="taste($event, e)"
      >
        {{ e.symbol }} <small>{{ feldwert(e, sicht, texte.komma) }}</small>
        <span class="ps-versteckt">, {{ name(e) }}</span>
      </button>
    </div>
    <ul class="ps-legende">
      <li
        v-for="eintrag in legende"
        :key="eintrag.farbe"
        :class="eintrag.klasse"
        :style="{ background: eintrag.farbe }"
      >
        {{ eintrag.name }}
      </li>
    </ul>
    <p class="ps-satz" aria-live="polite">
      <template v-if="element">
        <strong>{{ element.name }} ({{ element.symbol }})</strong>: {{ satz(element, sichten, texte) }}
      </template>
      <template v-else>{{ texte.hinweis }}</template>
    </p>
    <!-- Narrow screens only: the cells have no room for values, so this list says them. -->
    <ul v-if="alle || sicht !== 'art'" class="ps-werte" :aria-label="sichtNamen[sicht] ?? texte.tafel">
      <li v-for="e in gezeigt" :key="e.symbol">
        <strong>{{ e.symbol }}</strong> {{ e.name }}: {{ listenwert(e, sicht, texte) }}
      </li>
    </ul>
  </div>
</template>

<style>
.ps {
  display: grid;
  gap: 0.5rem;
}
.ps-frage {
  display: block;
  font-size: 0.875rem;
  color: var(--page-muted);
}
.ps-wahl {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.ps-radio,
.ps-liste select {
  min-height: 2.75rem;
  padding: 0.25rem 0.75rem;
  border: 2px solid var(--page-accent);
  border-radius: 0.4rem;
  background: var(--page-background);
  color: var(--page-accent);
  font: inherit;
  font-size: 0.9375rem;
  cursor: pointer;
}
.ps-radio[aria-checked="true"] {
  background: var(--page-accent);
  color: var(--page-on-accent);
}
.ps-radio[aria-checked="true"]::before {
  content: "➜ ";
  content: "➜ " / "";
}
.ps-liste {
  display: none;
}
.ps-liste select {
  width: 100%;
}
.ps-tafel {
  display: grid;
  gap: 2px;
}
.ps-versteckt {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
.ps-kopf {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  font-size: 0.6875rem;
  line-height: 1.2;
  color: var(--page-muted);
}
.ps-feld {
  position: relative;
  min-width: 0;
  min-height: 2.75rem;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--page-border);
  border-radius: 3px;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  line-height: 1.1;
  cursor: pointer;
}
.ps-feld small {
  display: block;
  font-size: 0.6rem;
  font-weight: 400;
}
.ps-feld.ps-nichtmetall,
.ps-legende .ps-nichtmetall {
  border-style: dashed;
  border-width: 2px;
}
.ps-feld.ps-grenzfall,
.ps-legende .ps-grenzfall {
  border-style: double;
  border-width: 4px;
}
.ps-feld[aria-pressed="true"] {
  z-index: 1;
  outline: 3px solid var(--page-text);
  outline-offset: 0;
}
.ps-radio:focus-visible,
.ps-feld:focus-visible,
.ps-liste select:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
.ps-legende {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.85rem;
}
.ps-legende li {
  padding: 0.1rem 0.5rem;
  border: 1px solid var(--page-border);
  border-radius: 3px;
  color: #111111;
}
.ps-satz {
  min-height: 3.2em;
  margin: 0;
}
.ps-werte {
  display: none;
}
@media (max-width: 44rem) {
  /* No room for values in the cells: visually hidden (still part of the name), the list says them. */
  .ps-feld small {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
  .ps-werte {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(8.5rem, 1fr));
    gap: 0.25rem 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: 0.875rem;
    overflow-wrap: anywhere;
  }
  /* 18 columns: about 15px each. Thin gaps and borders, so that both letters of a symbol fit. */
  .ps-tafel.ps-alle {
    gap: 1px;
  }
  .ps-alle .ps-feld {
    min-height: 1.875rem;
    border-width: 1px;
    font-size: 0.5rem;
    letter-spacing: -0.04em;
    white-space: nowrap;
  }
  .ps-alle .ps-kopf {
    font-size: 0.5rem;
  }
  /* A double border needs 3px: dotted instead, in the map and in its legend. */
  .ps-alle .ps-feld.ps-grenzfall,
  .ps-alle ~ .ps-legende .ps-grenzfall {
    border-style: dotted;
    border-width: 1px;
  }
  .ps-liste {
    display: block;
  }
}
</style>
