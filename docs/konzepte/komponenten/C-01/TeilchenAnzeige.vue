<script setup lang="ts">
// C-01 Teilchen-Lupe: a box shows the particles of a substance. Model "kugel": one ball per substance; "atom": one ball
// per element with its symbol, molecules as touching balls; "ion": as atom, with charges, lattice and water around ions.
// The learner switches between scenes and can stop the motion. The sentence below says the same in words. All texts come from the props.
// With prefers-reduced-motion the picture stands still until the learner starts it.
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import {
  BREITE,
  HEIGHT,
  RADIUS,
  WIDTH,
  atomkugeln,
  bau,
  bild,
  farbe,
  kastenhoehe,
  ladungText,
  lage,
  sorten,
  umkreis,
  type Teilchen,
} from "./TeilchenAnzeige.ts";

defineOptions({ nojs: "caption" });

const props = defineProps<{
  modell: "kugel" | "atom" | "ion";
  /** The kinds of particles. Model kugel: up to three, each drawn in its own colour and mark. */
  arten: {
    /** @verbatim */
    id: string;
    name: string;
    /** Models atom and ion: the balls of one particle, placed from its centre. */
    kugeln?: {
      symbol: string;
      x: number;
      y: number;
    }[];
    /** Model ion: the charge of the particle, e.g. 1 or -2. */
    ladung?: number;
  }[];
  szenen: {
    /** @verbatim */
    id: string;
    name: string;
    /** What the picture shows, in words. */
    satz: string;
    anordnung: "fest" | "fluessig" | "gas" | "geloest" | "gitter";
    teilchen: {
      /** @verbatim */
      art: string;
      anzahl: number;
    }[];
  }[];
  /** @verbatim */
  start?: string;
  texte: {
    /** The level mark, "Teilchen". */
    ebene: string;
    /** The name of the group of scene buttons, e.g. "Zustand". */
    wahl: string;
    pause: string;
    /** The button while the picture stands still. */
    weiter: string;
  };
}>();

const gewaehlt = ref(
  Math.max(
    0,
    props.szenen.findIndex((each) => each.id === props.start),
  ),
);
const szene = computed(() => props.szenen[gewaehlt.value]!);
const zeit = ref(0);
const laeuft = ref(true);
const liste = computed(() => sorten(szene.value.teilchen, props.arten));
const einfach = computed(() => props.modell === "kugel");
const kugeln = computed(() => (einfach.value ? lage(szene.value.anordnung, liste.value, zeit.value) : []));
const hoehe = computed(() => (einfach.value ? HEIGHT : kastenhoehe(props.szenen, props.arten)));
const breite = computed(() => (einfach.value ? WIDTH : BREITE));
/** One particle of the models atom and ion, ready to draw. A single ball carries the charge next to its symbol. */
function zeichnung(teilchen: Teilchen) {
  const art = props.arten[teilchen.sorte];
  const mehrere = bau(art).length > 1;
  const ladung = ladungText(art?.ladung);
  return {
    kugeln: atomkugeln(art, teilchen).map((k) => ({ ...k, ...farbe(k.symbol), ladung: mehrere ? "" : ladung })),
    marke: mehrere && ladung ? { text: ladung, ...markenplatz(teilchen) } : undefined,
  };
}
/** The charge of a particle of several balls sits at its upper right, inside the box. */
function markenplatz(teilchen: Teilchen) {
  const ab = umkreis(props.arten[teilchen.sorte]) * 0.7;
  const innen = (wert: number, bis: number) => Math.max(10, Math.min(bis - 10, wert));
  return { x: innen(teilchen.x + ab, breite.value), y: innen(teilchen.y - ab, hoehe.value) };
}
const gebilde = computed(() =>
  einfach.value ? [] : bild(szene.value.anordnung, liste.value, props.arten, zeit.value, hoehe.value).map(zeichnung),
);
const legende = computed(() =>
  einfach.value
    ? []
    : props.arten.map((art, sorte) => {
        const radius = umkreis(art);
        return { art, radius, ...zeichnung({ x: 0, y: 0, sorte, winkel: 0 }) };
      }),
);
const beschreibung = computed(() => {
  const zahlen = szene.value.teilchen.map(({ art, anzahl }) => {
    const gefunden = props.arten.find((each) => each.id === art);
    const name = `${anzahl} ${gefunden?.name ?? art}`;
    if (einfach.value || !gefunden?.kugeln) return name;
    const zeichen = [...gefunden.kugeln.map((k) => k.symbol), ladungText(gefunden.ladung)].filter(Boolean);
    return `${name} (${zeichen.join(", ")})`;
  });
  return `${props.texte.ebene}, ${szene.value.name}: ${zahlen.join(", ")}`;
});

const SCHRITT = 50;
let uhr: ReturnType<typeof setInterval> | undefined;
let ruhe: MediaQueryList | undefined;

function halten(): void {
  clearInterval(uhr);
  uhr = undefined;
  laeuft.value = false;
}
function bewegen(): void {
  clearInterval(uhr);
  uhr = setInterval(() => (zeit.value += SCHRITT / 1000), SCHRITT);
  laeuft.value = true;
}
function weniger(): void {
  if (ruhe?.matches) halten();
}

