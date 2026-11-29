// How the SQL engine creates a table of a database from its CSV file (dec-vetted-engine), the same in the build and in
// the browser: without a schema it takes the columns and types the engine reads from the file; with the schema of the
// database's dataset.yaml it creates the table with those types, its primary key and its foreign keys, then reads the
// file into it, so that a table has the keys an explainer on databases teaches. No dependencies.

/** The schema of a table, as dataset.yaml gives it: each column's type in the file's order, its keys. */
export interface TableSchema {
  /** Each column of the file, in its order, with its SQL type (INTEGER, VARCHAR, DATE, DECIMAL(10,2), …). */
  columns: Readonly<Record<string, string>>;
  /** The columns of its primary key. */
  primaryKey?: readonly string[];
  /** A foreign key: a column, with the table and column it refers to, as table.column, in the same database. */
  references?: Readonly<Record<string, string>>;
}

/** The types a column may have. */
export const COLUMN_TYPE =
  /^(INTEGER|BIGINT|SMALLINT|DOUBLE|REAL|DECIMAL\(\s*\d+\s*,\s*\d+\s*\)|VARCHAR|TEXT|BOOLEAN|DATE|TIME|TIMESTAMP)$/i;

/** An identifier, quoted for SQL. */
export const identifier = (name: string) => `"${name.replaceAll('"', '""')}"`;
/** A string literal for SQL. */
export const literal = (text: string) => `'${text.replaceAll("'", "''")}'`;

/**
 * The statements that make `database` the one the next statements use: each database is a database of its own in
 * the engine (ATTACH), so that a learner's own tables live in it and their foreign keys find each other, which they
 * do not across the schemas of one database.
 */
export const useDatabase = (database: string) => [`USE ${identifier(database)}`];

/** The statement that adds `database`, empty, to the engine. */
export const attachDatabase = (database: string) => `ATTACH ':memory:' AS ${identifier(database)}`;

/**
 * The statements that create the table `table` from its file `file`, registered with the engine, in the database in
 * use (useDatabase).
 */
export function createTable(table: string, file: string, schema?: TableSchema): string[] {
  const name = identifier(table);
  if (schema === undefined) return [`CREATE TABLE ${name} AS SELECT * FROM read_csv(${literal(file)})`];
  const columns = Object.entries(schema.columns);
  const parts = [
    ...columns.map(([column, type]) => `${identifier(column)} ${type}`),
    ...(schema.primaryKey === undefined || schema.primaryKey.length === 0
      ? []
      : [`PRIMARY KEY (${schema.primaryKey.map(identifier).join(", ")})`]),
    ...Object.entries(schema.references ?? {}).map(([column, target]) => {
      const [other = "", key = ""] = target.split(".");
      return `FOREIGN KEY (${identifier(column)}) REFERENCES ${identifier(other)} (${identifier(key)})`;
    }),
  ];
  const types = columns.map(([column, type]) => `${literal(column)}: ${literal(type)}`).join(", ");
  return [
    `CREATE TABLE ${name} (${parts.join(", ")})`,
    `INSERT INTO ${name} SELECT * FROM read_csv(${literal(file)}, header = true, columns = {${types}})`,
  ];
}
