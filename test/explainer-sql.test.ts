// The vetted SQL engine (dec-vetted-engine) at build time: the SQL fixture (test/fixtures/explainer-sql) builds, with
// the engine's eh files as assets and its size within the budget; each case breaks it in one way and its build fails
// with the problem line that says what to do. And the results of the engine as cells, and how two results differ.
// The app is a folder in test/ so that it finds the engine in this package's node_modules and this package by its
// own name (dist/ is built by `prepare`).
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, test } from "vite-plus/test";
import { build } from "vite-plus";
import { explainer } from "../runtime/explainer/plugin.ts";
import { cellOf, difference, type Table } from "../runtime/explainer/engines/sql-result.ts";
import { ENGINE_BUDGET } from "../runtime/explainer/engines/sql-build.ts";
import { explainError } from "../runtime/explainer/engines/sql-errors.ts";

const FIXTURE = join(import.meta.dirname, "fixtures/explainer-sql");
const roots: string[] = [];
afterAll(() => {
  for (const root of roots) rmSync(root, { recursive: true, force: true });
});

/** A copy of the fixture as an app: index.html, src/main.ts and the content in src/. */
function app(): string {
  const root = mkdtempSync(join(import.meta.dirname, ".sql-app-"));
  roots.push(root);
  cpSync(FIXTURE, join(root, "src"), { recursive: true });
  writeFileSync(
    join(root, "index.html"),
    `<!doctype html>\n<html lang="de">\n  <head>\n    <meta charset="utf-8" />\n    <script type="module" src="/src/main.ts"></script>\n  </head>\n  <body>\n    <!-- explainer -->\n  </body>\n</html>\n`,
  );
  writeFileSync(join(root, "src/main.ts"), `document.documentElement.dataset["js"] = "on";\n`);
  return root;
}

/** Replaces `from` by `to` in the app's file `file` (from src/); `from` must be there. */
function edit(root: string, file: string, from: string, to: string): void {
  const path = join(root, "src", file);
  const text = readFileSync(path, "utf8");
  if (!text.includes(from)) throw new Error(`${file} has no ${JSON.stringify(from)}`);
  writeFileSync(path, text.replace(from, to));
}

/** The build's output, or its problem lines. */
async function built(root: string): Promise<{ files: string[]; info: string[] } | string[]> {
  const info: string[] = [];
  try {
    const output = await build({
      root,
      base: "./",
      logLevel: "silent",
      configFile: false,
      plugins: [explainer()],
      build: { write: false, rollupOptions: { onLog: (_level, log) => void info.push(log.message) } },
    });
    const outputs = (Array.isArray(output) ? output : [output]).flatMap((one) => ("output" in one ? one.output : []));
    return { files: outputs.map((one) => one.fileName), info };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return message
      .split("\n")
      .filter((line) => line.startsWith("  - "))
      .map((line) => line.slice(4));
  }
}

describe("the SQL fixture", { timeout: 120_000 }, () => {
  test("builds, with the engine's eh files from the app's own origin, within the budget", async () => {
    const result = await built(app());
    expect(Array.isArray(result) ? result : []).toEqual([]);
    if (Array.isArray(result)) return;
    expect(result.files.some((file) => /duckdb-eh-.*\.wasm$/.test(file))).toBe(true);
    expect(result.files.some((file) => /duckdb-browser-eh\.worker-.*\.js$/.test(file))).toBe(true);
    // only the eh build: no other WebAssembly of the engine
    expect(result.files.filter((file) => file.endsWith(".wasm"))).toHaveLength(1);
    const size = result.info.find((line) => line.includes("the SQL engine"));
    expect(size).toMatch(/MB gzipped, of its budget of 10\.0 MB/);
    expect(Number(/is ([\d.]+) MB/.exec(size ?? "")?.[1]) * 1_000_000).toBeLessThan(ENGINE_BUDGET);
  });

  test("an app that does not declare engines: [sql] may not use the engine", async () => {
    const root = app();
    edit(root, "app.yaml", "engines: [sql]\n", "");
    const problems = await built(root);
    expect(problems).toContainEqual(expect.stringContaining("declares in src/app.yaml with engines: [sql]"));
    expect(problems).toContainEqual(expect.stringContaining("src/datasets/: databases are for the SQL engine"));
  });

  test("a solution that does not run, and a mistake with the solution's result", async () => {
    const root = app();
    edit(root, "abfragen/select.yaml", "solution: SELECT land, count(*)", "solution: SELEC land, count(*)");
    edit(root, "abfragen/select.yaml", "WHERE einwohner >= 100000", "WHERE einwohner > 1000000");
    const problems = await built(root);
    expect(problems).toContainEqual(
      expect.stringMatching(/task 3, the solution does not run on staedte: Parser Error/),
    );
    expect(problems).toContainEqual(expect.stringContaining("task 1, mistake 1 gives the result of the solution"));
  });

  test("a hidden database with other columns, an unknown database, a database no component uses", async () => {
    const root = app();
    edit(root, "datasets/staedte/stadt.csv", "name,land,einwohner", "name,staat,einwohner");
    // without its schema, which would name the file's columns
    const meta = join(root, "src/datasets/staedte/dataset.yaml");
    writeFileSync(meta, readFileSync(meta, "utf8").replace(/^tables:[\s\S]*$/m, ""));
    expect(await built(root)).toContainEqual(
      expect.stringContaining(
        "the table stadt has the columns name, staat, einwohner in staedte and name, land, einwohner",
      ),
    );
    const other = app();
    edit(other, "abfragen/select.yaml", "hidden: staedte-verdeckt", "hidden: doerfer");
    const problems = await built(other);
    expect(problems).toContainEqual(expect.stringContaining("its hidden doerfer is no database of src/datasets/"));
    expect(problems).toContainEqual(expect.stringContaining("src/datasets/staedte-verdeckt/: no component uses"));
  });

  test("a table's schema in dataset.yaml: the file's columns with their types, and keys the data keep", async () => {
    const root = app();
    edit(root, "datasets/staedte/dataset.yaml", "einwohner: INTEGER", "einwohner: NUMBER");
    edit(
      root,
      "datasets/staedte/dataset.yaml",
      "references: { land: laender.kuerzel }",
      "references: { land: staaten.kuerzel }",
    );
    const problems = await built(root);
    expect(problems).toContainEqual(expect.stringContaining('tables.stadt.columns.einwohner: "NUMBER" is no type'));
    expect(problems).toContainEqual(expect.stringContaining("staaten.kuerzel is no table.column of the database"));
    const other = app();
    edit(
      other,
      "datasets/staedte/dataset.yaml",
      "columns: { name: VARCHAR, land: VARCHAR,",
      "columns: { land: VARCHAR, name: VARCHAR,",
    );
    expect(await built(other)).toContainEqual(
      expect.stringContaining("the columns are land, name, einwohner, the file's are name, land, einwohner"),
    );
    // a primary key twice in the data: the engine refuses to load it
    const twice = app();
    edit(twice, "datasets/staedte/stadt.csv", "Hamburg,DE", "Berlin,DE");
    expect(await built(twice)).toContainEqual(expect.stringMatching(/could not load the databases: Constraint Error/));
  });

  test("a database says where its data come from and under which licence", async () => {
    const root = app();
    edit(root, "datasets/staedte/dataset.yaml", "licence: CC0-1.0\n", "");
    expect(await built(root)).toContainEqual(expect.stringContaining("dataset.yaml: licence is missing"));
  });
});