onMounted(() => {
  ruhe = window.matchMedia("(prefers-reduced-motion: reduce)");
  ruhe.addEventListener("change", weniger);
  if (ruhe.matches) halten();
  else bewegen();
});
onBeforeUnmount(() => {
  ruhe?.removeEventListener("change", weniger);
  clearInterval(uhr);
});

/** Arrow keys, Home and End move within the radio group, as in any group of radio buttons. */
function taste(event: KeyboardEvent, index: number): void {
  const anzahl = props.szenen.length;
  const ziele: Record<string, number> = {
    ArrowRight: index + 1,
    ArrowDown: index + 1,
    ArrowLeft: index - 1,
    ArrowUp: index - 1,
    Home: 0,
    End: anzahl - 1,
  };
  const ziel = ziele[event.key];
  if (ziel === undefined) return;
  event.preventDefault();
  gewaehlt.value = (ziel + anzahl) % anzahl;
  const gruppe = (event.currentTarget as HTMLElement).parentElement;
  (gruppe?.children[gewaehlt.value] as HTMLElement | undefined)?.focus();
}
</script>

<template>
  <div class="teilchen-anzeige" :class="{ 'teilchen-anzeige-atome': !einfach }">
    <div class="teilchen-anzeige-kopf">
      <span class="teilchen-anzeige-ebene">{{ texte.ebene }}</span>
      <div v-if="szenen.length > 1" class="teilchen-anzeige-wahl" role="radiogroup" :aria-label="texte.wahl">
        <button
          v-for="(each, index) in szenen"
          :key="each.id"
          type="button"
          role="radio"
          :aria-checked="index === gewaehlt"
          :tabindex="index === gewaehlt ? 0 : -1"
          @click="gewaehlt = index"
          @keydown="taste($event, index)"
        >
          {{ each.name }}
        </button>
      </div>
      <button type="button" class="teilchen-anzeige-pause" @click="laeuft ? halten() : bewegen()">
        <span aria-hidden="true">{{ laeuft ? "❚❚" : "▶" }}</span>
        {{ laeuft ? texte.pause : texte.weiter }}
      </button>
    </div>
    <svg v-if="einfach" :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" role="img" :aria-label="beschreibung">
      <rect class="teilchen-anzeige-kasten" x="1" y="1" :width="WIDTH - 2" :height="HEIGHT - 2" rx="6" />
      <g v-for="(kugel, index) in kugeln" :key="index" :transform="`translate(${kugel.x} ${kugel.y})`">
        <circle class="teilchen-anzeige-kugel" :class="`sorte-${kugel.sorte % 3}`" :r="RADIUS" />
        <circle v-if="kugel.sorte % 3 === 1" class="teilchen-anzeige-muster" r="4" />
        <path v-else-if="kugel.sorte % 3 === 2" class="teilchen-anzeige-strich" d="M-6 0H6M0-6V6" />
      </g>
    </svg>
    <svg v-else :viewBox="`0 0 ${BREITE} ${hoehe}`" role="img" :aria-label="beschreibung">
      <rect class="teilchen-anzeige-kasten" x="1" y="1" :width="BREITE - 2" :height="hoehe - 2" rx="6" />
      <g v-for="(teilchen, index) in gebilde" :key="index" class="teilchen-anzeige-teilchen">
        <g v-for="(kugel, nummer) in teilchen.kugeln" :key="nummer" :transform="`translate(${kugel.x} ${kugel.y})`">
          <circle class="teilchen-anzeige-hof" :r="kugel.radius + 1.5" />
          <circle class="teilchen-anzeige-atom" :r="kugel.radius" :fill="kugel.fuellung" />
          <text
            class="teilchen-anzeige-symbol"
            :class="{ 'teilchen-anzeige-eng': kugel.ladung.length > 1 }"
            dy="0.35em"
            :fill="kugel.schrift"
          >
            <tspan>{{ kugel.symbol }}</tspan>
            <tspan v-if="kugel.ladung" class="teilchen-anzeige-hoch" dy="-3">{{ kugel.ladung }}</tspan>
          </text>
        </g>
        <g v-if="teilchen.marke" :transform="`translate(${teilchen.marke.x} ${teilchen.marke.y})`">
          <circle class="teilchen-anzeige-marke" r="9" />
          <text class="teilchen-anzeige-marke-text" dy="0.35em">{{ teilchen.marke.text }}</text>
        </g>
      </g>
    </svg>
    <ul v-if="!einfach && arten.length > 1" class="teilchen-anzeige-legende">
      <li v-for="eintrag in legende" :key="eintrag.art.id">
        <svg
          class="teilchen-anzeige-bildchen"
          :viewBox="`${-eintrag.radius - 2} ${-eintrag.radius - 2} ${2 * eintrag.radius + 4} ${2 * eintrag.radius + 4}`"
          :style="{ width: `${2 * eintrag.radius + 4}px`, height: `${2 * eintrag.radius + 4}px` }"
          aria-hidden="true"
        >
          <g v-for="(kugel, nummer) in eintrag.kugeln" :key="nummer" :transform="`translate(${kugel.x} ${kugel.y})`">
            <circle class="teilchen-anzeige-hof" :r="kugel.radius + 1.5" />
            <circle class="teilchen-anzeige-atom" :r="kugel.radius" :fill="kugel.fuellung" />
            <text
              class="teilchen-anzeige-symbol"
              :class="{ 'teilchen-anzeige-eng': kugel.ladung.length > 1 }"
              dy="0.35em"
              :fill="kugel.schrift"
            >
              <tspan>{{ kugel.symbol }}</tspan>
              <tspan v-if="kugel.ladung" class="teilchen-anzeige-hoch" dy="-3">{{ kugel.ladung }}</tspan>
            </text>
          </g>
        </svg>
        {{ eintrag.art.name }}<template v-if="eintrag.marke"> ({{ eintrag.marke.text }})</template>
      </li>
    </ul>
    <ul v-else-if="arten.length > 1" class="teilchen-anzeige-legende">
      <li v-for="(art, sorte) in arten" :key="art.id">
        <svg viewBox="-12 -12 24 24" aria-hidden="true">
          <circle class="teilchen-anzeige-kugel" :class="`sorte-${sorte % 3}`" :r="RADIUS" />
          <circle v-if="sorte % 3 === 1" class="teilchen-anzeige-muster" r="4" />
          <path v-else-if="sorte % 3 === 2" class="teilchen-anzeige-strich" d="M-6 0H6M0-6V6" />
        </svg>
        {{ art.name }}
      </li>
    </ul>
    <p class="teilchen-anzeige-satz" aria-live="polite">{{ szene.satz }}</p>
  </div>
