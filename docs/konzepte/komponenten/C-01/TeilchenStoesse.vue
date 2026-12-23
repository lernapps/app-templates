<script setup lang="ts">
// C-01 Teilchen-Lupe with collisions: balls of A and B hit each other; some hits make product. The learner sets the
// temperature and a stopwatch measures how long the reaction takes. Warmer balls are faster, not bigger. The model is
// in TeilchenStoesse.ts. Nothing moves before the learner starts it. All texts come from the props.
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useId } from "vue";
import { HEIGHT, RADIUS, WIDTH } from "./TeilchenAnzeige.ts";
import { anfang, einsetzen, fertig, sekunden, weiter, zahl } from "./TeilchenStoesse.ts";

defineOptions({ nojs: "caption" });

const props = defineProps<{
  /** Exactly three: A, B and the product (blue; orange with dot; green with cross). */
  arten: { name: string }[];
  /** The steps of the temperature control, cold first. `tempo`: how fast the balls are, e.g. 0.5, 1, 2. */
  stufen: { name: string; tempo: number }[];
  /** Balls of A, and of B, at most 20. Default 10. */
  anzahl?: number;
  /** The stopwatch stops after this many pairs have reacted. Default 6. */
  ziel?: number;
  texte: {
    /** The level mark, "Teilchen". */
    ebene: string;
    /** The name of the temperature control. */
    regler: string;
    starten: string;
    pause: string;
    weiter: string;
    neu: string;
    /** The button that shows the result without motion. */
    sofort: string;
    /** With {t}: the stopwatch. */
    uhr: string;
    /** With {s}: the number of hits. */
    stoesse: string;
    /** With {n} and {m}: pairs that have reacted. */
    reagiert: string;
    /** The sentence before the start. */
    bereit: string;
    laeuft: string;
    angehalten: string;
    /** With {temperatur}, {t}, {s}, {n}. */
    fertig: string;
    /** The heading of the list of results. */
    messungen: string;
    /** With {temperatur}, {t}, {j}: hits per second. */
    messung: string;
    /** The decimal sign: "," or ".". */
    dezimal: string;
  };
}>();

const TAKT = 50;
const id = useId();
const stufe = ref(0);
const tempo = computed(() => props.stufen[stufe.value]!.tempo);
const lauf = shallowRef(anfang(props.anzahl, props.ziel));
const teile = shallowRef(lauf.value.teile.map((each) => ({ ...each })));
const stand = ref({ t: 0, stoesse: 0, paare: 0 });
const blitze = shallowRef<{ x: number; y: number }[]>([]);
const zustand = ref<"bereit" | "laeuft" | "angehalten" | "fertig">("bereit");
const messungen = ref<({ t: number; je: number } | undefined)[]>([]);

let uhr: ReturnType<typeof setInterval> | undefined;
let zeit = 0;
let ruhe: MediaQueryList | undefined;

function zeigen(): void {
  const l = lauf.value;
  teile.value = l.teile.map((each) => ({ ...each }));
  stand.value = { t: sekunden(l, tempo.value), stoesse: l.stoesse, paare: l.paare };
  blitze.value = ruhe?.matches || zustand.value !== "laeuft" ? [] : [...l.blitze];
}
function halten(): void {
  clearInterval(uhr);
  uhr = undefined;
}
function beenden(): void {
  halten();
  zustand.value = "fertig";
  const t = sekunden(lauf.value, tempo.value);
  messungen.value[stufe.value] = { t, je: lauf.value.stoesse / t };
}
function takt(): void {
  zeit += (TAKT / 1000) * tempo.value;
  weiter(lauf.value, zeit);
  if (fertig(lauf.value)) beenden();
  zeigen();
}
function starten(): void {
  halten();
  uhr = setInterval(takt, TAKT);
  zustand.value = "laeuft";
}
function knopf(): void {
  if (zustand.value === "fertig") return;
  if (zustand.value !== "laeuft") return starten();
  halten();
  zustand.value = "angehalten";
  zeigen();
}
function neu(): void {
  halten();
  lauf.value = anfang(props.anzahl, props.ziel);
  zeit = 0;
  zustand.value = "bereit";
  zeigen();
}
function sofort(): void {
  halten();
  weiter(lauf.value, 1000);
  if (fertig(lauf.value)) beenden();
  zeigen();
}
/** Another temperature starts a new measurement; a running one goes on running, so the new speed is seen at once. */
function stellen(event: Event): void {
  const lief = zustand.value === "laeuft";
  stufe.value = Number((event.target as HTMLInputElement).value);
  neu();
  if (lief) starten();
}

