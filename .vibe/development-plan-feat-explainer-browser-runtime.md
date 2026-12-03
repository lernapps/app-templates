# Development Plan: app-templates (feat/explainer-browser-runtime branch)

*Generated on 2026-11-28 by Vibe Feature MCP*
*Workflow: [epcc](https://codemcp.github.io/workflows/workflows/epcc)*

## Goal
Browser-Runtime für den Explainer (`@lernapps/app-templates/explainer/browser`) bereitstellen, sodass statische Webseiten (wie `lernapps.net/practice/open/`) Explainer-Inhalte (`src/` als In-Memory-Dateibaum) direkt im Browser mit denselben Schema- und Inhaltsregeln wie beim Build prüfen und in ein eigenständiges Single-HTML-Dokument bündeln können (für Sandbox-Iframe und Offline-Download), ohne Code-Duplikation und ohne `node:*`-Abhängigkeiten.

## Key Decisions
- **KD-01 (`FileSource`-Abstraktion):** `runtime/shared/files.ts` (browser-safe `memoryFiles`) und `runtime/shared/files-node.ts` (`nodeFiles`) entkoppeln Dateisystemzugriffe in `content-core.ts`, `check-page.ts` und `load-files.ts`. Bestehende Node-Exporte (`load.ts`, `content.ts`, `image.ts`) bleiben 100 % abwärtskompatibel.
- **KD-02 (Reines JS SHA-256 in `block-id.ts`):** Ersetzt `node:crypto` durch eine kleine synchrone SHA-256-Implementierung in TypeScript mit identischen Hashes.
- **KD-03 (Vorkompilierte Ajv-Standalone-Validatoren):** Ein Build-Skript (`scripts/build-browser.ts`) erzeugt aus `explainer.v1.schema.json`, `explainer.v2.schema.json` und `question.v1.schema.json` CSP-konforme Standalone-Validatoren ohne `new Function` / `unsafe-eval`.
- **KD-04 (Browser-Fallback für `speech.ts`):** Im Browser-Bundle wird `runtime/shared/text/speech.ts` per Alias auf `speech-browser.ts` umgeleitet (kein `speech-rule-engine`-Overhead; MathML bleibt direkt für Screenreader erhalten).
- **KD-05 (Einheitliches Single-HTML-Dokument):** `bundleSingleHtml(site, files)` erzeugt ein in sich geschlossenes HTML-Dokument mit CSP (`connect-src 'none'`), allen gerenderten Seiten, vollständig eingebettetem CSS (`explainer.css` inkl. rekursiv geinlineter `page.css`, `blocks.css`, `questions.css`), eingebettetem Client-JS (`explainer.ts` + Hash-Router `#/<route>`), und Bildern/Audio als `data:`-URLs. Funktioniert identisch im `<iframe sandbox="allow-scripts allow-forms">` (`about:srcdoc`, ohne `allow-same-origin`) und als lokal gespeicherte `.html`-Datei (`file://`).
- **KD-06 (Stufe 1 ohne Vue-SFC):** `src/components/` wird im Browser-Check klar mit hilfreicher Meldung abgewiesen; `browser-sfc` folgt als Schritt 2 über dieselbe Sandbox.

## Notes
- `explainer.ts`, `assessment-client.ts`, `feedback-client.ts` und `read-aloud.ts` (`window.caches`) sind gegen `about:srcdoc` / opaque origin (kein `history.replaceState` Crash, kein `new URL(rel, "about:srcdoc")` Crash, kein `SecurityError` bei `caches`) abgesichert.
- `startExplainer(root, signal)` unterstützt `AbortSignal`, damit der Single-HTML-Router beim Seitenwechsel `window`/`document`-Listener sauber abräumt.

## Explore
### Entrance Criteria
- Architekturvorgabe aus `lernapps/docs` (`if-explainer-browser`, `dec-local-practice-player`) liegt vor.

### Tasks
- [x] Alle `node:`-Imports in `runtime/explainer/` und `runtime/shared/` inventarisieren
- [x] `render.ts`, `load.ts`, `check-page.ts`, `schema.ts`, `block-id.ts`, `explainer.ts` auf Browser- und `srcdoc`-Kompatibilität prüfen
- [x] Verfügbarkeit von `ajv/dist/standalone` prüfen

### Completed
- [x] Created development plan file
- [x] Alle 5 Node-Berührungspunkte sowie `about:srcdoc` / `history.replaceState`-Stellen in `explainer.ts` identifiziert

## Plan
### Entrance Criteria
- Explore abgeschlossen, alle technischen Abhängigkeiten geklärt.

### Tasks
- [x] Modul-Schnitt definieren: `files.ts`, `files-node.ts`, `content-core.ts`, `image-meta.ts`, `block-id.ts` (pure TS SHA-256), `speech-browser.ts`, `load-files.ts`, `single-html.ts`, `single-html-client.ts`, `browser.ts`
- [x] Build-Skript `scripts/build-browser.ts` planen: (1) Ajv-Standalone-Validatoren generieren, (2) `single-html-client.ts` als kompaktes IIFE bündeln, (3) `runtime/explainer/browser.ts` mit Browser-Aliasen (`speech-browser.ts`, `schema-browser.ts`, eingebettetes CSS + Client-JS) nach `dist/explainer-browser.mjs` bündeln
- [x] Export `./explainer/browser` in `package.json` und `prepare`-Skript erweitern
- [x] Unit-Tests für `loadAndCheck`, `bundleSingleHtml`, `memoryFiles`, `blockId` und fehlende/ungültige Inhalte planen
- [x] `explainer/docs/arc42` aktualisieren (`if-explainer-browser`, `dec-explainer-browser-runtime`)

### Completed
- [x] Architektur- und Implementierungsplan vollständig

## Code
### Entrance Criteria
- Plan abgeschlossen.

### Tasks
- [x] `FileSource` (`files.ts`, `files-node.ts`), `content-core.ts`, `image-meta.ts` und pure-TS SHA-256 in `block-id.ts` umsetzen
- [x] `check-page.ts`, `load-files.ts`, `load.ts` und `render.ts` auf `FileSource` / optionale Asset-URLs umstellen
- [x] `explainer.ts`, `assessment-client.ts`, `feedback-client.ts` gegen `about:srcdoc` absichern und `AbortSignal` in `startExplainer` ergänzen
- [x] `single-html.ts`, `single-html-client.ts`, `browser.ts`, `speech-browser.ts` und `scripts/build-browser.ts` implementieren
- [x] `package.json` Exports & `prepare` aktualisieren
- [x] Unit-Tests (`test/explainer-browser.test.ts`) schreiben und alle Tests, `vp check` sowie `node scripts/arc42.ts` grün bekommen
- [x] `explainer/docs/arc42/` aktualisieren (`if-explainer-browser`, Decision)

### Completed
- [x] `npm run prepare`, `npx vp check`, `npm run check:vue`, `node scripts/arc42.ts` und alle 52 Testdateien (724 Tests) grün

## Commit
### Entrance Criteria
- Alle Tests, Linting, Typecheck, Build (`npm run prepare`) und `node scripts/arc42.ts` sind grün.

### Tasks
- [x] Änderungen zusammen mit `.vibe/` als Conventional Commit auf `feat/explainer-browser-runtime` committen

### Completed
- [x] Feature-Branch `feat/explainer-browser-runtime` vorbereitet und committet

---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
