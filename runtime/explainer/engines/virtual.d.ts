// The modules the build step writes for an app that declares engines: [sql] (sql-build.ts, dec-vetted-engine).

declare module "virtual:lernapps/sql-results" {
  /** The result of each solution and typical mistake of the app's SQL exercises, by resultKey(database, sql). */
  const results: Readonly<Record<string, import("./sql-result.ts").Result>>;
  export default results;
  /** The columns of each table of each database. */
  export const tables: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>;
}

declare module "virtual:lernapps/sql-engine" {
  /** The engine's files, from the app's own origin, its size gzipped, and its module, imported on first use. */
  export const engine: {
    wasm: string;
    worker: string;
    bytes: number;
    load(): Promise<typeof import("@duckdb/duckdb-wasm")>;
  };
  /** The app's databases: each table's file and columns, and the size of its files gzipped. */
  export const databases: Readonly<
    Record<
      string,
      {
        bytes: number;
        tables: Readonly<
          Record<string, { url: string; columns: readonly string[]; schema?: import("./sql-tables.ts").TableSchema }>
        >;
      }
    >
  >;
}
