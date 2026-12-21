<script setup lang="ts">
// G-03 Schaubild: Wer bestimmt? (SchaubildAnzeige). Zuerst gebaut in lernapps/geschichte-griechenland (#503, attische
// Demokratie). Kopien nennen die Herkunft im Dateikopf. Die Komponente zeigt nur: Kästen für Volk, Ämter, Versammlungen
// und Herrscher auf festen Plätzen, Pfeile mit einem Verb, darunter die Pfeile als Sätze. Ihre Logik steht in
// SchaubildAnzeige.ts. Auf schmalen Bildschirmen stehen die Kästen untereinander und die Sätze tragen die Pfeile.
import { computed, onBeforeUnmount, onMounted, ref, useId } from "vue";
import {
  BREITE,
  HOEHE,
  REIHENFOLGE,
  SCHMAL,
  SONNE_BREITE,
  SONNE_HOEHE,
  SONNE_R,
  lege,
  linie,
  saetze,
  strahlen,
  verbText,
  versatzUndAnteil,
} from "./SchaubildAnzeige.ts";

const props = defineProps<{
  /** Die Kästen: Art (volk, amt, versammlung oder herrscher), fester Platz, Name, eine Zeile Erklärung. */
  kaesten: {
    /** @verbatim */
    id: string;
    /** @verbatim */
    art: "volk" | "amt" | "versammlung" | "herrscher";
    /** @verbatim */
    platz: "oben" | "links" | "rechts" | "mitte" | "unten" | "unten-links" | "unten-rechts";
    name: string;
    zeile?: string;
    satzVon: string;
    satzNach: string;
    satzDat?: string;
    mehrzahl?: boolean;
  }[];
  /** Die Pfeile von einem Kasten zum anderen mit der Kennung eines Verbs; weg ist das Datum des Verlusts. */
  pfeile: {
    /** @verbatim */
    von: string;
    /** @verbatim */
    nach: string;
    /** @verbatim */
    verb: string;
    weg?: string;
  }[];
  /** Standard: feste Plätze. Sonne: der Herrscher in der Mitte, alle anderen im Kreis. */
  form?: "standard" | "sonne";
  /** Die Wörter der Verben, nach Kennung. */
  verben: {
    /** @verbatim */
    id: string;
    text: string;
    mehr?: string;
    dativ?: boolean;
    partikel?: string;
  }[];
  /** Die Satzvorlagen und die Namen der Kastenarten für die Legende. */
  texte: {
    satz: string;
    wegSatz: string;
    weg: string;
    titel: string;
    liste: string;
    volk: string;
    amt: string;
    versammlung: string;
    herrscher: string;
  };
}>();

const id = useId();
const gelegt = computed(() => lege(props.kaesten, props.form ?? "standard"));
const reihe = computed(() => {
  const nach = (p: string) => REIHENFOLGE.indexOf(p as (typeof REIHENFOLGE)[number]);
  return [...props.kaesten].sort((a, b) => nach(a.platz) - nach(b.platz));
});
const sonne = computed(() => props.form === "sonne" && gelegt.value.some((k) => k.art === "herrscher"));
const strahlenListe = computed(() => (sonne.value ? strahlen(gelegt.value) : []));
const mitteKasten = computed(() => gelegt.value.find((k) => k.art === "herrscher"));
const versatz = computed(() => versatzUndAnteil(props.pfeile));
const linien = computed(() =>
  props.pfeile.map((p, i) => {
    const von = gelegt.value.find((k) => k.id === p.von);
    const nach = gelegt.value.find((k) => k.id === p.nach);
    return von && nach
      ? { p, l: linie(von, nach, gelegt.value, versatz.value[i]?.versatz ?? 0, versatz.value[i]?.anteil ?? 0.5) }
      : undefined;
  }),
);
const saetzeListe = computed(() => saetze(props.kaesten, props.pfeile, props.verben, props.texte));
const arten = computed(() => {
  const vorhanden = new Set(props.kaesten.map((k) => k.art));
  return (["volk", "amt", "versammlung", "herrscher"] as const).filter((a) => vorhanden.has(a));
});

