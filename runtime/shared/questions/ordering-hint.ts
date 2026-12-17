// The build's hint on an ordering whose items show what the learner orders by (lernapps/apps#546): „Karl wird Kaiser
// (800)“, „Gründung Roms (753 v. Chr.)“. Then the learner sorts numbers instead of using knowledge. A hint, no problem:
// the question works. Narrow on purpose, to give no false alarm: only when every item ends in a note in brackets with a
// digit in it, after words. An ordering of numbers (fractions, lengths such as „1,5 km“) has no such note.
import { inLanguage, type Text } from "../languages.ts";

/** An item that ends in a note in brackets with a digit, after a word: „Karl wird Kaiser (800)“. */
const NUMBER_NOTE = /\p{L}.*\s\([^()]*\d[^()]*\)\s*$/u;

/** Whether every item of an ordering in `lang` ends in a note with a number, e.g. its year. */
export function itemsShowOrder(items: readonly Text[], lang: string): boolean {
  return items.length > 0 && items.every((item) => NUMBER_NOTE.test(inLanguage(item, lang)));
}

/** An ordering of an app, with where it is: e.g. `questions[3]` or `src/rom/gruendung.yaml`. */
export interface PlacedOrdering {
  readonly place: string;
  readonly items: readonly Text[];
}

/** The note of the build on the orderings whose items show what the learner orders by, in any language, or none. */
export function orderingHint(
  archetype: string,
  orderings: readonly PlacedOrdering[],
  languages: readonly string[],
): string | undefined {
  const showing = orderings.filter((ordering) => languages.some((lang) => itemsShowOrder(ordering.items, lang)));
  if (showing.length === 0) return undefined;
  const places = showing.map((ordering) => ordering.place).join(", ");
  return `lernapps ${archetype}: ${showing.length === 1 ? "an ordering shows" : `${showing.length} orderings show`} in each item what the learner orders by, e.g. a year in brackets: ${places}; take it out of the items (write „Karl wird Kaiser“, not „Karl wird Kaiser (800)“) and put it into the explanation`;
}
