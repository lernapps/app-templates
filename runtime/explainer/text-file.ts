// The text files of an explainer (dec-annotated-text-file): src/texts/<name>.md, a long text with its credit in the front
// matter, which a component's prop or a vue-component's nojs names as { file: <name> } in place of the text itself. The
// front matter is YAML between two lines of "---" at the start: title and author (optional), source and licence
// (required, the licence as SPDX writes it, or gemeinfrei, and the author when it asks for one), year (optional). The
// rest is the text: one line of it for each line of the edition, a blank line between stanzas or paragraphs.
import { parse } from "yaml";
import { Problems } from "../shared/content-core.ts";
import { markdownOf, parseText } from "./components/annotated-text-model.ts";
import { ATTRIBUTION, LICENCE } from "./media.ts";

/** A text file: its credit and its text. */
export interface TextFile {
  title?: string;
  author?: string;
  year?: string;
  source: string;
  licence: string;
  /** The text, without the front matter and without blank lines around it. */
  body: string;
}

const FRONT = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;
const FIELDS = ["title", "author", "year", "source", "licence"] as const;

/** The text file `source` read from `file`, or undefined with its problems added to `problems`. */
export function readTextFile(source: string, file: string, problems: Problems): TextFile | undefined {
  const match = FRONT.exec(source.replace(/^﻿/, ""));
  if (match === null) {
    problems.file(
      file,
      "a text file starts with front matter between two lines of ---, with source and licence (and title, author, year); the text follows",
    );
    return undefined;
  }
  let front: unknown;
  try {
    front = parse(match[1] ?? "");
  } catch (error) {
    problems.file(file, `the front matter is no YAML: ${error instanceof Error ? error.message : String(error)}`);
    return undefined;
  }
  const before = problems.lines.length;
  if (typeof front !== "object" || front === null || Array.isArray(front)) {
    problems.file(file, "the front matter is a map: title, author, year, source and licence");
    return undefined;
  }
  const values = front as Record<string, unknown>;
  for (const key of Object.keys(values)) {
    if (!(FIELDS as readonly string[]).includes(key)) {
      problems.file(file, `the front matter has no field ${key}; its fields are ${FIELDS.join(", ")}`);
    }
  }
  const text = (key: (typeof FIELDS)[number]): string | undefined => {
    const value = values[key];
    if (value === undefined || value === null) return undefined;
    if (typeof value === "string" || typeof value === "number") return String(value).trim();
    problems.file(file, `${key} in the front matter is a text`);
    return undefined;
  };
  const credit = { title: text("title"), author: text("author"), year: text("year") };
  const from = text("source");
  const licence = text("licence");
  if (from === undefined || from === "")
    problems.file(file, "source is missing in the front matter: where the text comes from");
  if (licence === undefined || licence === "") {
    problems.file(file, "licence is missing in the front matter, as SPDX writes it (CC-BY-4.0) or gemeinfrei");
  } else if (!LICENCE.test(licence)) {
    problems.file(
      file,
      `licence "${licence}" is no SPDX identifier; write the licence alone (e.g. CC-BY-SA-4.0 or gemeinfrei), the author in author and where it comes from in source`,
    );
  } else if (ATTRIBUTION.test(licence) && (credit.author === undefined || credit.author === "")) {
    problems.file(file, `${licence} asks for the author's name; give author in the front matter`);
  }
  const body = source
    .replace(/^﻿/, "")
    .slice(match[0].length)
    .replace(/^(?:[ \t]*\r?\n)+/, "")
    .trimEnd();
  if (parseText(body).words.length === 0) problems.file(file, "the text after the front matter is empty");
  if (problems.lines.length > before || from === undefined || licence === undefined) return undefined;
  return {
    ...(credit.title === undefined || credit.title === "" ? {} : { title: credit.title }),
    ...(credit.author === undefined || credit.author === "" ? {} : { author: credit.author }),
    ...(credit.year === undefined || credit.year === "" ? {} : { year: credit.year }),
    source: from,
    licence,
    body,
  };
}

/** The credit of a text file as one line in `lang` (German, else English): "Author, Title (Year). Source: … Licence: …". */
export function creditLine(file: TextFile, lang: string): string {
  const german = lang === "de";
  const who = [file.author, file.title].filter((part) => part !== undefined).join(", ");
  const head = who === "" ? "" : `${who}${file.year === undefined ? "" : ` (${file.year})`}. `;
  return `${head}${german ? "Quelle" : "Source"}: ${file.source}. ${german ? "Lizenz" : "Licence"}: ${file.licence}.`;
}

/** The text of a text file as restricted Markdown, with each line break kept (for a vue-component's nojs). */
export const markdownOfFile = (file: TextFile): string => markdownOf(parseText(file.body));
