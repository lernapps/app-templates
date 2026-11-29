// The vetted SQL engine in the browser (@lernapps/app-templates/explainer/engines/sql, dec-vetted-engine): DuckDB-WASM,
// which only an app that declares engines: [sql] in src/app.yaml gets (sql-build.ts writes virtual:lernapps/sql-engine
// for it, and fails the build of any other app that imports this module). Nothing of the engine loads with the page:
// the first "Ausführen" imports it, starts its worker and loads its WebAssembly, both from the app's own origin, then
// the tables of the databases the page's components use, each into a schema of its name. Then it switches off
// extensions and access to files and the network and locks its configuration, so that a query reaches no other host
// and loads nothing more. Each query runs on one database (USE; each is a database of its own in the engine, so that a learner's tables
// with foreign keys work) in a transaction that is rolled back.
//
// SqlQuery is the component an app's own component wraps: a field for the query, "Ausführen" (also Ctrl+Enter), the
// size the first run loads, said before it, the result as a table with its caption, an error in words of the page's
// language with the engine's message, and a text when the browser cannot run the engine. With a hidden database it
// runs each query on both and emits answer with the query and the two results (SqlAnswer), the answer of an SQL
// exercise (sql-logic.ts); it emits undefined once the query changes, until it runs again.
// the types of the modules the build writes, for an app's type check too, which reads this file from node_modules
// oxlint-disable-next-line typescript/triple-slash-reference
/// <reference path="./virtual.d.ts" />
import { defineComponent, h, onBeforeUnmount, onMounted, ref, useId, type PropType, type VNode } from "vue";
import { UNAVAILABLE_EVENT } from "../tasks.ts";
import { explainError } from "./sql-errors.ts";
import { attachDatabase, createTable, useDatabase } from "./sql-tables.ts";
import { databases, engine } from "virtual:lernapps/sql-engine";
import { tableOf, type ArrowTable, type Cell, type Result, type SqlAnswer, type Table } from "./sql-result.ts";

export type { Cell, Result, SqlAnswer, Table } from "./sql-result.ts";

/** The rows a result shows; the caption says how many it has. */
export const SHOWN_ROWS = 50;

/** The engine's connection, as far as this module uses it. */
interface Connection {
  query(sql: string): Promise<ArrowTable>;
}

/** Runs one query on one database at a time. */
interface Runner {
  databases: ReadonlySet<string>;
  run(database: string, sql: string): Promise<Result>;
}

/** The browser cannot run the engine: no WebAssembly, no worker, or the engine did not start. */
export class EngineUnavailable extends Error {}

/** The first line of an error's message. */
const messageOf = (error: unknown) =>
  (error instanceof Error ? error.message : String(error)).split("\n")[0]?.trim() ?? "";

/** What the engine may do once the tables are loaded: no extensions, no files, no network, nothing to change that. */
const LOCKED = [
  "SET autoinstall_known_extensions = false",
  "SET autoload_known_extensions = false",
  "SET custom_extension_repository = '/no-extensions'",
  "SET enable_external_access = false",
  "SET lock_configuration = true",
];

let runner: Promise<Runner> | undefined;
/** The engine's worker, ended when the engine starts again with more databases. */
let worker: Worker | undefined;
/**
 * The databases the components of the page use, which the engine loads on its first run: each field adds its own as
 * it mounts, so that one engine serves every field of the page, loaded once.
 */
const wanted = new Set<string>();

/** Adds the databases of a field, mounted, to those the engine loads. */
export const useDatabases = (names: readonly string[]) => {
  for (const name of names) wanted.add(name);
};

