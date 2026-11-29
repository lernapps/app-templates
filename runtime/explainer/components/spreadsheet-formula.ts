// The formulas of the spreadsheet building block (@lernapps/app-templates/explainer/components/spreadsheet-formula,
// dec-spreadsheet): a small parser and evaluator, without eval, pure and browser-safe. Ported from Formel.ts of
// lernapps/informatik-tabellen at de43f65c52ae7c4b72b5aac6464652ebe2683cb1 (MIT), with English names.
//
// References A1, $A$1, A$1, $A1 and ranges A1:A5; the operators + - * / & = <> < > <= >=; the functions SUM, IF, AND,
// OR, NOT, AVERAGE, MIN, MAX, ROUND, COUNT and ABS, and the functions a caller adds (Functions). Each language has its
// notation (Notation): German with German function names, ";" between arguments and a decimal comma; English, and
// every other language, with English names, "," and a decimal point. The formulas in a block's props are written the
// English way; the page shows them in its language (write, translate).

/** The kinds of error value. */
export type ErrorKind = "value" | "div0" | "name" | "ref" | "circular";

/** Why an error value came about; the components and the exercise's logic explain it in words (spreadsheet-texts.ts). */
export type Reason =
  | "text-arithmetic"
  | "bool-arithmetic"
  | "compare-types"
  | "condition"
  | "logic-argument"
  | "text-argument"
  | "div0"
  | "average-empty"
  | "name-unknown"
  | "name-language"
  | "ref-outside"
  | "range"
  | "circular";

/** A cell's value. */
export type Value =
  | { type: "number"; value: number }
  | { type: "text"; value: string }
  | { type: "bool"; value: boolean }
  | { type: "empty" }
  | { type: "error"; error: ErrorKind; reason: Reason; info?: string };

/** A reference to a cell: its column and row from 0, and which part is fixed with $. */
export interface Ref {
  col: number;
  row: number;
  absCol: boolean;
  absRow: boolean;
}

/** A formula as a tree. A call's name is the function's key (its English name, SUM). */
export type Node =
  | { kind: "number"; value: number }
  | { kind: "text"; value: string }
  | { kind: "bool"; value: boolean }
  | { kind: "ref"; ref: Ref }
  | { kind: "range"; from: Ref; to: Ref }
  | { kind: "negate"; operand: Node }
  | { kind: "op"; op: string; left: Node; right: Node }
  | { kind: "group"; inner: Node }
  | { kind: "call"; name: string; args: Node[] }
  | { kind: "unknown"; name: string; args: Node[] };

/** What goes wrong when a formula is read; `at` is the place in its text. */
export interface ParseError {
  reason:
    | "no-equals"
    | "empty"
    | "character"
    | "bracket-close"
    | "bracket-open"
    | "value-expected"
    | "too-much"
    | "arguments"
    | "separator"
    | "text-open";
  at: number;
  info?: string;
}

export type Parsed = { ok: true; node: Node } | { ok: false; error: ParseError };

/**
 * A function: its name in English and, where it differs, in German, how many arguments it takes, and, for a function
 * a caller adds, what it gives for the values of its arguments (a range's cells one by one; an argument with an error
 * value gives that error without a call).
 */
export interface FunctionDef {
  de?: string;
  en: string;
  args: readonly [number, number];
  evaluate?(args: Value[]): Value;
}

/** Functions by their key, the English name in capitals: { ROUNDUP: { de: "AUFRUNDEN", en: "ROUNDUP", … } }. */
export type Functions = Readonly<Record<string, FunctionDef>>;

const many = [1, 30] as const;

