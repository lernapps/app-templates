# Development Plan: app-templates (feat/ordering-no-numbers branch)

*Generated on 2026-12-17 by Vibe Feature MCP*
*Workflow: [minor](https://codemcp.github.io/workflows/workflows/minor)*

## Goal
Folgeauftrag zu #298 (lernapps/apps#546, Epic Geschichte): In den Einträgen eines `ordering` steht keine Zahl jedweder
Art: keine Jahre, Mengen, Größen, Nummern, Rangplätze, weder in Klammern noch im Text.

## Key Decisions
- Schema: `$defs/ordering` (question.v1.schema.json) und `compare: order` (explainer.v1.schema.json) sagen: keine Zahl
  in den Einträgen; Zahlen gehören in die Erklärung oder die Rückmeldung.
- Build: Hinweis (info, kein Fehler) für jedes `ordering`, bei dem **ein** Eintrag in einer Sprache der App eine Ziffer
  hat (`/\d/`). Der Hinweis nennt die Stelle und die Einträge mit Zahl.
- Keine Ausnahme für Mathe (Zahlen ordnen). Das entscheidet der Mensch.

## Notes
- Alle geschriebenen `ordering` in Beispielen und Fixtures sind ohne Ziffer (Berge, Stände, Formen). Nichts zu ändern.
- Es gibt kein Mathe-Fixture, das Zahlen ordnet.
- Erzeugte Aufgaben (`compare: order`, Ereignisse) nehmen die Titel aus Daten; diese sind ohne Ziffer. Der Build
  prüft erzeugte Aufgaben nicht.

## Explore
### Tasks
- [x] Beispiele und Fixtures auf Ziffern in `ordering` prüfen (Skript über alle JSON/YAML)

### Completed
- [x] Created development plan file

## Implement
### Tasks
- [x] Schema-Texte verallgemeinern
- [x] `ordering-hint.ts`: Hinweis bei einer Ziffer in einem Eintrag
- [x] Test angepasst; vp check und alle Tests grün

### Completed
*None yet*

## Finalize
### Tasks
- [x] Commit, PR nach main (nicht mergen), Meldung an den Orchestrator

### Completed
*None yet*
