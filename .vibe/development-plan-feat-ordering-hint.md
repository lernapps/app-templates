# Development Plan: app-templates (feat/ordering-hint branch)

*Generated on 2026-12-17 by Vibe Feature MCP*
*Workflow: [epcc](https://codemcp.github.io/workflows/workflows/epcc)*

## Goal
Auftrag aus dem Epic Geschichte (lernapps/apps#546): Autoren schreiben das Ordnungsmerkmal in die Einträge eines
`ordering` („Karl wird Kaiser (800)“). Dann sortiert das Kind Zahlen statt Wissen. Ein Hinweis für Autoren, wo sie
ihn sicher sehen, und, wenn billig, ein Hinweis des Builds.

## Key Decisions
- Der Hinweis steht in der Beschreibung von `$defs/ordering` in `question.v1.schema.json`. Das Schema lesen Autoren
  und Agenten (Editor, Fehlermeldungen); Quiz und Erklär-App binden es ein. Kurz auch bei `compare: order` der
  erzeugten Aufgaben im Schema der Erklär-App.
- Der Build gibt einen Hinweis (info, kein Fehler), wenn **jeder** Eintrag eines `ordering` mit einer Klammer endet,
  in der eine Ziffer steht, z. B. „(800)“, „(753 v. Chr.)“, „(2962 m)“. Eng gefasst, damit Mathe-Aufgaben
  (Zahlen ordnen, „1,5 km“) keinen Fehlalarm geben. Gleicher Weg wie der Hinweis auf breite Tabellen (lernapps/apps#417).
- Quiz und Erklär-App bekommen den Hinweis. Eine Funktion in `runtime/shared/questions/`.
- Erkannt wird: Wörter, Leerzeichen, dann am Ende eine Klammer mit Ziffer. Nicht erkannt: „Karl wird Kaiser 800“,
  „Karl wird Kaiser – 800“. Das bleibt bewusst offen (Fehlalarme bei „Teil 1 – …“); Vorschlag im PR.
- Erzeugte Aufgaben (`compare: order`) prüft der Build nicht: ihre Einträge kommen aus Daten und Ausdrücken.

## Notes
- `lernapps check` liegt in lernapps/tooling, nicht hier. Hier gibt es nur Hinweise des Builds (`this.info`).
- Beispiele und Fixtures mit `ordering` (Berge, Stände, Formen, Ereignisse) halten die Regel schon ein.

## Explore
### Tasks
- [x] Orte finden, wo Autoren `ordering` lesen
- [x] Hinweis-Mechanismus des Builds finden
- [x] Beispiele und Fixtures prüfen

### Completed
- [x] Created development plan file

## Plan
### Tasks
- [x] Plan steht unter Key Decisions (kleine Änderung, Auftrag läuft autonom)

### Completed
*None yet*

## Code
### Tasks
- [x] Hinweis in `$defs/ordering` (question.v1.schema.json) und bei `compare` (explainer.v1.schema.json)
- [x] `runtime/shared/questions/ordering-hint.ts`: Prüfung und Text des Hinweises
- [x] Hinweis im Build von Quiz und Erklär-App (`this.info`)
- [x] Tests `test/ordering-hint.test.ts`; vp check und alle Tests grün
- [x] Quiz-Build mit „Zugspitze (2962 m)“ zeigt den Hinweis

### Completed
*None yet*

## Commit
### Tasks
- [x] Commit, Push, PR lernapps/app-templates#298 (nicht mergen)
- [x] Meldung an den Orchestrator Geschichte
- [ ] Vor dem Merge: Commits squashen (Mensch oder Orchestrator)

### Completed
*None yet*



---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