/** The built-in functions. */
export const FUNCTIONS: Functions = {
  SUM: { de: "SUMME", en: "SUM", args: many },
  IF: { de: "WENN", en: "IF", args: [2, 3] },
  AND: { de: "UND", en: "AND", args: many },
  OR: { de: "ODER", en: "OR", args: many },
  NOT: { de: "NICHT", en: "NOT", args: [1, 1] },
  AVERAGE: { de: "MITTELWERT", en: "AVERAGE", args: many },
  MIN: { en: "MIN", args: many },
  MAX: { en: "MAX", args: many },
  ROUND: { de: "RUNDEN", en: "ROUND", args: [2, 2] },
  COUNT: { de: "ANZAHL", en: "COUNT", args: many },
  ABS: { en: "ABS", args: [1, 1] },
};

/** How formulas and values are written in a language. */
export interface Notation {
  lang: "de" | "en";
  /** The function names by key. */
  names: Readonly<Record<string, string>>;
  separator: string;
  decimal: string;
  true: string;
  false: string;
  errors: Readonly<Record<ErrorKind, string>>;
}

const ERRORS = {
  de: { value: "#WERT!", div0: "#DIV/0!", name: "#NAME?", ref: "#BEZUG!", circular: "#ZIRKEL!" },
  en: { value: "#VALUE!", div0: "#DIV/0!", name: "#NAME?", ref: "#REF!", circular: "#CIRC!" },
} as const;

/** The language whose notation `lang` uses: German, else English. */
export const notationLang = (lang: string): "de" | "en" => (lang === "de" ? "de" : "en");

/** The notation of `lang` with the built-in functions and `functions`. */
export function notation(lang: string, functions: Functions = {}): Notation {
  const code = notationLang(lang);
  const all = { ...FUNCTIONS, ...functions };
  const names = Object.fromEntries(
    Object.entries(all).map(([key, def]) => [key, (code === "de" ? def.de : undefined) ?? def.en]),
  );
  return code === "de"
    ? { lang: code, names, separator: ";", decimal: ",", true: "WAHR", false: "FALSCH", errors: ERRORS.de }
    : { lang: code, names, separator: ",", decimal: ".", true: "TRUE", false: "FALSE", errors: ERRORS.en };
}

export const COLUMNS = 26;
export const ROWS = 99;

// ---------- references ----------

export const columnName = (col: number): string => String.fromCharCode(65 + col);

export const cellName = (col: number, row: number): string => columnName(col) + String(row + 1);

/** "B3" → { col: 1, row: 2 }, with $ too. */
export function parseRef(text: string): Ref | undefined {
  const match = /^(\$?)([A-Za-z])(\$?)([0-9]{1,2})$/.exec(text);
  if (!match) return undefined;
  const row = Number(match[4]) - 1;
  if (row < 0) return undefined;
  return {
    col: (match[2] ?? "A").toUpperCase().charCodeAt(0) - 65,
    row,
    absCol: match[1] === "$",
    absRow: match[3] === "$",
  };
}

export const refText = (ref: Ref): string =>
  (ref.absCol ? "$" : "") + columnName(ref.col) + (ref.absRow ? "$" : "") + String(ref.row + 1);

// ---------- reading ----------

type Token =
  | { t: "number"; v: number; p: number }
  | { t: "text"; v: string; p: number }
  | { t: "name"; v: string; p: number }
  | { t: "ref"; v: Ref; p: number }
  | { t: "sym"; v: string; p: number };

const LETTER = /[A-Za-zÄÖÜäöüß$]/;
const DIGIT = /[0-9]/;

