<script setup lang="ts">
// G-02 Karte im Wandel (KarteAnzeige). Zuerst gebaut in lernapps/geschichte-griechenland (#503, Grundkarte Mittelmeer).
// Kopien nennen die Herkunft im Dateikopf. Erweiterung in lernapps/geschichte-neue-welten (#512): Gebiet-Feld meer. Die Komponente zeigt nur: Stände der Karte zum Umschalten, Gebiete mit
// Farbe, Muster und Namen, neue Gebiete mit dickem Rand, die Orte, darunter Satz und Legende. Ihre Logik steht in
// KarteAnzeige.ts.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId } from "vue";
import {
  SCHMAL,
  beschreibung,
  box,
  gebieteVon,
  landFuer,
  naechsterStand,
  neueGebiete,
  orteVon,
  schriftGroesse,
  standIndex,
  viewBox,
  type Grundkarte,
  type Stand,
} from "./KarteAnzeige.ts";

const props = defineProps<{
  /** Die Grundkarte, aus einer Datei in src/data/ (der erste Eintrag zählt). */
  grundkarte: {
    /** @verbatim */
    viewBox: string;
    west: number;
    nord: number;
    kx: number;
    ky: number;
    /** @verbatim */
    land: string;
    /** @verbatim */
    detail: string;
    detailWest: number;
    detailOst: number;
    detailSued: number;
    detailNord: number;
  }[];
  /** Alle Gebiete, die ein Stand zeigen kann. */
  gebiete: {
    /** @verbatim */
    id: string;
    name: string;
    /** @verbatim */
    kuerzel: string;
    muster: number;
    /** @verbatim */
    pfad: string;
    /** Erweiterung #512: auch auf dem Wasser zeichnen (Fahrten, Handelswege), nicht auf das Land beschneiden. */
    meer?: boolean;
    x: number;
    y: number;
  }[];
  /** Alle Orte, die ein Stand zeigen kann. */
  orte: {
    /** @verbatim */
    id: string;
    name: string;
    x: number;
    y: number;
  }[];
  /** Die Stände in zeitlicher Folge. */
  staende: {
    /** @verbatim */
    id: string;
    name: string;
    /** @verbatim */
    gebiete: string[];
    /** @verbatim */
    orte?: string[];
    satz: string;
    ausschnitt?: { west: number; ost: number; sued: number; nord: number };
  }[];
  /**
   * Der zuerst gezeigte Stand.
   * @verbatim
   */
  start?: string;
  /** Beschriftungen: der Name der Knopfgruppe, der Satz über neue Gebiete, die Wörter der Legende. */
  texte: {
    staende: string;
    gebiete: string;
    orte: string;
    neu: string;
    neuLegende: string;
    schmal: string;
    karte: string;
  };
}>();

const id = useId();
const karte = computed(() => props.grundkarte[0] as Grundkarte);
const index = ref(standIndex(props.staende, props.start));
const stand = computed(() => props.staende[index.value] as Stand);
const imStand = computed(() => gebieteVon(stand.value, props.gebiete));
const neu = computed(() => neueGebiete(props.staende, index.value));
const orteImStand = computed(() => orteVon(stand.value, props.orte));
const rahmen = computed(() => box(karte.value, stand.value.ausschnitt));
const sicht = computed(() => viewBox(karte.value, stand.value.ausschnitt));
const land = computed(() => landFuer(karte.value, stand.value.ausschnitt));
const satz = computed(() =>
  beschreibung(stand.value, imStand.value, neu.value, { neu: props.texte.neuLegende, gebiete: props.texte.gebiete }),
);

// Breite der Karte auf dem Bildschirm: Schrift bleibt gleich groß, schmal gibt Kürzel (nach dem Einhängen bekannt).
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
const schrift = computed(() => schriftGroesse(breite.value, rahmen.value.w));
const pm = computed(() => Math.round((rahmen.value.w / breite.value) * 1000) / 1000); // Karteneinheiten je Pixel
const strich = computed(() => Math.round((1.2 / (breite.value / rahmen.value.w)) * 100) / 100);

const knoepfe = ref<HTMLButtonElement[]>([]);
function waehle(i: number): void {
  index.value = i;
}
async function taste(e: KeyboardEvent): Promise<void> {
  const i = naechsterStand(index.value, e.key, props.staende.length);
  if (i === index.value) return;
  e.preventDefault();
  index.value = i;
  await nextTick();
  knoepfe.value[i]?.focus();
}
const ist = (g: { id: string }) => neu.value.includes(g.id);
</script>

