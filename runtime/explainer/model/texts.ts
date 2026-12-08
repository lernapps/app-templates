// The texts of the 3D model of a labelled figure in the page's language (the block messages), for the offer to load it
// (client.ts) and the viewer (viewer.ts).
import de from "../../shared/blocks/messages/de.json" with { type: "json" };
import en from "../../shared/blocks/messages/en.json" with { type: "json" };
import { textsIn } from "../../shared/languages.ts";

export type ModelTexts = typeof de;

/** The texts in `lang`; German for a language they are not in. */
export const modelTexts = (lang: string): ModelTexts => textsIn({ de, en }, lang);

/** A text with its placeholders filled in. */
export const fillIn = (text: string, values: Readonly<Record<string, string>>): string =>
  text.replace(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);