function tokens(source: string, n: Notation): Token[] | ParseError {
  const out: Token[] = [];
  const at = (k: number): string => source[k] ?? "";
  let i = 0;
  while (i < source.length) {
    const c = at(i);
    if (c === " ") {
      i++;
      continue;
    }
    if ('"“„”'.includes(c)) {
      let j = i + 1;
      while (j < source.length && !'"“”'.includes(at(j))) j++;
      if (j >= source.length) return { reason: "text-open", at: i };
      out.push({ t: "text", v: source.slice(i + 1, j), p: i });
      i = j + 1;
      continue;
    }
    if (DIGIT.test(c) || (c === n.decimal && DIGIT.test(at(i + 1)))) {
      let j = i;
      while (DIGIT.test(at(j))) j++;
      let text = source.slice(i, j);
      if (at(j) === n.decimal && DIGIT.test(at(j + 1))) {
        let k = j + 1;
        while (DIGIT.test(at(k))) k++;
        text += "." + source.slice(j + 1, k);
        j = k;
      } else if ((at(j) === "," || at(j) === ".") && at(j) !== n.separator && DIGIT.test(at(j + 1))) {
        // the decimal mark of the other language
        return { reason: "character", at: j, info: at(j) };
      }
      out.push({ t: "number", v: Number(text.startsWith(".") ? "0" + text : text), p: i });
      i = j;
      continue;
    }
    if (LETTER.test(c)) {
      let j = i;
      while (j < source.length && /[A-Za-zÄÖÜäöüß0-9$_.]/.test(at(j))) j++;
      const word = source.slice(i, j);
      const ref = parseRef(word);
      if (ref) out.push({ t: "ref", v: ref, p: i });
      else if (/^[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß0-9_.]*$/.test(word))
        out.push({ t: "name", v: word.toUpperCase(), p: i });
      else return { reason: "character", at: i, info: word };
      i = j;
      continue;
    }
    const two = source.slice(i, i + 2);
    if (two === "<=" || two === ">=" || two === "<>") {
      out.push({ t: "sym", v: two, p: i });
      i += 2;
      continue;
    }
    if ("+-*/&=<>():;,".includes(c)) {
      out.push({ t: "sym", v: c, p: i });
      i++;
      continue;
    }
    return { reason: "character", at: i, info: c };
  }
  return out;
}

const tokenText = (token: Token | undefined): string =>
  token === undefined ? "" : token.t === "ref" ? refText(token.v) : String(token.v);

class Stop {
  error: ParseError;
  constructor(error: ParseError) {
    this.error = error;
  }
}

const COMPARE = ["=", "<>", "<", ">", "<=", ">="];

/** Reads a formula such as "=B2*C2" (with its "=") in the notation of `lang`. */
export function parse(input: string, lang: string, functions: Functions = {}): Parsed {
  const s = input.trim();
  if (!s.startsWith("=")) return { ok: false, error: { reason: "no-equals", at: 0 } };
  if (s.length === 1) return { ok: false, error: { reason: "empty", at: 1 } };
  const n = notation(lang, functions);
  const all = { ...FUNCTIONS, ...functions };
  const found = tokens(s.slice(1), n);
  if (!Array.isArray(found)) return { ok: false, error: { ...found, at: found.at + 1 } };
  const list = found;
  let i = 0;
  let depth = 0;
  const is = (v: string) => {
    const t = list[i];
    return t !== undefined && t.t === "sym" && t.v === v;
  };
  const stop = (reason: ParseError["reason"], info?: string): never => {
    throw new Stop({ reason, at: (list[i]?.p ?? s.length - 2) + 1, ...(info === undefined ? {} : { info }) });
  };
  const binary = (ops: readonly string[], next: () => Node) => (): Node => {
    let left = next();
    for (;;) {
      const t = list[i];
      if (t === undefined || t.t !== "sym" || !ops.includes(t.v)) return left;
      i++;
      left = { kind: "op", op: t.v, left, right: next() };
    }
  };
  const sign = (): Node => {
    if (is("-")) {
      i++;
      return { kind: "negate", operand: sign() };
    }
    if (is("+")) {
      i++;
      return sign();
    }
    return atom();
  };
  const product = binary(["*", "/"], sign);
  const sum = binary(["+", "-"], product);
  const concat = binary(["&"], sum);
  const comparison = binary(COMPARE, concat);
  const atom = (): Node => {
    const t = list[i];
    if (t === undefined) return stop("value-expected");
    if (t.t === "number" || t.t === "text") {
      i++;
      return t.t === "number" ? { kind: "number", value: t.v } : { kind: "text", value: t.v };
    }
    if (t.t === "ref") {
      i++;
      if (!is(":")) return { kind: "ref", ref: t.v };
      i++;
      const to = list[i];
      if (to?.t !== "ref") return stop("value-expected");
      i++;
      return { kind: "range", from: t.v, to: to.v };
    }
    if (t.t === "name") {
      i++;
      if (!is("(")) {
        if (t.v === n.true || t.v === n.false) return { kind: "bool", value: t.v === n.true };
        return { kind: "unknown", name: t.v, args: [] };
      }
      i++;
      depth++;
      const args: Node[] = [];
      if (!is(")")) {
        for (;;) {
          args.push(comparison());
          if (is(n.separator)) {
            i++;
            continue;
          }
          if (is(";") || is(",")) stop("separator", n.separator);
          break;
        }
      }
      if (!is(")")) stop("bracket-close");
      i++;
      depth--;
      const key = Object.keys(n.names).find((name) => n.names[name] === t.v);
      const def = key === undefined ? undefined : all[key];
      if (key === undefined || def === undefined) return { kind: "unknown", name: t.v, args };
      if (args.length < def.args[0] || args.length > def.args[1]) stop("arguments", t.v);
      return { kind: "call", name: key, args };
    }
    if (t.v === "(") {
      i++;
      const inner = comparison();
      if (!is(")")) stop("bracket-close");
      i++;
      return { kind: "group", inner };
    }
    if (t.v === ")") return stop("bracket-open");
    if ((t.v === ";" || t.v === ",") && depth > 0) return stop("separator", n.separator);
    if (t.v === ";" || t.v === ",") return stop("character", t.v);
    return stop("value-expected", t.v);
  };
  try {
    const node = comparison();
    if (i < list.length) {
      if (is(")")) stop("bracket-open");
      if (is(";") || is(",")) stop("character", tokenText(list[i]));
      stop("too-much", tokenText(list[i]));
    }
    return { ok: true, node };
  } catch (error) {
    if (error instanceof Stop) return { ok: false, error: error.error };
    throw error;
  }
}

