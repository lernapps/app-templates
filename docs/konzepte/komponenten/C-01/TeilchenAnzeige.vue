<script setup lang="ts">
// C-01 Teilchen-Lupe, model "kugel": a box shows the particles of a substance as balls. The learner switches between
// scenes and can stop the motion. The sentence below says the same in words. All texts come from the props.
// With prefers-reduced-motion the picture stands still until the learner starts it.
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { HEIGHT, RADIUS, WIDTH, lage, sorten } from "./TeilchenAnzeige.ts";

defineOptions({ nojs: "caption" });

const props = defineProps<{
  modell: "kugel";
  /** The substances: up to three, each drawn in its own colour and mark. */
  arten: {
    /** @verbatim */
    id: string;
    name: string;
  }[];
  szenen: {
    /** @verbatim */
    id: string;
    name: string;
    /** What the picture shows, in words. */
    satz: string;
    anordnung: "fest" | "fluessig" | "gas" | "geloest";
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
const kugeln = computed(() => lage(szene.value.anordnung, sorten(szene.value.teilchen, props.arten), zeit.value));
const beschreibung = computed(() => {
  const zahlen = szene.value.teilchen.map(
    ({ art, anzahl }) => `${anzahl} ${props.arten.find((each) => each.id === art)?.name ?? art}`,
  );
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
  <div class="teilchen-anzeige">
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
    <svg :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" role="img" :aria-label="beschreibung">
      <rect class="teilchen-anzeige-kasten" x="1" y="1" :width="WIDTH - 2" :height="HEIGHT - 2" rx="6" />
      <g v-for="(kugel, index) in kugeln" :key="index" :transform="`translate(${kugel.x} ${kugel.y})`">
        <circle class="teilchen-anzeige-kugel" :class="`sorte-${kugel.sorte % 3}`" :r="RADIUS" />
        <circle v-if="kugel.sorte % 3 === 1" class="teilchen-anzeige-muster" r="4" />
        <path v-else-if="kugel.sorte % 3 === 2" class="teilchen-anzeige-strich" d="M-6 0H6M0-6V6" />
      </g>
    </svg>
    <ul v-if="arten.length > 1" class="teilchen-anzeige-legende">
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

<style scoped>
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
.sorte-0 {
  fill: #5b8def;
}
.sorte-1 {
  fill: #f2a93b;
}
.sorte-2 {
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
.teilchen-anzeige-satz {
  min-height: 3.2em;
  margin: 0.4rem 0;
}
</style>
