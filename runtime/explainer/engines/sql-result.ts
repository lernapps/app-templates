// The result of an SQL query of the vetted engine (dec-vetted-engine), the same in the browser and in the build: the
// engine gives an Apache Arrow table, which becomes plain cells (string, number, boolean or null) that JSON carries,
// so that the build can compute the results of a task's solution in Node and the logic module compare a learner's
// result with them in the browser. A decimal becomes its number, a date its ISO date, a timestamp its ISO date and
// time in UTC, a big integer its number (its digits beyond 2^53), a list or struct its JSON text. Two results are the
// same when they have as many columns and the same rows, in the same order or in any order; the names of the columns
// do not count (a learner may name them as they like), numbers count to 12 significant digits.

/** A cell of a result. */
export type Cell = string | number | boolean | null;

/** A result table: its column names and its rows, at most MAX_ROWS of `count`. */
export interface Table {
  columns: string[];
  rows: Cell[][];
  /** The number of rows of the result; rows holds at most MAX_ROWS of them. */
  count: number;
}

/** What a query gives: its table, or the engine's error message. */
export type Result = Table | { error: string };

/** The answer of an SQL exercise: the query run, with its result on the visible and on the hidden database. */
export interface SqlAnswer {
  sql: string;
  visible: Result;
  hidden: Result;
}

/** The rows a result keeps; a larger result keeps its count. */
export const MAX_ROWS = 10_000;

/** The type ids of Apache Arrow that need a conversion (arrow's enum Type). */
const DECIMAL = 7;
const DATE = 8;
const TIMESTAMP = 10;

/** What the build and the browser read of an Arrow table, without depending on Arrow itself. */
export interface ArrowTable {
  numRows: number;
  schema: { fields: readonly { name: string; type: { typeId: number; scale?: number } }[] };
  getChildAt(index: number): { get(row: number): unknown } | null;
}

const twoDigits = (value: number) => String(value).padStart(2, "0");

/** The ISO date of `ms` since 1970 in UTC, with its time when `time`. */
function isoOf(ms: number, time: boolean): string {
  const date = new Date(ms);
  const day = `${date.getUTCFullYear()}-${twoDigits(date.getUTCMonth() + 1)}-${twoDigits(date.getUTCDate())}`;
  if (!time) return day;
  return `${day} ${twoDigits(date.getUTCHours())}:${twoDigits(date.getUTCMinutes())}:${twoDigits(date.getUTCSeconds())}`;
}

/** JSON of a value that may hold big integers. */
const json = (value: unknown) =>
  JSON.stringify(value, (_key, part: unknown) => (typeof part === "bigint" ? Number(part) : part)) ?? "null";

/** The cell of `value`, of the Arrow type `typeId` (with `scale` for a decimal). */
export function cellOf(value: unknown, typeId: number, scale = 0): Cell {
  if (value === null || value === undefined) return null;
  // a decimal is its digits without the point (Arrow's BigNum, whose primitive is that integer)
  if (typeId === DECIMAL) return Number(`${value as number}`) / 10 ** scale;
  if (typeId === DATE && typeof value === "number") return isoOf(value, false);
  if (typeId === TIMESTAMP && typeof value === "number") return isoOf(value, true);
  if (value instanceof Date) return isoOf(value.getTime(), typeId === TIMESTAMP);
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return value;
  const plain = (value as { toJSON?: () => unknown }).toJSON?.() ?? value;
  return json(plain);
}

/** The engine's own name of a column, as SQL writes it: count(*) for its count_star(). */
const readableColumn = (name: string) => (name === "count_star()" ? "count(*)" : name);

/** The result of an Arrow table, with at most MAX_ROWS rows. */
export function tableOf(arrow: ArrowTable): Table {
  const fields = arrow.schema.fields;
  const children = fields.map((_field, index) => arrow.getChildAt(index));
  const rows: Cell[][] = [];
  for (let row = 0; row < Math.min(arrow.numRows, MAX_ROWS); row++) {
    rows.push(fields.map((field, index) => cellOf(children[index]?.get(row), field.type.typeId, field.type.scale)));
  }
  return { columns: fields.map((field) => readableColumn(field.name)), rows, count: arrow.numRows };
}

/** Whether `value` is a result table. */
export function isTable(value: unknown): value is Table {
  if (typeof value !== "object" || value === null) return false;
  const table = value as Partial<Table>;
  return Array.isArray(table.columns) && Array.isArray(table.rows) && typeof table.count === "number";
}

/** Whether `value` is the answer of an SQL exercise. */
export function isSqlAnswer(value: unknown): value is SqlAnswer {
  if (typeof value !== "object" || value === null) return false;
  const answer = value as Partial<SqlAnswer>;
  return typeof answer.sql === "string" && answer.visible !== undefined && answer.hidden !== undefined;
}

/** A cell as it is compared: a number to 12 significant digits, -0 as 0. */
const compared = (cell: Cell): Cell => (typeof cell === "number" ? Number(cell.toPrecision(12)) + 0 : cell);

/** The rows of a table as they are compared, each as one text. */
const rowKeys = (table: Table) => table.rows.map((row) => JSON.stringify(row.map(compared)));

/** How a result differs from the expected one: in the number of columns, of rows, in the values, or not at all. */
export type Difference = "columns" | "rows" | "values" | undefined;

/** How `given` differs from `expected`, its rows in the same order or in any order. */
export function difference(given: Table, expected: Table, order: "any" | "exact" = "any"): Difference {
  if (given.columns.length !== expected.columns.length) return "columns";
  if (given.count !== expected.count) return "rows";
  const ours = rowKeys(given);
  const theirs = rowKeys(expected);
  if (order === "any") {
    ours.sort();
    theirs.sort();
  }
  return ours.every((key, index) => key === theirs[index]) ? undefined : "values";
}

/** The key of a query's result on a database, as the build computes it and the logic looks it up. */
export const resultKey = (database: string, sql: string) => `${database}\u0000${sql.trim()}`;