// ---------- writing ----------

/** A number as a cell shows it in `lang`, rounded to 9 places. */
export function numberText(value: number, lang: string): string {
  const rounded = Math.round(value * 1e9) / 1e9;
  const text = String(Object.is(rounded, -0) ? 0 : rounded);
  return notationLang(lang) === "de" ? text.replace(".", ",") : text;
}

/** A formula's tree as text in the notation of `lang`, without its "=". */
export function write(node: Node, lang: string, functions: Functions = {}, spaced = false): string {
  const n = notation(lang, functions);
  // spaced: a space after each separator of arguments, for reading (=SUMME(B2; C2)); the same formula
  const separator = spaced ? `${n.separator} ` : n.separator;
  const go = (k: Node): string => {
    switch (k.kind) {
      case "number":
        return numberText(k.value, lang);
      case "text":
        return '"' + k.value + '"';
      case "bool":
        return k.value ? n.true : n.false;
      case "ref":
        return refText(k.ref);
      case "range":
        return refText(k.from) + ":" + refText(k.to);
      case "negate":
        return "-" + go(k.operand);
      case "group":
        return "(" + go(k.inner) + ")";
      case "op":
        return go(k.left) + k.op + go(k.right);
      case "call":
      case "unknown": {
        const name = k.kind === "call" ? (n.names[k.name] ?? k.name) : k.name;
        const args = k.args.map(go).join(separator);
        return k.kind === "unknown" && k.args.length === 0 ? name : `${name}(${args})`;
      }
    }
  };
  return go(node);
}

/** A formula from the notation of `from` in that of `to`; it throws for one it cannot read. */
export function translate(formula: string, from: string, to: string, functions: Functions = {}): string {
  const parsed = parse(formula, from, functions);
  if (!parsed.ok) throw new Error(`the formula ${formula} cannot be read: ${parsed.error.reason}`);
  return "=" + write(parsed.node, to, functions);
}

// ---------- copying ----------