describe("a result of the engine", () => {
  test("its cells: a decimal its number, a date its ISO date, a timestamp in UTC, a big integer its number", () => {
    const bigNum = { [Symbol.toPrimitive]: () => -15, toString: () => "-15" };
    expect(cellOf(bigNum, 7, 1)).toBe(-1.5);
    expect(cellOf(1704153600000, 8)).toBe("2024-01-02");
    expect(cellOf(1704164645000, 10)).toBe("2024-01-02 03:04:05");
    expect(cellOf(10n, 2)).toBe(10);
    expect(cellOf(null, 5)).toBeNull();
    expect(cellOf({ toJSON: () => [1, 2] }, 12)).toBe("[1,2]");
  });

  test("differs in its columns, its rows or its values; in any order unless the order counts", () => {
    const table = (rows: (string | number)[][], columns = ["a", "b"]): Table => ({ columns, rows, count: rows.length });
    const expected = table([
      ["x", 1],
      ["y", 2],
    ]);
    expect(
      difference(
        table(
          [
            ["y", 2],
            ["x", 1],
          ],
          ["c", "d"],
        ),
        expected,
      ),
    ).toBeUndefined();
    expect(
      difference(
        table([
          ["y", 2],
          ["x", 1],
        ]),
        expected,
        "exact",
      ),
    ).toBe("values");
    expect(difference(table([["x", 1]]), expected)).toBe("rows");
    expect(difference(table([["x"], ["y"]], ["a"]), expected)).toBe("columns");
    expect(
      difference(
        table([
          ["x", 1.0000000000001],
          ["y", 2],
        ]),
        expected,
      ),
    ).toBeUndefined();
  });
});

describe("an error of the engine", () => {
  test("is explained for its common classes, in German and English, with the name it is about", () => {
    expect(explainError('Binder Error: Referenced column "AT" not found in FROM clause!', "de")).toContain(
      "einfache Anführungszeichen: 'AT'",
    );
    expect(explainError("Catalog Error: Table with name stadtt does not exist!", "en")).toBe(
      "There is no table “stadtt”. Check its name in the list of tables.",
    );
    expect(explainError("Conversion Error: Could not convert string 'CH' to BOOL", "de")).toContain(
      "land = 'AT' OR land = 'CH'",
    );
    expect(explainError("Conversion Error: Could not convert string 'viel' to INT32", "de")).toContain("'viel'");
    expect(explainError('Constraint Error: Duplicate key "id: 1" violates primary key constraint.', "de")).toContain(
      "id: 1",
    );
    expect(
      explainError(
        'Binder Error: column "name" must appear in the GROUP BY clause or must be part of an aggregate function.',
        "de",
      ),
    ).toContain("GROUP BY");
    expect(explainError('Parser Error: syntax error at or near "SELEC"', "de")).toContain(
      "Bei „SELEC“ ist die Abfrage",
    );
    expect(explainError('Parser Error: syntax error at or near "SELEC"', "en")).toContain(
      "Near “SELEC” this is not valid SQL",
    );
    expect(explainError("Parser Error: syntax error at end of input", "en")).toContain("ends too early");
    expect(explainError("Out of Memory Error: …", "de")).toBeUndefined();
  });
});
