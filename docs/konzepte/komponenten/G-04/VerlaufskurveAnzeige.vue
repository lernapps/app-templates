<script setup lang="ts">
// G-04 VerlaufskurveAnzeige: events in their order from left to right, a scale of five named levels from bottom to
// top. It only shows. Under the curve stands one sentence for each point, for screen readers and to read.
// Extension (#515): a mark for each figure (a shape and a letter), one level for each point; 0 means no mark.
// Origin: lernapps/geschichte-aufklaerung-revolution, src/components/VerlaufskurveAnzeige.vue (first built there, #515).
import { computed } from "vue";
import { FORMEN, figurSatz, linie, punktSatz, stufeKlemmen, xProzent, yProzent } from "./VerlaufskurveAnzeige.ts";

type Texte = {
  /** The name of the curve, for example "Revolutionskurve". */
  titel: string;
  /** One sentence for screen readers that says what the curve shows. */
  satz: string;
  /** The word before the next event that the learner estimates, for example "Als Nächstes:". */
  offen: string;
  /** The word before the sentences about the figures, for example "Die Figuren:". */
  figuren: string;
};

const props = defineProps<{
  /** The names of the five levels, from level 1 (bottom) to level 5 (top). */
  stufen: string[];
  /** The events that are entered, in their order. */
  punkte: { jahr: number; name: string; stufe: number }[];
  /** The next event, which the learner estimates (optional). */
  offen?: { jahr: number; name: string };
  /** A mark of each figure: `stufen` has one level for each point, 0 for no mark (optional). */
  figuren?: { name: string; kuerzel: string; stufen: number[] }[];
  texte: Texte;
}>();

const spalten = computed(() => props.punkte.length + (props.offen ? 1 : 0));
const reihenfolge = computed(() => [5, 4, 3, 2, 1]);
const polylinie = computed(() =>
  linie(
    props.punkte.map((p) => p.stufe),
    spalten.value,
  ),
);
const saetze = computed(() => props.punkte.map((p) => punktSatz(p, props.stufen)));
const figurSaetze = computed(() => (props.figuren ?? []).map((f) => figurSatz(f, props.punkte, props.stufen)));
const marken = computed(() =>
  (props.figuren ?? []).flatMap((f, fi) =>
    props.punkte.flatMap((_, i) => {
      const s = f.stufen[i] ?? 0;
      if (s < 1) return [];
      const versatz = (fi - ((props.figuren?.length ?? 1) - 1) / 2) * 0.7;
      return [
        {
          key: `${fi}-${i}`,
          kuerzel: f.kuerzel,
          form: FORMEN[fi % FORMEN.length],
          x: xProzent(i, spalten.value),
          y: yProzent(s),
          versatz,
          titel: `${f.name}: ${props.stufen[stufeKlemmen(s) - 1] ?? ""}`,
        },
      ];
    }),
  ),
);
</script>

<template>
  <figure class="verlauf">
    <figcaption class="verlauf-titel">{{ texte.titel }}</figcaption>
    <div class="verlauf-rahmen" role="img" :aria-label="texte.satz">
      <div class="verlauf-flaeche" aria-hidden="true">
        <div v-for="s in reihenfolge" :key="s" class="verlauf-gitter" :style="{ top: `${yProzent(s)}%` }">
          <span class="verlauf-stufe"
            ><span class="verlauf-nr">{{ s }}</span> {{ stufen[s - 1] }}</span
          >
        </div>
        <svg class="verlauf-linie" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
          <polyline v-if="punkte.length > 1" :points="polylinie" vector-effect="non-scaling-stroke" />
        </svg>
        <span
          v-for="(p, i) in punkte"
          :key="i"
          class="verlauf-punkt"
          :style="{ left: `${xProzent(i, spalten)}%`, top: `${yProzent(p.stufe)}%` }"
          >{{ i + 1 }}</span
        >
        <span
          v-if="offen"
          class="verlauf-punkt verlauf-offen"
          :style="{ left: `${xProzent(punkte.length, spalten)}%`, top: '50%' }"
          >?</span
        >
        <span
          v-for="m in marken"
          :key="m.key"
          class="verlauf-marke"
          :class="`form-${m.form}`"
          :title="m.titel"
          :style="{ left: `calc(${m.x}% + ${m.versatz}rem)`, top: `${m.y}%` }"
          >{{ m.kuerzel }}</span
        >
        <span
          v-for="(p, i) in punkte"
          :key="`j${i}`"
          class="verlauf-jahr"
          :style="{ left: `${xProzent(i, spalten)}%`, width: `${100 / spalten}%` }"
          ><b>{{ p.jahr }}</b
          ><span class="verlauf-name">{{ p.name }}</span></span
        >
        <span
          v-if="offen"
          class="verlauf-jahr"
          :style="{ left: `${xProzent(punkte.length, spalten)}%`, width: `${100 / spalten}%` }"
          ><b>{{ offen.jahr }}</b
          ><span class="verlauf-name">{{ offen.name }}</span></span
        >
      </div>
    </div>
    <ol class="verlauf-saetze">
      <li v-for="(s, i) in saetze" :key="i">{{ s }}</li>
      <li v-if="offen" class="verlauf-offen-satz">{{ texte.offen }} {{ offen.jahr }} {{ offen.name }}</li>
    </ol>
    <template v-if="figurSaetze.length">
      <p class="verlauf-figuren-titel">{{ texte.figuren }}</p>
      <ul class="verlauf-saetze">
        <li v-for="(s, i) in figurSaetze" :key="i">{{ s }}</li>
      </ul>
    </template>
  </figure>
