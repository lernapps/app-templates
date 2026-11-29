// The pieces of a plain text of an exercise (a question, its options, info and explanation, the feedback of a
// generated exercise or a component): prose, a formula $…$, or code `…`. \$ is a dollar sign, in prose as in a text
// block's Markdown, and code is never a formula, so that a cell reference such as $D$4 can be shown as \$D\$4 or as
// `$D$4`. No dependencies: the browser's feedback (fraction.ts) splits texts too.

/** A piece of a plain text: prose (with \$ as $), a formula's TeX, or code as written. */
export interface Piece {
  kind: "text" | "formula" | "code";
  text: string;
}

/** A dollar sign escaped, a code span, or a formula $…$ (its TeX may escape a $ too). */
const TOKEN = /\\\$|`([^`\n]+)`|\$((?:\\.|[^\\$\n])+?)\$/g;

/** The pieces of `text`, in order; adjacent prose joined. */
export function pieces(text: string): Piece[] {
  const found: Piece[] = [];
  const prose = (value: string) => {
    if (value === "") return;
    const last = found.at(-1);
    if (last?.kind === "text") last.text += value;
    else found.push({ kind: "text", text: value });
  };
  let from = 0;
  for (const match of text.matchAll(TOKEN)) {
    prose(text.slice(from, match.index));
    if (match[0] === "\\$") prose("$");
    else if (match[1] !== undefined) found.push({ kind: "code", text: match[1] });
    else found.push({ kind: "formula", text: match[2] ?? "" });
    from = match.index + match[0].length;
  }
  prose(text.slice(from));
  return found;
}

/** The TeX of each formula of `text`. */
export const formulasOf = (text: string): string[] =>
  pieces(text).flatMap((piece) => (piece.kind === "formula" ? [piece.text] : []));

/**
 * A text as it reads where nothing can be formatted (an option of a select): \$ as $, code as written, a formula as
 * its $…$.
 */
export const literalText = (text: string): string =>
  pieces(text)
    .map((piece) => (piece.kind === "formula" ? `$${piece.text}$` : piece.text))
    .join("");
