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
- Owner, 2027-01-02: Gemeint ist (A) „Alle anzeigen“ im Stepper, nicht die Kapitel der Seitenleiste.
- Nur der Umschalter „Alle anzeigen“/„Schrittweise“ speichert. Ein Klick auf einen Abschnitt schaltet die Seite um, ohne zu speichern.
- Ist „alle“ gemerkt, bleibt es auch bei Adressen und Links mit Anker: Der Browser scrollt zum Anker, nichts klappt zu.


- Umsetzung: `startStepper` gibt zurück, was den Abschnitt eines Elements zeigt; `startFeedback` bekommt es und läuft danach. Die wirkungslose Abfrage von `?feedback` im Stepper ist weg.

- Owner, 2027-01-02: Die Architektur betrifft das nicht, arc42 bleibt unverändert.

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
- [x] Bedeutung von „Kapitel ausklappen“ mit dem Owner klären

### Completed
- [x] Created development plan file

## Red
### Entrance Criteria
- Ursache bekannt; Bedeutung von „Kapitel ausklappen“ geklärt; Owner stimmt zu.

### Tasks
- [x] e2e „a note's link leads to its block“: gleiche Seite, zweiter Klick, andere Seite; Seite lädt nicht neu. Schlägt fehl: Block nicht im Bild (Abschnitt zugeklappt).
- [x] e2e „all sections shown is remembered for every explainer“: nächste Seite, Anker, Klick auf einen Abschnitt, zurück auf „Schrittweise“. Schlägt fehl: `aria-pressed` ist nach dem Seitenwechsel `false`.
- [x] Bestehende Prüfungen „nichts gespeichert“ lassen den Schlüssel `lernapps:settings:explainer:abschnitte` zu, weil `showAllSections` ihn setzt; der Stepper-Test schaltet vor dem Anker-Sprung auf „Schrittweise“.

### Completed
*None yet*

## Green
### Entrance Criteria
- Neue Tests schlagen aus dem richtigen Grund fehl.

### Tasks
- [x] `feedback-client.ts`: „Zur Stelle“ auf derselben Seite ohne Neuladen; Abschnitt des Blocks öffnen
- [x] `explainer.ts`: Umschalter merken und beim Start lesen; Anker klappen bei „alle“ nichts zu

### Completed
*None yet*

## Refactor
### Entrance Criteria
- Alle Tests grün.

### Tasks
- [x] Testkopf in `e2e.ts` ergänzt; sonst nichts umzubauen
- [x] Geprüft: `vp check`, `check:vue`, Browser-Suite grün; `explainer-diff-build.test.ts` reißt nur unter Last die 5 Sekunden, auch ohne diese Änderung gleich schnell. Den Rest prüft die CI.

### Completed
*None yet*

## Done
### Entrance Criteria
- Code aufgeräumt, lokale Prüfungen grün.

### Tasks
- [x] Commit und Push; der Owner hat den Push ohne Hook erlaubt, die CI prüft

### Completed
*None yet*



---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
