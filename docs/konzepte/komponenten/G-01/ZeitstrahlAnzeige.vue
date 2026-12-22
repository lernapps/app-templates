<script setup lang="ts">
// G-01 ZeitstrahlAnzeige: a horizontal timeline that only shows. Epochs as coloured and patterned sections, marks under
// the beam, a bar over the section of the explainer. Scales: leben (a box a year), familie (a box a decade), gross.
// Origin: lernapps/geschichte-zeit-und-quellen, src/components/ZeitstrahlAnzeige.vue (first built there, #497).
// Changed here (#499): longer list of tick steps and grouped thousands, for spans of millions of years.
import { computed } from "vue";
import { EPOCHEN, ausschnitt, balkenAnker, jahrText, kaestchen, marken, xVonJahr } from "./ZeitstrahlAnzeige.ts";

type Texte = {
  /** The name of the scale above the beam, for example "Maßstab: große Zeitleiste". */
  massstab: string;
  /** Epoch names; a soft hyphen (U+00AD) may mark where a long name breaks at 360 px. */
  ur: string;
  antike: string;
  mittelalter: string;
  neuzeit: string;
  /** The marks under the beam. */
  schrift: string;
  christi: string;
  heute: string;
  /** The suffix of a year before Christ, "v. Chr." or "BC". */
  vChr: string;
  /** The word before the list of events and of earlier explainers. */
  ereignisse: string;
  davor: string;
  /** What a box means on the scales leben and familie, for example "Ein Kästchen ist ein Jahr.". */
  kaestchen: string;
  /** The title of the zoomed axis under the beam, for example "Ausschnitt". Optional. */
  ausschnitt?: string;
  /** One sentence for screen readers that says what the beam shows. */
  satz: string;
};

const props = defineProps<{
  massstab: "leben" | "familie" | "gross";
  /** The highlighted section; years before Christ are negative. On leben and familie it is the span of the boxes. */
  abschnitt: { von: number; bis: number; name: string };
  /** Marks of earlier explainers. */
  frueher?: { name: string; jahr: number }[];
  /** Events inside the section. */
  ereignisse?: { name: string; jahr: number }[];
  texte: Texte;
}>();

const epochenNamen = computed(() => [props.texte.ur, props.texte.antike, props.texte.mittelalter, props.texte.neuzeit]);
const links = computed(() => xVonJahr(props.abschnitt.von));
const breite = computed(() => Math.max(3, xVonJahr(props.abschnitt.bis) - links.value));
const markenListe = computed(() => marken(props.texte));
const reihen = computed(() => Math.max(...markenListe.value.map((m) => m.reihe)) + 1);
const felder = computed(() =>
  props.massstab === "gross"
    ? []
    : kaestchen(
        props.massstab,
        props.abschnitt.von,
        props.abschnitt.bis,
        (props.ereignisse ?? []).map((e) => e.jahr),
      ),
);
// the zoomed axis shows the events of the section linearly; the large beam is too coarse for a few decades
const detail = computed(() =>
  props.massstab === "gross" && props.ereignisse?.length
    ? ausschnitt(props.abschnitt.von, props.abschnitt.bis, props.ereignisse)
    : undefined,
);
const anker = computed(() => balkenAnker(links.value, breite.value));
const spalten = computed(() => Math.min(felder.value.length, 12));
const eintrag = (e: { name: string; jahr: number }) => `${jahrText(e.jahr, props.texte.vChr)} ${e.name}`;
</script>

