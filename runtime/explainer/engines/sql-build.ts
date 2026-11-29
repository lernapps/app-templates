// The vetted SQL engine at build time (dec-vetted-engine), a Vite plugin of the explainer's build step (plugin.ts). The
// engine, DuckDB-WASM, is the one library outside vue and this runtime that an explainer's component may use, through
// this runtime (engines/sql.ts in the browser, engines/sql-logic.ts for an exercise), and only when the app declares
// engines: [sql] in src/app.yaml and has the vetted version (ENGINE_VERSION) in its devDependencies. A component that
// imports the engine in an app without the declaration fails the build, and nothing of the engine is built.
//
// Datasets: src/datasets/<database>/ holds one database, a CSV file <table>.csv per table (or <table>.csv.gz, gzipped,
// which the engine reads as it is: no extension needed, a fourth of the size or less) and dataset.yaml with its
// title, source and licence. Every database is used by a component; one an exercise hides (its prop hidden) has the
// same tables with the same columns as the one it shows. The build reports the size of each database, gzipped, and
// warns from DATASET_WARNING on.
//
// Exercises: for each block of an SQL exercise (a component whose logic imports engines/sql-logic) the build runs each
// task's solution and typical mistakes on both databases with the same engine in Node (its blocking build), which must
// give the solution a result and each mistake another one, and writes the results into virtual:lernapps/sql-results,
// which the logic module reads in the build and in the browser. virtual:lernapps/sql-engine gives the browser the URLs
// of the engine's WebAssembly and worker (only its eh build) and of the tables, all from the app's own origin, their
// columns, and the sizes gzipped, which a component says before the first run loads them. The engine's files, gzipped,
// must stay within ENGINE_BUDGET; the build reports their size.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { parse as parseYaml } from "yaml";
import type { Plugin } from "vite-plus";
import type { Text } from "../../shared/languages.ts";
import { isText, propsIn } from "../components/props.ts";
import type { ComponentExamples, Site } from "../content.ts";
import { attachDatabase, COLUMN_TYPE, createTable, identifier, type TableSchema, useDatabase } from "./sql-tables.ts";
import { difference, isTable, MAX_ROWS, resultKey, tableOf, type ArrowTable, type Result } from "./sql-result.ts";

/** The engines an app may declare. */
export const ENGINES = ["sql"] as const;
/** The engine's package, and the version vetted. */
export const ENGINE_PACKAGE = "@duckdb/duckdb-wasm";
export const ENGINE_VERSION = "1.32.0";
/** The budget of the engine's files, gzipped, in bytes. */
export const ENGINE_BUDGET = 10_000_000;
/** The size of a database, gzipped, in bytes, from which the build warns. */
export const DATASET_WARNING = 20_000_000;

/** The engine's modules of this runtime, as an app imports them and as its node_modules hold them. */
const RUNTIME_ENGINES = /@lernapps[\\/]app-templates[\\/](explainer[\\/]engines[\\/]|dist[\\/]explainer-engine-)/;

export const SQL_RESULTS = "virtual:lernapps/sql-results";
export const SQL_ENGINE = "virtual:lernapps/sql-engine";
const RULE = "dec-vetted-engine";

const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/** The names of the engine's own databases, which no database of the app may take. */
const RESERVED = new Set(["main", "memory", "system", "temp"]);
/** A table's file: CSV, or CSV gzipped, which the engine reads without an extension. */
const CSV = /^([a-z][a-z0-9_]*)\.csv(?:\.gz)?$/;

/** A database of src/datasets/. */
export interface Database {
  name: string;
  title: Text;
  source: Text;
  licence: string;
  /** Each table's CSV file, by the table's name; a table another refers to before it. */
  tables: ReadonlyMap<string, string>;
  /** The schema of each table that dataset.yaml gives one. */
  schemas: ReadonlyMap<string, TableSchema>;
  /** Its files, gzipped, in bytes. */
  bytes: number;
}