/** Starts the engine with the tables of `names`. */
async function open(names: ReadonlySet<string>): Promise<Runner> {
  if (typeof WebAssembly !== "object" || typeof Worker !== "function") throw new EngineUnavailable("no WebAssembly");
  let connection: Connection;
  let duckdb: Awaited<ReturnType<typeof engine.load>>;
  let db: InstanceType<typeof duckdb.AsyncDuckDB>;
  try {
    duckdb = await engine.load();
    worker?.terminate();
    worker = new Worker(engine.worker);
    db = new duckdb.AsyncDuckDB(new duckdb.VoidLogger(), worker);
    await db.instantiate(engine.wasm);
    connection = (await db.connect()) as unknown as Connection;
  } catch (error) {
    throw new EngineUnavailable(messageOf(error));
  }
  for (const name of names) {
    const tables = databases[name]?.tables ?? {};
    await connection.query(attachDatabase(name));
    for (const statement of useDatabase(name)) await connection.query(statement);
    for (const [table, { url, schema }] of Object.entries(tables)) {
      const response = await fetch(url);
      if (!response.ok) throw new EngineUnavailable(`${url}: ${response.status}`);
      // a gzipped table as the engine reads it, unless the server already unpacked it (Content-Encoding: gzip)
      const bytes = new Uint8Array(await response.arrayBuffer());
      const file = `${name}/${table}.csv${bytes[0] === 0x1f && bytes[1] === 0x8b ? ".gz" : ""}`;
      await db.registerFileBuffer(file, bytes);
      for (const statement of createTable(table, file, schema)) await connection.query(statement);
    }
  }
  for (const setting of LOCKED) await connection.query(setting);
  let queue: Promise<unknown> = Promise.resolve();
  return {
    databases: names,
    run(database, sql) {
      const next = queue.then(async (): Promise<Result> => {
        for (const statement of useDatabase(database)) await connection.query(statement);
        await connection.query("BEGIN TRANSACTION");
        try {
          return tableOf(await connection.query(sql));
        } catch (error) {
          return { error: messageOf(error) };
        } finally {
          await connection.query("ROLLBACK").catch(() => undefined);
        }
      });
      queue = next.catch(() => undefined);
      return next;
    },
  };
}

/** The engine with the databases the page's components use, started on first use, again for a database it lacks. */
async function runnerFor(names: readonly string[]): Promise<Runner> {
  for (const name of names) wanted.add(name);
  const current = runner === undefined ? undefined : await runner.catch(() => undefined);
  if (current !== undefined && names.every((name) => current.databases.has(name))) return current;
  const opening = open(new Set(wanted));
  runner = opening;
  opening.catch(() => (runner = undefined));
  return opening;
}

/** Whether the engine has run on this page, so that its size need not be said again. */
const started = ref(false);

/** The texts of SqlQuery in German and English; another language gets the English ones. */
const TEXTS = {
  de: {
    label: "Deine SQL-Abfrage",
    run: "Ausführen",
    keys: "Strg+Enter führt die Abfrage auch aus.",
    size: (mb: string) => `Beim ersten Ausführen lädt die Seite die Datenbank, etwa ${mb} MB.`,
    tables: "Tabellen",
    loading: "Die Datenbank wird geladen …",
    starting: "Die Datenbank startet noch. Warte auf das Ergebnis, dann prüfe.",
    cannotCheck:
      "Hier kann die Abfrage nicht laufen, darum kann die Seite sie nicht prüfen. Schreibe sie trotzdem auf und vergleiche sie mit der Lösung.",
    running: "Die Abfrage läuft …",
    empty: "Schreibe zuerst eine Abfrage.",
    result: (count: number, shown: number) =>
      `Ergebnis: ${count} ${count === 1 ? "Zeile" : "Zeilen"}${count > shown ? `, die ersten ${shown} gezeigt` : ""}`,
    finished: (count: number) => `Die Abfrage ist fertig: ${count} ${count === 1 ? "Zeile" : "Zeilen"}.`,
    changed: "Die Abfrage hat sich geändert. Führe sie aus, um ihr Ergebnis zu sehen.",
    error: "Die Abfrage läuft nicht. Die Datenbank meldet:",
    unavailable:
      "Dein Browser kann die Datenbank nicht starten: Sie braucht WebAssembly, das hier fehlt oder abgeschaltet ist. Die Aufgabe und die Tabellen stehen trotzdem hier, du kannst die Abfrage auch auf Papier schreiben.",
    hiddenError: "Auf den verdeckten Daten läuft die Abfrage nicht:",
  },
  en: {
    label: "Your SQL query",
    run: "Run",
    keys: "Ctrl+Enter runs the query too.",
    size: (mb: string) => `The first run loads the database, about ${mb} MB.`,
    tables: "Tables",
    loading: "Loading the database …",
    starting: "The database is still starting. Wait for the result, then check.",
    cannotCheck:
      "The query cannot run here, so the page cannot check it. Write it down anyway and compare it with the solution.",
    running: "Running the query …",
    empty: "First write a query.",
    result: (count: number, shown: number) =>
      `Result: ${count} ${count === 1 ? "row" : "rows"}${count > shown ? `, the first ${shown} shown` : ""}`,
    finished: (count: number) => `The query has finished: ${count} ${count === 1 ? "row" : "rows"}.`,
    changed: "The query has changed. Run it to see its result.",
    error: "The query does not run. The database says:",
    unavailable:
      "Your browser cannot start the database: it needs WebAssembly, which is missing or switched off here. The task and the tables are still here; you can write the query on paper too.",
    hiddenError: "On the hidden data the query does not run:",
  },
} as const;

