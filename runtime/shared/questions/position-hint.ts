// The build's hint on a text of a choice that names a place (lernapps/app-templates#308): „die dritte Option“,
// "answer B". The pages show the options mixed (question.ts, choiceOrder), so the place as written is not the place
// on the page. A hint, no problem: the question works. The build notes the usual German and English wordings, in the
// option backgrounds, the hint and the explanation.
import { inLanguage, type Text } from "../languages.ts";

const PLACE = [
  /(?<!\p{L})(erste|zweite|dritte|vierte|fünfte|letzte)[nrs]? (Antwort(möglichkeit)?|Option|Auswahl|Möglichkeit)(?!\p{L})/iu,
  /\b(first|second|third|fourth|fifth|last) (answer|option|choice)\b/i,
  // a letter or number that counts the options; the letter as a capital only, not the article in "an option a day"
  /(?<!\p{L})(Antwort|antwort|Option|option|Answer|answer) ([A-H]|[1-8])(?![\p{L}\d.,])/u,
];

/** The words of `text` that name a place among the options, or undefined. */
export function placeNamed(text: string): string | undefined {
  for (const pattern of PLACE) {
    const found = pattern.exec(text);
    if (found) return found[0];
  }
  return undefined;
}

/** The texts of a choice a learner reads beside its options, with where it is: e.g. `questions[3]`. */
export interface PlacedChoice {
  readonly place: string;
  readonly texts: readonly (Text | undefined)[];
}

/** The note of the build on the choices with a text that names a place, in any of the app's `languages`, or none. */
export function positionHint(
  archetype: string,
  choices: readonly PlacedChoice[],
  languages: readonly string[],
): string | undefined {
  const found = choices.flatMap((choice) => {
    const named = choice.texts.flatMap((text) =>
      text === undefined ? [] : languages.flatMap((lang) => placeNamed(inLanguage(text, lang)) ?? []),
    );
    return named.length === 0 ? [] : [`${choice.place} („${[...new Set(named)].join("“, „")}“)`];
  });
  if (found.length === 0) return undefined;
  return `lernapps ${archetype}: ${found.length === 1 ? "a choice names" : `${found.length} choices name`} an option by its place, but the page shows the options mixed: ${found.join(", ")}; name the option by its words`;
}