/** The databases of src/datasets/, or the problems with them. */
export function readDatasets(root: string, problems: string[]): Map<string, Database> {
  const folder = join(root, "src/datasets");
  const found = new Map<string, Database>();
  if (!existsSync(folder)) return found;
  for (const name of readdirSync(folder).sort()) {
    const path = join(folder, name);
    if (RESERVED.has(name)) {
      problems.push(
        `src/datasets/${name}: ${name} is a name the engine keeps for itself; rename the database (${RULE})`,
      );
      continue;
    }
    if (!statSync(path).isDirectory() || !NAME.test(name)) {
      problems.push(
        `src/datasets/${name}: not a database; src/datasets/ holds one folder per database, <name>/ with a lower-case name (${RULE})`,
      );
      continue;
    }
    const tables = new Map<string, string>();
    let meta: Record<string, unknown> | undefined;
    for (const file of readdirSync(path).sort()) {
      const at = `src/datasets/${name}/${file}`;
      if (file === "dataset.yaml") {
        const parsed: unknown = parseYaml(readFileSync(join(path, file), "utf8"));
        if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
          meta = parsed as Record<string, unknown>;
        }
      } else if (CSV.test(file) && file.startsWith("lernapps_")) {
        problems.push(
          `${at}: table names starting with lernapps_ are kept for the explainer's own tests; rename the table (${RULE})`,
        );
      } else if (CSV.test(file) && !tables.has(file.replace(CSV, "$1"))) {
        tables.set(file.replace(CSV, "$1"), join(path, file));
      } else {
        problems.push(
          `${at}: not part of a database; a database holds dataset.yaml and a file <table>.csv or <table>.csv.gz (gzipped) per table, the table's name in lower-case letters, digits and _ (${RULE})`,
        );
      }
    }
    const at = `src/datasets/${name}/dataset.yaml`;
    if (meta === undefined) {
      problems.push(`${at}: missing or no map; give the database's title, source and licence (${RULE})`);
      continue;
    }
    const { title, source, licence } = meta;
    const extra = Object.keys(meta).filter((key) => !["title", "source", "licence", "tables"].includes(key));
    if (!isText(title)) problems.push(`${at}: title is no text; give the database's title`);
    if (!isText(source))
      problems.push(`${at}: source is no text; say where the data come from, or that the app made them`);
    if (typeof licence !== "string" || licence.trim() === "") {
      problems.push(`${at}: licence is missing; give the licence of the data, e.g. CC0-1.0 or CC-BY-4.0`);
    }
    for (const key of extra)
      problems.push(`${at}: ${key} is no field of a database; its fields are title, source, licence and tables`);
    const schemas = schemasOf(meta["tables"], tables, at, problems);
    if (tables.size === 0) problems.push(`src/datasets/${name}/: no table; add a file <table>.csv`);
    if (!isText(title) || !isText(source) || typeof licence !== "string") continue;
    const bytes = [...tables.values()].reduce((sum, file) => sum + gzipSync(readFileSync(file)).length, 0);
    found.set(name, { name, title, source, licence, tables: inOrder(tables, schemas), schemas, bytes });
  }
  return found;
}

/** The header of a table's CSV file: its column names, in order. */
function headerOf(file: string): string[] {
  const bytes = readFileSync(file);
  const text = (file.endsWith(".gz") ? gunzipSync(bytes) : bytes).toString("utf8");
  return (text.split(/\r?\n/, 1)[0] ?? "").split(",").map((name) => name.trim().replace(/^"(.*)"$/, "$1"));
}

/**
 * The schemas of a database's tables (dataset.yaml tables:), each checked against its file: a type for each column of
 * the file in its order, a primary key and foreign keys of its columns, a foreign key to a column of another table.
 */