function shiftRef(ref: Ref, dc: number, dr: number): Ref | undefined {
  const col = ref.absCol ? ref.col : ref.col + dc;
  const row = ref.absRow ? ref.row : ref.row + dr;
  if (col < 0 || row < 0 || col >= COLUMNS || row >= ROWS) return undefined;
  return { ...ref, col, row };
}

const OUTSIDE: Node = { kind: "unknown", name: "#REF!", args: [] };

/** A formula copied by dc columns and dr rows: its relative parts move. A reference that leaves the sheet is #REF!. */
export function shift(node: Node, dc: number, dr: number): Node {
  switch (node.kind) {
    case "ref": {
      const ref = shiftRef(node.ref, dc, dr);
      return ref ? { kind: "ref", ref } : OUTSIDE;
    }
    case "range": {
      const from = shiftRef(node.from, dc, dr);
      const to = shiftRef(node.to, dc, dr);
      return from && to ? { kind: "range", from, to } : OUTSIDE;
    }
    case "negate":
      return { kind: "negate", operand: shift(node.operand, dc, dr) };
    case "group":
      return { kind: "group", inner: shift(node.inner, dc, dr) };
    case "op":
      return { ...node, left: shift(node.left, dc, dr), right: shift(node.right, dc, dr) };
    case "call":
    case "unknown":
      return { ...node, args: node.args.map((arg) => shift(arg, dc, dr)) };
    default:
      return node;
  }
}

/** The direct parts of a node. */
const partsOf = (node: Node): Node[] =>
  node.kind === "negate"
    ? [node.operand]
    : node.kind === "group"
      ? [node.inner]
      : node.kind === "op"
        ? [node.left, node.right]
        : node.kind === "call" || node.kind === "unknown"
          ? node.args
          : [];

/** Every node of a formula, the formula first, in reading order. */
export function nodesOf(node: Node): Node[] {
  return [node, ...partsOf(node).flatMap(nodesOf)];
}

/** The references of a formula in reading order; a range gives its two corners. */
export const refsOf = (node: Node): Ref[] =>
  nodesOf(node).flatMap((k) => (k.kind === "ref" ? [k.ref] : k.kind === "range" ? [k.from, k.to] : []));

/** The cells of a range, row by row, as [col, row]. */
export function rangeCells(from: Ref, to: Ref): [number, number][] {
  const out: [number, number][] = [];
  for (let r = Math.min(from.row, to.row); r <= Math.max(from.row, to.row); r++)
    for (let c = Math.min(from.col, to.col); c <= Math.max(from.col, to.col); c++) out.push([c, r]);
  return out;
}

/** The cells a formula reads from, ranges resolved, each once. */
export function sourcesOf(node: Node): string[] {
  const cells = nodesOf(node).flatMap((k) =>
    k.kind === "ref"
      ? [cellName(k.ref.col, k.ref.row)]
      : k.kind === "range"
        ? rangeCells(k.from, k.to).map(([c, r]) => cellName(c, r))
        : [],
  );
  return [...new Set(cells)];
}

/** The keys of the functions a formula calls. */
export const functionsOf = (node: Node): string[] => nodesOf(node).flatMap((k) => (k.kind === "call" ? [k.name] : []));

// ---------- sheets and evaluating ----------

/** A cell's content: a value, or a formula with its text in the page's notation. */
export type Content = { kind: "value"; value: Value } | { kind: "formula"; text: string; parsed: Parsed };

/** A sheet: the contents by cell name (A1). */
export type Sheet = Record<string, Content>;

/** What a learner types into a cell: "=…" is a formula, else a number, a Boolean value or a text. */
export function contentOf(input: string, lang: string, functions: Functions = {}): Content {
  const s = input.trim();
  if (s.startsWith("=")) return { kind: "formula", text: s, parsed: parse(s, lang, functions) };
  if (s === "") return { kind: "value", value: { type: "empty" } };
  const n = notation(lang);
  const number = n.decimal === "," ? /^-?[0-9]+(,[0-9]+)?$/ : /^-?[0-9]+(\.[0-9]+)?$/;
  if (number.test(s)) return { kind: "value", value: { type: "number", value: Number(s.replace(",", ".")) } };
  const upper = s.toUpperCase();
  if (upper === n.true || upper === n.false) return { kind: "value", value: { type: "bool", value: upper === n.true } };
  return { kind: "value", value: { type: "text", value: s } };
}