/** The size of `bytes` in whole MB, rounded up. */
const megabytes = (bytes: number) => String(Math.max(1, Math.ceil(bytes / 1_000_000)));

/** A cell as the table shows it. */
const shownCell = (cell: Cell): VNode | string =>
  cell === null ? h("span", { class: "explainer-sql-null" }, "NULL") : String(cell);

/** The table of a result, with its caption. */
function resultTable(table: Table, caption: string, captionId: string): VNode {
  return h("div", { class: "explainer-sql-result", role: "region", "aria-labelledby": captionId, tabindex: 0 }, [
    h("table", [
      h("caption", { id: captionId }, caption),
      h("thead", [
        h(
          "tr",
          table.columns.map((column) => h("th", { scope: "col" }, column)),
        ),
      ]),
      h(
        "tbody",
        table.rows.slice(0, SHOWN_ROWS).map((row) =>
          h(
            "tr",
            row.map((cell) => h("td", shownCell(cell))),
          ),
        ),
      ),
    ]),
  ]);
}

/**
 * A query on a database of the app: the field, "Ausführen" and the result. With `hidden`, it runs each query on that
 * database too and emits answer with both results.
 */
export const SqlQuery = defineComponent({
  name: "SqlQuery",
  props: {
    /** The database the learner sees, by its folder in src/datasets/. */
    database: { type: String, required: true },
    /** The database with the same tables that the learner does not see, for an exercise. */
    hidden: { type: String, default: undefined },
    /** The page's language, which the explainer gives the app's component as its prop lang. */
    lang: { type: String, default: "de" },
    /** The query the field starts with. */
    initial: { type: String, default: "" },
    /** Whether the explainer checked the answer the component has now. */
    checked: { type: Boolean, default: false },
    /** The tables the field lists under "Tabellen", for a task that needs only some; all of the database without it. */
    tables: { type: Array as PropType<readonly string[] | undefined>, default: undefined },
  },
  emits: { answer: (_answer: SqlAnswer | undefined) => true },
  setup(props, { emit }) {
    const id = useId();
    const sql = ref(props.initial);
    const ran = ref<string | undefined>(undefined);
    const result = ref<Result | undefined>(undefined);
    const hiddenError = ref<string | undefined>(undefined);
    const status = ref("");
    const unavailable = ref(false);
    const busy = ref(false);
    // how many runs ended, for the end-to-end tests to wait for one
    const runs = ref(0);
    // the status says the result's size only to a screen reader: the table's caption shows it
    const statusHidden = ref(false);
    const root = ref<HTMLElement | null>(null);
    /** The browser cannot run the engine: says so, and tells the explainer, which offers the solution. */
    function markUnavailable(): void {
      unavailable.value = true;
      root.value?.dispatchEvent(
        new CustomEvent(UNAVAILABLE_EVENT, { bubbles: true, detail: { message: texts().cannotCheck } }),
      );
    }
    // "Prüfen" while the first query still runs: wait for it, rather than "write a query first"
    const onSubmit = (event: Event) => {
      if (!busy.value) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      status.value = texts().starting;
      statusHidden.value = false;
    };
    let form: HTMLFormElement | null = null;
    onMounted(() => {
      useDatabases(used());
      // after the explainer has hydrated the island and listens
      if (typeof WebAssembly !== "object" || typeof Worker !== "function") setTimeout(markUnavailable, 0);
      form = root.value?.closest("form") ?? null;
      form?.addEventListener("submit", onSubmit, { capture: true });
    });
    onBeforeUnmount(() => form?.removeEventListener("submit", onSubmit, { capture: true }));
    const texts = () => (props.lang === "de" ? TEXTS.de : TEXTS.en);
    const used = () => (props.hidden === undefined ? [props.database] : [props.database, props.hidden]);
    // the first run loads the engine and the databases of the page's fields: one number for every field, the
    // engine with all the app's databases, as the build measured them
    const bytes = () => engine.bytes + Object.values(databases).reduce((sum, database) => sum + database.bytes, 0);

    async function run(): Promise<void> {
      const query = sql.value.trim();
      if (busy.value) return;
      if (query === "") {
        status.value = texts().empty;
        return;
      }
      busy.value = true;
      statusHidden.value = false;
      status.value = started.value ? texts().running : texts().loading;
      try {
        const engineRunner = await runnerFor(used());
        started.value = true;
        status.value = texts().running;
        const visible = await engineRunner.run(props.database, query);
        const hidden = props.hidden === undefined ? visible : await engineRunner.run(props.hidden, query);
        result.value = visible;
        ran.value = sql.value;
        hiddenError.value = "error" in hidden && !("error" in visible) ? hidden.error : undefined;
        // for a screen reader: that the query has finished, not the caption of the table once more
        status.value = "error" in visible ? "" : texts().finished(visible.count);
        statusHidden.value = !("error" in visible);
        if (props.hidden !== undefined) emit("answer", { sql: query, visible, hidden });
      } catch (error) {
        if (error instanceof EngineUnavailable) markUnavailable();
        else result.value = { error: messageOf(error) };
        status.value = "";
      } finally {
        busy.value = false;
        runs.value++;
      }
    }

    function onInput(event: Event): void {
      sql.value = (event.target as HTMLTextAreaElement).value;
      if (ran.value !== undefined && props.hidden !== undefined) emit("answer", undefined);
    }

    function onKeydown(event: KeyboardEvent): void {
      if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        void run();
      }
    }

    return () => {
      const t = texts();
      const field = `${id}-sql`;
      const note = `${id}-note`;
      const captionId = `${id}-caption`;
      const all = databases[props.database]?.tables ?? {};
      // the tables the field lists: those it names, else all of its database
      const tables =
        props.tables === undefined
          ? all
          : Object.fromEntries(Object.entries(all).filter(([table]) => props.tables?.includes(table)));
      const children: (VNode | undefined)[] = [
        h("details", { class: "explainer-sql-tables" }, [
          h("summary", t.tables),
          h(
            "ul",
            Object.entries(tables).map(([table, { columns }]) =>
              h("li", [h("code", table), ` (${columns.join(", ")})`]),
            ),
          ),
        ]),
        h("label", { for: field }, t.label),
        h("textarea", {
          id: field,
          class: "explainer-sql-input",
          value: sql.value,
          rows: 4,
          spellcheck: false,
          autocapitalize: "off",
          autocomplete: "off",
          "aria-describedby": note,
          onInput,
          onKeydown,
        }),
        h("p", { id: note, class: "explainer-sql-note" }, [
          t.keys,
          started.value ? "" : ` ${t.size(megabytes(bytes()))}`,
        ]),
        h(
          "button",
          { type: "button", class: "explainer-sql-run", disabled: busy.value || unavailable.value, onClick: run },
          t.run,
        ),
        h(
          "p",
          { class: ["explainer-sql-status", statusHidden.value ? "explainer-sql-only-read" : ""], role: "status" },
          status.value,
        ),
      ];
      if (unavailable.value) {
        children.push(h("p", { class: "explainer-sql-error", role: "alert" }, t.unavailable));
      } else if (result.value !== undefined && "error" in result.value) {
        children.push(
          h("div", { class: "explainer-sql-error", role: "alert" }, [
            // what the error means, where it is a common one, and the engine's own words as code
            h("p", explainError(result.value.error, props.lang) ?? t.error),
            h("pre", { lang: "en" }, [h("code", result.value.error)]),
          ]),
        );
      } else if (result.value !== undefined) {
        if (ran.value !== sql.value) children.push(h("p", { class: "explainer-sql-changed" }, t.changed));
        children.push(resultTable(result.value, t.result(result.value.count, SHOWN_ROWS), captionId));
        if (hiddenError.value !== undefined) {
          children.push(
            h("div", { class: "explainer-sql-error", role: "alert" }, [
              h("p", t.hiddenError),
              h("pre", { lang: "en" }, [h("code", hiddenError.value)]),
            ]),
          );
        }
      }
      return h(
        "div",
        {
          ref: root,
          class: ["explainer-sql", props.checked ? "explainer-sql-checked" : ""],
          "data-runs": runs.value,
          "data-unavailable": unavailable.value ? "" : undefined,
        },
        children.filter((child) => child !== undefined),
      );
    };
  },
});
