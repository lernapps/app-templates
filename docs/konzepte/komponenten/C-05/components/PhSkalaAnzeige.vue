<script setup lang="ts">
// C-05 pH-Skala. Zeigt nur, kein answer. Beschreibung: konzepte/C-05-ph-skala.md (Branch vorgaben).
// Farben und Haushaltsstoffe: src/data/, Belege in docs/quellen.md.
import { computed, ref, useId } from "vue";
import {
  LINKS,
  MAX,
  MIN,
  ZELLE,
  begrenze,
  bereich,
  farbe,
  fuelle,
  ionenSatz,
  lage,
  zahl,
  hex,
} from "./PhSkalaAnzeige.ts";

const props = defineProps<{
  indikatoren: {
    name: string;
    satz: string;
    farben: { ph: number; farbe: number; wort: string }[]; // farbe: 0xrrggbb
  }[];
  stoffe?: { name: string; von: number; bis: number; quelle: string; url: string }[];
  ionen?: boolean;
  wert?: number;
  texte: {
    regler: string;
    sauer: string;
    neutral: string;
    alkalisch: string;
    satz: string;
    ionenNeutral: string;
    ionenSauer: string;
    ionenAlkalisch: string;
    stoffe: string;
    punkt: string;
    spanne: string;
    quelle: string;
    dezimal: string;
  };
}>();

const ph = ref(begrenze(props.wert ?? 7));
const satzId = useId();
const stufen = Array.from({ length: MAX - MIN + 1 }, (_, i) => MIN + i);

// Höhen im viewBox-Raster
const BAND = 68;
const zahlenY = computed(() => props.indikatoren.length * BAND + 20);
const stoffY = computed(() => zahlenY.value + 56);
const hoehe = computed(() => stoffY.value + (props.stoffe?.length ?? 0) * 34);

const satz = computed(() =>
  [
    fuelle(props.texte.satz, { ph: ph.value, bereich: props.texte[bereich(ph.value)] }),
    ...props.indikatoren.map((i) => fuelle(i.satz, { farbe: farbe(i.farben, ph.value)?.wort ?? "" })),
  ].join(" "),
);

const marken = computed(() =>
  (props.stoffe ?? []).map((s) => {
    const links = lage(s.von);
    const rechts = lage(s.bis);
    const start = (links + rechts) / 2 < 180;
    const vorlage = s.von === s.bis ? props.texte.punkt : props.texte.spanne;
    const werte = fuelle(vorlage, {
      von: zahl(s.von, props.texte.dezimal),
      bis: zahl(s.bis, props.texte.dezimal),
    });
    return {
      ...s,
      werte,
      x: links - 4,
      breite: rechts - links + 8,
      textX: start ? links - 4 : rechts + 4,
      anker: start ? "start" : "end",
    };
  }),
);
</script>

<template>
  <div class="ph">
    <svg :viewBox="`0 0 360 ${hoehe}`" role="img" :aria-labelledby="satzId">
      <g v-for="(i, n) in indikatoren" :key="n">
        <text :x="LINKS" :y="n * BAND + 16">{{ i.name }}</text>
        <rect
          v-for="f in i.farben"
          :key="f.ph"
          class="zelle"
          :x="LINKS + f.ph * ZELLE"
          :y="n * BAND + 24"
          :width="ZELLE"
          height="34"
          :fill="hex(f.farbe)"
        />
        <rect class="wahl" :x="LINKS + ph * ZELLE" :y="n * BAND + 22" :width="ZELLE" height="38" rx="3" />
      </g>
      <text v-for="s in stufen" :key="s" :x="lage(s)" :y="zahlenY" text-anchor="middle" :class="{ aktiv: s === ph }">
        {{ s }}
      </text>
      <path
        class="klammer"
        :d="`M15 ${zahlenY + 8}v6h153v-6 M170 ${zahlenY + 8}v6h20v-6 M192 ${zahlenY + 8}v6h153v-6`"
      />
      <text x="91" :y="zahlenY + 32" text-anchor="middle">{{ texte.sauer }}</text>
      <text x="180" :y="zahlenY + 32" text-anchor="middle">{{ texte.neutral }}</text>
      <text x="268" :y="zahlenY + 32" text-anchor="middle">{{ texte.alkalisch }}</text>
      <g v-for="(m, n) in marken" :key="n">
        <text :x="m.textX" :y="stoffY + n * 34 + 12" :text-anchor="m.anker">{{ m.name }}</text>
        <rect class="marke" :x="m.x" :y="stoffY + n * 34 + 18" :width="m.breite" height="8" rx="4" />
      </g>
    </svg>

    <label class="regler">
      <span>{{ texte.regler }}</span>
      <input
        type="range"
        :min="MIN"
        :max="MAX"
        step="1"
        :value="ph"
        :aria-valuetext="`${ph}, ${texte[bereich(ph)]}`"
        @input="ph = begrenze(Number(($event.target as HTMLInputElement).value))"
      />
      <strong aria-hidden="true">{{ ph }}</strong>
    </label>

    <p :id="satzId" class="satz" aria-live="polite">{{ satz }}</p>
    <p v-if="ionen" class="ionen" aria-live="polite">{{ ionenSatz(ph, texte) }}</p>

    <template v-if="marken.length">
      <p class="titel">{{ texte.stoffe }}</p>
      <ul>
        <li v-for="(m, n) in marken" :key="n">
          {{ m.name }}: {{ m.werte }}. {{ texte.quelle }}:
          <a :href="m.url" target="_blank" rel="noopener noreferrer">{{ m.quelle }}</a>
        </li>
      </ul>
    </template>
  </div>
</template>

<style scoped>
.ph svg {
  display: block;
  width: 100%;
  max-width: 34rem;
  height: auto;
}
.ph text {
  fill: var(--page-text);
  font-size: 13px;
}
.ph text.aktiv {
  font-weight: 700;
  text-decoration: underline;
}
.zelle {
  stroke: var(--page-background);
}
.wahl {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 3;
}
.klammer {
  fill: none;
  stroke: var(--page-muted);
  stroke-width: 2;
}
.marke {
  fill: var(--page-muted);
}
.regler {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  max-width: 34rem;
}
.regler input {
  flex: 1 1 12rem;
  min-height: 44px;
  accent-color: var(--page-accent);
}
.titel {
  font-weight: 700;
}
</style>
