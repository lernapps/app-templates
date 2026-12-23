<script setup lang="ts">
// C-02 "Versuch": an experiment in steps. It only shows: no answer. Its types and logic are in VersuchAnzeige.ts, the
// safety signs in VersuchZeichen.ts. Every text comes from the props. The sentence says only what can be seen.
import { computed, ref } from "vue";
import {
  ablesungen,
  begrenzt,
  bildMasse,
  masse,
  lampenText,
  schrittText,
  skalaY,
  skalenstriche,
  STANDARD_SKALA,
  type Farbe,
  type Feststoff,
  type Geraet,
} from "./VersuchAnzeige.ts";
import { zeichen } from "./VersuchZeichen.ts";

// declared here, not imported: the explainer's build reads the types of the props from this file
const props = defineProps<{
  gefaess: "becherglas" | "reagenzglas" | "erlenmeyerkolben";
  geraete: ("brenner" | "thermometer" | "leitfaehigkeit" | "glimmspan" | "kalkwasser" | "knallgas" | "waage")[];
  sicherheit: ("schutzbrille" | "handschuhe" | "abzug" | "ghs02" | "ghs03" | "ghs05" | "ghs07" | "ghs08")[];
  schritte: {
    satz: string;
    inhalt: {
      fluessig?: number;
      farbe?: "farblos" | "wasser" | "blau" | "gelb" | "rot" | "violett" | "gruen";
      feststoff?: "weiss" | "grau" | "schwarz" | "braun";
      eis?: "viel" | "wenig";
      blasen?: boolean;
      trueb?: boolean;
      glut?: boolean;
      stueck?: boolean;
      name?: string;
    };
    stand: {
      thermometer?: number;
      brenner?: boolean;
      lampe?: boolean | "schwach";
      span?: "glimmt" | "flammt" | "aus";
      spanOben?: boolean;
      gas?: boolean;
      knall?: boolean;
      waage?: number;
      ballon?: "schlaff" | "prall";
      stopfen?: boolean;
    };
  }[];
  texte: {
    bild: string;
    ebene: string;
    schritt: string;
    zurueck: string;
    weiter: string;
    sicherheit: {
      schutzbrille?: string;
      handschuhe?: string;
      abzug?: string;
      ghs02?: string;
      ghs03?: string;
      ghs05?: string;
      ghs07?: string;
      ghs08?: string;
    };
    thermometer?: string;
    brennerAn?: string;
    brennerAus?: string;
    lampeAn?: string;
    lampeAus?: string;
    lampeSchwach?: string;
    quelle?: string;
    spanGlimmt?: string;
    spanFlammt?: string;
    spanAus?: string;
    kalkwasser?: string;
    gas?: string;
    klar?: string;
    trueb?: string;
    knall?: string;
    waage?: string;
    dezimal?: string;
    offen?: string;
    ballonSchlaff?: string;
    ballonPrall?: string;
    stopfen?: string;
  };
  skala?: { von: number; bis: number };
}>();

const index = ref(0);
const nummer = computed(() => begrenzt(index.value, props.schritte.length));
const schritt = computed(() => props.schritte[nummer.value]!);
const inhalt = computed(() => schritt.value.inhalt);
const stand = computed(() => schritt.value.stand);
const hat = (g: Geraet): boolean => props.geraete.includes(g);
const lampenKlasse = computed(() => ({
  "v-an": stand.value.lampe === true,
  "v-schwach": stand.value.lampe === "schwach",
}));
const gelesen = computed(() => ablesungen(props.geraete, schritt.value, props.texte, props.gefaess));
const skala = computed(() => props.skala ?? STANDARD_SKALA);
const bild = computed(() => bildMasse(props.schritte));

// buttons stay focusable at the ends (aria-disabled), else the keyboard focus would be lost
function gehe(d: number): void {
  index.value = begrenzt(nummer.value + d, props.schritte.length);
}