onMounted(() => (ruhe = window.matchMedia("(prefers-reduced-motion: reduce)")));
onBeforeUnmount(halten);

const uhrText = computed(() => einsetzen(props.texte.uhr, { t: zahl(stand.value.t, props.texte.dezimal) }));
const stoesseText = computed(() => einsetzen(props.texte.stoesse, { s: stand.value.stoesse }));
const reagiertText = computed(() => einsetzen(props.texte.reagiert, { n: stand.value.paare, m: lauf.value.ziel }));
const satz = computed(() =>
  zustand.value === "fertig"
    ? einsetzen(props.texte.fertig, {
        temperatur: props.stufen[stufe.value]!.name,
        t: zahl(stand.value.t, props.texte.dezimal),
        s: stand.value.stoesse,
        n: stand.value.paare,
      })
    : props.texte[zustand.value],
);
const liste = computed(() =>
  props.stufen.flatMap((each, i) => {
    const m = messungen.value[i];
    if (!m) return [];
    const werte = {
      temperatur: each.name,
      t: zahl(m.t, props.texte.dezimal),
      j: zahl(m.je, props.texte.dezimal),
    };
    return [einsetzen(props.texte.messung, werte)];
  }),
);
const beschreibung = computed(
  () => `${props.texte.ebene}: ${props.arten.map((each) => each.name).join(", ")}. ${reagiertText.value}`,
);
const hauptknopf = computed(() =>
  zustand.value === "laeuft"
    ? props.texte.pause
    : zustand.value === "angehalten"
      ? props.texte.weiter
      : props.texte.starten,
);
</script>

<template>
  <div class="stoesse">
    <p class="stoesse-kopf">
      <span class="stoesse-ebene">{{ texte.ebene }}</span>
    </p>
    <svg :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" role="img" :aria-label="beschreibung">
      <rect class="stoesse-kasten" x="1" y="1" :width="WIDTH - 2" :height="HEIGHT - 2" rx="6" />
      <g v-for="(teil, index) in teile" :key="index" :transform="`translate(${teil.x} ${teil.y})`">
        <circle class="stoesse-kugel" :class="`sorte-${teil.sorte}`" :r="RADIUS" />
        <circle v-if="teil.sorte === 1" class="stoesse-muster" r="4" />
        <path v-else-if="teil.sorte === 2" class="stoesse-strich" d="M-6 0H6M0-6V6" />
      </g>
      <circle v-for="(blitz, i) in blitze" :key="`b${i}`" class="stoesse-blitz" :cx="blitz.x" :cy="blitz.y" r="7" />
    </svg>
    <ul class="stoesse-legende">
      <li v-for="(art, sorte) in arten" :key="sorte">
        <svg viewBox="-12 -12 24 24" aria-hidden="true">
          <circle class="stoesse-kugel" :class="`sorte-${sorte}`" :r="RADIUS" />
          <circle v-if="sorte === 1" class="stoesse-muster" r="4" />
          <path v-else-if="sorte === 2" class="stoesse-strich" d="M-6 0H6M0-6V6" />
        </svg>
        {{ art.name }}
      </li>
    </ul>

    <div class="stoesse-regler">
      <label :for="id"
        >{{ texte.regler }}: <strong>{{ stufen[stufe]!.name }}</strong></label
      >
      <input
        :id="id"
        type="range"
        min="0"
        :max="stufen.length - 1"
        step="1"
        :value="stufe"
        :aria-valuetext="stufen[stufe]!.name"
        @input="stellen"
      />
    </div>

    <p class="stoesse-werte">
      <span class="stoesse-uhr" role="timer">{{ uhrText }}</span>
      <span>{{ stoesseText }}</span>
      <span>{{ reagiertText }}</span>
    </p>

    <div class="stoesse-knoepfe">
      <button type="button" class="stoesse-start" :aria-disabled="zustand === 'fertig'" @click="knopf">
        {{ hauptknopf }}
      </button>
      <button type="button" class="stoesse-neu" @click="neu">{{ texte.neu }}</button>
      <button type="button" class="stoesse-sofort" :aria-disabled="zustand === 'fertig'" @click="sofort">
        {{ texte.sofort }}
      </button>
    </div>

    <p class="stoesse-satz" aria-live="polite">{{ satz }}</p>

    <template v-if="liste.length">
      <p class="stoesse-titel">{{ texte.messungen }}</p>
      <ul class="stoesse-messungen">
        <li v-for="zeile in liste" :key="zeile">{{ zeile }}</li>
      </ul>
    </template>
  </div>