/** An error value. */
export const error = (kind: ErrorKind, reason: Reason, info?: string): Value =>
  info === undefined ? { type: "error", error: kind, reason } : { type: "error", error: kind, reason, info };

export interface Evaluator {
  value(cell: string): Value;
}

/** Works out a sheet. `lang` gives the notation of numbers joined to text with & and of names in explanations. */
export function evaluator(sheet: Sheet, lang: string, functions: Functions = {}): Evaluator {
  const done = new Map<string, Value>();
  const busy = new Set<string>();
  const value = (cell: string): Value => {
    const known = done.get(cell);
    if (known) return known;
    const content = sheet[cell];
    if (!content) return { type: "empty" };
    if (content.kind === "value") return content.value;
    if (busy.has(cell)) return error("circular", "circular", cell);
    busy.add(cell);
    const result = content.parsed.ok ? evaluate(content.parsed.node) : error("name", "name-unknown");
    busy.delete(cell);
    done.set(cell, result);
    return result;
  };
  const numberOf = (v: Value): number | Value =>
    v.type === "number"
      ? v.value
      : v.type === "empty"
        ? 0
        : v.type === "error"
          ? v
          : v.type === "text"
            ? error("value", "text-arithmetic", v.value)
            : error("value", "bool-arithmetic");
  /** The values of the arguments: of a range the cells of the wanted type, else each argument's. */
  const listOf = (args: Node[], want: "number" | "bool"): Value[] | Value => {
    const out: Value[] = [];
    for (const arg of args) {
      if (arg.kind === "range") {
        for (const [c, r] of rangeCells(arg.from, arg.to)) {
          const v = value(cellName(c, r));
          if (v.type === "error") return v;
          if (v.type === want) out.push(v);
        }
        continue;
      }
      const v = evaluate(arg);
      if (v.type === "error") return v;
      if (want === "number") {
        if (v.type === "text") return error("value", "text-argument", v.value);
        if (v.type === "bool") return error("value", "bool-arithmetic");
        if (v.type === "number") out.push(v);
      } else {
        if (v.type !== "bool" && !(v.type === "empty" && arg.kind === "ref")) return error("value", "logic-argument");
        if (v.type === "bool") out.push(v);
      }
    }
    return out;
  };
  const evaluate = (k: Node): Value => {
    switch (k.kind) {
      case "number":
      case "text":
      case "bool":
        return { type: k.kind, value: k.value } as Value;
      case "ref":
        return value(cellName(k.ref.col, k.ref.row));
      case "range":
        return error("value", "range");
      case "group":
        return evaluate(k.inner);
      case "negate": {
        const x = numberOf(evaluate(k.operand));
        return typeof x === "number" ? { type: "number", value: -x } : x;
      }
      case "unknown": {
        if (k.name === "#REF!") return error("ref", "ref-outside");
        // a function of the other language: say its name in this one
        const here = notation(lang, functions);
        const other = notation(here.lang === "de" ? "en" : "de", functions);
        const key = Object.keys(other.names).find((name) => other.names[name] === k.name);
        return key === undefined
          ? error("name", "name-unknown", k.name)
          : error("name", "name-language", here.names[key] ?? key);
      }
      case "op":
        return operation(k.op, k.left, k.right);
      case "call":
        return call(k.name, k.args);
    }
  };
  const operation = (op: string, l: Node, r: Node): Value => {
    const a = evaluate(l);
    if (a.type === "error") return a;
    const b = evaluate(r);
    if (b.type === "error") return b;
    if (op === "&") return { type: "text", value: asText(a, lang) + asText(b, lang) };
    if ("+-*/".includes(op)) {
      const x = numberOf(a);
      if (typeof x !== "number") return x;
      const y = numberOf(b);
      if (typeof y !== "number") return y;
      if (op === "/" && y === 0) return error("div0", "div0");
      return { type: "number", value: op === "+" ? x + y : op === "-" ? x - y : op === "*" ? x * y : x / y };
    }
    // a comparison: only of the same types; an empty cell takes the type of the other side
    const ta = a.type === "empty" ? (b.type === "empty" ? "number" : b.type) : a.type;
    const tb = b.type === "empty" ? ta : b.type;
    if (ta !== tb) return error("value", "compare-types");
    const va = comparable(a, ta);
    const vb = comparable(b, tb);
    const d = va < vb ? -1 : va > vb ? 1 : 0;
    const result: Record<string, boolean> = {
      "=": d === 0,
      "<>": d !== 0,
      "<": d < 0,
      ">": d > 0,
      "<=": d <= 0,
      ">=": d >= 0,
    };
    return { type: "bool", value: result[op] ?? false };
  };
  const call = (name: string, args: Node[]): Value => {
    const arg = (index: number): Node => args[index] ?? { kind: "bool", value: false };
    const def = functions[name];
    if (def?.evaluate) {
      const values: Value[] = [];
      for (const a of args) {
        const list =
          a.kind === "range" ? rangeCells(a.from, a.to).map(([c, r]) => value(cellName(c, r))) : [evaluate(a)];
        for (const v of list) {
          if (v.type === "error") return v;
          values.push(v);
        }
      }
      return def.evaluate(values);
    }
    if (name === "IF") {
      const condition = evaluate(arg(0));
      if (condition.type === "error") return condition;
      if (condition.type !== "bool") return error("value", "condition");
      if (condition.value) return evaluate(arg(1));
      return args.length > 2 ? evaluate(arg(2)) : { type: "bool", value: false };
    }
    if (name === "AND" || name === "OR") {
      const list = listOf(args, "bool");
      if (!Array.isArray(list)) return list;
      if (list.length === 0) return error("value", "logic-argument");
      const values = list.map((v) => v.type === "bool" && v.value);
      return { type: "bool", value: name === "AND" ? values.every(Boolean) : values.some(Boolean) };
    }
    if (name === "NOT") {
      const v = evaluate(arg(0));
      if (v.type === "error") return v;
      if (v.type !== "bool") return error("value", "logic-argument");
      return { type: "bool", value: !v.value };
    }
    if (name === "ROUND" || name === "ABS") {
      const x = numberOf(evaluate(arg(0)));
      if (typeof x !== "number") return x;
      if (name === "ABS") return { type: "number", value: Math.abs(x) };
      const places = numberOf(evaluate(arg(1)));
      if (typeof places !== "number") return places;
      const factor = 10 ** Math.trunc(places);
      // half away from zero, as spreadsheets round
      return { type: "number", value: (Math.sign(x) * Math.round(Math.abs(x) * factor + 1e-9)) / factor };
    }
    const list = listOf(args, "number");
    if (!Array.isArray(list)) return list;
    const numbers = list.map((v) => (v.type === "number" ? v.value : 0));
    const total = numbers.reduce((s, x) => s + x, 0);
    if (name === "SUM") return { type: "number", value: total };
    if (name === "COUNT") return { type: "number", value: numbers.length };
    if (name === "AVERAGE") {
      return numbers.length === 0 ? error("div0", "average-empty") : { type: "number", value: total / numbers.length };
    }
    if (numbers.length === 0) return { type: "number", value: 0 };
    return { type: "number", value: name === "MIN" ? Math.min(...numbers) : Math.max(...numbers) };
  };
  return { value };
}