function schemasOf(
  value: unknown,
  tables: ReadonlyMap<string, string>,
  at: string,
  problems: string[],
): Map<string, TableSchema> {
  const schemas = new Map<string, TableSchema>();
  if (value === undefined) return schemas;
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    problems.push(`${at}: tables is no map; give each table's columns with their types, its primaryKey and references`);
    return schemas;
  }
  const isMap = (one: unknown): one is Record<string, unknown> =>
    typeof one === "object" && one !== null && !Array.isArray(one);
  for (const [table, given] of Object.entries(value)) {
    const where = `${at}: tables.${table}`;
    const file = tables.get(table);
    if (file === undefined) {
      problems.push(`${where}: the database has no table ${table}; its tables are ${[...tables.keys()].join(", ")}`);
      continue;
    }
    if (!isMap(given) || !isMap(given["columns"])) {
      problems.push(`${where}: give its columns, each with its type: columns: { id: INTEGER, name: VARCHAR }`);
      continue;
    }
    const extra = Object.keys(given).filter((key) => !["columns", "primaryKey", "references"].includes(key));
    for (const key of extra)
      problems.push(`${where}: ${key} is no field of a table; its fields are columns, primaryKey and references`);
    const columns = Object.entries(given["columns"]);
    const header = headerOf(file);
    if (columns.map(([name]) => name).join(",") !== header.join(",")) {
      problems.push(
        `${where}: the columns are ${columns.map(([name]) => name).join(", ")}, the file's are ${header.join(", ")}; give every column of the file, in its order`,
      );
    }
    for (const [column, type] of columns) {
      if (typeof type !== "string" || !COLUMN_TYPE.test(type)) {
        problems.push(
          `${where}.columns.${column}: ${JSON.stringify(type)} is no type; use INTEGER, BIGINT, DOUBLE, DECIMAL(p,s), VARCHAR, BOOLEAN, DATE, TIME or TIMESTAMP`,
        );
      }
    }
    const names = new Set(columns.map(([name]) => name));
    const key = given["primaryKey"];
    const primaryKey =
      key === undefined
        ? undefined
        : (Array.isArray(key) ? (key as unknown[]) : [key]).map((one) =>
            typeof one === "string" ? one : JSON.stringify(one),
          );
    for (const column of primaryKey ?? []) {
      if (!names.has(column)) problems.push(`${where}.primaryKey: ${column} is no column of the table`);
    }
    const references: Record<string, string> = {};
    if (given["references"] !== undefined) {
      if (!isMap(given["references"]))
        problems.push(`${where}.references: give each column with table.column: { land: laender.kuerzel }`);
      else {
        for (const [column, target] of Object.entries(given["references"])) {
          const [other = "", otherColumn = ""] = String(target).split(".");
          if (!names.has(column)) problems.push(`${where}.references.${column}: ${column} is no column of the table`);
          else if (!tables.has(other) || otherColumn === "") {
            problems.push(`${where}.references.${column}: ${String(target)} is no table.column of the database`);
          } else references[column] = `${other}.${otherColumn}`;
        }
      }
    }
    schemas.set(table, {
      columns: Object.fromEntries(columns.map(([name, type]) => [name, String(type).toUpperCase()])),
      ...(primaryKey === undefined ? {} : { primaryKey }),
      ...(Object.keys(references).length === 0 ? {} : { references }),
    });
  }
  return schemas;
}

/** The tables in the order the engine creates them: a table that another refers to before that one. */
function inOrder(tables: ReadonlyMap<string, string>, schemas: ReadonlyMap<string, TableSchema>): Map<string, string> {
  const ordered = new Map<string, string>();
  const visiting = new Set<string>();
  const visit = (table: string) => {
    if (ordered.has(table) || visiting.has(table)) return;
    visiting.add(table);
    for (const target of Object.values(schemas.get(table)?.references ?? {})) visit(target.split(".")[0] ?? "");
    const file = tables.get(table);
    if (file !== undefined) ordered.set(table, file);
  };
  for (const table of tables.keys()) visit(table);
  return ordered;
}

/** The engine's files in the app's node_modules: its WebAssembly, worker and module for the browser, and for Node. */
export interface EngineFiles {
  dist: string;
  version: string;
}