const breite = ref(640);
const wurzel = ref<HTMLElement | null>(null);
let beobachter: { observe(el: Element): void; disconnect(): void } | undefined;
onMounted(() => {
  const messen = () => {
    if (wurzel.value && wurzel.value.clientWidth > 0) breite.value = wurzel.value.clientWidth;
  };
  messen();
  if (typeof ResizeObserver !== "undefined" && wurzel.value) {
    beobachter = new ResizeObserver(messen);
    beobachter.observe(wurzel.value);
  }
});
onBeforeUnmount(() => beobachter?.disconnect());
const schmal = computed(() => breite.value < SCHMAL);
// Schrift mindestens 13 Pixel auf dem Bildschirm
const schrift = computed(() =>
  Math.max(14, Math.round((13 / (breite.value / (sonne.value ? SONNE_BREITE : BREITE))) * 10) / 10),
);
const klein = computed(() => Math.max(12, schrift.value - 2));
</script>

<template>
  <figure ref="wurzel" class="schaubild-anzeige">
    <figcaption class="schaubild-titel">{{ texte.titel }}</figcaption>
    <svg
      v-if="!schmal"
      class="schaubild-bild"
      :viewBox="`0 0 ${sonne ? SONNE_BREITE : BREITE} ${sonne ? SONNE_HOEHE : HOEHE}`"
      role="img"
      :aria-labelledby="`${id}-liste`"
    >
      <defs>
        <marker
          :id="`${id}-spitze`"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M0,0 L10,5 L0,10 Z" class="spitze" />
        </marker>
      </defs>
      <g v-if="sonne && mitteKasten" class="sonne" aria-hidden="true">
        <line v-for="s in strahlenListe" :key="s.id" class="strahl" :x1="s.x1" :y1="s.y1" :x2="s.x2" :y2="s.y2" />
        <circle class="scheibe" :cx="mitteKasten.x" :cy="mitteKasten.y" :r="SONNE_R" />
      </g>
      <g v-for="k in gelegt" :key="k.id" class="kasten" :class="k.art">
        <rect
          v-if="k.art === 'herrscher'"
          class="aussen"
          :x="k.x - k.w / 2 - 5"
          :y="k.y - k.h / 2 - 5"
          :width="k.w + 10"
          :height="k.h + 10"
          rx="10"
        />
        <rect :x="k.x - k.w / 2" :y="k.y - k.h / 2" :width="k.w" :height="k.h" rx="8" />
        <text
          class="titel"
          :x="k.x"
          :y="k.y - (k.zeile ? 4 : -5)"
          text-anchor="middle"
          :style="{ fontSize: Math.min(schrift, 17) + 'px' }"
        >
          {{ k.name }}
        </text>
        <text
          v-if="k.zeile"
          class="klein"
          :x="k.x"
          :y="k.y + 16"
          text-anchor="middle"
          :style="{ fontSize: Math.min(klein, 14) + 'px' }"
        >
          {{ k.zeile }}
        </text>
      </g>
      <template v-for="(e, i) in linien" :key="i">
        <g v-if="e" class="pfeil" :class="{ weg: !!e.p.weg }">
          <path :d="e.l.d" :marker-end="`url(#${id}-spitze)`" />
          <text :x="e.l.lx" :y="e.l.ly" text-anchor="middle" :style="{ fontSize: Math.min(klein, 14) + 'px' }">
            {{ verbText(verben, e.p.verb) }}
            <tspan v-if="e.p.weg">({{ texte.weg }} {{ e.p.weg }})</tspan>
          </text>
        </g>
      </template>
    </svg>
    <ul v-else class="schaubild-karten" role="list">
      <li v-for="k in reihe" :key="k.id" class="karte" :class="k.art">
        <strong>{{ k.name }}</strong>
        <span v-if="k.zeile">{{ k.zeile }}</span>
      </li>
    </ul>
    <ul class="schaubild-arten" aria-hidden="true">
      <li v-for="a in arten" :key="a" :class="a"><i></i>{{ texte[a] }}</li>
    </ul>
    <p class="schaubild-liste-titel">{{ texte.liste }}</p>
    <ul :id="`${id}-liste`" class="schaubild-liste">
      <li v-for="(s, i) in saetzeListe" :key="i" :class="{ weg: !!pfeile[i]?.weg }">{{ s }}</li>
    </ul>
  </figure>
</template>

<style scoped>
.schaubild-anzeige {
  margin: 1rem 0;
  --s-volk: #15803d;
  --s-volk-bg: #dcfce7;
  --s-amt: #1d4ed8;
  --s-amt-bg: #dbeafe;
  --s-versammlung: #c2410c;
  --s-versammlung-bg: #ffedd5;
  --s-herrscher: #7e22ce;
  --s-herrscher-bg: #f3e8ff;
}

