<script setup lang="ts">
// C-04 Atom-Bilanz (konzepte/C-04-atom-bilanz.md): the learner changes the numbers before the formulas; the particles
// and the counting table show at once whether as many atoms stand left as right. The formulas never change. It is a
// figure to try out, not an exercise. Copy template: all texts come as props, the colours of the page from its variables.
// Optional packet view (props `molar`): every picture stands for 1 mol, and the masses n · M of both sides are shown.
import { computed, ref } from "vue";
import {
  MAX,
  MIN,
  bilanz,
  eineStelle,
  formelTeile,
  formelText,
  fuelle,
  massen,
  schritt,
  startzahlen,
  teilchenBild,
} from "./AtomBilanzAnzeige.ts";

const props = defineProps<{
  /** The substances left of the arrow. */
  links: { formel: string; atome: { symbol: string; anzahl: number }[] }[];
  /** The substances right of the arrow. */
  rechts: { formel: string; atome: { symbol: string; anzahl: number }[] }[];
  /** The numbers at the start, left side first. */
  start: number[];
  /** Only show, do not change. */
  fest?: boolean;
  /** Molar mass in g/mol of each substance, left side first: offers the packet view. */
  molar?: number[];
  texte: {
    /** The mark of the equation: "Formel". */
    formel: string;
    /** The mark of the picture: "Teilchen". */
    teilchen: string;
    /** The arrow read aloud: "reagiert zu". */
    pfeil: string;
    /** "weniger {formel}" and "mehr {formel}": the names of the buttons. */
    weniger: string;
    mehr: string;
    atomart: string;
    links: string;
    rechts: string;
    vergleich: string;
    /** "gleich viele" */
    gleich: string;
    /** "links fehlen {n}" and "rechts fehlen {n}" */
    linksFehlen: string;
    rechtsFehlen: string;
    ausgeglichen: string;
    unausgeglichen: string;
    /** "Du kannst alle Zahlen noch durch {n} teilen." */
    kuerzbar: string;
    /** The texts of the packet view, needed with `molar`. */
    ansicht?: string;
    alsTeilchen?: string;
    alsPaeckchen?: string;
    /** The mark of the picture in the packet view: "Päckchen: jedes Bild steht für 1 mol". */
    paeckchen?: string;
    /** "{formel}: {n} mol · {M} g/mol = {m} g" */
    masse?: string;
    /** "Masse links: {links} g, rechts: {rechts} g." */
    summe?: string;
    /** The decimal sign. */
    komma?: string;
  };
}>();

const stoffe = computed(() => [...props.links, ...props.rechts]);
const zahlen = ref(startzahlen(props.start, props.links.length + props.rechts.length, props.fest));
const ergebnis = computed(() => bilanz(props.links, props.rechts, zahlen.value));
const bilder = computed(() => stoffe.value.map((stoff) => teilchenBild(stoff.atome)));

const seiten = computed(() => {
  const liste = stoffe.value.map((stoff, i) => ({ stoff, i }));
  return [
    { name: props.texte.links, stoffe: liste.slice(0, props.links.length) },
    { name: props.texte.rechts, stoffe: liste.slice(props.links.length) },
  ];
});

const paeckchen = ref(false);
const gewicht = computed(() => massen(props.molar ?? [], zahlen.value, props.links.length));
const zahl = (wert: number) => eineStelle(wert, props.texte.komma);
const massenZeilen = computed(() =>
  stoffe.value.map((stoff, i) =>
    fuelle(props.texte.masse ?? "", {
      formel: formelText(stoff.formel),
      n: zahlen.value[i] ?? MIN,
      M: zahl(props.molar?.[i] ?? 0),
      m: zahl(gewicht.value.stoffe[i] ?? 0),
    }),
  ),
);

function aendere(i: number, richtung: 1 | -1): void {
  zahlen.value[i] = schritt(zahlen.value[i] ?? MIN, richtung);
}

const beschreibung = (seite: { name: string; stoffe: { stoff: { formel: string }; i: number }[] }) =>
  `${seite.name}: ${seite.stoffe.map(({ stoff, i }) => `${zahlen.value[i]} × ${formelText(stoff.formel)}`).join(", ")}`;

const vergleich = (links: number, rechts: number) =>
  links === rechts
    ? props.texte.gleich
    : links < rechts
      ? fuelle(props.texte.linksFehlen, { n: rechts - links })
      : fuelle(props.texte.rechtsFehlen, { n: links - rechts });

const satz = computed(() => {
  const { ausgeglichen, teiler } = ergebnis.value;
  if (!ausgeglichen) return props.texte.unausgeglichen;
  return teiler > 1
    ? `${props.texte.ausgeglichen} ${fuelle(props.texte.kuerzbar, { n: teiler })}`
    : props.texte.ausgeglichen;
});

// read aloud with the sentence, which alone often stays the same after a tap
const stand = computed(() =>
  ergebnis.value.zeilen
    .map((z) => `${z.symbol}: ${props.texte.links} ${z.links}, ${props.texte.rechts} ${z.rechts}.`)
    .join(" "),
);
</script>

