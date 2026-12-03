// Browser fallback for runtime/shared/text/speech.ts: renders formulas directly as MathML without bundling
// speech-rule-engine into browser bundles. Screen readers read the MathML natively.
import { FORMULA, renderFormula } from "./formula.ts";

/** Returns empty string in the browser bundle (no speech-rule-engine). */
export function speakFormula(_tex: string, _lang: string): string {
  return "";
}

/** The formula as MathML without build-time data-speech annotations. */
export function renderSpokenFormula(tex: string, display: boolean, _lang: string): string {
  return renderFormula(tex, display);
}

/** No spoken alternative in the browser bundle; keeps MathML as-is. */
export function formulaAlternative(text: string, _lang: string): string | undefined {
  const formulas = [...text.matchAll(FORMULA)];
  if (formulas.length === 0 || text.replace(FORMULA, "").trim() !== "") return undefined;
  return formulas.map((formula) => formula[1] ?? "").join(" ");
}