/** The engine as the app has it installed, or the problem. */
export function engineFiles(root: string): EngineFiles | string {
  const install = `add it with npm install --save-dev --save-exact ${ENGINE_PACKAGE}@${ENGINE_VERSION}`;
  let manifest: string;
  try {
    // its package.json is not among its exports: the folder of a file that is
    const wasm = createRequire(join(root, "package.json")).resolve(`${ENGINE_PACKAGE}/dist/duckdb-eh.wasm`);
    manifest = join(dirname(dirname(wasm)), "package.json");
  } catch {
    return `src/app.yaml: engines: [sql] needs ${ENGINE_PACKAGE} ${ENGINE_VERSION}, which is not installed; ${install} (${RULE})`;
  }
  const version = (JSON.parse(readFileSync(manifest, "utf8")) as { version?: string }).version ?? "";
  if (version !== ENGINE_VERSION) {
    return `src/app.yaml: engines: [sql] needs ${ENGINE_PACKAGE} ${ENGINE_VERSION}, the version vetted, not ${version}; ${install} (${RULE})`;
  }
  return { dist: join(dirname(manifest), "dist"), version };
}

const gzipped = new Map<string, number>();
/** The size of a file gzipped, once per file and size. */
function gzipSize(file: string): number {
  const key = `${file}:${statSync(file).size}`;
  let size = gzipped.get(key);
  if (size === undefined) {
    size = gzipSync(readFileSync(file)).length;
    gzipped.set(key, size);
  }
  return size;
}

/** The size of the engine's files the browser loads, gzipped: its eh WebAssembly, its worker and its module. */
export const engineBytes = (files: EngineFiles) =>
  ["duckdb-eh.wasm", "duckdb-browser-eh.worker.js", "duckdb-browser.mjs"].reduce(
    (sum, file) => sum + gzipSize(join(files.dist, file)),
    0,
  );

/** A query of an SQL exercise's block: what the build runs, where it is. */
interface Query {
  database: string;
  sql: string;
  place: string;
  /** "solution", the index of the mistake, or "example" (of the block's examples of `kind`, at `task`). */
  of: "solution" | "example" | number;
  task: number;
  kind?: "accepted" | "rejected";
  /** Whether the order of the rows counts, for a task's queries. */
  order?: "any" | "exact";
}

/** What the build reads of an SQL component's block props. */
interface SqlBlock {
  place: string;
  database?: string;
  hidden?: string;
  queries: Query[];
  /** What is wrong with its typical mistakes, before anything runs. */
  patterns: string[];
}

/** The SQL blocks of the site: its components that use the engine, with the queries of the exercises. */
function sqlBlocks(site: Site): SqlBlock[] {
  return site.components
    .filter((use) => use.component.engine === "sql")
    .map(({ block, component, place }) => {
      const props = propsIn(block.props, component, site.app.languages[0] ?? "de");
      const text = (value: unknown) => (typeof value === "string" ? value : undefined);
      const database = text(props["database"]);
      const hidden = text(props["hidden"]);
      const queries: Query[] = [];
      const patterns: string[] = [];
      if (component.exercise) {
        // the block's examples, each a query (exampleAnswers)
        for (const kind of ["accepted", "rejected"] as const) {
          (block.examples?.[kind] ?? []).forEach((example, at) => {
            for (const db of [database, hidden]) {
              if (db !== undefined && typeof example.answer === "string") {
                queries.push({ database: db, sql: example.answer, place, of: "example", task: at, kind });
              }
            }
          });
        }
        const tasks = Array.isArray(props["tasks"]) ? (props["tasks"] as Record<string, unknown>[]) : [];
        tasks.forEach((task, index) => {
          for (const db of [database, hidden]) {
            if (db === undefined) continue;
            const solution = text(task["solution"]);
            const order = task["order"] === "exact" ? "exact" : "any";
            if (solution !== undefined) {
              queries.push({ database: db, sql: solution, place, of: "solution", task: index, order });
            }
            const mistakes = Array.isArray(task["mistakes"]) ? (task["mistakes"] as Record<string, unknown>[]) : [];
            mistakes.forEach((mistake, at) => {
              // a mistake that is an error has no query to run: its pattern must be a regular expression
              const error = text(mistake["error"]);
              if (error !== undefined) {
                try {
                  new RegExp(error, "i");
                } catch {
                  patterns.push(
                    `${place}: task ${index + 1}, mistake ${at + 1}: error ${JSON.stringify(error)} is no regular expression (${RULE})`,
                  );
                }
              }
              if ((error === undefined) === (text(mistake["sql"]) === undefined)) {
                patterns.push(
                  `${place}: task ${index + 1}, mistake ${at + 1}: give sql, a query that makes the mistake, or error, a pattern of the engine's message, not both (${RULE})`,
                );
              }
              const sql = text(mistake["sql"]);
              if (sql !== undefined) queries.push({ database: db, sql, place, of: at, task: index, order });
            });
          }
        });
      }
      return {
        place,
        patterns,
        ...(database === undefined ? {} : { database }),
        ...(hidden === undefined ? {} : { hidden }),
        queries,
      };
    });
}

