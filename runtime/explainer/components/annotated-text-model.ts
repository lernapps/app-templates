// The model of an annotated text (dec-annotated-text), pure and shared by the component (annotated-text.ts) and the logic
// of its exercise (annotated-text-logic.ts). A text is lines; a line is words; a mark is a run of words, by the index of
// its first and last word. The text of a block is the lines as they stand in the edition: a line break is a line break,
// a blank line ends a stanza (or a paragraph of prose). Line numbers count the lines of the text, so "Z. 12" stays the
// same on every screen; a long line wraps on a narrow one, and its number stays.
import { textIn, type Texts } from "./annotated-text-texts.ts";

/** A word of the text and the line it is in (counted from 1). */
export interface Word {
  text: string;
  line: number;
}

/** A line of the text: its number, its words (first to last, inclusive) and whether a stanza starts with it. */
export interface Line {
  number: number;
  first: number;
  last: number;
  stanza: boolean;
}

export interface TextModel {
  words: readonly Word[];
  lines: readonly Line[];
}

/** A run of words, from the first to the last, inclusive, counted from 0. */
export interface Span {
  from: number;
  to: number;
}

/** A mark: a span of one of the text's categories, with the learner's note (a memory aid, never checked). */
export interface Mark extends Span {
  category: string;
  note?: string;
}

/** The longest note, so that the notes of a long text stay within the small storage of an app. */
export const NOTE_LIMIT = 300;

/** The lines and words of `text`: a line break starts a line, a blank line a stanza, spaces separate words. */
export function parseText(text: string): TextModel {
  const words: Word[] = [];
  const lines: Line[] = [];
  let stanza = false;
  for (const source of text.replace(/\r\n?/g, "\n").split("\n")) {
    const parts = source.split(/\s+/).filter((part) => part !== "");
    if (parts.length === 0) {
      stanza = lines.length > 0;
      continue;
    }
    const number = lines.length + 1;
    lines.push({ number, first: words.length, last: words.length + parts.length - 1, stanza });
    for (const part of parts) words.push({ text: part, line: number });
    stanza = false;
  }
  return { words, lines };
}

/** A word as it is compared in a quotation: without the punctuation around it, unless it is only punctuation. */
export const wordKey = (word: string): string => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "") || word;

/** The keys of the words of `model`, for an answer that quotes (the task keeps them). */
export const keysOf = (model: TextModel): string[] => model.words.map((word) => wordKey(word.text));

/**
 * The words of `keys` that a quotation is: the span, or why there is none ("missing" or "ambiguous" when it occurs
 * more than once). A quotation is the words in the text's order, punctuation at its ends does not matter.
 */
export function findQuote(keys: readonly string[], quote: string): Span | "missing" | "ambiguous" {
  const wanted = quote
    .split(/\s+/)
    .filter((part) => part !== "")
    .map(wordKey);
  if (wanted.length === 0) return "missing";
  let found: Span | undefined;
  for (let at = 0; at + wanted.length <= keys.length; at++) {
    if (wanted.every((key, i) => keys[at + i] === key)) {
      if (found !== undefined) return "ambiguous";
      found = { from: at, to: at + wanted.length - 1 };
    }
  }
  return found ?? "missing";
}

/** The number of words two spans have in common. */
export const overlap = (a: Span, b: Span): number => Math.max(0, Math.min(a.to, b.to) - Math.max(a.from, b.from) + 1);

/** The number of words of a span. */
export const length = (span: Span): number => span.to - span.from + 1;

/** The words of a span as text. */
export const textOf = (model: TextModel, span: Span): string =>
  model.words
    .slice(span.from, span.to + 1)
    .map((word) => word.text)
    .join(" ");

/** The first and the last line of a span. */
export function linesOf(model: TextModel, span: Span): [number, number] {
  return [model.words[span.from]?.line ?? 1, model.words[span.to]?.line ?? 1];
}

