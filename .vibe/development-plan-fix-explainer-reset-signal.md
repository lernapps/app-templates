# Development Plan: app-templates (fix/explainer-reset-signal branch)

*Workflow: [minor](https://codemcp.github.io/workflows/workflows/minor)*

## Goal
`explainer-sql` ist auf main rot seit #295: Die Begründung einer falschen Antwort verschwindet beim ersten Tippen in die
SQL-Abfrage. Grund: `islands.ts` liest `answer` = `undefined` als „zurückgesetzt“; der SQL-Editor meldet `undefined`
bei jeder Änderung nach einem Lauf („noch nicht ausgeführt“).

## Key Decisions
- Option 1 (Entscheidung Orchestrator Geschichte): `undefined` heißt wieder „gerade keine Antwort“, die Begründung
  bleibt. Eine Komponente mit eigenem „Zurücksetzen“ meldet zusätzlich `reset` (ohne Wert); dann leert die Seite
  Rückmeldung, Begründung und Lösung.
- Kein Build-Check für `reset`: Vue reicht `onReset` an jede Komponente; wer es nicht meldet, merkt nichts.
- Zurücksetzende Komponente im Epic Deutsch: `lernapps/deutsch-saetze-bauen`, `src/components/SatzKarten.vue`
  (Knopf „Zurücksetzen“, Zeile 369). Sie muss `emit("reset")` ergänzen.

## Explore
### Tasks
- [x] Ursache gefunden (`islands.ts:232`, `engines/sql.ts:314`)
- [x] Zurücksetzende Komponente gefunden

## Implement
### Tasks
- [x] `islands.ts`: `onReset`; `undefined` lässt die Begründung stehen
- [x] README (Komponenten-Vertrag) und Entscheidung `dec-feedback-for-checked-answer`
- [x] E2E: nach dem falschen Beispiel `reset` → Rückmeldung, Lösung, „Lösung zeigen“ weg
- [x] vp check, check:vue, alle Tests; SQL-Fixture lokal: alt rot, neu grün

## Finalize
### Tasks
- [x] Commit, PR nach main (nicht mergen), Meldung an den Orchestrator