</template>

<style scoped>
.verlauf {
  container-type: inline-size;
  margin: 1rem 0;
  --v-linie: #be123c;
  --v-marke: #1d4ed8;
}

@media (prefers-color-scheme: dark) {
  .verlauf {
    --v-linie: #fda4af;
    --v-marke: #93c5fd;
  }
}

.verlauf-titel {
  margin-bottom: 0.5rem;
  font-weight: 700;
}

.verlauf-rahmen {
  padding: 0.9rem 0.5rem 2.2rem 0;
}

.verlauf-flaeche {
  position: relative;
  height: 13rem;
  margin-left: 6.8rem;
  border-left: 2px solid var(--page-text);
  border-bottom: 2px solid var(--page-text);
}

.verlauf-gitter {
  position: absolute;
  left: 0;
  right: 0;
  border-top: 1px solid var(--page-border-soft);
}

.verlauf-stufe {
  position: absolute;
  right: 100%;
  width: 6.6rem;
  padding-right: 0.4rem;
  transform: translateY(-50%);
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.15;
  text-align: right;
}

.verlauf-nr {
  display: inline-block;
  min-width: 0.7rem;
}

.verlauf-linie {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  fill: none;
}

.verlauf-linie polyline {
  stroke: var(--v-linie);
  stroke-width: 3.5;
}

.verlauf-punkt,
.verlauf-marke {
  position: absolute;
  display: grid;
  place-items: center;
  transform: translate(-50%, -50%);
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1;
}

.verlauf-punkt {
  width: 1.5rem;
  height: 1.5rem;
  border: 3px solid var(--v-linie);
  border-radius: 50%;
  background: var(--page-background);
  color: var(--page-text);
}

.verlauf-offen {
  border: 2px dashed var(--page-muted);
  color: var(--page-muted);
}

.verlauf-marke {
  width: 1.3rem;
  height: 1.3rem;
  background: var(--v-marke);
  color: var(--page-background);
  z-index: 2;
}

.form-kreis {
  border-radius: 50%;
}

.form-quadrat {
  border-radius: 0.15rem;
}

.form-raute {
  clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
}

.form-sechseck {
  clip-path: polygon(25% 3%, 75% 3%, 100% 50%, 75% 97%, 25% 97%, 0 50%);
}

.verlauf-jahr {
  position: absolute;
  top: 100%;
  display: none;
  padding-top: 0.35rem;
  transform: translateX(-50%);
  font-size: 0.8rem;
  line-height: 1.15;
  text-align: center;
}

.verlauf-name {
  display: block;
  overflow-wrap: anywhere;
}

@container (min-width: 34rem) {
  .verlauf-jahr {
    display: block;
  }

  .verlauf-rahmen {
    padding-bottom: 4rem;
  }
}

.verlauf-saetze {
  margin: 0.4rem 0 0;
  padding-left: 1.4rem;
  font-size: 0.95rem;
}

.verlauf-figuren-titel {
  margin: 0.6rem 0 0;
  font-weight: 700;
  font-size: 0.95rem;
}

.verlauf-offen-satz {
  list-style: none;
  margin-left: -1.4rem;
  color: var(--page-muted);
}
</style>
