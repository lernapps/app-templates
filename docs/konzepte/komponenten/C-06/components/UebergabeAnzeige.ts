// C-06 Übergabe: zählt Atome und Ladung. Für den Test: Was vorher da ist, ist auch nachher da.

export type Zaehlung = { atome: Record<string, number>; ladung: number };

export type Seite = { vorher: string; nachher: string };

const TIEF = "₀₁₂₃₄₅₆₇₈₉";
const HOCH = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/**
 * Liest ein Teilchen: "Fe", "Cu²⁺", "H₃O⁺", "SO₄²⁻", "Cu(OH)₂", "2 e⁻", "2 H₂O", "Cu²⁺(aq)".
 * Wirft bei Zeichen, die es nicht kennt.
 */
export function zaehle(formel: string): Zaehlung {
  let rest = formel
    .trim()
    .replace(/\((s|l|g|aq)\)$/, "")
    .replace(/[₀-₉]/g, (z) => String(TIEF.indexOf(z)));
  const mal = /^(\d+)\s*/.exec(rest);
  const faktor = mal ? Number(mal[1]) : 1;
  rest = rest.slice(mal?.[0].length ?? 0);

  let ladung = 0;
  const ende = /([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$/.exec(rest);
  if (ende) {
    const betrag = (ende[1] ?? "").replace(/./g, (z) => String(HOCH.indexOf(z)));
    ladung = (ende[2] === "⁺" ? 1 : -1) * Number(betrag || 1);
    rest = rest.slice(0, ende.index);
  }
  if (rest === "e" && ladung === -1) return { atome: {}, ladung: -faktor };

  const stapel: Record<string, number>[] = [{}];
  const dazu = (ziel: Record<string, number>, quelle: Record<string, number>, n: number): void => {
    for (const [zeichen, anzahl] of Object.entries(quelle)) ziel[zeichen] = (ziel[zeichen] ?? 0) + anzahl * n;
  };
  const teile = rest.match(/[A-Z][a-z]?\d*|\(|\)\d*|./g) ?? [];
  for (const teil of teile) {
    const oben = stapel[stapel.length - 1] ?? {};
    const element = /^([A-Z][a-z]?)(\d*)$/.exec(teil);
    if (element?.[1]) dazu(oben, { [element[1]]: 1 }, Number(element[2] || 1));
    else if (teil === "(") stapel.push({});
    else if (teil.startsWith(")") && stapel.length > 1) {
      stapel.pop();
      dazu(stapel[stapel.length - 1] ?? {}, oben, Number(teil.slice(1) || 1));
    } else throw new Error(`unbekanntes Zeichen in ${formel}: ${teil}`);
  }
  const atome = stapel[0] ?? {};
  if (stapel.length !== 1 || Object.keys(atome).length === 0) throw new Error(`keine Formel: ${formel}`);
  const alle: Record<string, number> = {};
  dazu(alle, atome, faktor);
  return { atome: alle, ladung: ladung * faktor };
}

/** a plus (mal = 1) oder minus (mal = -1) b, als vergleichbarer Text. */
function summe(a: Zaehlung, b?: Zaehlung, mal = 1): string {
  const atome: Record<string, number> = { ...a.atome };
  for (const [zeichen, anzahl] of Object.entries(b?.atome ?? {})) atome[zeichen] = (atome[zeichen] ?? 0) + mal * anzahl;
  const liste = Object.entries(atome)
    .filter(([, anzahl]) => anzahl !== 0)
    .sort(([x], [y]) => x.localeCompare(y));
  return JSON.stringify([liste, a.ladung + mal * (b?.ladung ?? 0)]);
}

/** Was an einer Übergabe nicht aufgeht; undefined, wenn Atome und Ladung stimmen. */
export function bilanzProblem(geber: Seite, nehmer: Seite, was: string): string | undefined {
  const [g0, g1, n0, n1, w] = [geber.vorher, geber.nachher, nehmer.vorher, nehmer.nachher, was].map(zaehle) as [
    Zaehlung,
    Zaehlung,
    Zaehlung,
    Zaehlung,
    Zaehlung,
  ];
  if (summe(g0, w, -1) !== summe(g1)) return `Geber: ${geber.vorher} minus ${was} ergibt nicht ${geber.nachher}`;
  if (summe(n0, w) !== summe(n1)) return `Nehmer: ${nehmer.vorher} plus ${was} ergibt nicht ${nehmer.nachher}`;
  return undefined;
}
