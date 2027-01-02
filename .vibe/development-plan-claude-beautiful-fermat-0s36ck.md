# Development Plan: app-templates (claude/beautiful-fermat-0s36ck branch)

*Generated on 2027-01-02 by Vibe Feature MCP*
*Workflow: [tdd](https://codemcp.github.io/workflows/workflows/tdd)*

## Goal
Zwei Verbesserungen am Explainer:
1. Im Feedback-Modus springt „Zur Stelle“ wieder zum Block der Notiz. Ein e2e-Test fängt den Fehler künftig ab.
2. Die ausgeklappte Darstellung wird auf dem Gerät gemerkt und gilt für alle Explainer.

## Key Decisions
- Workflow `tdd`: erst der fehlschlagende Test, dann die Änderung.
- Speicher (Vorschlag): `createSettings(app, "explainer").save(key, value, "archetype")` aus `@lernapps/tooling/storage`, wie beim Vorlesen und bei `tutor-bedarf`. Passt zu `con-state-on-device` und `if-device-storage`; kein neuer Baustein. Das ersetzt die Entscheidung „Kein localStorage für den Stepper“ (Plan feat-explainer-section-stepper).
- Offen (Frage an den Owner): Was heißt „Kapitel ausklappen“? (a) „Alle anzeigen“ im Stepper, (b) Kapitel in der Seitenleiste „Inhalt“.


## Notes
Fehler 1, im Browser nachgestellt (Template, prozent/prozentwert, 1280 px; bei 360 px klappt der Sprung, weil dort alle Abschnitte offen sind):
- Der Stepper zeigt nur einen Abschnitt. Liegt der Block in einem anderen, ist er `display: none`; `#goToTarget` scrollt ins Leere.
- `stepForHash` sucht ein Element mit der id `feedback-<position>`. Die gibt es nicht, also öffnet der Stepper den Abschnitt nicht.
- `startFeedback` löscht `?feedback` aus der Adresse, bevor `startStepper` danach fragt: Die Ausnahme für den Modus greift nie. Der gespeicherte Modus (`on: true`) wird gar nicht geprüft.
- Auf derselben Seite: Steht eine Aufgabennummer in der Adresse, lädt der Link die Seite neu (die Aufgaben wechseln, „Alle anzeigen“ geht verloren). Steht keine darin, ändert sich nur der Hash, und niemand hört im Feedback-Modus darauf.
- Der e2e-Test „the feedback mode“ klickt nie auf „Zur Stelle“.
Dateien: `runtime/explainer/feedback-client.ts`, `explainer.ts` (`startStepper`), `e2e.ts`.

## Explore
### Entrance Criteria
- Auftrag des Owners liegt vor.

### Tasks
- [x] Fehler 1 nachstellen und Ursache finden
- [x] Speicher für alle Explainer finden
- [ ] Bedeutung von „Kapitel ausklappen“ mit dem Owner klären

### Completed
- [x] Created development plan file

## Red
### Entrance Criteria
- Ursache bekannt; Bedeutung von „Kapitel ausklappen“ geklärt; Owner stimmt zu.

### Tasks
- [ ] *To be added when this phase becomes active*

### Completed
*None yet*

## Green
### Entrance Criteria
- Neue Tests schlagen aus dem richtigen Grund fehl.

### Tasks
- [ ] *To be added when this phase becomes active*

### Completed
*None yet*

## Refactor
### Entrance Criteria
- Alle Tests grün.

### Tasks
- [ ] *To be added when this phase becomes active*

### Completed
*None yet*

## Done
### Entrance Criteria
- Code aufgeräumt, arc42 angepasst, alle Prüfungen grün.

### Tasks
- [ ] *To be added when this phase becomes active*

### Completed
*None yet*



---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