/** "Z. 5" or "Z. 5–6", in `lang`. */
export function where(model: TextModel, span: Span, lang: string, own?: Texts): string {
  const [from, to] = linesOf(model, span);
  return from === to
    ? textIn(lang, "line-short", { from: String(from) }, own)
    : textIn(lang, "lines-short", { from: String(from), to: String(to) }, own);
}

/** The text of a mark, cut to at most `max` words, with … where it is cut. */
export function excerpt(model: TextModel, span: Span, max = 8): string {
  const words = model.words.slice(span.from, span.to + 1).map((word) => word.text);
  return words.length <= max ? words.join(" ") : `${words.slice(0, max).join(" ")} …`;
}

/**
 * The stretch of lines that holds `line`, to say roughly where a passage is without giving it away: its stanza, or,
 * when that is long (a prose text without blank lines), a window of five lines.
 */
export function stretch(model: TextModel, line: number): [number, number] {
  const at = Math.max(0, Math.min(model.lines.length - 1, line - 1));
  let from = at;
  while (from > 0 && !model.lines[from]?.stanza) from--;
  let to = at;
  while (to + 1 < model.lines.length && !model.lines[to + 1]?.stanza) to++;
  if (to - from + 1 <= 8) return [from + 1, to + 1];
  const start = Math.floor(at / 5) * 5;
  return [start + 1, Math.min(model.lines.length, start + 5)];
}

/** Whether a number of marks is a list of marks that fit a text of `count` words. */
export const isMarkList = (value: unknown, count: number, categories: readonly string[]): value is Mark[] =>
  Array.isArray(value) &&
  value.every(
    (mark) =>
      typeof mark === "object" &&
      mark !== null &&
      Number.isInteger((mark as Mark).from) &&
      Number.isInteger((mark as Mark).to) &&
      (mark as Mark).from >= 0 &&
      (mark as Mark).from <= (mark as Mark).to &&
      (mark as Mark).to < count &&
      categories.includes((mark as Mark).category) &&
      ((mark as Mark).note === undefined ||
        (typeof (mark as Mark).note === "string" && ((mark as Mark).note as string).length <= NOTE_LIMIT)),
  );

/** `marks` with `span` marked as `category`: marks that overlap it go, the others stay in the text's order. */
export function addMark(marks: readonly Mark[], span: Span, category: string): Mark[] {
  const kept = marks.filter((mark) => overlap(mark, span) === 0);
  return [...kept, { from: span.from, to: span.to, category }].sort((a, b) => a.from - b.from);
}

/** The marks as text, one for each, with its lines, category and words; the notes below (copy). */
export function copyText(
  model: TextModel,
  marks: readonly Mark[],
  names: Readonly<Record<string, string>>,
  lang: string,
  own?: Texts,
): string {
  const quote = lang === "de" ? (text: string) => `„${text}“` : (text: string) => `“${text}”`;
  return marks
    .map((mark) => {
      const head = `${where(model, mark, lang, own)} [${names[mark.category] ?? mark.category}]: ${quote(textOf(model, mark))}`;
      return mark.note === undefined || mark.note.trim() === ""
        ? head
        : `${head}\n   ${textIn(lang, "copy-note", {}, own)}: ${mark.note.trim()}`;
    })
    .join("\n");
}

/** Characters that restricted Markdown would read as markup, escaped. */
export const escapeMarkdown = (text: string): string => text.replace(/[\\`*_[\]<>#|~$]/g, "\\$&");

/** The text as restricted Markdown for the page without JavaScript: a paragraph for each stanza, a line break for each line. */
export function markdownOf(model: TextModel): string {
  const paragraphs: string[][] = [];
  for (const line of model.lines) {
    if (line.stanza || paragraphs.length === 0) paragraphs.push([]);
    paragraphs.at(-1)?.push(
      model.words
        .slice(line.first, line.last + 1)
        .map((word) => escapeMarkdown(word.text))
        .join(" "),
    );
  }
  return paragraphs.map((lines) => lines.join("  \n")).join("\n\n");
}
