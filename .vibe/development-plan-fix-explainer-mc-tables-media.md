# Development Plan: app-templates (fix/explainer-mc-tables-media branch)

*Generated on 2026-12-08 by Vibe Feature MCP*
*Workflow: [bugfix](https://codemcp.github.io/workflows/workflows/bugfix)*

## Goal
Drei Funde aus den Biologie-Erklär-Apps (Epic lernapps/apps#417), für alle Apps (Erklär-App und, wo derselbe Code wirkt, Quiz):
1. Mehrfachauswahl verrät nach einem Fehlversuch die Lösung (biologie-zelle #403).
2. Eine breite Tabelle wird bei 360 px abgeschnitten, ohne dass man sieht, dass sie weitergeht (biologie-pflanzen #407, biologie-koerper #410).
3. Die Medienübersicht zeigt bei Bildern nur die Lizenz, nicht Quelle und Urheber (biologie-zelle #403).

## Key Decisions
- Workflow bugfix; ein Branch und ein PR für alle drei Funde (das Repo hält Features in einem Branch).
- Fund 1: Nur der Modus mit neuem Versuch (`retry`, Erklär-App) ändert sich; im Quiz zeigt jede Antwort sofort die Lösung.
  Nach einem Fehlversuch nennt die Rückmeldung höchstens den Hinweis (`info`) einer falsch gewählten Option, nie mehrere.
  „Es fehlt noch mindestens eine richtige Antwort“ entfällt bei Mehrfachauswahl mit neuem Versuch: Der Satz bestätigt,
  dass alle gewählten richtig sind. Stattdessen ein neutraler Satz. Grund: Wer alles ankreuzt, bekam bisher zu jeder
  falschen Option ihren Hinweis, die übrigen waren damit als richtig verraten.
- Fund 1, single-choice: kein Leck (eine Wahl, ihr Hinweis sagt nur, dass sie falsch ist). matching/ordering: markiert die
  falschen Paare und zählt die richtigen (bewusste frühere Entscheidung); verrät, welche eigenen Paare stimmen, aber nicht die
  Lösung. Bleibt unverändert: Der Orchestrator hat bestätigt, dass das eine Lernhilfe ist und bewusst so bleibt.
- Fund 2: Schatten am Rand der Tabelle (nur CSS, wirkt auch ohne JavaScript), dazu ein kurzer Text über der Tabelle,
  der nur erscheint, wenn sie breiter ist als ihr Platz (Browser-Code für Erklär-App und Quiz). Zellen trennen Wörter
  (`hyphens: auto`). Bereich bleibt per Tab erreichbar (`tabindex=0`, `role=region`).
- Fund 2, Test: Ende-zu-Ende-Test jeder Inhaltsseite bei 360 px (explainerTests, läuft in jeder App): Die Seite scrollt
  nicht seitlich, jede zu breite Tabelle zeigt ihren Hinweis und ist per Tastatur erreichbar. Biologie-Fixture bekommt eine
  breite Tabelle. Build-Hinweis (`info`, kein Fehler) für eine Tabelle, die bei 360 px kaum passt.
- Fund 3: Neues optionales Feld `author` (Urheber) im Credit. `source` bleibt Herkunft (URL als Link oder Zitat).
  Die Medienübersicht zeigt bei Bildern sichtbar Urheber, Quelle (Link) und Lizenz, so wie bei 3D-Modellen. Der Tooltip
  am Bild nennt den Urheber mit.
- Fund 3, Build: `source` und `licence` sind für Bilder schon Pflicht. Neu nur Hinweise (`info`), kein Fehler, damit
  veröffentlichte Apps weiter bauen: eine CC-Lizenz mit Namensnennung (alles außer CC0) ohne `author`; eine Lizenz,
  die keine SPDX-Kennung und nicht „gemeinfrei“ ist (fängt den Urheber im Feld `licence`).
- Quiz hat keine Medienübersicht; dort wirkt nur der Tooltip. Nicht Teil dieses Auftrags.
- 3D-Betrachter bleibt unberührt (andere Session).

## Notes
- Fund 1 nachgestellt (Fixture explainer-all-blocks, gerade-prozente): „50 %“+„25 %“ → nur der Hinweis zu 25 %, also ist
  50 % richtig; nur „50 %“ → „Es fehlt noch mindestens eine richtige Antwort“. Logik: `wrongReasons`, `missesRight`
  (shared/questions/question.ts), `startQuestion` (engine.ts).
- Fund 2 nachgestellt (Biologie-Fixture mit 7-spaltiger Tabelle): `.block-table` scrollt (overflow-x auto), Tabelle
  1033 px in 328 px, die Seite bleibt 360 px; rechts abgeschnitten ohne Zeichen.
- Fund 3: `mediaOverview` (explainer/render.ts) nutzt `renderCredit`: nur „© Lizenz“, Quelle nur im Tooltip.
- Kein Changeset-Ordner; Commits nach Conventional Commits.
- `hyphens: auto` in Zellen verworfen: Bei 360 px trennte der Browser jedes Wort in Silben (Bildschirmfoto), schlechter
  lesbar als Scrollen. Zellen brechen nur zwischen Wörtern.
- Schema: `author` als eigenes `anyOf` (wie `source`), nicht per `$ref` auf text.v1: der `$ref` brach Ajvs strictRequired
  für `source` in labelledFigure.
- Ohne JavaScript erscheinen Hinweistext und Schatten nicht; die Tabelle scrollt dann wie bisher.
- Quiz bekommt Hinweis und Schatten, aber keinen Build-Hinweis und keine Medienübersicht.

## Reproduce
### Tasks
- [x] Fund 1 im Browser nachgestellt
- [x] Fund 2 im Browser nachgestellt (Bildschirmfoto)
- [x] Fund 3 im Code nachgestellt
- [x] Tests, die die Funde zeigen: test/questions.test.ts (retryReasons), test/explainer-media.test.ts (Credit in der Übersicht, Hinweise), test/blocks-table.test.ts (Hinweistext, Build-Hinweis); alle rot vor der Behebung
- [x] Fixtures: `author` an einer Abbildung (explainer-all-blocks), breite Tabelle (explainer-biology)

### Completed
- [x] Created development plan file

## Analyze
### Tasks
- [x] Ursache 1: `wrongReasons` gibt im Retry-Modus den Hinweis jeder falsch gewählten Option; `missesRight` bestätigt die gewählten
- [x] Ursache 2: `.block-table` scrollt, aber ohne Zeichen; Breite der Seite ist nicht das Problem
- [x] Ursache 3: `mediaOverview` rendert nur `renderCredit` (© Lizenz); kein Feld für den Urheber

### Completed
*None yet*

## Fix
### Tasks
- [x] Fund 1: `retryReasons` (question.ts), Engine ohne `missingRight` im Retry-Modus, neue Meldung `checkEachChoice`; E2E prüft „alles angekreuzt“
- [x] Fund 2: Rahmen `.block-table-frame` mit Hinweis `.block-table-more` und Schatten (blocks.css), `watchTables` (shared/blocks/table-client.ts) in Erklär-App und Quiz; E2E `tables at 360 px` in explainerTests; Build-Hinweis `wideTableHint` mit Schätzung `tableWidth`
- [x] Fund 3: `author` im Credit (Typ, Schema, Prüfung), Tooltip mit Urheber, Medienübersicht als Text, Build-Hinweis `creditHint`
- [x] README (Erklär-App, Quiz), arc42-Entscheidungen dec-multiple-choice-tells-no-option, dec-wide-table-says-so, dec-image-credit-author

### Completed
*None yet*

## Verify
### Tasks
- [x] `vp check`, `check:vue`, `vp test run` (828 Tests), `scripts/arc42.ts`
- [x] Playwright lokal: explainer-biology (48 bestanden), explainer-all-blocks (144 bestanden), quiz-material (38 bestanden)
- [x] Biologie-Fixture: Bild `images/mitochondrium.svg` mit CC-BY-4.0 ohne `author` löst den Build-Hinweis aus (Wunsch des Orchestrators); Test in explainer-media.test.ts; Playwright 56 bestanden
- [x] CI des PR #284: alle Jobs grün auf 3bdc088, mergebar; Ergebnis an den Orchestrator gemeldet

### Completed
*None yet*

## Finalize
### Tasks
- [ ] *To be added when this phase becomes active*

### Completed
*None yet*



---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
