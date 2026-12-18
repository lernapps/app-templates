// The build's hint on an ordering with a number in an item (lernapps/apps#546): „Karl wird Kaiser (800)“, „Mount
// Everest, 8849 m“, „3. Platz“. Then the learner sorts numbers instead of using knowledge. An item has no number of
// any kind; numbers go into the explanation or the feedback. A hint, no problem: the question works. The build notes
// every ordering with a digit in any item, in any language of the app, also one that orders numbers, e.g. fractions.
import { inLanguage, type Text } from "../languages.ts";

/** The items of an ordering in `lang` with a digit in them, as written. */
export function itemsWithNumbers(items: readonly Text[], lang: string): string[] {
  return items.map((item) => inLanguage(item, lang)).filter((item) => /\d/.test(item));
}

/** An ordering of an app, with where it is: e.g. `questions[3]` or `src/rom/gruendung.yaml`. */
export interface PlacedOrdering {
  readonly place: string;
  readonly items: readonly Text[];
}

/** The note of the build on the orderings with a number in an item, in any of the app's `languages`, or none. */
export function orderingHint(
  archetype: string,
  orderings: readonly PlacedOrdering[],
  languages: readonly string[],
): string | undefined {
  const found = orderings.flatMap((ordering) => {
    const items = [...new Set(languages.flatMap((lang) => itemsWithNumbers(ordering.items, lang)))];
    return items.length === 0 ? [] : [`${ordering.place} („${items.join("“, „")}“)`];
  });
  if (found.length === 0) return undefined;
  return `lernapps ${archetype}: ${found.length === 1 ? "an ordering has" : `${found.length} orderings have`} a number in an item, which gives the order away: ${found.join(", ")}; write the items without numbers (write „Karl wird Kaiser“, not „Karl wird Kaiser (800)“) and put the numbers into the explanation or the feedback`;
}