const FARBEN: Record<Farbe, string> = {
  farblos: "#bfdbfe",
  wasser: "#93c5fd",
  blau: "#3b82f6",
  gelb: "#fde047",
  rot: "#f87171",
  violett: "#c084fc",
  gruen: "#4ade80",
};
const FESTSTOFFE: Record<Feststoff, string> = {
  weiss: "#f8fafc",
  grau: "#9ca3af",
  schwarz: "#1f2937",
  braun: "#92400e",
};

// inside of the vessel
const gefaessMasse = computed(
  () =>
    ({
      becherglas: { links: 112, rechts: 208, boden: 180, hoch: 80 },
      reagenzglas: { links: 142, rechts: 178, boden: 182, hoch: 116 },
      erlenmeyerkolben: { links: 108, rechts: 212, boden: 180, hoch: 80 },
    })[props.gefaess],
);
/** Half the inner width of the Erlenmeyer flask at height y: neck down to 94, then the cone. */
const kolbenHalb = (y: number): number => Math.min(52, 14 + Math.max(0, y - 94) / 2);
// half the width of the mouth that the balloon is pulled over
const muendung = computed(() => (props.gefaess === "reagenzglas" ? 20 : 14));
const ballon = computed(() => (props.gefaess === "becherglas" ? undefined : stand.value.ballon));
const ballonPfad = computed(() => {
  const l = 160 - muendung.value;
  const r = 160 + muendung.value;
  return ballon.value === "prall"
    ? `M${l} 62 V54 C112 40 122 3 160 3 C198 3 208 40 ${r} 54 V62 Z`
    : `M${l} 62 V52 Q${l} 45 160 46 C190 46 202 62 196 88 Q188 96 184 84 Q188 62 ${r} 56 V62 Z`;
});
// a rigid stopper in the mouth; a balloon takes its place
const stopfen = computed(() => props.gefaess !== "becherglas" && !ballon.value && stand.value.stopfen);
const kopfueber = computed(() => hat("knallgas"));
const spiegel = computed(() => gefaessMasse.value.boden - (inhalt.value.fluessig ?? 0) * gefaessMasse.value.hoch);
const fluessigPfad = computed(() => {
  const { links, rechts, boden } = gefaessMasse.value;
  const y = spiegel.value;
  if (props.gefaess === "erlenmeyerkolben") {
    const b = kolbenHalb(y);
    const wand = y < 170 ? "L212 170" : "";
    return `M${160 - b} ${y} H${160 + b} ${wand} Q214 180 206 180 H114 Q106 180 ${y < 170 ? "108 170" : `${160 - b} ${y}`} Z`;
  }
  return props.gefaess === "becherglas"
    ? `M${links} ${y} H${rechts} V${boden} H${links} Z`
    : `M${links} ${y} H${rechts} V${boden - 18} A18 18 0 0 1 ${links} ${boden - 18} Z`;
});
const bodenPfad = computed(() => {
  const { links, rechts, boden } = gefaessMasse.value;
  if (props.gefaess === "erlenmeyerkolben") return "M110 180 V172 Q132 148 160 152 Q190 146 210 172 V180 Z";
  return props.gefaess === "becherglas"
    ? `M${links} ${boden} V${boden - 14} Q160 ${boden - 30} ${rechts} ${boden - 14} V${boden} Z`
    : `M${links} ${boden - 18} Q160 ${boden - 26} ${rechts} ${boden - 18} A18 18 0 0 1 ${links} ${boden - 18} Z`;
});
/** Spread evenly inside the liquid, the same on server and browser. */
const punkte = (anzahl: number) => {
  const { links, rechts, boden } = gefaessMasse.value;
  const hoehe = Math.max(8, boden - spiegel.value - 14);
  return Array.from({ length: anzahl }, (_, i) => {
    const y = boden - 10 - ((i * 37) % hoehe);
    const halb = props.gefaess === "erlenmeyerkolben" ? kolbenHalb(y) : undefined;
    const von = halb === undefined ? links : 160 - halb;
    const breite = halb === undefined ? rechts - links : 2 * halb;
    return { x: von + 8 + ((i * 29) % (breite - 16)), y, r: 2 + (i % 3) };
  });
};
const eiswuerfel = computed(() => {
  const alle = [
    [118, 0],
    [146, 5],
    [177, 1],
    [128, 24],
    [160, 26],
  ];
  return inhalt.value.eis === "viel" ? alle : inhalt.value.eis === "wenig" ? alle.slice(1, 3) : [];
});
</script>

