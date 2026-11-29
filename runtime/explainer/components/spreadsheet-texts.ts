// The texts of the spreadsheet building block (dec-spreadsheet), in German and English; every other language gets the
// English ones. The components (spreadsheet.ts) and an exercise's logic (spreadsheet-logic.ts) use them; an app may
// replace any of them by its id (the prop texts, the option texts). {name} is filled in. Ported from src/data/texte.yaml
// of lernapps/informatik-tabellen at de43f65c52ae7c4b72b5aac6464652ebe2683cb1 (MIT), made general and given English ids.

/** Texts by id, an app's replacements for the built-in ones. */
export type Texts = Readonly<Record<string, string>>;

const de: Texts = {
  "type-number": "Zahl",
  "type-text": "Text",
  "type-bool": "Wahrheitswert",
  "type-error": "Fehlerwert",
  "type-empty": "leer",
  cell: "– {cell}, {type}",
  "cell-formula": "– {cell}, {type}, Formel {formula}",
  contents: "Inhalt von {cell}:",
  shows: "{cell} zeigt {value}. Typ: {type}.",
  arrows: "Die Pfeile zeigen, aus welchen Zellen {cell} liest.",
  "arrows-fixed":
    "Die Pfeile zeigen, aus welchen Zellen {cell} liest. Der gestrichelte Pfeil mit $ gehört zu einem Bezug mit $: Der Teil mit $ bleibt beim Kopieren fest.",
  reads: "{cell} liest aus {cells}.",
  "legend-new": "gerade neu gerechnet",
  copy: "Formel aus {from} nach {to} kopieren",
  reset: "Zurücksetzen",
  sheet: "Rechenblatt",
  "copied-to": "Deine Formel aus {cell} wird nach {from} bis {to} kopiert.",
  "formula-for": "Formel für {cell}:",
  "your-formula": "deine Formel",
  copied: "Kopiert nach {from} bis {to}.",
  flow: "Datenfluss",
  steps: "Rechenschritte",
  result: "Ergebnis",
  unanswered: "Schreibe zuerst eine Formel in das Feld.",
  "parse-no-equals": "Eine Formel beginnt mit =. Ohne = hält das Blatt deine Eingabe für einen Text.",
  "parse-empty": "Nach dem = fehlt die Rechnung.",
  "parse-character":
    "Das Blatt kann „{info}“ nicht lesen. Es kennt Zahlen (Kommazahlen mit Komma: 2,5), Bezüge wie B2, die Zeichen + - * / & = < > und Funktionen. Prozente schreibst du als Kommazahl: 10 % ist 0,1.",
  "parse-bracket-close": "Eine Klammer wird nicht geschlossen. Zähl die Klammern.",
  "parse-bracket-open": "Hier ist eine Klammer zu viel geschlossen.",
  "parse-value-expected": "Nach einem Rechenzeichen muss ein Wert oder ein Bezug kommen.",
  "parse-too-much": "Zwischen zwei Werten fehlt ein Rechenzeichen, zum Beispiel *.",
  "parse-arguments": "Die Funktion {info} hat zu viele oder zu wenige Argumente.",
  "parse-separator": "Trenne die Argumente einer Funktion mit {separator}.",
  "parse-text-open": "Ein Text in Anführungszeichen wird nicht geschlossen.",
  "error-text-arithmetic":
    "{code}: „{info}“ ist ein Text. Mit Text kann das Blatt nicht rechnen. Nimm eine Zelle mit einer Zahl.",
  "error-bool-arithmetic": "{code}: WAHR und FALSCH sind Wahrheitswerte. Mit ihnen rechnet das Blatt nicht.",
  "error-compare-types": "{code}: Du vergleichst Werte verschiedener Typen, zum Beispiel einen Text mit einer Zahl.",
  "error-condition": "{code}: Die Bedingung muss WAHR oder FALSCH ergeben, zum Beispiel B2>=10.",
  "error-logic-argument": "{code}: UND, ODER und NICHT brauchen Bedingungen, die WAHR oder FALSCH ergeben.",
  "error-text-argument": "{code}: Diese Funktion braucht Zahlen, aber ein Argument ist Text.",
  "error-div0": "{code}: Du teilst durch 0. Das geht nicht.",
  "error-average-empty": "{code}: Im Bereich steht keine Zahl. Ohne Zahlen gibt es keinen Mittelwert.",
  "error-name-unknown":
    "{code}: Das Blatt kennt „{info}“ nicht. Prüf, wie die Funktion oder der Bezug geschrieben wird.",
  "error-name-language": "{code}: Auf Deutsch heißt diese Funktion {info}.",
  "error-ref-outside": "{code}: Beim Kopieren ist ein Bezug aus dem Blatt gerutscht.",
  "error-circular":
    "{code}: Die Formel liest aus ihrer eigenen Zelle. So kommt die Rechnung nie zu einem Ende. Viele Programme zeigen dafür eine Warnung statt eines Fehlerwerts.",
  "error-range": "{code}: Ein Bereich wie D2:D5 braucht eine Funktion drumherum, zum Beispiel SUMME(D2:D5).",
  "no-reference":
    "Deine Formel rechnet nur mit festen Zahlen. Ändert sich ein Wert im Blatt, stimmt sie nicht mehr. Nimm Zellbezüge wie B2.",
  "only-these-numbers":
    "Deine Formel stimmt für die Zahlen hier, aber nicht mehr, wenn sich die Zahlen ändern. Steckt eine feste Zahl darin, wo ein Bezug hingehört?",
  "dollar-missing":
    "In der ersten Zelle stimmt deine Formel. Beim Kopieren wandert aber {ref} ganz mit. Ein Teil dieses Bezugs oder der ganze muss fest bleiben.",
  "function-missing": "Die Aufgabe verlangt eine Formel mit {function}. Deine Formel enthält diese Funktion nicht.",
  "dollar-too-many":
    "In der ersten Zelle stimmt deine Formel. Beim Kopieren bleibt aber ein Bezug fest, der mitwandern muss. Schau, wo du $ gesetzt hast.",
  "copy-wrong":
    "In der ersten Zelle stimmt deine Formel, in den kopierten Zellen nicht. Wähl eine kopierte Zelle und folge den Pfeilen.",
  "number-instead-of-reference":
    "In deiner Formel steht eine feste Zahl. Steht dieser Wert schon in einer Zelle? Dann nimm einen Bezug auf diese Zelle.",
  "text-differs":
    "Deine Formel ergibt einen anderen Text als verlangt. Prüf die Bedingung und die Reihenfolge: erst der Text für WAHR, dann der für FALSCH, beide genau wie in der Aufgabe.",
  "other-cells": "Deine Formel liest aus {cells}. Passt das zur Aufgabe?",
  "about-task":
    "Ein Rechenblatt mit einer leeren Zielzelle. Die Lernenden tippen eine Formel in das Feld darunter und drücken „Prüfen“. Bei Kopier-Aufgaben wird die Formel in weitere Zellen kopiert. Geprüft wird, was die Formel rechnet: im gezeigten Blatt und in verdeckten Blättern mit anderen Zahlen.",
  "about-answer":
    "Eine Formel, die mit = beginnt, in der Schreibweise der Seite: auf Deutsch mit deutschen Funktionsnamen, ; zwischen Argumenten und Dezimalkomma.",
  "about-correct":
    "Richtig, wenn die Formel in jedem Blatt und in jeder kopierten Zelle denselben Wert ergibt wie die Musterformel und die verlangten Funktionen enthält. Andere Schreibweisen (=C2*B2 statt =B2*C2, Klammern) zählen auch.",
  "about-fixed": "Das Ergebnis als feste Zahl eingetippt statt mit Zellbezügen gerechnet.",
  "about-dollar": "Das $ vergessen: Beim Kopieren wandert ein Bezug mit, der fest bleiben muss.",
  "about-equals": "Das = am Anfang vergessen.",
};

