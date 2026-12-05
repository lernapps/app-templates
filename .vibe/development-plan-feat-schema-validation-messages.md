# Development Plan: app-templates (feat/schema-validation-messages branch)

*Generated on 2026-12-05 by Vibe Feature MCP*
*Workflow: [epcc](https://codemcp.github.io/workflows/workflows/epcc)*

## Goal
Validierungsfehler des Explainers in `app-templates` so verbessern, dass KI-Assistenten Fehler direkt aus der Meldung beheben können und das große JSON-Schema (`explainer.v1.schema.json` / `explainer.v2.schema.json`) nie öffnen müssen. Direkte Verweise auf das JSON-Schema außerhalb von Build- und Validierungscode entfernen bzw. bereinigen.

## Key Decisions
- **Schema bleibt Build-/Validierungsquelle, aber keine Leseanleitung:** `explainer.v1.schema.json` und `explainer.v2.schema.json` bleiben im Runtime-Validator (`schema.ts`, `schema-validators.ts`, `scripts/build-browser.ts`), werden aber nicht mehr in Fehlermeldungen (`ContentError` in `load-files.ts`) oder in `explainer/README.md` als Leseziel empfohlen.
- **Konkrete Fehler statt Schema-Verweis:** `BLOCK_DEFINITIONS` in `runtime/explainer/schema.ts` um die fehlenden Blocktypen `vocabulary` und `self-test` ergänzen; bei unbekannten Feldern (`unevaluatedProperties` / `additionalProperties`) die erlaubten Felder des betroffenen Blocks direkt mit ausgeben.
- **Plattform- & Architektur-Einordnung (`pdt` / `arc42`):** Stärkt `bb-app-templates` (`if-archetypes`, `if-explainer-browser`, `concept-checked-not-declared`, `concept-assistants-as-readers`, `concept-plain-language`), ohne `con-frontend-only` oder `qg-privacy` zu berühren.

## Notes
- Betroffene Stellen aus der Bestandsaufnahme:
  - `runtime/explainer/schema.ts`: `BLOCK_DEFINITIONS` (Z. 36–55) fehlen `vocabulary` und `self-test`; `unevaluatedProperties` (Z. 207–232) nennt bisher nur `<prop> is not a field of a <type> block`, nicht die erlaubten Felder.
  - `runtime/explainer/load-files.ts` (Z. 60): `ContentError` gibt aktuell `Fix the content as its schema says: ${SCHEMA_FILES[format]}` aus — verleitet Agenten direkt dazu, das 72-KB-Schema zu öffnen.
  - `test/explainer-format.test.ts` (Z. 128, 196): prüft bisher `SCHEMA_FILES[1]` / `SCHEMA_FILES[2]` in `ContentError.message`.
  - `explainer/README.md` (Z. 31, 280, 287): verlinkt direkt auf `explainer.v1.schema.json` (`$defs/generated`) und `explainer.v2.schema.json`.
  - Bewusst als Build-/Editor-Verwendung beibehalten: Imports in `schema.ts`, `schema-validators.ts`, `scripts/build-browser.ts`, interne Code-Kommentare sowie `# yaml-language-server: $schema=...` in Beispiel-YAML-Dateien (Editor-Validierung).

## Explore
### Entrance Criteria
- Klarer Auftrag aus der Nutzer-Abstimmung (keine direkten Schema-Leseaufträge, konkrete Validierungsfehler).

### Tasks
- [x] Plattform-Design (`pdt`) und Architektur (`arc42`) prüfen
- [x] Alle Verweise auf `explainer.v1.schema.json` / `explainer.v2.schema.json` / `$defs/` im Repo inventarisieren
- [x] Lücken in `runtime/explainer/schema.ts` und `runtime/explainer/load-files.ts` identifizieren

### Completed
- [x] Created development plan file
- [x] Plattform-Design (`pdt`) und Architektur (`arc42`) geprüft
- [x] Alle Verweise auf `explainer.v1.schema.json` / `explainer.v2.schema.json` / `$defs/` im Repo inventarisieren
- [x] Lücken in `runtime/explainer/schema.ts` und `runtime/explainer/load-files.ts` identifizieren

## Plan
### Entrance Criteria
- Explore-Befunde sind vollständig und vom Nutzer bestätigt.

### Tasks
- [x] Änderungen an `runtime/explainer/schema.ts`, `runtime/explainer/load-files.ts`, `explainer/README.md` und Tests festlegen
- [x] Sicherstellen, dass `BLOCK_DEFINITIONS` alle Blocktypen abdeckt und unbekannte Felder die erlaubten Felder nennen
- [x] Sicherstellen, dass `ContentError` und `explainer/README.md` keine Leseaufforderung ans JSON-Schema enthalten

### Completed
- [x] Änderungen an `runtime/explainer/schema.ts`, `runtime/explainer/load-files.ts`, `explainer/README.md` und Tests festlegen
- [x] Sicherstellen, dass `BLOCK_DEFINITIONS` alle Blocktypen abdeckt und unbekannte Felder die erlaubten Felder nennen
- [x] Sicherstellen, dass `ContentError` und `explainer/README.md` keine Leseaufforderung ans JSON-Schema enthalten

## Code
### Entrance Criteria
- Konkreter Umsetzungs- und Testplan ist abgestimmt.

### Tasks
- [x] `runtime/explainer/schema.ts`: `vocabulary` und `self-test` in `BLOCK_DEFINITIONS` aufnehmen; bei `unevaluatedProperties` die erlaubten Felder des Blocks / der Frage mit ausgeben (sortiert, kompakt)
- [x] `runtime/explainer/load-files.ts`: `ContentError` umstellen, sodass kein Pfad zu `explainer.v1.schema.json`/`explainer.v2.schema.json` als Leseaufforderung ausgegeben wird
- [x] `explainer/README.md` & `README.md`: direkte Lese-Verweise auf `explainer.v1.schema.json`/`explainer.v2.schema.json` entfernen und auf die Skill-Referenzen verweisen
- [x] Tests ergänzen/anpassen (`test/explainer-format.test.ts`, inkl. Audit-Test für `BLOCK_DEFINITIONS` und erlaubte Felder)
- [x] Alle Tests, `npm run prepare` (inkl. `build-browser.ts`), `vp check` und `arc42 validate` ausführen

### Completed
- [x] `runtime/explainer/schema.ts`: `vocabulary` und `self-test` ergänzt, erlaubte Felder in Fehlermeldungen ausgegeben
- [x] `runtime/explainer/load-files.ts`: `ContentError` verweist nicht mehr auf `.schema.json`
- [x] `explainer/README.md` & `README.md` bereinigt
- [x] 57/57 Tests in `explainer-format.test.ts`, `vp check`, `scripts/arc42.ts` und `npm run prepare` grün

## Commit
### Entrance Criteria
- Alle Tests, Build (`vp pack` + `build-browser.ts`), arc42-Prüfung und Schema-Referenz-Audit sind grün.

### Tasks
- [x] Conventional Commit (inkl. `.vibe/`) auf Feature-Branch `feat/schema-validation-messages` erstellen

### Completed
- [x] Alle Prüfungen und Cross-Repo-Audit bestanden (0 unerwünschte Schema-Referenzen)

---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