/** The engine in Node, its blocking build: a connection that answers at once. */
interface NodeConnection {
  query(sql: string): ArrowTable & { toArray(): { toJSON(): Record<string, unknown> }[] };
}

/** What the engine does once its tables are loaded, as in the browser (engines/sql.ts). */
const LOCKED = [
  "SET autoinstall_known_extensions = false",
  "SET autoload_known_extensions = false",
  "SET custom_extension_repository = '/no-extensions'",
  "SET enable_external_access = false",
  "SET lock_configuration = true",
];
const firstLine = (error: unknown) => (error instanceof Error ? error.message : String(error)).split("\n")[0] ?? "";

/** Starts the engine in Node with every table of `databases`, each in the schema of its database. */
async function nodeEngine(files: EngineFiles, databases: ReadonlyMap<string, Database>): Promise<NodeConnection> {
  const require = createRequire(join(files.dist, "duckdb-node-blocking.cjs"));
  const duckdb = require("./duckdb-node-blocking.cjs") as {
    createDuckDB(
      bundles: Record<string, { mainModule: string; mainWorker: string }>,
      logger: unknown,
      runtime: unknown,
    ): Promise<{
      instantiate(): Promise<unknown>;
      connect(): NodeConnection;
      registerFileBuffer(name: string, buffer: Uint8Array): void;
    }>;
    VoidLogger: new () => unknown;
    NODE_RUNTIME: unknown;
  };
  const at = (file: string) => join(files.dist, file);
  const db = await duckdb.createDuckDB(
    {
      mvp: { mainModule: at("duckdb-mvp.wasm"), mainWorker: at("duckdb-node-mvp.worker.cjs") },
      eh: { mainModule: at("duckdb-eh.wasm"), mainWorker: at("duckdb-node-eh.worker.cjs") },
    },
    new duckdb.VoidLogger(),
    duckdb.NODE_RUNTIME,
  );
  await db.instantiate();
  const connection = db.connect();
  for (const database of databases.values()) {
    connection.query(attachDatabase(database.name));
    for (const statement of useDatabase(database.name)) connection.query(statement);
    for (const [table, file] of database.tables) {
      const name = `${database.name}/${table}.csv${file.endsWith(".gz") ? ".gz" : ""}`;
      db.registerFileBuffer(name, new Uint8Array(readFileSync(file)));
      for (const statement of createTable(table, name, database.schemas.get(table))) {
        connection.query(statement);
      }
    }
  }
  for (const setting of LOCKED) connection.query(setting);
  return connection;
}

/** The result of `sql` on `database`, as the browser runs it: in a transaction that is rolled back. */
function runIn(connection: NodeConnection, database: string, sql: string): Result {
  for (const statement of useDatabase(database)) connection.query(statement);
  connection.query("BEGIN TRANSACTION");
  try {
    return tableOf(connection.query(sql));
  } catch (error) {
    return { error: firstLine(error) };
  } finally {
    try {
      connection.query("ROLLBACK");
    } catch {
      // the query ended the transaction itself
    }
  }
}

/** What the build learnt of the engine and the datasets: the modules it writes, or the problems. */
export interface Prepared {
  problems: string[];
  results: Record<string, Result>;
  columns: Map<string, Map<string, string[]>>;
  databases: Map<string, Database>;
  files?: EngineFiles;
}

