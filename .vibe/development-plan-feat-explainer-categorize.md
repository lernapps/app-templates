# Development Plan: app-templates (feat/explainer-categorize branch)

*Generated on 2026-12-26 by Vibe Feature MCP*
*Workflow: [epcc](https://codemcp.github.io/workflows/workflows/epcc)*

## Goal
Neue Übung für Explainer: Einträge in Kategorien einordnen (2–5 Kategorien, ein benanntes Merkmal, je Eintrag eine Begründung). Auftrag der Orchestrator-Session; PR nach `main`, nicht mergen.
## Key Decisions
Entwurf (von der Orchestrator-Session angenommen; `hint` bleibt Pflicht, Name `categorization`):
- Typ `categorization`, gemeinsame Frage in runtime/shared/questions (Explainer und Quiz), siebter Typ.
- Felder: criterion, categories (Namen), items[{text, category, reason, hint, alsoAccepted[{category, reason}]}].
- Je Eintrag eine Radiogruppe; Einträge gemischt, Kategorien in Autorenreihenfolge.
- Kategorie ohne Eintrag: Fehler (später lockerbar ohne Bruch).

Ergänzungen der Orchestrator-Session:
- Kategorie höchstens 40 Zeichen, je Sprache.
- Gezeigte Reihenfolge nie nach Kategorien gruppiert, getestet über viele Kennungen.
- Lösung ohne JavaScript nennt je Eintrag Kategorie und Begründung.
- Tutor-Seite enthält Merkmal, Hinweise, Begründungen, Grenzfälle.
- README: eindeutiges Hauptbeispiel; Grenzfall als eigenes Beispiel, dessen Aufgabe zwei Einordnungen ankündigt.
- Beschreibung: bei zwei Kategorien verrät ein Fehler die Lösung; true-false/multiple-choice erwägen.
- Branch feat/matching-pairs-from-material stehen lassen.

Beim Bauen entschieden:
- Zusätzliche Build-Prüfung: ein Eintrag, bei dem jede Kategorie gilt.
- Lösung beginnt mit „Richtige Antwort:“ (Vertrag der e2e-Tests von Apps) und markiert eine falsche Wahl (sonst im Quiz unsichtbar).
- Zeile über den Einträgen: „Ordne jeden Eintrag ein. Merkmal: …“.
- e2e liest nur noch `legend.question-text`.

Befunde:
- Bestand: Fragetypen liegen gemeinsam (dec-shared-runtime-direction); matching markiert falsche Paare und zählt richtige.
- dec-feedback-for-checked-answer: falsche Rückmeldung bleibt bis zum nächsten „Prüfen“; Auftrag verlangt Verschwinden bei Änderung.
- Sortieren.vue: Radios je Karte, `auch` für Grenzfälle, Rückmeldung nur zur ersten falschen Karte.
- feat/matching-pairs-from-material: keine gemeinsame Basis mit main (alte Historie), Inhalt ist als pairsFrom in main.
- Plattform: ein Baustein in bb-app-templates, Design ändert sich nicht.

## Notes
- Arbeit selbständig, ein Checkpoint „Entwurf“ vor dem Bauen: per send_message an die Orchestrator-Session, dann auf Antwort warten.
- Bestehende Apps dürfen sich nicht ändern. Bot-PRs nicht anfassen. Andere Funde melden statt beheben.

Eintrittskriterien:
- Plan: Bestand gelesen (questions, explainer, arc42, Branch matching-pairs-from-material, zwei Sortieren.vue).
- Code: Entwurf von der Orchestrator-Session bestätigt.
- Commit: Tests, Typprüfung, e2e grün; Browserprüfung (360 px, Desktop, Tastatur, ohne JS, falsch/richtig) erledigt.

## Explore
### Tasks
- [x] Fragetypen in runtime/shared/questions und runtime/explainer lesen
- [x] arc42: Entscheidungen und offene Punkte
- [x] Branch feat/matching-pairs-from-material
- [x] Zwei Sortieren.vue aus lernapps/deutsch-*
- [x] Skills pdt und arc42-language

### Completed
- [x] Created development plan file

## Plan
### Tasks
- [x] Entwurf an die Orchestrator-Session schicken und Antwort abwarten

### Completed
*None yet*

## Code
### Tasks
- [x] Tests (rot): Schema, Prüfungen, Antwortprüfung, Mischung, HTML, Tutor, Ergebnis
- [x] Schema, Typen, Prüfungen
- [x] Darstellung, Engine, CSS, Meldungen de/en
- [x] Explainer: ohne-JS-Aufgaben, Tutor-Seite, Vorlesen, Selbsteinschätzung, Ergebnis, e2e
- [x] Quiz: e2e und Test
- [x] Beispiel im Repo
- [x] Beschreibung: Explainer-README, Quiz-README, Schema, arc42
- [x] Browserprüfung 360 px/Desktop, Tastatur, ohne JS

### Completed
*None yet*

## Commit
### Tasks
- [x] Aufräumen geprüft, Beschreibung aktuell
- [ ] PR nach main (nicht mergen), grün, Meldung an die Orchestrator-Session

### Completed
*None yet*



---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