<template>
  <figure ref="wurzel" class="karte-anzeige">
    <p v-if="staende.length === 1" class="karte-stand">{{ staende[0]?.name }}</p>
    <div v-else class="karte-staende" role="radiogroup" :aria-label="texte.staende">
      <button
        v-for="(s, i) in staende"
        :key="s.id"
        :ref="(el) => (knoepfe[i] = el as HTMLButtonElement)"
        type="button"
        role="radio"
        :aria-checked="i === index"
        :tabindex="i === index ? 0 : -1"
        :class="{ gewaehlt: i === index }"
        @click="waehle(i)"
        @keydown="taste"
      >
        {{ s.name }}
      </button>
    </div>
    <svg class="karte-bild" :viewBox="sicht" role="img" :aria-label="texte.karte + ' ' + satz">
      <defs>
        <pattern
          :id="`${id}-m1`"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          :patternTransform="`scale(${pm}) rotate(45)`"
        >
          <rect width="6" height="6" class="m1-grund" />
          <rect width="1.6" height="6" class="m1-strich" />
        </pattern>
        <pattern :id="`${id}-m2`" width="6" height="6" patternUnits="userSpaceOnUse" :patternTransform="`scale(${pm})`">
          <rect width="6" height="6" class="m2-grund" />
          <path d="M0 0H6M0 0V6" class="m2-linie" />
        </pattern>
        <pattern :id="`${id}-m3`" width="6" height="6" patternUnits="userSpaceOnUse" :patternTransform="`scale(${pm})`">
          <rect width="6" height="6" class="m3-grund" />
          <circle cx="3" cy="3" r="1.2" class="m3-punkt" />
        </pattern>
        <pattern :id="`${id}-m4`" width="6" height="6" patternUnits="userSpaceOnUse" :patternTransform="`scale(${pm})`">
          <rect width="6" height="6" class="m4-grund" />
          <rect width="6" height="1.6" class="m4-strich" />
        </pattern>
        <pattern :id="`${id}-m5`" width="6" height="6" patternUnits="userSpaceOnUse" :patternTransform="`scale(${pm})`">
          <rect width="6" height="6" class="m5-grund" />
          <rect width="1.6" height="6" class="m5-strich" />
        </pattern>
        <pattern
          :id="`${id}-m6`"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          :patternTransform="`scale(${pm}) rotate(-45)`"
        >
          <rect width="6" height="6" class="m6-grund" />
          <rect width="1.6" height="6" class="m6-strich" />
        </pattern>
        <clipPath :id="`${id}-land`"><path :d="land" /></clipPath>
      </defs>
      <rect class="meer" :x="rahmen.x - 5" :y="rahmen.y - 5" :width="rahmen.w + 10" :height="rahmen.h + 10" />
      <path class="land" :d="land" :style="{ strokeWidth: strich }" />
      <g :clip-path="`url(#${id}-land)`">
        <path
          v-for="g in imStand.filter((x) => !x.meer)"
          :key="g.id"
          :d="g.pfad"
          class="gebiet"
          :class="{ neu: ist(g) }"
          :style="{ fill: `url(#${id}-m${g.muster})`, strokeWidth: ist(g) ? strich * 3.2 : strich * 1.4 }"
        />
      </g>
      <!-- Erweiterung (#512): Wege und Gebiete mit meer: true liegen auch auf dem Wasser und werden nicht auf das Land beschnitten. -->
      <path
        v-for="g in imStand.filter((x) => x.meer)"
        :key="g.id"
        :d="g.pfad"
        class="gebiet"
        :class="{ neu: ist(g) }"
        :style="{ fill: `url(#${id}-m${g.muster})`, strokeWidth: ist(g) ? strich * 3.2 : strich * 1.4 }"
      />
      <g :style="{ fontSize: schrift + 'px' }" aria-hidden="true">
        <template v-for="g in imStand" :key="g.id">
          <g v-if="schmal" class="kuerzel">
            <circle :cx="g.x" :cy="g.y" :r="schrift * 0.85" />
            <text :x="g.x" :y="g.y" text-anchor="middle" dominant-baseline="central">{{ g.kuerzel }}</text>
          </g>
          <text v-else class="name" :x="g.x" :y="g.y" text-anchor="middle">{{ g.name }}</text>
        </template>
        <g v-for="o in orteImStand" :key="o.id" class="ort">
          <circle :cx="o.x" :cy="o.y" :r="schrift * 0.32" />
          <text v-if="!schmal" :x="o.x + schrift * 0.6" :y="o.y" dominant-baseline="central">{{ o.name }}</text>
        </g>
      </g>
    </svg>
    <figcaption class="karte-satz" aria-live="polite">{{ stand.satz }}</figcaption>
    <ul class="karte-legende">
      <li v-for="g in imStand" :key="g.id">
        <svg class="schild" :class="{ neu: ist(g) }" viewBox="0 0 28 16" aria-hidden="true">
          <rect x="1" y="1" width="26" height="14" :fill="`url(#${id}-m${g.muster})`" />
        </svg>
        <span v-if="schmal" class="kz">{{ g.kuerzel }}</span>
        {{ g.name }}<template v-if="ist(g)"> ({{ texte.neuLegende }})</template>
      </li>
    </ul>
    <p v-if="orteImStand.length" class="karte-orte">
      {{ texte.orte }} {{ orteImStand.map((o) => o.name).join(", ") }}.
    </p>
    <p v-if="schmal" class="karte-orte">{{ texte.schmal }}</p>
  </figure>
</template>

<style scoped>
.karte-anzeige {
  margin: 1rem 0;
  --k-meer: #cfe3f3;
  --k-land: #efe8d8;
  --k-kontur: #6b5b3e;
  --k-halo: #ffffff;
  --k-m1-g: #bfdbfe;
  --k-m1-s: #1d4ed8;
  --k-m2-g: #fecaca;
  --k-m2-s: #b91c1c;
  --k-m3-g: #bbf7d0;
  --k-m3-s: #15803d;
  --k-m4-g: #e9d5ff;
  --k-m4-s: #7e22ce;
  --k-m5-g: #fed7aa;
  --k-m5-s: #c2410c;
  --k-m6-g: #99f6e4;
  --k-m6-s: #0f766e;
}

@media (prefers-color-scheme: dark) {
  .karte-anzeige {
    --k-meer: #10263b;
    --k-land: #3a3326;
    --k-kontur: #c9b78f;
    --k-halo: #0f172a;
    --k-m1-g: #1e3a8a;
    --k-m1-s: #93c5fd;
    --k-m2-g: #7f1d1d;
    --k-m2-s: #fca5a5;
    --k-m3-g: #14532d;
    --k-m3-s: #86efac;
    --k-m4-g: #581c87;
    --k-m4-s: #d8b4fe;
    --k-m5-g: #7c2d12;
    --k-m5-s: #fdba74;
    --k-m6-g: #134e4a;
    --k-m6-s: #5eead4;
  }
}

.karte-stand {
  margin: 0 0 0.5rem;
  font-weight: 700;
}

.karte-staende {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.karte-staende button {
  min-height: 44px;
  padding: 0.25rem 0.9rem;
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  background: var(--page-surface);
  color: var(--page-text);
  font: inherit;
  cursor: pointer;
}

.karte-staende button.gewaehlt {
  border-color: var(--page-accent);
  box-shadow: inset 0 0 0 2px var(--page-accent);
  font-weight: 700;
}

.karte-staende button:focus-visible {
  outline: 3px solid var(--page-accent);
  outline-offset: 2px;
}

.karte-bild {
  display: block;
  width: 100%;
  height: auto;
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
}

.meer {
  fill: var(--k-meer);
}

.land {
  fill: var(--k-land);
  stroke: var(--k-kontur);
  stroke-linejoin: round;
}

.gebiet {
  stroke: var(--k-kontur);
}

.gebiet.neu {
  stroke: var(--page-text);
}

.m1-grund {
  fill: var(--k-m1-g);
}
.m1-strich {
  fill: var(--k-m1-s);
}
.m2-grund {
  fill: var(--k-m2-g);
}
.m2-linie {
  stroke: var(--k-m2-s);
  stroke-width: 1;
  fill: none;
}
.m3-grund {
  fill: var(--k-m3-g);
}
.m3-punkt {
  fill: var(--k-m3-s);
}
.m4-grund {
  fill: var(--k-m4-g);
}
.m4-strich {
  fill: var(--k-m4-s);
}
.m5-grund {
  fill: var(--k-m5-g);
}
.m5-strich {
  fill: var(--k-m5-s);
}
.m6-grund {
  fill: var(--k-m6-g);
}
.m6-strich {
  fill: var(--k-m6-s);
}

text {
  font-family: system-ui, sans-serif;
  fill: var(--page-text);
  paint-order: stroke;
  stroke: var(--k-halo);
  stroke-width: 0.35em;
  stroke-linejoin: round;
}

.name {
  font-weight: 700;
}

.kuerzel circle {
  fill: var(--page-background);
  stroke: var(--page-text);
  stroke-width: 0.12em;
}

.kuerzel text {
  stroke: none;
  font-weight: 700;
}

.ort circle {
  fill: var(--page-text);
  stroke: var(--k-halo);
  stroke-width: 0.12em;
}

.karte-satz {
  margin: 0.5rem 0;
  font-weight: 600;
}

.karte-legende {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.95rem;
}

.karte-legende li {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}

.schild {
  width: 1.75rem;
  height: 1rem;
  flex: none;
}

.schild rect {
  stroke: var(--k-kontur);
  stroke-width: 1.5;
}

.schild.neu rect {
  stroke: var(--page-text);
  stroke-width: 4;
}

.kz {
  display: inline-block;
  min-width: 1.4rem;
  border: 1px solid var(--page-text);
  border-radius: 50%;
  text-align: center;
  font-weight: 700;
}

.karte-orte {
  margin: 0.5rem 0 0;
  font-size: 0.95rem;
  color: var(--page-muted);
}
</style>
