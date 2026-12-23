<script setup lang="ts">
// C-06 Übergabe: Ein Teilchen gibt etwas ab, ein anderes nimmt es auf. Zeigt nur, keine Übung.
import { computed, ref, useId } from "vue";

type Teilchen = {
  /** @verbatim */
  vorher: string;
  /** @verbatim */
  nachher: string;
  nameVorher: string;
  nameNachher: string;
};
type Worte = {
  geber: string;
  nehmer: string;
  vorher: string;
  uebergabe: string;
  nachher: string;
  zeitpunkt: string;
  teilchen: string;
  formel: string;
};

const props = defineProps<{
  geber: Teilchen;
  nehmer: Teilchen;
  /** @verbatim */
  was: string;
  saetze: string[];
  /** @verbatim */
  gleichung: string;
  worte: Worte;
  draht?: string;
}>();

const name = useId();
const zeit = ref(0);
const zeitpunkte = computed(() => [props.worte.vorher, props.worte.uebergabe, props.worte.nachher]);
const seiten = computed(() =>
  (["geber", "nehmer"] as const).map((rolle) => {
    const t = props[rolle];
    return {
      rolle,
      wort: props.worte[rolle],
      formel: zeit.value === 2 ? t.nachher : t.vorher,
      teilchenname: zeit.value === 2 ? t.nameNachher : t.nameVorher,
    };
  }),
);
</script>

<template>
  <div class="uebergabe">
    <span class="uebergabe-ebene uebergabe-ebene-teilchen">{{ worte.teilchen }}</span>
    <fieldset class="uebergabe-wahl">
      <legend>{{ worte.zeitpunkt }}</legend>
      <label v-for="(wort, i) in zeitpunkte" :key="i">
        <input v-model="zeit" type="radio" :name="name" :value="i" />
        <span>{{ wort }}</span>
      </label>
    </fieldset>

    <div class="uebergabe-bild" :class="{ 'uebergabe-mit-draht': draht }">
      <div v-for="seite in seiten" :key="seite.rolle" class="uebergabe-seite" :class="`uebergabe-${seite.rolle}`">
        <strong>{{ seite.wort }}</strong>
        <span class="uebergabe-kreis">{{ seite.formel }}</span>
        <span>{{ seite.teilchenname }}</span>
      </div>
      <div class="uebergabe-weg" :class="{ 'uebergabe-aktiv': zeit === 1 }">
        <span v-if="zeit === 1" class="uebergabe-was">{{ was }}</span>
        <svg v-if="draht" viewBox="0 0 80 40" aria-hidden="true">
          <path d="M4 38 V8 H76 V34 M69 26 L76 36 L83 26" />
        </svg>
        <svg v-else viewBox="0 0 80 20" aria-hidden="true">
          <path d="M2 10 H76 M66 2 L77 10 L66 18" />
        </svg>
        <span v-if="draht" class="uebergabe-drahtwort">{{ draht }}</span>
      </div>
    </div>

    <p class="uebergabe-satz" aria-live="polite">{{ saetze[zeit] }}</p>
    <span class="uebergabe-ebene uebergabe-ebene-formel">{{ worte.formel }}</span>
    <p class="uebergabe-gleichung">{{ gleichung }}</p>
  </div>
</template>

<style scoped>
.uebergabe {
  --geber: #b45309;
  --geber-bg: #fef3c7;
  --nehmer: #1d4ed8;
  --nehmer-bg: #dbeafe;
  --teilchen: #1d4ed8;
  --teilchen-bg: #dbeafe;
  --formel: #7e22ce;
  --formel-bg: #f3e8ff;
  color: var(--page-text);
}
@media (prefers-color-scheme: dark) {
  .uebergabe {
    --geber: #fcd34d;
    --geber-bg: #451a03;
    --nehmer: #93c5fd;
    --nehmer-bg: #1e3a8a;
    --teilchen: #93c5fd;
    --teilchen-bg: #1e3a8a;
    --formel: #d8b4fe;
    --formel-bg: #3b0764;
  }
}
.uebergabe-ebene {
  display: inline-block;
  padding: 0 0.6rem;
  border: 2px solid currentcolor;
  border-radius: 1rem;
  font-size: 0.85rem;
  font-weight: 700;
}
.uebergabe-ebene-teilchen {
  color: var(--teilchen);
  background: var(--teilchen-bg);
}
.uebergabe-ebene-formel {
  color: var(--formel);
  background: var(--formel-bg);
}
.uebergabe-wahl {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0.5rem 0;
  padding: 0;
  border: 0;
}
.uebergabe-wahl legend {
  margin-bottom: 0.25rem;
  padding: 0;
  font-size: 0.9rem;
  color: var(--page-muted);
}
.uebergabe-wahl label {
  position: relative;
}
.uebergabe-wahl input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}
.uebergabe-wahl span {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  padding: 0 0.8rem;
  border: 2px solid var(--page-accent);
  border-radius: 0.4rem;
  color: var(--page-accent);
  pointer-events: none;
}
.uebergabe-wahl input:checked + span {
  background: var(--page-accent);
  color: var(--page-on-accent);
  font-weight: 700;
}
.uebergabe-wahl input:checked + span::before {
  content: "➜\00a0";
  content: "➜\00a0" / "";
}
.uebergabe-wahl input:focus-visible + span {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
.uebergabe-bild {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(3.5rem, 6rem) minmax(0, 1fr);
  align-items: center;
  gap: 0.25rem;
  max-width: 34rem;
  margin: 0.75rem auto;
  text-align: center;
}
.uebergabe-seite {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  overflow-wrap: anywhere;
  hyphens: auto;
}
.uebergabe-geber {
  grid-column: 1;
  grid-row: 1;
}
.uebergabe-nehmer {
  grid-column: 3;
  grid-row: 1;
}
.uebergabe-weg {
  grid-column: 2;
  grid-row: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
}
.uebergabe-kreis {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 6rem;
  max-width: 100%;
  aspect-ratio: 1;
  border: 3px solid;
  border-radius: 50%;
  font-size: 1.4rem;
  font-weight: 700;
}
.uebergabe-geber .uebergabe-kreis {
  border-color: var(--geber);
  background: var(--geber-bg);
}
.uebergabe-nehmer .uebergabe-kreis {
  border-color: var(--nehmer);
  border-style: dashed;
  background: var(--nehmer-bg);
}
.uebergabe-weg svg {
  width: 100%;
  height: auto;
  overflow: visible;
  fill: none;
  stroke: var(--page-muted);
  stroke-width: 2;
}
.uebergabe-weg.uebergabe-aktiv svg {
  stroke: var(--page-text);
  stroke-width: 4;
}
.uebergabe-was {
  padding: 0 0.6rem;
  border: 2px solid var(--page-text);
  border-radius: 1rem;
  background: var(--page-background);
  font-weight: 700;
  white-space: nowrap;
}
.uebergabe-drahtwort {
  font-size: 0.85rem;
}
.uebergabe-satz {
  min-height: 3.2em;
  margin: 0.5rem 0;
}
.uebergabe-gleichung {
  margin: 0.35rem 0 0;
  font-size: 1.15rem;
  font-weight: 700;
}
</style>