<template>
  <div class="versuch">
    <p class="versuch-kopf">
      <span class="versuch-ebene">{{ texte.ebene }}</span>
    </p>

    <ul v-if="sicherheit.length" class="versuch-sicherheit">
      <li v-for="s in sicherheit" :key="s">
        <svg v-if="s !== 'abzug'" :viewBox="zeichen[s].box" width="44" height="44" aria-hidden="true">
          <path
            v-for="(p, i) in zeichen[s].pfade"
            :key="i"
            :d="p.d"
            :fill="p.fill"
            :fill-rule="p.rule"
            :transform="p.transform"
          />
        </svg>
        <svg v-else viewBox="0 0 44 44" width="44" height="44" aria-hidden="true" class="versuch-abzug">
          <path d="M4 40V14L16 4h12l12 10v26M10 40V20h24v20M2 40h40M22 34V24m-5 5l5-5 5 5" />
        </svg>
        <span>{{ texte.sicherheit[s] }}</span>
      </li>
    </ul>

    <svg class="versuch-bild" :viewBox="`0 0 340 ${bild.hoehe}`" role="img" :aria-label="texte.bild">
      <!-- stand: a balance, else a tripod (beaker, flask) or a clamp (test tube) -->
      <g v-if="hat('waage')">
        <path class="v-strich" d="M104 184H216M160 185V196" />
        <path v-if="gefaess === 'reagenzglas'" class="v-strich" d="M134 182V140H139M186 182V140H181" />
        <rect x="96" y="196" width="128" height="50" rx="8" class="v-kasten" />
        <rect x="112" y="207" width="96" height="28" rx="3" class="v-display" />
        <text v-if="stand.waage !== undefined" x="202" y="227" text-anchor="end" class="v-ziffern">
          {{ masse(stand.waage, texte.dezimal) }} g
        </text>
      </g>
      <path v-else-if="gefaess !== 'reagenzglas'" class="v-strich" d="M90 184H230M102 184V246M218 184V246" />
      <path v-else class="v-strich" d="M262 246V92H182M240 246H286" />

      <!-- burner -->
      <g v-if="hat('brenner')">
        <path class="v-strich" d="M154 246V224H166V246M142 246H178" />
        <path v-if="stand.brenner" class="v-flamme" d="M160 188Q174 210 160 223Q146 210 160 188Z" />
        <text
          v-if="stand.brenner ? texte.brennerAn : texte.brennerAus"
          :x="gefaess === 'reagenzglas' ? 182 : 232"
          :y="gefaess === 'reagenzglas' ? 234 : 222"
        >
          {{ stand.brenner ? texte.brennerAn : texte.brennerAus }}
        </text>
      </g>

      <!-- content -->
      <g v-if="!kopfueber">
        <path
          v-if="(inhalt.fluessig ?? 0) > 0"
          :d="fluessigPfad"
          :fill="inhalt.trueb ? '#cbd5e1' : FARBEN[inhalt.farbe ?? 'farblos']"
          :fill-opacity="inhalt.trueb ? 1 : inhalt.farbe === undefined || inhalt.farbe === 'farblos' ? 0.5 : 0.85"
          class="v-fluessig"
        />
        <g v-if="inhalt.trueb" class="v-truebung">
          <circle v-for="(p, i) in punkte(36)" :key="i" :cx="p.x" :cy="p.y" r="1.6" />
        </g>
        <rect
          v-if="inhalt.feststoff && inhalt.stueck"
          x="124"
          :y="gefaessMasse.boden - 22"
          width="72"
          height="22"
          rx="3"
          :fill="FESTSTOFFE[inhalt.feststoff]"
          class="v-fest"
        />
        <path v-else-if="inhalt.feststoff" :d="bodenPfad" :fill="FESTSTOFFE[inhalt.feststoff]" class="v-fest" />
        <rect
          v-for="(e, i) in eiswuerfel"
          :key="i"
          :x="e[0]"
          :y="spiegel - 6 + e[1]!"
          width="22"
          height="20"
          rx="3"
          class="v-eis"
        />
        <g v-if="inhalt.glut" class="v-glutnester">
          <circle
            v-for="x in [-30, -12, 6, 24]"
            :key="x"
            :cx="160 + x * (gefaess === 'reagenzglas' ? 0.4 : 1)"
            :cy="gefaessMasse.boden - 14 - (x % 4)"
            r="4"
          />
        </g>
        <g v-if="inhalt.blasen" :key="nummer" class="v-blasen">
          <circle v-for="(p, i) in punkte(10)" :key="i" :cx="p.x" :cy="p.y" :r="p.r" />
        </g>
      </g>

      <!-- vessel -->
      <path v-if="gefaess === 'becherglas'" class="v-glas" d="M104 84L110 90V182H210V90L216 84" />
      <path
        v-else-if="gefaess === 'erlenmeyerkolben'"
        class="v-glas"
        d="M142 56H146V94L106 170Q102 182 114 182H206Q218 182 214 170L174 94V56H178"
      />
      <path v-else-if="!kopfueber" class="v-glas" d="M136 56H140V164A20 20 0 0 0 180 164V56H184" />
      <path v-else class="v-glas" d="M136 172H140V64A20 20 0 0 1 180 64V172H184" />

      <!-- rigid stopper in the mouth -->
      <path
        v-if="stopfen"
        class="v-stopfen"
        :d="`M${160 - muendung - 2} 44H${160 + muendung + 2}L${160 + muendung - 4} 68H${160 - muendung + 4}Z`"
      />

      <!-- balloon over the mouth -->
      <path v-if="ballon" :d="ballonPfad" class="v-ballon" />

      <!-- thermometer -->
      <g v-if="hat('thermometer') && stand.thermometer !== undefined">
        <path
          class="v-kabel"
          :d="gefaess === 'becherglas' ? 'M43 196H70C100 196 80 60 126 72V168' : 'M43 196H70C110 196 90 30 152 40V164'"
        />
        <rect x="26" y="20" width="12" height="166" rx="6" class="v-rohr" />
        <rect
          x="29"
          :y="skalaY(stand.thermometer, skala)"
          width="6"
          :height="190 - skalaY(stand.thermometer, skala)"
          class="v-saeule"
        />
        <circle cx="32" cy="196" r="11" class="v-saeule v-kugel" />
        <text x="24" y="14">°C</text>
        <g v-for="s in skalenstriche(skala)" :key="s.wert">
          <path class="v-teilung" :d="`M40 ${skalaY(s.wert, skala)}h${s.zahl === undefined ? 5 : 9}`" />
          <text v-if="s.zahl !== undefined" x="52" :y="skalaY(s.wert, skala) + 4" class="v-klein">{{ s.zahl }}</text>
        </g>
      </g>

      <!-- conductivity tester -->
      <g v-if="hat('leitfaehigkeit')">
        <path class="v-kabel" d="M148 130V44H292V70M172 130V64H248V118H292V110" />
        <!-- on a piece the rods end on top of it -->
        <rect x="144" y="100" width="8" :height="inhalt.stueck ? 58 : 70" class="v-stab" />
        <rect x="168" y="100" width="8" :height="inhalt.stueck ? 58 : 70" class="v-stab" />
        <rect x="190" y="32" width="46" height="24" class="v-kasten" />
        <text x="213" y="49" text-anchor="middle">{{ texte.quelle ?? "6 V ~" }}</text>
        <circle cx="292" cy="90" r="20" class="v-lampe" :class="lampenKlasse" />
        <path class="v-kreuz" :class="lampenKlasse" d="M278 76L306 104M306 76L278 104" />
        <g v-if="stand.lampe === 'schwach'" class="v-strahlen">
          <path d="M318 90h6M266 90h-6" />
        </g>
        <g v-else-if="stand.lampe" class="v-strahlen">
          <path d="M318 90h12M311 71l9-9M311 109l9 9M292 64V52M292 116v12M266 90h-10" />
        </g>
        <text x="338" y="146" text-anchor="end">{{ lampenText(stand.lampe, texte) }}</text>
      </g>

      <!-- label of the sample, below the stand: long names fit here -->
      <text v-if="inhalt.name" x="160" :y="bild.nameY" text-anchor="middle">{{ inhalt.name }}</text>

      <!-- glowing splint -->
      <g
        v-if="hat('glimmspan') && stand.span !== undefined"
        :transform="stand.spanOben ? 'translate(0 -40)' : undefined"
      >
        <path class="v-span" d="M230 46L166 76" />
        <circle v-if="stand.span === 'glimmt'" cx="164" cy="78" r="6" class="v-glut" />
        <path v-if="stand.span === 'flammt'" class="v-feuer" d="M164 48Q184 74 164 86Q144 74 164 48Z" />
        <circle v-if="stand.span === 'aus'" cx="164" cy="78" r="5" class="v-kohle" />
        <text x="196" y="86">
          {{ { glimmt: texte.spanGlimmt, flammt: texte.spanFlammt, aus: texte.spanAus }[stand.span] }}
        </text>
      </g>

      <!-- delivery tube into limewater -->
      <g v-if="hat('kalkwasser')">
        <path class="v-rohrleitung" d="M80 36H160V166" />
        <g v-if="stand.gas" :key="nummer" class="v-blasen">
          <circle v-for="i in 5" :key="i" :cx="160 + (i % 2 ? 7 : -6)" :cy="170 - i * 14" :r="3 + (i % 2)" />
        </g>
        <text v-if="stand.gas" x="76" y="28">{{ texte.gas }}</text>
        <text x="188" y="146">{{ texte.kalkwasser }}</text>
      </g>

      <!-- the bang of the oxyhydrogen test -->
      <g v-if="hat('knallgas') && stand.knall">
        <path
          class="v-knall"
          d="M160 160l9 14 17-9-6 17 20 4-19 8 11 15-19-5-3 19-10-16-10 16-3-19-19 5 11-15-19-8 20-4-6-17 17 9Z"
        />
        <text x="130" y="160" text-anchor="end" class="v-laut">{{ texte.knall }}</text>
      </g>
    </svg>

    <div class="versuch-satz" aria-live="polite" aria-atomic="true">
      <p>
        <strong>{{ schrittText(texte.schritt, nummer, schritte.length) }}</strong> {{ schritt.satz }}
        <span class="versuch-nur-vorlesen">{{ gelesen.join(". ") }}</span>
      </p>
    </div>

    <div class="versuch-knoepfe">
      <button type="button" :aria-disabled="nummer === 0" @click="gehe(-1)">{{ texte.zurueck }}</button>
      <button type="button" class="versuch-weiter" :aria-disabled="nummer === schritte.length - 1" @click="gehe(1)">
        {{ texte.weiter }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.versuch {
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
  padding: 0.75rem;
  color: var(--page-text);
}
.versuch p {
  margin: 0;
}
/* the level "substance": green, with its word */
.versuch-ebene {
  display: inline-block;
  padding: 0 0.6rem;
  border: 2px solid currentColor;
  border-radius: 1rem;
  font-size: 0.85rem;
  font-weight: 700;
  color: #065f46;
  background: #d1fae5;
}
.versuch-sicherheit {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin: 0.5rem 0;
  padding: 0;
  list-style: none;
  font-size: 0.9rem;
}
.versuch-sicherheit li {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin: 0;
}
/* The signs keep their size next to a long text. */
.versuch-sicherheit svg {
  flex-shrink: 0;
}
.versuch-abzug {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 2.5;
}
.versuch-bild {
  display: block;
  width: 100%;
  max-width: 34rem;
  height: auto;
  margin: 0.5rem auto;
}
.versuch-bild text {
  font-size: 13px;
  fill: var(--page-text);
}
.versuch-bild .v-klein {
  font-size: 11px;
}
.versuch-bild .v-laut {
  font-size: 18px;
  font-weight: 700;
}
.v-glas,
.v-strich,
.v-kabel,
.v-teilung,
.v-rohrleitung,
.v-span,
.v-kreuz,
.v-strahlen path {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 3;
  stroke-linejoin: round;
}
.v-kabel {
  stroke-width: 2;
}
.v-teilung {
  stroke-width: 1;
}
.v-rohrleitung {
  stroke-width: 6;
}
.v-span {
  stroke: #b45309;
  stroke-width: 6;
}
.v-flamme {
  fill: #2563eb;
  stroke: #93c5fd;
  stroke-width: 1.5;
}
.v-feuer {
  fill: #fbbf24;
  stroke: #b45309;
  stroke-width: 2;
}
.v-glut {
  fill: #ea580c;
  stroke: #fbbf24;
  stroke-width: 3;
}
.v-kohle {
  fill: #1f2937;
  stroke: var(--page-text);
}
.v-stopfen {
  fill: #a16207;
  stroke: var(--page-text);
  stroke-width: 2.5;
  stroke-linejoin: round;
}
.v-ballon {
  fill: #f87171;
  stroke: var(--page-text);
  stroke-width: 2.5;
  stroke-linejoin: round;
}
.v-display {
  fill: #d9f99d;
  stroke: #111111;
}
.versuch-bild .v-ziffern {
  fill: #111111;
  font:
    700 18px ui-monospace,
    monospace;
}
.v-glutnester circle {
  fill: #ea580c;
  stroke: #fbbf24;
  stroke-width: 2.5;
}
.v-fest {
  stroke: #475569;
  stroke-width: 1.5;
}
.v-eis {
  fill: #f8fafc;
  stroke: #1e40af;
  stroke-width: 1.5;
}
.v-blasen circle {
  fill: #ffffff;
  stroke: #1e40af;
  stroke-width: 1.5;
}
.v-truebung circle {
  fill: #64748b;
}
.v-rohr {
  fill: #ffffff;
  stroke: #475569;
  stroke-width: 2;
}
.v-saeule {
  fill: #b91c1c;
}
.v-kugel {
  stroke: var(--page-text);
  stroke-width: 2;
}
.v-stab {
  fill: #52525b;
  stroke: var(--page-text);
}
.v-kasten {
  fill: var(--page-background);
  stroke: var(--page-text);
  stroke-width: 2;
}
.v-lampe {
  fill: var(--page-background);
  stroke: var(--page-text);
  stroke-width: 2.5;
}
.v-lampe.v-an {
  fill: #fde047;
}
.v-lampe.v-schwach {
  fill: #fde047;
  fill-opacity: 0.3;
}
.v-kreuz {
  stroke-width: 2;
}
.v-kreuz.v-an {
  stroke: #111111;
}
.v-strahlen path {
  stroke: #ca8a04;
}
.v-knall {
  fill: #fbbf24;
  stroke: #b91c1c;
  stroke-width: 2.5;
}
.versuch-satz {
  min-height: 3.2em;
}
.versuch-nur-vorlesen {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.versuch-knoepfe {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
}
.versuch-knoepfe button {
  min-height: 44px;
  min-width: 44px;
  padding: 0.3rem 0.8rem;
  border: 2px solid var(--page-accent);
  border-radius: 0.4rem;
  font: inherit;
  color: var(--page-accent);
  background: var(--page-background);
  cursor: pointer;
}
.versuch-knoepfe .versuch-weiter {
  color: var(--page-on-accent);
  background: var(--page-accent);
}
.versuch-knoepfe button[aria-disabled="true"] {
  border-style: dashed;
  border-color: var(--page-border);
  color: var(--page-muted);
  background: var(--page-surface);
  cursor: default;
}
/* movement: bubbles rise three times and then stand still, so no pause button is needed */
@media (prefers-reduced-motion: no-preference) {
  .v-blasen circle {
    animation: versuch-steigen 1.4s ease-in-out 3;
  }
}
@keyframes versuch-steigen {
  50% {
    transform: translateY(-9px);
  }
}
</style>
