// Whether a component uses a vetted engine (dec-vetted-engine): by its import of the engine's module of this runtime,
// in its .vue file or its logic module.

/** What a component imports to use the SQL engine. */
const SQL_IMPORT = /@lernapps\/app-templates\/explainer\/engines\/sql(-logic)?["']/;

/** Whether a component's code (its .vue file and its logic module) uses the SQL engine. */
export const usesSql = (sources: readonly string[]) => sources.some((source) => SQL_IMPORT.test(source));