</template>

<style>
/* not scoped: Vue would add a helper chunk whose name starts with "_", which GitHub Pages does not serve */
.teilchen-anzeige {
  max-width: 34rem;
}
.teilchen-anzeige-kopf,
.teilchen-anzeige-wahl,
.teilchen-anzeige-legende {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}
/* a fixed pair of colours with enough contrast on a light and on a dark page */
.teilchen-anzeige-ebene {
  padding: 0 0.6rem;
  border-radius: 1rem;
  background: #1d4ed8;
  color: #ffffff;
  font-size: 0.85rem;
  font-weight: 700;
}
.teilchen-anzeige button {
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
.teilchen-anzeige button[aria-checked="true"] {
  background: var(--page-accent);
  color: var(--page-on-accent);
  text-decoration: underline;
}
.teilchen-anzeige button:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
.teilchen-anzeige-pause {
  margin-left: auto;
}
.teilchen-anzeige > svg {
  display: block;
  width: 100%;
  height: auto;
  margin: 0.5rem 0;
}
.teilchen-anzeige-kasten {
  fill: none;
  stroke: var(--page-border);
  stroke-width: 2;
}
/* colours of the substances, told apart by a mark too; the outline follows the page */
.teilchen-anzeige-kugel {
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.teilchen-anzeige .sorte-0 {
  fill: #5b8def;
}
.teilchen-anzeige .sorte-1 {
  fill: #f2a93b;
}
.teilchen-anzeige .sorte-2 {
  fill: #4fb286;
}
.teilchen-anzeige-muster {
  fill: #111111;
}
.teilchen-anzeige-strich {
  stroke: #111111;
  stroke-width: 2.5;
}
.teilchen-anzeige-legende {
  margin: 0;
  padding: 0;
  list-style: none;
}
.teilchen-anzeige-legende li {
  display: flex;
  gap: 0.3rem;
  align-items: center;
}
.teilchen-anzeige-legende svg {
  width: 1.2rem;
  height: 1.2rem;
}
/* atom balls: the colours of the elements are fixed, every ball carries its symbol; rim as in elementfarben.yaml */
.teilchen-anzeige-atome > svg {
  max-width: 28rem;
  margin-inline: auto;
}
.teilchen-anzeige-atom {
  stroke: #333333;
  stroke-width: 1.5;
}
/* a ring in the page's border colour keeps dark balls visible on a dark page */
.teilchen-anzeige-hof {
  fill: var(--page-border);
}
.teilchen-anzeige-symbol,
.teilchen-anzeige-marke-text {
  font-size: 13px;
  font-weight: 700;
  text-anchor: middle;
}
/* "Mg" with "2+" has to fit into the ball */
.teilchen-anzeige-symbol.teilchen-anzeige-eng {
  font-size: 11.5px;
}
.teilchen-anzeige-hoch {
  font-size: 10.5px;
}
.teilchen-anzeige-marke {
  fill: var(--page-background);
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.teilchen-anzeige-marke-text {
  fill: var(--page-text);
}
.teilchen-anzeige-legende .teilchen-anzeige-bildchen {
  flex: none;
}
.teilchen-anzeige-satz {
  min-height: 3.2em;
  margin: 0.4rem 0;
}
</style>