<template>
  <div class="atom-bilanz">
    <p class="atom-bilanz-marke atom-bilanz-marke-formel">{{ texte.formel }}</p>
    <div class="atom-bilanz-gleichung">
      <!-- a line breaks between the sides first: the arrow stays in front of the products -->
      <span v-for="(seite, s) in seiten" :key="s" class="atom-bilanz-gruppe">
        <span v-if="s === 1" class="atom-bilanz-zeichen">
          <span aria-hidden="true">→</span><span class="atom-bilanz-leise">{{ texte.pfeil }}</span>
        </span>
        <template v-for="({ stoff, i }, j) in seite.stoffe" :key="i">
          <span v-if="j > 0" class="atom-bilanz-zeichen">+</span>
          <!-- one box per substance: the number right before its formula, its buttons below -->
          <span class="atom-bilanz-stoff" role="group" :aria-label="formelText(stoff.formel)">
            <span class="atom-bilanz-kopf">
              <span v-if="!fest || zahlen[i] !== 1" class="atom-bilanz-zahl">{{ zahlen[i] }}</span>
              <span class="atom-bilanz-formel">
                <template v-for="(teil, t) in formelTeile(stoff.formel)" :key="t">
                  <sub v-if="teil.art === 'tief'">{{ teil.text }}</sub>
                  <sup v-else-if="teil.art === 'hoch'">{{ teil.text }}</sup>
                  <span v-else>{{ teil.text }}</span>
                </template>
              </span>
            </span>
            <span v-if="!fest" class="atom-bilanz-knoepfe">
              <button
                type="button"
                :aria-label="fuelle(texte.weniger, { formel: formelText(stoff.formel) })"
                :aria-disabled="zahlen[i] === MIN"
                @click="aendere(i, -1)"
              >
                −
              </button>
              <button
                type="button"
                :aria-label="fuelle(texte.mehr, { formel: formelText(stoff.formel) })"
                :aria-disabled="zahlen[i] === MAX"
                @click="aendere(i, 1)"
              >
                +
              </button>
            </span>
          </span>
        </template>
      </span>
    </div>

    <div v-if="molar" class="atom-bilanz-ansicht" role="group" :aria-label="texte.ansicht">
      <button type="button" :aria-pressed="!paeckchen" @click="paeckchen = false">{{ texte.alsTeilchen }}</button>
      <button type="button" :aria-pressed="paeckchen" @click="paeckchen = true">{{ texte.alsPaeckchen }}</button>
    </div>
    <p class="atom-bilanz-marke atom-bilanz-marke-teilchen">{{ paeckchen ? texte.paeckchen : texte.teilchen }}</p>
    <div class="atom-bilanz-bild" :class="{ 'atom-bilanz-packs': paeckchen }">
      <template v-for="(seite, s) in seiten" :key="s">
        <span v-if="s === 1" class="atom-bilanz-pfeil" aria-hidden="true">→</span>
        <div class="atom-bilanz-seite" role="img" :aria-label="beschreibung(seite)">
          <div v-for="{ i } in seite.stoffe" :key="i" class="atom-bilanz-haufen">
            <span v-for="n in zahlen[i]" :key="n" class="atom-bilanz-stueck">
              <svg
                :width="bilder[i]?.breite"
                :height="bilder[i]?.hoehe"
                :viewBox="`0 0 ${bilder[i]?.breite} ${bilder[i]?.hoehe}`"
                aria-hidden="true"
                focusable="false"
              >
                <g v-for="(k, q) in bilder[i]?.kugeln" :key="q">
                  <circle class="atom-bilanz-hof" :cx="k.x" :cy="k.y" :r="k.r + 1.5" />
                  <circle :cx="k.x" :cy="k.y" :r="k.r" :fill="k.farbe" stroke="#333333" stroke-width="1.5" />
                  <text :x="k.x" :y="k.y" :fill="k.schrift">{{ k.symbol }}</text>
                </g>
              </svg>
              <span v-if="paeckchen" class="atom-bilanz-mol">1 mol</span>
            </span>
          </div>
        </div>
      </template>
    </div>

    <div v-if="molar && paeckchen" class="atom-bilanz-massen" aria-live="polite">
      <p v-for="(zeile, i) in massenZeilen" :key="i">{{ zeile }}</p>
      <p>
        <strong>{{ fuelle(texte.summe ?? "", { links: zahl(gewicht.links), rechts: zahl(gewicht.rechts) }) }}</strong>
      </p>
    </div>

    <table class="atom-bilanz-zaehlung">
      <thead>
        <tr>
          <th scope="col">{{ texte.atomart }}</th>
          <th scope="col">{{ texte.links }}</th>
          <th scope="col">{{ texte.rechts }}</th>
          <th scope="col">{{ texte.vergleich }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="z in ergebnis.zeilen" :key="z.symbol">
          <th scope="row">{{ z.symbol }}</th>
          <td>{{ z.links }}</td>
          <td>{{ z.rechts }}</td>
          <td :class="z.links === z.rechts ? 'atom-bilanz-gleich' : 'atom-bilanz-ungleich'">
            <span aria-hidden="true">{{ z.links === z.rechts ? "✓" : "≠" }}</span> {{ vergleich(z.links, z.rechts) }}
          </td>
        </tr>
      </tbody>
    </table>

    <p class="atom-bilanz-satz" aria-live="polite" aria-atomic="true">
      {{ satz }} <span class="atom-bilanz-leise">{{ stand }}</span>
    </p>
  </div>
</template>

<style scoped>
.atom-bilanz {
  --atom-bilanz-formel: #7e22ce;
  --atom-bilanz-teilchen: #1d4ed8;
  overflow-wrap: anywhere;
}

@media (prefers-color-scheme: dark) {
  .atom-bilanz {
    --atom-bilanz-formel: #d8b4fe;
    --atom-bilanz-teilchen: #93c5fd;
  }
}

.atom-bilanz-marke {
  display: inline-block;
  margin: 0.5rem 0;
  padding: 0 0.6rem;
  border: 2px solid currentColor;
  border-radius: 1rem;
  font-size: 0.85rem;
  font-weight: 700;
}

.atom-bilanz-marke-formel {
  color: var(--atom-bilanz-formel);
}

.atom-bilanz-marke-teilchen {
  color: var(--atom-bilanz-teilchen);
}

.atom-bilanz-gleichung {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 0.4rem;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
}

.atom-bilanz-gruppe {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.75rem 0.4rem;
  align-items: center;
  justify-content: center;
}

.atom-bilanz-stoff {
  display: inline-flex;
  flex-direction: column;
  gap: 0.25rem;
  align-items: center;
  padding: 0.25rem;
  border: 1px solid var(--page-border);
  border-radius: 0.6rem;
  white-space: nowrap;
}

.atom-bilanz-kopf {
  display: inline-flex;
  gap: 0.25rem;
  align-items: baseline;
}

.atom-bilanz-knoepfe {
  display: inline-flex;
  gap: 0.25rem;
}

.atom-bilanz-stoff button {
  width: 2.75rem;
  height: 2.75rem;
  min-width: 44px;
  min-height: 44px;
  padding: 0;
  border: 2px solid var(--page-accent);
  border-radius: 0.4rem;
  background: var(--page-background);
  color: var(--page-accent);
  font: inherit;
  cursor: pointer;
}

.atom-bilanz-stoff button[aria-disabled="true"] {
  border-style: dashed;
  border-color: var(--page-border);
  color: var(--page-muted);
  cursor: default;
}

.atom-bilanz-stoff button:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}