function comparable(v: Value, type: string): number | string {
  if (v.type === "number") return v.value;
  if (v.type === "bool") return v.value ? 1 : 0;
  if (v.type === "text") return v.value.toLowerCase();
  return type === "text" ? "" : 0;
}

/** The value of `cell` in `sheet`. */
export const compute = (sheet: Sheet, cell: string, lang: string, functions: Functions = {}): Value =>
  evaluator(sheet, lang, functions).value(cell.toUpperCase());

/** A value as its cell shows it in `lang`. */
export function asText(v: Value, lang: string): string {
  switch (v.type) {
    case "number":
      return numberText(v.value, lang);
    case "text":
      return v.value;
    case "bool":
      return v.value ? notation(lang).true : notation(lang).false;
    case "empty":
      return "";
    case "error":
      return notation(lang).errors[v.error];
  }
}

/** Whether two values are the same: numbers within a small tolerance, texts with case ignored. */
export function equal(a: Value, b: Value): boolean {
  if (a.type === "number" && b.type === "number") return Math.abs(a.value - b.value) < 1e-9;
  if (a.type === "text" && b.type === "text") return a.value.toLowerCase() === b.value.toLowerCase();
  if (a.type === "bool" && b.type === "bool") return a.value === b.value;
  if (a.type === "error" && b.type === "error") return a.error === b.error;
  return a.type === b.type;
}

