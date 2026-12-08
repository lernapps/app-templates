// How wide a table is at least, estimated from its text (lernapps/apps#417): each column as wide as its longest word,
// with the padding of a cell. A table wider than the column of a phone scrolls sideways there (blocks.css); the build
// notes it as a hint, so that the author may choose fewer columns, shorter words or a list. An estimate: a word of a
// proportional font takes about half an em per letter; the browser may still break a word at a hyphen.
import { inLanguage, type Text } from "../languages.ts";
import type { TableBlock } from "./block.ts";

/** The width of the content column on a phone of 360 px, in px: the page's gutter of 16 px on each side. */
export const PHONE_COLUMN = 360 - 2 * 16;

/** About the width of a letter, in px, at 16 px. */
const LETTER = 8.5;
/** The padding (0.6rem on each side) and the border of a cell, in px. */
const CELL = 2 * 9.6 + 1;

/** The longest word of a cell's text, in letters: Markdown marks and the commands of a formula do not count. */
function longestWord(text: string): number {
  const words = text
    .replace(/\\[a-zA-Z]+/g, " ")
    .replace(/[*_`$\\{}[\]()]/g, " ")
    .split(/[\s/‑-]+/);
  return Math.max(0, ...words.map((word) => word.length));
}

/** The least width, in px, that the table `block` takes in `lang`: each column as wide as its longest word. */
export function tableWidth(block: TableBlock<Text>, lang: string): number {
  const rows = [...(block.header === undefined ? [] : [block.header]), ...block.rows];
  const columns = Math.max(0, ...rows.map((row) => row.length));
  let width = 1;
  for (let column = 0; column < columns; column += 1) {
    const letters = Math.max(0, ...rows.map((row) => longestWord(inLanguage(row[column] ?? "", lang))));
    width += letters * LETTER + CELL;
  }
  return Math.round(width);
}