.atom-bilanz-zahl {
  min-width: 1.2ch;
  text-align: center;
  font-weight: 700;
}

.atom-bilanz-formel sub,
.atom-bilanz-formel sup {
  font-size: 0.7em;
}

.atom-bilanz-bild {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  gap: 0.5rem;
  align-items: center;
}

.atom-bilanz-seite {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: flex-start;
  justify-content: center;
  padding: 0.5rem 0.25rem;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
  align-self: stretch;
  align-content: center;
}

.atom-bilanz-haufen {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  align-items: center;
}

.atom-bilanz-haufen svg {
  display: block;
  max-width: 100%;
  height: auto;
}

.atom-bilanz-stueck {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.atom-bilanz-packs .atom-bilanz-stueck {
  padding: 0.25rem;
  border: 2px dashed var(--page-muted);
  border-radius: 0.5rem;
}

.atom-bilanz-mol {
  font-size: 0.75rem;
}

.atom-bilanz-ansicht {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.75rem;
}

.atom-bilanz-ansicht button {
  min-height: 2.75rem;
  padding: 0.25rem 0.75rem;
  border: 2px solid var(--page-accent);
  border-radius: 0.4rem;
  background: var(--page-background);
  color: var(--page-accent);
  font: inherit;
  cursor: pointer;
}

.atom-bilanz-ansicht button[aria-pressed="true"] {
  background: var(--page-accent);
  color: var(--page-on-accent);
}

.atom-bilanz-ansicht button:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}

.atom-bilanz-massen p {
  margin: 0.25rem 0;
}

.atom-bilanz-haufen text {
  font-size: 12px;
  font-weight: 700;
  text-anchor: middle;
  dominant-baseline: central;
}

.atom-bilanz-hof {
  fill: none;
  stroke: var(--page-muted);
  stroke-width: 1;
}

.atom-bilanz-pfeil {
  font-size: 1.5rem;
}

.atom-bilanz-zaehlung {
  width: 100%;
  margin-top: 0.75rem;
  border-collapse: collapse;
  font-size: 0.95rem;
}

.atom-bilanz-zaehlung th,
.atom-bilanz-zaehlung td {
  padding: 0.3rem 0.4rem;
  border: 1px solid var(--page-border);
  text-align: left;
  overflow-wrap: normal;
}

.atom-bilanz-zaehlung .atom-bilanz-gleich {
  background: var(--page-right-background);
  color: var(--page-right);
}

.atom-bilanz-zaehlung .atom-bilanz-ungleich {
  background: var(--page-wrong-background);
  color: var(--page-wrong);
  font-weight: 700;
}

.atom-bilanz-satz {
  min-height: 3.2em;
}

.atom-bilanz-leise {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
