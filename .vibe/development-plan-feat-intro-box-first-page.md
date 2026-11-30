# Development Plan: app-templates (feat/intro-box-first-page branch)

*Generated on 2026-11-30 by Vibe Feature MCP*
*Workflow: [epcc](https://codemcp.github.io/workflows/workflows/epcc)*

## Goal
Das `intro` der App (`src/app.yaml`) erreicht Lernende, auch wenn sie über „Loslegen“ im Katalog die Startseite überspringen:
1. Auf der **ersten Lernseite** (`firstContentPage`, erste Seite ohne `recap`) zeigt die Runtime unter dem Titel einen Kasten „Worum geht es?“ mit dem `intro`. Er ist offen (`<details open>`) und zuklappbar. Auf allen anderen Seiten und auf `recap`-Seiten fehlt er.
2. Das Schema beschreibt `intro` so, dass sein Zweck klar ist und es sich von `recap` abgrenzt: Schauplatz, Figuren, Material der App in zwei bis vier Sätzen; Voraussetzungen aus der Karte gehören auf eine `recap`-Seite.

Hintergrund und Entwurf: `lernapps/apps`, Branch `claude/friendly-cerf-ele58x`, `.vibe/recap-audit/intro-box-proposal.md` und `summary.json` (Audit von 38 Explainern). Das Gegenstück in `lernapps/tooling` (Prüfregel `recap-no-setting`, Skills) hat einen eigenen Plan.

## Key Decisions
- **Offen statt zugeklappt:** „Loslegen“ landet genau hier; ein zugeklappter Kasten würde übersehen.
- **Gleiche Quelle:** Der Kasten zeigt das vorhandene `intro`; Autoren schreiben nichts neu.
- **Nur erste Lernseite der App**, nicht jedes Kapitels (`chapter.summary` bleibt offen für später).
- **Schema-Beschreibung statt neues Feld:** keine Schemaänderung der Struktur, nur der `description` von `intro`.

## Notes
- Relevante Stellen: `runtime/explainer/render.ts` (Fall `page`, `firstContentPage`, Zeile ~569), `runtime/explainer/messages/de.json` und `en.json`, `runtime/explainer/explainer.css`, `runtime/explainer/explainer.v1.schema.json` (`$defs/app/properties/intro`), `test/explainer-navigation.test.ts`.
- `explainer.v2.schema.json` verweist per `$ref` auf v1; die v1-Beschreibung ist die Quelle.
- **Befund Render:** `main()` in `render.ts` (Fall `page`, ab Zeile ~776) baut die Seite aus Titelzeile, `diffPageNote`, `pageContents`, `renderBlocks`. Eine `recap`-Seite hat einen eigenen Zweig (`recapNotice`). `firstContentPage(site)` (Zeile 570) liefert die erste Seite ohne `recap` und wird schon für den Startknopf der Startseite genutzt. Der Kasten gehört in den Nicht-`recap`-Zweig, nach der Titelzeile, wenn `page` diese Seite ist (Vergleich über `chapter` und `id`).
- **Befund Texte:** `messages/de.json` und `en.json` haben Schlüssel wie `recapNote`, `contents` (je Zeile 17 und 231); ein Schlüssel `introBox` kommt dazu.
- **Befund CSS:** `.explainer-recap` (Zeile ~208 in `explainer.css`) ist das nächste Muster (linke Kante, `--page-surface`); `.explainer-intro` ist der Startseiten-Block. Der Kasten bekommt `.explainer-intro-box`; Vorlesemodus (`.explainer-read-aloud-on .explainer-intro:has(> .explainer-read-btn)`, Zeile ~4063) prüfen, damit der Kasten ihn nicht stört.
- **Befund Schema:** `intro` steht in `explainer.v1.schema.json` (`$defs/app/properties/intro`, `$ref` auf `#/$defs/markdown`); v2 verweist per `$ref` darauf. Die JSON-Datei ist von Hand gepflegt (kein Generator gefunden). Nur `description` ändert sich.
- **Befund Tests:** `test/explainer-navigation.test.ts` rendert mit `routes(site)` und `renderPage(site, route)` und prüft den HTML-Text (Muster: `expect(rendered.body).toContain(...)`). Tests laufen mit `vp test` (`npm test`).
- Offen: Warnung bei sehr langem `intro` (etwa ab 600 Zeichen) gehört zu `tooling`, nicht hierher.
- Erste Beobachtung: `intro` wird auch als `<meta name="description">` der Startseite genutzt (`render.ts` ~1352). Eine neue Beschreibung darf das nicht stören.

## Explore
### Entrance Criteria
- Feature-Branch `feat/intro-box-first-page` angelegt.
- Gewünschtes Verhalten (Kasten auf der ersten Lernseite, Schema-Beschreibung) ist mit dem Nutzer abgestimmt.

### Tasks
- [x] `render.ts`: Fall `page`, `firstContentPage`, Aufbau der Seite und Zugriff auf `site.app.intro` lesen
- [x] Tests (`test/explainer-navigation.test.ts` und Nachbarn) und die Art lesen, wie Seiten gerendert und geprüft werden
- [x] Schema-Quelle von `intro` bestätigen (v1, `$ref` aus v2) und wie das Schema erzeugt wird (`npm run`-Skript)
- [x] CSS-Muster für `.explainer-recap` und `.explainer-intro` ansehen
- [x] Arc42-Entscheidungen (`explainer/docs/arc42/09-explainer-decisions.arc42.md`) zur Startseite und zu `recap` lesen

### Completed
- [x] Created development plan file

## Plan
### Entrance Criteria
- Explore-Erkenntnisse zu Render-Stelle, Tests, Schema-Erzeugung und CSS sind festgehalten.

### Tasks
- [x] Render: Funktion `introBox(context, page)` in `render.ts`; im Nicht-`recap`-Zweig von `case "page"` nach der Titelzeile einfügen, wenn `page` die Seite von `firstContentPage(site)` ist (Vergleich `chapter` und `id`)
- [x] Kasten: `<details class="explainer-intro-box" open><summary>Worum geht es?</summary>` + `context.markdown(site.app.intro)`; `site.app.intro` ist ein `Text` (kann pro Sprache sein), also wie bei der Startseite durch `context.markdown` geben
- [x] Texte: `introBox` in `messages/de.json` („Worum geht es?“) und `en.json` („What is this about?“)
- [x] CSS: `.explainer-intro-box` in `explainer.css` nach `.explainer-recap`
- [x] Schema: `description` von `intro` in `explainer.v1.schema.json`
- [x] Tests in `test/explainer-navigation.test.ts`: Kasten auf der ersten Lernseite, nicht auf der zweiten, nicht auf einer `recap`-Seite; Kasten enthält das `intro`
- [x] Eintrag in `explainer/docs/arc42/09-explainer-decisions.arc42.md` (kurz, neben `dec-explainer-recap-page`)
- [x] Prüfen: `vp test` (gezielt Navigation, Format, Build), Typprüfung falls vorhanden

### Completed
- [x] Umsetzungsplan erstellt

## Code
### Entrance Criteria
- Umsetzungsplan für Render, Texte, CSS, Schema-Beschreibung, Tests und arc42-Eintrag steht.

### Tasks
- [x] Alle Plan-Aufgaben umsetzen und Tests laufen lassen

### Completed
- [x] `introBox` in `render.ts`, Texte `introBox` (de, en), CSS `.explainer-intro-box`, Schema-Beschreibung, arc42-Entscheidung `dec-explainer-intro-box`, Test in `test/explainer-navigation.test.ts`
- [x] `vp check`, `check:vue` und `vp test run` grün (57 Dateien, 771 Tests)
- Hinweis für Mitwirkende: `@lernapps/tooling` ist ein optionaler Peer; die Tests laufen erst nach `npm install --no-save --save-dev @lernapps/tooling@<Version aus quiz/package.json>` (wie in `.github/workflows/check.yml`).

### Completed
*None yet*

## Commit
### Entrance Criteria
- Prüfungen und Tests laufen grün (`npm run`-Skripte laut `AGENTS.md`/`package.json`).

### Tasks
- [x] Commit mit `.vibe`, Branch pushen, Pull Request öffnen

### Completed
- [x] Commit, Push und Pull Request



---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