const en: Texts = {
  "type-number": "number",
  "type-text": "text",
  "type-bool": "Boolean value",
  "type-error": "error value",
  "type-empty": "empty",
  cell: "– {cell}, {type}",
  "cell-formula": "– {cell}, {type}, formula {formula}",
  contents: "Contents of {cell}:",
  shows: "{cell} shows {value}. Type: {type}.",
  arrows: "The arrows show which cells {cell} reads from.",
  "arrows-fixed":
    "The arrows show which cells {cell} reads from. The dashed arrow with $ belongs to a reference with $: the part with $ stays fixed when you copy.",
  reads: "{cell} reads from {cells}.",
  "legend-new": "just worked out again",
  copy: "Copy the formula from {from} to {to}",
  reset: "Reset",
  sheet: "Spreadsheet",
  "copied-to": "Your formula in {cell} is copied to {from} to {to}.",
  "formula-for": "Formula for {cell}:",
  "your-formula": "your formula",
  copied: "Copied to {from} to {to}.",
  flow: "Data flow",
  steps: "Steps of the calculation",
  result: "Result",
  unanswered: "First write a formula in the field.",
  "parse-no-equals": "A formula starts with =. Without = the sheet takes what you typed as text.",
  "parse-empty": "The calculation after the = is missing.",
  "parse-character":
    "The sheet cannot read “{info}”. It knows numbers (decimals with a point: 2.5), references like B2, the signs + - * / & = < > and functions. Write percentages as decimals: 10% is 0.1.",
  "parse-bracket-close": "A bracket is not closed. Count the brackets.",
  "parse-bracket-open": "A bracket is closed that was never opened.",
  "parse-value-expected": "After an operator there has to be a value or a reference.",
  "parse-too-much": "An operator is missing between two values, for example *.",
  "parse-arguments": "The function {info} has too many or too few arguments.",
  "parse-separator": "Separate the arguments of a function with {separator}.",
  "parse-text-open": "A text in quotation marks is not closed.",
  "error-text-arithmetic": "{code}: “{info}” is text. The sheet cannot do sums with text. Use a cell with a number.",
  "error-bool-arithmetic": "{code}: TRUE and FALSE are Boolean values. The sheet does not do sums with them.",
  "error-compare-types": "{code}: you are comparing values of different types, for example text with a number.",
  "error-condition": "{code}: the condition has to give TRUE or FALSE, for example B2>=10.",
  "error-logic-argument": "{code}: AND, OR and NOT need conditions that give TRUE or FALSE.",
  "error-text-argument": "{code}: this function needs numbers, but one argument is text.",
  "error-div0": "{code}: you are dividing by 0. That is not possible.",
  "error-average-empty": "{code}: there is no number in the range. Without numbers there is no average.",
  "error-name-unknown": "{code}: the sheet does not know “{info}”. Check how the function or the reference is written.",
  "error-name-language": "{code}: in English this function is called {info}.",
  "error-ref-outside": "{code}: when copying, a reference slid off the sheet.",
  "error-circular":
    "{code}: the formula reads from its own cell. That way the calculation never ends. Many programs show a warning for this instead of an error value.",
  "error-range": "{code}: a range like D2:D5 needs a function around it, for example SUM(D2:D5).",
  "no-reference":
    "Your formula only uses fixed numbers. If a value in the sheet changes, it is wrong. Use cell references like B2.",
  "only-these-numbers":
    "Your formula is right for these numbers, but not when the numbers change. Is there a fixed number in it where a reference should be?",
  "dollar-missing":
    "Your formula is right in the first cell. But when it is copied, {ref} moves completely. Part of this reference, or all of it, has to stay fixed.",
  "function-missing": "The task asks for a formula with {function}. Your formula does not contain this function.",
  "dollar-too-many":
    "Your formula is right in the first cell. But when it is copied, a reference stays fixed that has to move. Look at where you put $.",
  "copy-wrong":
    "Your formula is right in the first cell, but not in the copied cells. Choose a copied cell and follow the arrows.",
  "number-instead-of-reference":
    "Your formula has a fixed number in it. Is that value already in a cell? Then use a reference to that cell.",
  "text-differs":
    "Your formula gives a different text from the one asked for. Check the condition and the order: first the text for TRUE, then the one for FALSE, both exactly as in the task.",
  "other-cells": "Your formula reads from {cells}. Does that fit the task?",
  "about-task":
    "A spreadsheet with one empty target cell. The learners type a formula into the box below it and press “Check”. In copy tasks the formula is copied into more cells. What is checked is what the formula works out: in the sheet shown and in hidden sheets with other numbers.",
  "about-answer":
    "A formula that starts with =, written the way of the page: in English with English function names, a comma between arguments and a decimal point.",
  "about-correct":
    "Correct when the formula gives the same value as the model formula in every sheet and in every copied cell, and contains the functions asked for. Other ways of writing it (=C2*B2 instead of =B2*C2, brackets) count too.",
  "about-fixed": "Typed the result as a fixed number instead of working it out with cell references.",
  "about-dollar": "Left out the $: when copied, a reference moves that has to stay fixed.",
  "about-equals": "Left out the = at the start.",
};

/** The text `id` in `lang`, an app's own first, with {name} filled in from `values`. */
export function textIn(
  lang: string,
  id: string,
  values: Readonly<Record<string, string>> = {},
  own: Texts = {},
): string {
  const text = own[id] ?? (lang === "de" ? de : en)[id] ?? id;
  return text.replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
}