/** Reads the datasets, checks the declaration and the blocks, and runs every query of the exercises. */
export async function prepare(root: string, site: Site): Promise<Prepared> {
  const problems: string[] = [];
  const declared = (site.app.engines ?? []).includes("sql");
  const blocks = sqlBlocks(site);
  const prepared: Prepared = { problems, results: {}, columns: new Map(), databases: new Map() };
  if (!declared) {
    for (const block of blocks) {
      problems.push(
        `${block.place}: its component uses the SQL engine, which an app declares in src/app.yaml with engines: [sql] (${RULE})`,
      );
    }
    if (existsSync(join(root, "src/datasets"))) {
      problems.push(
        `src/datasets/: databases are for the SQL engine; declare engines: [sql] in src/app.yaml (${RULE})`,
      );
    }
    return prepared;
  }
  problems.push(...blocks.flatMap((block) => block.patterns));
  const files = engineFiles(root);
  if (typeof files === "string") {
    problems.push(files);
    return prepared;
  }
  prepared.files = files;
  const databases = readDatasets(root, problems);
  prepared.databases = databases;
  const used = new Set<string>();
  for (const block of blocks) {
    for (const [prop, name] of [
      ["database", block.database],
      ["hidden", block.hidden],
    ] as const) {
      if (name === undefined) continue;
      used.add(name);
      if (!databases.has(name)) {
        problems.push(
          `${block.place}: its ${prop} ${name} is no database of src/datasets/; the databases are ${[...databases.keys()].join(", ") || "none"} (${RULE})`,
        );
      }
    }
  }
  for (const name of databases.keys()) {
    if (!used.has(name))
      problems.push(`src/datasets/${name}/: no component uses this database; use it or remove it (${RULE})`);
  }
  if (problems.length > 0) return prepared;
  let connection: NodeConnection;
  try {
    connection = await nodeEngine(files, databases);
  } catch (error) {
    problems.push(`src/datasets/: the engine could not load the databases: ${firstLine(error)} (${RULE})`);
    return prepared;
  }
  for (const database of databases.values()) {
    const tables = new Map<string, string[]>();
    for (const table of database.tables.keys()) {
      const described = connection.query(`DESCRIBE ${identifier(database.name)}.${identifier(table)}`);
      tables.set(
        table,
        described.toArray().map((row) => String(row.toJSON()["column_name"])),
      );
    }
    prepared.columns.set(database.name, tables);
  }
  for (const block of blocks) {
    // the hidden database has the tables and columns of the one shown, so that every query runs on both
    if (block.database !== undefined && block.hidden !== undefined) {
      const shown = prepared.columns.get(block.database);
      const hidden = prepared.columns.get(block.hidden);
      for (const [table, columns] of shown ?? []) {
        const other = hidden?.get(table);
        if (other === undefined) {
          problems.push(
            `${block.place}: the hidden database ${block.hidden} has no table ${table} of ${block.database} (${RULE})`,
          );
        } else if (other.join(",") !== columns.join(",")) {
          problems.push(
            `${block.place}: the table ${table} has the columns ${columns.join(", ")} in ${block.database} and ${other.join(", ")} in the hidden database ${block.hidden}; give both the same columns (${RULE})`,
          );
        }
      }
    }
    for (const query of block.queries) {
      const key = resultKey(query.database, query.sql);
      const result = (prepared.results[key] ??= runIn(connection, query.database, query.sql));
      const which = query.of === "solution" ? "the solution" : query.of === "example" ? "" : `mistake ${query.of + 1}`;
      // an example may be a query that does not run: its answer is then wrong
      if (query.of === "example") continue;
      if ("error" in result) {
        problems.push(
          `${query.place}: task ${query.task + 1}, ${which} does not run on ${query.database}: ${result.error} (vue-component-exercise-contract)`,
        );
      } else if (result.count > MAX_ROWS) {
        problems.push(
          `${query.place}: task ${query.task + 1}, ${which} gives ${result.count} rows on ${query.database}, more than ${MAX_ROWS}, which a result keeps; ask for fewer rows (${RULE})`,
        );
      }
    }
    // a typical mistake gives another result than the solution, on one of the databases at least
    const tasks = new Set(block.queries.filter((query) => query.of !== "example").map((query) => query.task));
    for (const task of tasks) {
      const of = block.queries.filter((query) => query.task === task);
      const mistakes = new Set(of.flatMap((query) => (typeof query.of === "number" ? [query.of] : [])));
      for (const mistake of mistakes) {
        const same = [block.database, block.hidden].every((database) => {
          const solution = of.find((query) => query.of === "solution" && query.database === database);
          const wrong = of.find((query) => query.of === mistake && query.database === database);
          if (solution === undefined || wrong === undefined) return false;
          const right = prepared.results[resultKey(database ?? "", solution.sql)];
          const given = prepared.results[resultKey(database ?? "", wrong.sql)];
          return isTable(right) && isTable(given) && difference(given, right, solution.order) === undefined;
        });
        if (same) {
          problems.push(
            `${block.place}: task ${task + 1}, mistake ${mistake + 1} gives the result of the solution on both databases, so it would count as right; give a query that makes the mistake (vue-component-exercise-contract)`,
          );
        }
      }
    }
  }
  return prepared;
}