<template>
  <figure class="zs">
    <p class="zs-massstab">{{ texte.massstab }}</p>
    <div role="img" :aria-label="texte.satz">
      <template v-if="massstab === 'gross'">
        <div class="zs-leiste" aria-hidden="true">
          <span
            v-for="(epoche, i) in EPOCHEN"
            :key="epoche.id"
            class="zs-epoche"
            :class="`zs-${epoche.id}`"
            :style="{ left: `${epoche.von}%`, width: `${epoche.bis - epoche.von}%` }"
            ><span class="zs-name">{{ epochenNamen[i] }}</span></span
          >
          <span class="zs-bruch">≈</span>
        </div>
        <div class="zs-spanne" aria-hidden="true">
          <span class="zs-balken" :style="{ left: `${links}%`, width: `${breite}%` }"></span>
          <span
            class="zs-balkenname"
            :class="`zs-anker-${anker}`"
            :style="anker === 'mitte' ? { left: `${links + breite / 2}%` } : {}"
            >{{ abschnitt.name }}</span
          >
        </div>
        <div class="zs-marken" :style="{ height: `${1.6 + reihen * 1.5}rem` }" aria-hidden="true">
          <span
            v-for="m in markenListe"
            :key="m.text"
            class="zs-marke"
            :class="{ 'zs-fett': m.fett, 'zs-rechts': m.rechts }"
            :style="{ left: `${m.x}%`, '--tick': `${0.4 + m.reihe * 1.5}rem` }"
            >{{ m.text }}</span
          >
        </div>
        <div v-if="detail" class="zs-detail" aria-hidden="true">
          <p class="zs-detail-titel">
            {{ texte.ausschnitt ? `${texte.ausschnitt}: ` : "" }}{{ jahrText(abschnitt.von, texte.vChr) }} –
            {{ jahrText(abschnitt.bis, texte.vChr) }}
          </p>
          <div class="zs-achse" :style="{ height: `${detail.reihen * 1.7 + 1.9}rem` }">
            <span class="zs-linie" :style="{ top: `${detail.reihen * 1.7}rem` }"></span>
            <span
              v-for="t in detail.ticks"
              :key="t.jahr"
              class="zs-dtick"
              :style="{ left: `${t.x}%`, top: `${detail.reihen * 1.7}rem` }"
              >{{ jahrText(t.jahr, texte.vChr) }}</span
            >
            <span
              v-for="p in detail.pins"
              :key="p.nr"
              class="zs-dpin"
              :style="{
                left: `${p.x}%`,
                top: `${(detail.reihen - 1 - p.reihe) * 1.7}rem`,
                height: `${(p.reihe + 1) * 1.7}rem`,
              }"
              ><span class="zs-dnr">{{ p.nr }}</span></span
            >
          </div>
        </div>
      </template>
      <template v-else>
        <div class="zs-felder" :style="{ gridTemplateColumns: `repeat(${spalten}, 1fr)` }" aria-hidden="true">
          <span v-for="f in felder" :key="f.jahr" class="zs-feld" :class="{ 'zs-ereignis': f.ereignis }">{{
            f.text
          }}</span>
        </div>
      </template>
    </div>
    <p v-if="massstab !== 'gross'" class="zs-hinweis">{{ texte.kaestchen }}</p>
    <template v-if="ereignisse?.length">
      <p v-if="!detail" class="zs-liste">
        <strong>{{ texte.ereignisse }}</strong> {{ ereignisse.map(eintrag).join(" · ") }}
      </p>
      <template v-else>
        <p class="zs-liste">
          <strong>{{ texte.ereignisse }}</strong>
        </p>
        <ol class="zs-nummern">
          <li v-for="p in detail.pins" :key="p.nr">{{ eintrag(p) }}</li>
        </ol>
      </template>
    </template>
    <p v-if="frueher?.length" class="zs-liste">
      <strong>{{ texte.davor }}</strong> {{ frueher.map(eintrag).join(" · ") }}
    </p>
  </figure>
</template>

<style scoped>
.zs {
  --zs-ur: #8a5a2b;
  --zs-ur-bg: #f3e6d6;
  --zs-antike: #1d4ed8;
  --zs-antike-bg: #dbeafe;
  --zs-mittelalter: #047857;
  --zs-mittelalter-bg: #d1fae5;
  --zs-neuzeit: #b45309;
  --zs-neuzeit-bg: #fef3c7;
  --zs-ereignis: #1d4ed8;
  --zs-ereignis-bg: #dbeafe;
  margin: 1rem 0;
}

@media (prefers-color-scheme: dark) {
  .zs {
    --zs-ur: #e7c39b;
    --zs-ur-bg: #3b2410;
    --zs-antike: #93c5fd;
    --zs-antike-bg: #1e3a8a;
    --zs-mittelalter: #6ee7b7;
    --zs-mittelalter-bg: #064e3b;
    --zs-neuzeit: #fcd34d;
    --zs-neuzeit-bg: #451a03;
    --zs-ereignis: #93c5fd;
    --zs-ereignis-bg: #1e3a8a;
  }
}

.zs-massstab {
  margin: 0 0 0.4rem;
  font-size: 0.85rem;
  color: var(--page-muted);
}

.zs-leiste {
  position: relative;
  height: 3.6rem;
  border: 2px solid var(--page-text);
  border-radius: 0.3rem;
  overflow: hidden;
}

.zs-epoche {
  position: absolute;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  border-right: 2px solid var(--page-text);
  padding: 0 0.15rem;
  text-align: center;
  font-weight: 700;
  font-size: 0.8rem;
  line-height: 1.15;
  hyphens: manual;
  min-width: 0;
}

.zs-neuzeit {
  border-right: 0;
}

.zs-name {
  padding: 0 0.15rem;
  border-radius: 0.2rem;
  max-width: 100%;
  overflow-wrap: break-word;
}

/* every epoch has its own colour and its own pattern: the name and the pattern say it, not the colour alone */
.zs-ur {
  color: var(--zs-ur);
  background-color: var(--zs-ur-bg);
  background-image: radial-gradient(currentcolor 0.6px, transparent 0.8px);
  background-size: 6px 6px;
}