</template>

<style>
/* not scoped, like TeilchenAnzeige: Vue would add a helper chunk whose name starts with "_", which GitHub Pages does not serve */
.stoesse {
  max-width: 34rem;
}
.stoesse p {
  margin: 0.4rem 0;
}
/* a fixed pair of colours with enough contrast on a light and on a dark page */
.stoesse-ebene {
  padding: 0 0.6rem;
  border-radius: 1rem;
  background: #1d4ed8;
  color: #ffffff;
  font-size: 0.85rem;
  font-weight: 700;
}
.stoesse > svg {
  display: block;
  width: 100%;
  height: auto;
  margin: 0.5rem 0;
}
.stoesse-kasten {
  fill: none;
  stroke: var(--page-border);
  stroke-width: 2;
}
/* colours of the substances, told apart by a mark too; the outline follows the page */
.stoesse-kugel {
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.stoesse .sorte-0 {
  fill: #5b8def;
}
.stoesse .sorte-1 {
  fill: #f2a93b;
}
.stoesse .sorte-2 {
  fill: #4fb286;
}
.stoesse-muster {
  fill: #111111;
}
.stoesse-strich {
  stroke: #111111;
  stroke-width: 2.5;
}
.stoesse-blitz {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 2;
}
.stoesse-legende,
.stoesse-knoepfe,
.stoesse .stoesse-werte {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  align-items: center;
}
.stoesse-legende {
  margin: 0;
  padding: 0;
  list-style: none;
}
.stoesse-legende li {
  display: flex;
  gap: 0.3rem;
  align-items: center;
}
.stoesse-legende svg {
  width: 1.2rem;
  height: 1.2rem;
}
.stoesse-regler input {
  display: block;
  width: 100%;
  min-height: 44px;
  accent-color: var(--page-accent);
}
.stoesse-uhr {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.stoesse-knoepfe {
  gap: 0.5rem;
}
.stoesse button {
  min-width: 44px;
  min-height: 44px;
  padding: 0.3rem 0.8rem;
  border: 2px solid var(--page-accent);
  border-radius: 0.4rem;
  background: var(--page-background);
  color: var(--page-accent);
  font: inherit;
  cursor: pointer;
}
.stoesse .stoesse-start {
  background: var(--page-accent);
  color: var(--page-on-accent);
}
.stoesse button[aria-disabled="true"] {
  border-style: dashed;
  border-color: var(--page-border);
  background: var(--page-surface);
  color: var(--page-muted);
  cursor: default;
}
.stoesse button:focus-visible,
.stoesse input:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
.stoesse-satz {
  min-height: 3.2em;
}
.stoesse-titel {
  font-weight: 700;
}
</style>