/**
 * The examples of an SQL exercise's block with each query as the answer the component gives for it: the query with
 * its results on the database shown and on the hidden one.
 */
export function exampleAnswers(
  examples: ComponentExamples | undefined,
  props: Record<string, unknown>,
  results: Readonly<Record<string, Result>>,
): ComponentExamples | undefined {
  if (examples === undefined) return undefined;
  const answer = (sql: unknown): unknown =>
    typeof sql !== "string"
      ? sql
      : {
          sql,
          visible: results[resultKey(String(props["database"]), sql)],
          hidden: results[resultKey(String(props["hidden"]), sql)],
        };
  const of = (list: NonNullable<ComponentExamples["accepted"]>) =>
    list.map((example) => ({ ...example, answer: answer(example.answer) }));
  return {
    ...(examples.accepted === undefined ? {} : { accepted: of(examples.accepted) }),
    ...(examples.rejected === undefined ? {} : { rejected: of(examples.rejected) }),
  };
}

/** The module of the results of the exercises' queries. */
export const resultsModule = (prepared: Prepared) =>
  [
    `export default ${JSON.stringify(prepared.results)};`,
    `export const tables = ${JSON.stringify(Object.fromEntries([...prepared.columns].map(([name, tables]) => [name, Object.fromEntries(tables)])))};`,
    "",
  ].join("\n");

/** The module of the engine's files and the databases for the browser, each a URL of the app's own origin. */
export function engineModule(root: string, prepared: Prepared): string {
  const files = prepared.files;
  if (files === undefined) throw new Error("the SQL engine is not installed");
  const lines = [
    `import wasm from ${JSON.stringify(`${ENGINE_PACKAGE}/dist/duckdb-eh.wasm?url`)};`,
    `import worker from ${JSON.stringify(`${ENGINE_PACKAGE}/dist/duckdb-browser-eh.worker.js?url`)};`,
  ];
  const databases: string[] = [];
  let index = 0;
  for (const database of prepared.databases.values()) {
    const tables: string[] = [];
    for (const [table, file] of database.tables) {
      const id = `table${index++}`;
      lines.push(`import ${id} from ${JSON.stringify(`/${file.slice(root.length + 1).replaceAll("\\", "/")}?url`)};`);
      const columns = prepared.columns.get(database.name)?.get(table) ?? [];
      const schema = database.schemas.get(table);
      tables.push(
        `${JSON.stringify(table)}: { url: ${id}, columns: ${JSON.stringify(columns)}${schema === undefined ? "" : `, schema: ${JSON.stringify(schema)}`} }`,
      );
    }
    databases.push(`${JSON.stringify(database.name)}: { bytes: ${database.bytes}, tables: { ${tables.join(", ")} } }`);
  }
  lines.push(
    `export const engine = { wasm, worker, bytes: ${engineBytes(files)}, load: () => import(${JSON.stringify(ENGINE_PACKAGE)}) };`,
    `export const databases = { ${databases.join(", ")} };`,
    "",
  );
  return lines.join("\n");
}

