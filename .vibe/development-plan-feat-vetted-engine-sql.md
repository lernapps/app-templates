# Development Plan: app-templates (feat/vetted-engine-sql branch)

*Generated on 2026-11-27 by Vibe Feature MCP*
*Workflow: [epcc](https://codemcp.github.io/workflows/workflows/epcc)*

## Goal
Epic lernapps/apps#509, Aufgabe 1: gezielte Ausnahme für eine Daten-Engine (DuckDB-WASM) in Explainer-Komponenten, für die Explainer #498 (SQL) und #505 (Big Data). Keine allgemeine Lockerung der Komponenten-Regeln. Volle Autonomie freigegeben; Entwurf vom Orchestrator freigegeben (Budget 10 MB gzip).

## Key Decisions
- **dec-vetted-engine:** Die Komponente importiert nicht DuckDB, sondern den Baustein der Runtime `@lernapps/app-templates/engines/sql` (Imports aus der Runtime sind schon erlaubt; die Regeln im Werkzeug bleiben). Die App erklärt `engines: [sql]` in `app.yaml`; ohne die Erklärung bricht der Build ab, sobald etwas den Baustein lädt, und nichts von DuckDB wird gebaut.
- **Version:** `@duckdb/duckdb-wasm` 1.32.0 (DuckDB v1.4.3), exakt gepinnt, optionale Peer-Abhängigkeit; die App nennt sie in ihren devDependencies. Geprüft: Node im Build (`duckdb-node-blocking`) und CSV laufen. Renovate hebt sie nicht automatisch.
- **Nur das eh-Bundle** (wasm 8,06 MB gzip, Worker 188 kB gzip). Laden beim ersten „Ausführen“ (dynamischer Import), Worker und wasm vom eigenen Ursprung. Autoload/Autoinstall von Erweiterungen aus, Konfiguration danach gesperrt.
- **Größe vor dem Klick:** Die Komponente nennt die Größe, die der Build misst.
- **Budget:** Engine höchstens 10 MB gzip (Build misst, meldet, Fehler darüber). 20 kB gilt weiter für den eigenen Code.
- **Datensätze:** `src/datasets/<name>.csv` mit `<name>.yaml` (Titel, Quelle, Lizenz). Größe gemeldet, Warnung ab 20 MB.
- **Übungen:** Aufgaben in den Block-Props (database, hidden, tasks mit solution, order, mistakes); Beispiele sind Abfragen. Der Build rechnet Musterlösung, typische Fehler und Beispiele mit DuckDB in Node vor, auf sichtbaren und verdeckten Daten; die Logik vergleicht synchron.
- **CSP:** Es gibt heute keine CSP in den Apps (nichts gefunden in Runtime und Werkzeug). Die Entscheidung hält fest: Führt eine App oder das Werkzeug eine CSP ein, brauchen Apps mit `engines: [sql]` `'wasm-unsafe-eval'` und `worker-src 'self'`, sonst niemand; `eval`/`new Function` bleiben verboten.
- **Parquet:** fehlt im eh-Bundle (Erweiterung nur auf extensions.duckdb.org). Orchestrator und Mensch: B, erst mal nur CSV; Parquet als offenes Issue. `.csv.gz` liest DuckDB ohne Erweiterung (geprüft in Node: 200 000 Zeilen, 0,9 MB gz, 124 ms) → unterstützt.

## Notes
- Messwerte: siehe Nachricht an den Orchestrator. Node 22 lokal, CI Node 26.
- Code-Regeln: runtime/shared/vue-code.ts; Komponenten-Scope runtime/explainer/components/read.ts; Budget plugin.ts; Build-SSR über withServer (runtime/shared/vue.ts) nur mit dem Vue-Plugin.
- Logik-Module sind synchron (exercise.ts, islands.ts).

## Explore
### Completed
- [x] Created development plan file
- [x] Regeln, Build, Logik und Werkzeug-Regeln gelesen (Subagent-Bericht)
- [x] DuckDB-Größe gemessen, Versionen in Node geprüft, Parquet fehlt
- [x] Entwurf an den Orchestrator, freigegeben

## Plan
### Aufbau (entschieden)
- **Datensätze:** eine Datenbank je Ordner `src/datasets/<db>/` mit Tabellen `<tabelle>.csv` und `dataset.yaml` (title, source, licence). Die verdeckte Datenbank ist ein eigener Ordner mit denselben Tabellen und Spalten (Build prüft). Jede Datenbank muss benutzt werden.
- **Block-Props einer SQL-Übung:** `database`, `hidden`, `tasks: [{ task, solution, order?, mistakes?: [{ sql, message }] }]` (solution/sql `@verbatim`). Aufgabe Nr. n = tasks[(seed-1) mod N].
- **Virtuelle Module des Plugins** (nur mit `engines: [sql]`, sonst Fehler mit Hinweis): `virtual:lernapps/sql-engine` (URLs von wasm, Worker, Tabellen; gemessene gzip-Größe; `load()` = dynamischer Import von DuckDB) und `virtual:lernapps/sql-results` (vorberechnete Ergebnisse je (db, sql)). Auch im Build-SSR (withServer bekommt Plugins).
- **Runtime-Module:** `explainer/engines/sql` (Browser: Runner + fertige, zugängliche Vue-Komponente `SqlQuery` mit h(), Texte de/en), `explainer/engines/sql-logic` (synchroner Helfer `sqlExercise()` mit generate … show, unanswered), `engines/sql-result.ts` (Normalisierung Arrow → Zellen, Vergleich; Node und Browser gleich), `engines/sql-build.ts` (Node: Datensätze, Ergebnisse mit duckdb-node-blocking, Größe, Budget).
- **Runner:** Tabellen in Schemas je Datenbank anlegen, dann Erweiterungen aus, `enable_external_access=false`, `lock_configuration=true` (in Node geprüft: Erweiterungen/Dateien dann gesperrt, `search_path` bleibt setzbar). Je Lauf `SET search_path`, `BEGIN … ROLLBACK`.
- **Prop `lang`:** Eine Komponente darf `lang: string` deklarieren; der Explainer gibt die Sprache der Seite (für die Texte der Runtime-Komponente).
- **Erkennung:** Eine Komponente, deren .vue oder .ts `@lernapps/app-templates/explainer/engines/sql…` importiert, hat `engine: "sql"`; ohne `engines: [sql]` in app.yaml ein Fehler.

### Tasks
- [x] Aufbau festlegen

## Code
### Completed
- [x] sql-result.ts, sql-logic.ts, sql.ts (SqlQuery), sql-build.ts (Plugin), detect.ts, virtual.d.ts
- [x] app.yaml `engines`, `src/datasets/`, Prop `lang`, Destructuring-Exporte im Logikmodul
- [x] Fixture `test/fixtures/explainer-sql` (zwei Seiten, verdeckte DB als .csv.gz), CI-Job, Renovate-Regel
- [x] Tests: test/explainer-sql.test.ts, Fixture-Unit-Test, e2e (checkSqlComponent, answerComponent)
- [x] Doku: explainer/README (SQL engine), arc42 dec-vetted-engine, bb-sql-engine

### Notes
- Fund nebenbei (auf main, nicht in diesem PR): der generische e2e „section stepper“ verlangt einen Fortschrittsbalken, den eine App mit nur einer Inhaltsseite nicht hat. Fixture hat deshalb zwei Seiten; an den Orchestrator gemeldet.

## Commit
### Completed
- [x] Lokal: vp check, check:vue, vp test run, arc42; SQL-Fixture `lernapps check --pre-push` grün (e2e mit echtem DuckDB in Chromium)
- [x] Ein Commit (squash), PR

---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
