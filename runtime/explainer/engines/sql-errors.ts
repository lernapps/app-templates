// What an error of the SQL engine means, in words a learner reads (dec-vetted-engine): the engine says it in English,
// with its class first ("Parser Error: …"). For the common classes this gives an explanation in German or English,
// with the name the message is about; the page shows the engine's message beside it as code. The same in the browser
// (SqlQuery) and in the logic of an SQL exercise (reason). An exercise may add its own messages for an error, by a
// pattern of the engine's message (a typical mistake with error: in its block, sql-logic.ts).

/** An explanation of an error: the words for it, by the parts the pattern found. */
interface Explanation {
  pattern: RegExp;
  de: (found: readonly string[]) => string;
  en: (found: readonly string[]) => string;
}

const EXPLANATIONS: readonly Explanation[] = [
  {
    // a text in double quotes is a column's name: "AT" is read as the column AT
    pattern: /^Binder Error: Referenced column "([^"]+)" not found/,
    de: ([name]) =>
      `Die Spalte „${name}“ gibt es nicht. Prüfe ihren Namen in der Liste der Tabellen. Ist „${name}“ ein Text? Dann gehört er in einfache Anführungszeichen: '${name}'.`,
    en: ([name]) =>
      `There is no column “${name}”. Check its name in the list of tables. Is “${name}” a text? Then it goes in single quotes: '${name}'.`,
  },
  {
    pattern: /^Catalog Error: Table with name (\S+?) does not exist/,
    de: ([name]) => `Die Tabelle „${name}“ gibt es nicht. Prüfe ihren Namen in der Liste der Tabellen.`,
    en: ([name]) => `There is no table “${name}”. Check its name in the list of tables.`,
  },
  {
    pattern: /^Binder Error: column "([^"]+)" must appear in the GROUP BY clause/,
    de: ([name]) =>
      `Die Spalte „${name}“ steht im SELECT, aber nicht im GROUP BY. Mit count, sum oder einer anderen Gruppenfunktion braucht jede andere Spalte ein GROUP BY.`,
    en: ([name]) =>
      `The column “${name}” is in the SELECT but not in the GROUP BY. With count, sum or another aggregate, every other column needs a GROUP BY.`,
  },
  {
    // = 'AT' OR 'CH': the text after OR is no condition
    pattern: /^Conversion Error: Could not convert string '([^']*)' to BOOL/,
    de: ([text]) =>
      `'${text}' allein ist keine Bedingung. Jede Seite von AND und OR braucht ihren eigenen Vergleich, zum Beispiel land = 'AT' OR land = '${text}'.`,
    en: ([text]) =>
      `'${text}' alone is no condition. Each side of AND and OR needs its own comparison, for example land = 'AT' OR land = '${text}'.`,
  },
  {
    pattern: /^Conversion Error: Could not convert string '([^']*)' to (\S+)/,
    de: ([text]) =>
      `Der Text '${text}' passt nicht zum Typ der Spalte. Eine Zahl steht ohne Anführungszeichen, ein Text in einfachen.`,
    en: ([text]) => `The text '${text}' does not fit the column's type. A number has no quotes, a text single quotes.`,
  },
  {
    pattern: /^(Conversion Error|Binder Error: (Cannot compare|Could not choose a best candidate|No function matches))/,
    de: () =>
      "Hier passen die Typen nicht zusammen, etwa ein Text und eine Zahl. Vergleiche Zahlen mit Zahlen und Texte mit Texten.",
    en: () =>
      "The types do not fit together here, such as a text and a number. Compare numbers with numbers and texts with texts.",
  },
  {
    pattern: /^Constraint Error: Duplicate key "([^"]+)"/,
    de: ([key]) => `Den Schlüssel ${key} gibt es schon. Ein Primärschlüssel kommt in einer Tabelle nur einmal vor.`,
    en: ([key]) => `The key ${key} exists already. A primary key is in a table only once.`,
  },
  {
    pattern: /^Constraint Error: /,
    de: () => "Die Abfrage verletzt eine Regel der Tabelle, etwa einen Schlüssel oder NOT NULL.",
    en: () => "The query breaks a rule of the table, such as a key or NOT NULL.",
  },
  {
    pattern: /^Parser Error: syntax error at end of input/,
    de: () => "Die Abfrage hört zu früh auf. Fehlt nach WHERE, ORDER BY oder einem Komma noch etwas?",
    en: () => "The query ends too early. Is something missing after WHERE, ORDER BY or a comma?",
  },
  {
    pattern: /^Parser Error: syntax error at or near "([^"]*)"/,
    de: ([near]) =>
      `Die Abfrage ist so kein SQL, bei „${near}“. Prüfe die Schreibweise der Schlüsselwörter (SELECT, FROM, WHERE), die Kommas und Klammern; ein Text steht in einfachen Anführungszeichen.`,
    en: ([near]) =>
      `The query is not SQL as written, at “${near}”. Check the spelling of the keywords (SELECT, FROM, WHERE), the commas and brackets; a text goes in single quotes.`,
  },
  {
    pattern: /^Parser Error: /,
    de: () => "Die Abfrage ist so kein SQL. Prüfe die Schlüsselwörter, die Kommas und Klammern.",
    en: () => "The query is not SQL as written. Check the keywords, the commas and brackets.",
  },
];

/** What the engine's `message` means, in `lang` (German, else English); undefined for an error it does not know. */
export function explainError(message: string, lang: string): string | undefined {
  for (const explanation of EXPLANATIONS) {
    const match = explanation.pattern.exec(message);
    if (match === null) continue;
    return (lang === "de" ? explanation.de : explanation.en)(match.slice(1));
  }
  return undefined;
}
