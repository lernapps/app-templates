// Whether a component uses a vetted engine (dec-vetted-engine) or the spreadsheet building block (dec-spreadsheet): by
// its import of the module of this runtime, in its .vue file or its logic module.

/** What a component imports to use the SQL engine. */
const SQL_IMPORT = /@lernapps\/app-templates\/explainer\/engines\/sql(-logic)?["']/;

/** What a component imports to use the spreadsheet building block. */
const SPREADSHEET_IMPORT = /@lernapps\/app-templates\/explainer\/components\/spreadsheet(-logic|-formula)?["']/;

/** Whether a component's code (its .vue file and its logic module) uses the SQL engine. */
export const usesSql = (sources: readonly string[]) => sources.some((source) => SQL_IMPORT.test(source));

/** Whether a component's code uses the spreadsheet building block. */
export const usesSpreadsheet = (sources: readonly string[]) =>
  sources.some((source) => SPREADSHEET_IMPORT.test(source));

/** What a component imports to use the annotated text building block. */
const ANNOTATED_TEXT_IMPORT = /@lernapps\/app-templates\/explainer\/components\/annotated-text(-logic)?["']/;

/** Whether a component's code uses the annotated text building block (dec-annotated-text). */
export const usesAnnotatedText = (sources: readonly string[]) =>
  sources.some((source) => ANNOTATED_TEXT_IMPORT.test(source));