/**
 * The plugin of the engine: the two modules, prepared once per content (`site`); the budget of the engine and the
 * sizes of the databases in the bundle.
 */
export function sqlEngine(root: () => string, site: () => Site): Plugin & { prepared(): Promise<Prepared> } {
  let cache: { site: Site; prepared: Promise<Prepared> } | undefined;
  const prepared = (): Promise<Prepared> => {
    const current = site();
    if (cache?.site !== current) cache = { site: current, prepared: prepare(root(), current) };
    return cache.prepared;
  };
  const declared = () => (site().app.engines ?? []).includes("sql");
  return {
    name: "lernapps-explainer-sql",
    prepared,
    // the engine's modules of this runtime import the modules this plugin writes: Vite, not Node, loads them, also for
    // the build's server renderer and the unit tests
    config(config) {
      // only for an app that declares the engine: any other keeps Node loading this runtime
      const app = join(config.root ?? process.cwd(), "src/app.yaml");
      if (!existsSync(app) || !/^engines:.*\bsql\b/m.test(readFileSync(app, "utf8"))) return undefined;
      return {
        ssr: { noExternal: ["@lernapps/app-templates"] },
        test: { server: { deps: { inline: [RUNTIME_ENGINES] } } },
      } as Record<string, unknown>;
    },
    resolveId(id) {
      return id === SQL_RESULTS || id === SQL_ENGINE ? `\0${id}` : undefined;
    },
    async load(id) {
      if (id !== `\0${SQL_RESULTS}` && id !== `\0${SQL_ENGINE}`) return undefined;
      if (!declared()) {
        throw new Error(
          `a component uses the SQL engine, which an app declares in src/app.yaml with engines: [sql] (${RULE})`,
        );
      }
      const ready = await prepared();
      if (ready.problems.length > 0) throw new Error(ready.problems.join("\n"));
      return id === `\0${SQL_RESULTS}` ? resultsModule(ready) : engineModule(root(), ready);
    },
    async generateBundle(_options, bundle) {
      if (!declared()) return;
      const ready = await prepared();
      let bytes = 0;
      for (const output of Object.values(bundle)) {
        if (output.type === "asset") {
          const names = [...(output.originalFileNames ?? []), ...(output.names ?? [])].join(" ");
          if (/duckdb-(eh\.wasm|browser-eh\.worker\.js)/.test(names)) {
            bytes += gzipSync(typeof output.source === "string" ? output.source : Buffer.from(output.source)).length;
          }
        } else if (output.moduleIds.some((module) => /[\\/](@duckdb|apache-arrow)[\\/]/.test(module))) {
          bytes += gzipSync(output.code).length;
        }
      }
      const mb = (value: number) => (value / 1_000_000).toFixed(1);
      this.info(
        `lernapps explainer: the SQL engine (${ENGINE_PACKAGE} ${ENGINE_VERSION}) is ${mb(bytes)} MB gzipped, of its budget of ${mb(ENGINE_BUDGET)} MB; the databases: ${[...ready.databases.values()].map((database) => `${database.name} ${(database.bytes / 1000).toFixed(1)} kB`).join(", ")}`,
      );
      if (bytes > ENGINE_BUDGET) {
        this.error(
          `the SQL engine is ${mb(bytes)} MB gzipped, more than its budget of ${mb(ENGINE_BUDGET)} MB (${RULE})`,
        );
      }
      for (const database of ready.databases.values()) {
        if (database.bytes > DATASET_WARNING) {
          this.warn(
            `lernapps explainer: the database ${database.name} is ${mb(database.bytes)} MB gzipped, which a learner loads on the first run; more than ${mb(DATASET_WARNING)} MB is a lot on a phone`,
          );
        }
      }
    },
  };
}