// ---------- sheets from props ----------

/**
 * A cell as a block gives it: a number `value`, a `text`, a Boolean value `bool` or a `formula` in English notation
 * (=B2*$B$8); `formulaText` is a formula in English notation whose texts are in the page's language, a learner text.
 */
export interface CellDef {
  cell: string;
  value?: number;
  text?: string;
  bool?: boolean;
  formula?: string;
  formulaText?: string;
}

/** The formula of a cell, read. */
export function formulaOf(def: CellDef, functions: Functions = {}): Parsed | undefined {
  const formula = def.formulaText ?? def.formula;
  return formula === undefined ? undefined : parse(formula, "en", functions);
}

/** A formula as the content of a cell, its text in the notation of `lang`. */
export const formulaContent = (node: Node, lang: string, functions: Functions = {}): Content => ({
  kind: "formula",
  text: "=" + write(node, lang, functions),
  parsed: { ok: true, node },
});

/** A sheet of a block's cells; `values` replaces the numbers of some cells (a hidden sheet). */
export function build(
  defs: readonly CellDef[],
  lang: string,
  values: Readonly<Record<string, number>> = {},
  functions: Functions = {},
): Sheet {
  const sheet: Sheet = {};
  const put = (cell: string, value: Value) => (sheet[cell] = { kind: "value", value });
  for (const def of defs) {
    const cell = def.cell.toUpperCase();
    const parsed = formulaOf(def, functions);
    if (parsed) {
      sheet[cell] = parsed.ok
        ? formulaContent(parsed.node, lang, functions)
        : { kind: "formula", text: def.formulaText ?? def.formula ?? "", parsed };
    } else if (cell in values) put(cell, { type: "number", value: values[cell] ?? 0 });
    else if (def.value !== undefined) put(cell, { type: "number", value: def.value });
    else if (def.bool !== undefined) put(cell, { type: "bool", value: def.bool });
    else if (def.text !== undefined) put(cell, { type: "text", value: def.text });
  }
  for (const [cell, value] of Object.entries(values)) if (!(cell in sheet)) put(cell, { type: "number", value });
  return sheet;
}

/** The size of a sheet: the highest column and row of `cells`. */
export function size(cells: readonly string[]): { columns: number; rows: number } {
  let columns = 1;
  let rows = 1;
  for (const cell of cells) {
    const ref = parseRef(cell);
    if (!ref) continue;
    columns = Math.max(columns, ref.col + 1);
    rows = Math.max(rows, ref.row + 1);
  }
  return { columns, rows };
}

/** How far `to` is from `from`, in columns and rows. */
export function offset(from: string, to: string): [number, number] {
  const a = parseRef(from);
  const b = parseRef(to);
  return a && b ? [b.col - a.col, b.row - a.row] : [0, 0];
}

/** The kind of a value as a cell marks it. */
export type ValueKind = "number" | "text" | "bool" | "error" | "empty";

export const kindOf = (v: Value): ValueKind => v.type;
