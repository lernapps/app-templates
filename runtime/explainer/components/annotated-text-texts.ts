// The texts of the annotated text building block (dec-annotated-text), in German and English; every other language gets
// the English ones. The component (annotated-text.ts) and an exercise's logic (annotated-text-logic.ts) use them; an app
// may replace any of them by its id (the prop texts, the option texts). {name} is filled in.

/** Texts by id, an app's replacements for the built-in ones. */
export type Texts = Readonly<Record<string, string>>;

const de: Texts = {
  region: "Text mit Zeilennummern",
  "line-short": "Z. {from}",
  "lines-short": "Z. {from}–{to}",
  hint: "Text auswählen, dann eine Kategorie antippen. Eine Markierung antippen, um sie zu löschen oder eine Notiz zu schreiben.",
  "hint-keys":
    "Mit der Tastatur: Pfeiltasten wählen ein Wort, Umschalt+Pfeil erweitert die Auswahl, eine Zahlentaste markiert mit der Kategorie, Entf löscht die Markierung am Cursor, N öffnet die Notiz, Esc hebt die Auswahl auf.",
  "hint-exercise": "Text auswählen, dann „{category}“ antippen. Eine Markierung antippen, um sie zu löschen.",
  categories: "Kategorie",
  selected: "Ausgewählt: {where} „{text}“",
  "selection-cancel": "Auswahl aufheben",
  marked: "{where} als {category} markiert: „{text}“",
  "note-title": "Notiz zu {where} ({category})",
  "note-label": "Notiz zur Markierung",
  "note-placeholder": "Nur für dich. Wird nicht geprüft und nicht gesendet.",
  "note-save": "Notiz speichern",
  "mark-delete": "Markierung löschen",
  "mark-end": "Ende der Markierung {category}",
  "marks-title": "Meine Markierungen",
  "marks-none": "Noch nichts markiert.",
  "marks-clear": "Alle Markierungen löschen",
  "marks-count": "{count} markiert",
  "resume-where": "Du warst zuletzt bei Z. {line}.",
  "resume-go": "Dorthin springen",
  "resume-no": "Von vorn lesen",
  copy: "Markierungen kopieren",
  copied: "Kopiert",
  "copy-title": "Zum Kopieren, zum Beispiel für das Lesetagebuch",
  "copy-note": "Notiz",
  "copy-empty": "Noch nichts markiert.",
  "storage-note": "Deine Markierungen und Notizen bleiben nur auf diesem Gerät.",
  unanswered: "Markiere zuerst mindestens eine Stelle.",
  "found-all": "Du hast alle {total} Stellen gefunden.",
  found: "{found} von {total} Stellen gefunden.",
  "missing-one": "Eine Stelle fehlt noch in {where}.",
  "missing-many": "{count} Stellen fehlen noch in {where}.",
  "missing-more": "Es fehlen noch Stellen in {where}.",
  "extra-one": "Diese Markierung passt nicht zur Aufgabe: {where} „{text}“.",
  "extra-many": "Diese Markierungen passen nicht zur Aufgabe: {list}.",
  "about-task": "Die Lernenden lesen einen Text und markieren die Stellen, die der Auftrag verlangt.",
  "about-answer": "Eine Liste von Markierungen, jede mit dem ersten und dem letzten Wort im Text.",
  "about-correct":
    "Jede Lösungsstelle ist zum größten Teil markiert, und jede Markierung gehört zu einer Lösungsstelle. Die Ränder dürfen etwas abweichen.",
  "about-too-little": "Es fehlt mindestens eine Stelle: die Markierung ist zu kurz oder fehlt ganz.",
  "about-too-much": "Es ist eine Stelle markiert, die nicht zum Auftrag gehört, oder eine Markierung ist viel zu lang.",
  "describe-solution": "{where}: „{text}“",
};

const en: Texts = {
  region: "Text with line numbers",
  "line-short": "l. {from}",
  "lines-short": "ll. {from}–{to}",
  hint: "Select text, then tap a category. Tap a mark to delete it or to write a note.",
  "hint-keys":
    "With the keyboard: the arrow keys choose a word, Shift+arrow extends the selection, a number key marks with that category, Delete removes the mark at the cursor, N opens the note, Esc cancels the selection.",
  "hint-exercise": "Select text, then tap “{category}”. Tap a mark to delete it.",
  categories: "Category",
  selected: "Selected: {where} “{text}”",
  "selection-cancel": "Cancel selection",
  marked: "{where} marked as {category}: “{text}”",
  "note-title": "Note on {where} ({category})",
  "note-label": "Note on the mark",
  "note-placeholder": "Only for you. It is not checked and not sent.",
  "note-save": "Save note",
  "mark-delete": "Delete mark",
  "mark-end": "End of the mark {category}",
  "marks-title": "My marks",
  "marks-none": "Nothing marked yet.",
  "marks-clear": "Delete all marks",
  "marks-count": "{count} marked",
  "resume-where": "You stopped at line {line}.",
  "resume-go": "Jump there",
  "resume-no": "Read from the start",
  copy: "Copy marks",
  copied: "Copied",
  "copy-title": "To copy, for example into a reading journal",
  "copy-note": "Note",
  "copy-empty": "Nothing marked yet.",
  "storage-note": "Your marks and notes stay on this device only.",
  unanswered: "Mark at least one passage first.",
  "found-all": "You found all {total} passages.",
  found: "{found} of {total} passages found.",
  "missing-one": "One passage is still missing in {where}.",
  "missing-many": "{count} passages are still missing in {where}.",
  "missing-more": "Passages are still missing in {where}.",
  "extra-one": "This mark does not fit the task: {where} “{text}”.",
  "extra-many": "These marks do not fit the task: {list}.",
  "about-task": "The learner reads a text and marks the passages the task asks for.",
  "about-answer": "A list of marks, each with its first and its last word in the text.",
  "about-correct":
    "Most of each solution passage is marked, and each mark belongs to a solution passage. The edges may differ a little.",
  "about-too-little": "At least one passage is missing: the mark is too short or absent.",
  "about-too-much": "A passage that does not belong to the task is marked, or a mark is far too long.",
  "describe-solution": "{where}: “{text}”",
};

const BUILT_IN: Readonly<Record<string, Texts>> = { de, en };

/** The text `id` in `lang` (German, else English), with {name} filled in from `values`; `own` replaces built-in texts. */
export function textIn(
  lang: string,
  id: string,
  values: Readonly<Record<string, string>> = {},
  own: Texts = {},
): string {
  const text = own[id] ?? BUILT_IN[lang]?.[id] ?? en[id] ?? id;
  return text.replace(/\{([a-z]+)\}/g, (match, name: string) => values[name] ?? match);
}