@media (prefers-color-scheme: dark) {
  .schaubild-anzeige {
    --s-volk: #86efac;
    --s-volk-bg: #14532d;
    --s-amt: #93c5fd;
    --s-amt-bg: #1e3a8a;
    --s-versammlung: #fdba74;
    --s-versammlung-bg: #7c2d12;
    --s-herrscher: #d8b4fe;
    --s-herrscher-bg: #581c87;
  }
}

.schaubild-titel {
  margin-bottom: 0.4rem;
  font-weight: 700;
}

.schaubild-bild {
  display: block;
  width: 100%;
  height: auto;
  border: 1px solid var(--page-border-soft);
  border-radius: 0.4rem;
  background: var(--page-surface);
}

.sonne .strahl {
  stroke: var(--s-herrscher);
  stroke-width: 5;
  stroke-linecap: round;
  stroke-dasharray: 1 9;
  opacity: 0.85;
}

.sonne .scheibe {
  fill: var(--s-herrscher-bg);
  stroke: var(--s-herrscher);
  stroke-width: 2;
  stroke-dasharray: 4 4;
}

.kasten rect {
  stroke-width: 3;
  fill: var(--page-background);
  stroke: var(--page-text);
}

.kasten.volk rect {
  fill: var(--s-volk-bg);
  stroke: var(--s-volk);
}

.kasten.amt rect {
  fill: var(--s-amt-bg);
  stroke: var(--s-amt);
}

.kasten.versammlung rect {
  fill: var(--s-versammlung-bg);
  stroke: var(--s-versammlung);
  stroke-dasharray: 8 4;
}

.kasten.herrscher rect {
  fill: var(--s-herrscher-bg);
  stroke: var(--s-herrscher);
}

.kasten.herrscher rect.aussen {
  fill: none;
  stroke-width: 2;
}

.kasten text {
  fill: var(--page-text);
  font-family: system-ui, sans-serif;
}

.kasten .titel {
  font-weight: 700;
}

.pfeil path {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 2.5;
}

.pfeil text {
  fill: var(--page-text);
  font:
    600 13px system-ui,
    sans-serif;
  paint-order: stroke;
  stroke: var(--page-surface);
  stroke-width: 4px;
  stroke-linejoin: round;
}

.spitze {
  fill: var(--page-text);
}

.pfeil.weg path {
  stroke-dasharray: 3 5;
  opacity: 0.6;
}

.pfeil.weg text {
  text-decoration: line-through;
}

.schaubild-karten {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.karte {
  display: flex;
  flex-direction: column;
  padding: 0.5rem 0.75rem;
  border: 3px solid var(--page-text);
  border-radius: 0.5rem;
}

.karte span {
  font-size: 0.95rem;
}

.karte.volk {
  border-color: var(--s-volk);
  background: var(--s-volk-bg);
}

.karte.amt {
  border-color: var(--s-amt);
  background: var(--s-amt-bg);
}

.karte.versammlung {
  border-color: var(--s-versammlung);
  border-style: dashed;
  background: var(--s-versammlung-bg);
}

.karte.herrscher {
  border-color: var(--s-herrscher);
  border-style: double;
  border-width: 6px;
  background: var(--s-herrscher-bg);
}

.schaubild-arten {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.25rem;
  margin: 0.5rem 0 0;
  padding: 0;
  list-style: none;
  font-size: 0.95rem;
}

.schaubild-arten li {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}

.schaubild-arten i {
  display: inline-block;
  width: 1.6rem;
  height: 0.9rem;
  border: 3px solid var(--page-text);
  border-radius: 0.25rem;
}

.schaubild-arten .volk i {
  border-color: var(--s-volk);
  background: var(--s-volk-bg);
}

.schaubild-arten .amt i {
  border-color: var(--s-amt);
  background: var(--s-amt-bg);
}

.schaubild-arten .versammlung i {
  border-color: var(--s-versammlung);
  border-style: dashed;
  background: var(--s-versammlung-bg);
}

.schaubild-arten .herrscher i {
  border-color: var(--s-herrscher);
  border-style: double;
  background: var(--s-herrscher-bg);
}

.schaubild-liste-titel {
  margin: 0.75rem 0 0.25rem;
  font-weight: 600;
}

.schaubild-liste {
  margin: 0;
  padding-left: 1.25rem;
}

.schaubild-liste .weg {
  color: var(--page-muted);
  text-decoration: line-through;
}
</style>