.zs-antike {
  color: var(--zs-antike);
  background-color: var(--zs-antike-bg);
  background-image: repeating-linear-gradient(
    90deg,
    transparent 0 7px,
    color-mix(in srgb, currentcolor 25%, transparent) 7px 8px
  );
}

.zs-mittelalter {
  color: var(--zs-mittelalter);
  background-color: var(--zs-mittelalter-bg);
  background-image: repeating-linear-gradient(
    45deg,
    transparent 0 6px,
    color-mix(in srgb, currentcolor 25%, transparent) 6px 7px
  );
}

.zs-neuzeit {
  color: var(--zs-neuzeit);
  background-color: var(--zs-neuzeit-bg);
}

.zs-name {
  background: var(--page-background);
}

.zs-bruch {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 20%;
  width: 1.1rem;
  margin-left: -0.55rem;
  display: grid;
  place-items: center;
  background: var(--page-background);
  color: var(--page-text);
  font-weight: 700;
}

.zs-spanne {
  position: relative;
  height: 2.5rem;
  margin-top: 0.3rem;
}

.zs-balken {
  position: absolute;
  top: 0;
  height: 0.7rem;
  min-width: 1rem;
  background: var(--page-text);
  box-sizing: border-box;
  border: 3px solid var(--page-text);
  border-radius: 999px;
}

.zs-balkenname {
  position: absolute;
  top: 1.05rem;
  white-space: nowrap;
  color: var(--page-text);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1.2;
}

.zs-anker-links {
  left: 0;
}

.zs-anker-mitte {
  transform: translateX(-50%);
}

.zs-anker-rechts {
  right: 0;
}

.zs-detail {
  margin-top: 0.3rem;
  padding: 0.4rem 0.5rem 0.2rem;
  border: 1px dashed var(--page-border);
  border-radius: 0.3rem;
}

.zs-detail-titel {
  margin: 0 0 0.3rem;
  font-size: 0.8rem;
  font-weight: 700;
}

.zs-achse {
  position: relative;
  margin: 0 0.8rem;
  font-size: 0.68rem;
  color: var(--page-muted);
}

.zs-linie {
  position: absolute;
  left: 0;
  right: 0;
  border-top: 3px solid var(--page-text);
}

.zs-dtick {
  position: absolute;
  transform: translateX(-50%);
  padding-top: 0.3rem;
  white-space: nowrap;
}

.zs-dtick::before {
  content: "";
  position: absolute;
  top: -0.2rem;
  left: 50%;
  height: 0.5rem;
  border-left: 2px solid var(--page-text);
}

.zs-dpin {
  position: absolute;
  width: 0;
  border-left: 2px solid var(--page-text);
}

.zs-dnr {
  position: absolute;
  top: 0;
  left: 0;
  transform: translateX(-50%);
  width: 1.4rem;
  height: 1.4rem;
  box-sizing: border-box;
  display: grid;
  place-items: center;
  border: 2px solid var(--page-text);
  border-radius: 999px;
  background: var(--zs-ereignis-bg);
  color: var(--zs-ereignis);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1;
}

.zs-nummern {
  margin: 0.2rem 0 0;
  padding-left: 1.4rem;
  font-size: 0.85rem;
  color: var(--page-muted);
}

.zs-marken {
  position: relative;
  font-size: 0.72rem;
  color: var(--page-muted);
}

.zs-marke {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  text-align: center;
  line-height: 1.15;
  max-width: 5.5rem;
  padding-top: calc(var(--tick) + 0.1rem);
}

.zs-marke::before {
  content: "";
  position: absolute;
  top: 0;
  left: 50%;
  height: var(--tick);
  border-left: 2px solid var(--page-text);
}

.zs-fett {
  color: var(--page-text);
  font-weight: 700;
}

.zs-rechts {
  transform: translateX(-100%);
  text-align: right;
}

.zs-rechts::before {
  left: auto;
  right: 0;
}

.zs-felder {
  display: grid;
  gap: 2px;
}

.zs-feld {
  display: grid;
  place-items: center;
  min-height: 2rem;
  border: 1px solid var(--page-border);
  font-size: 0.7rem;
  line-height: 1.1;
  text-align: center;
  background: var(--page-background);
}

.zs-ereignis {
  border: 3px solid var(--zs-ereignis);
  background: var(--zs-ereignis-bg);
  color: var(--zs-ereignis);
  font-weight: 700;
}

.zs-ereignis::after {
  content: "◆";
  font-size: 0.5rem;
}

.zs-hinweis,
.zs-liste {
  margin: 0.4rem 0 0;
  font-size: 0.85rem;
  color: var(--page-muted);
}

.zs-liste strong {
  color: var(--page-text);
}

@media (max-width: 30rem) {
  .zs-leiste {
    height: 4.2rem;
  }

  .zs-epoche {
    font-size: 0.66rem;
  }

  .zs-marken {
    font-size: 0.64rem;
  }
}
</style>
