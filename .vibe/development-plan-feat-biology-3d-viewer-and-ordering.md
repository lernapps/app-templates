# Development Plan: app-templates (feat/biology-3d-viewer-and-ordering branch)

*Generated on 2026-12-08 by Vibe Feature MCP*
*Workflow: [epcc](https://codemcp.github.io/workflows/workflows/epcc)*

## Goal
Epic Biologie (lernapps/apps#417, 14 Explainer). Zwei Bausteine für die Explainer-Runtime:
1. **3D-Betrachter:** neuer Block; three.js lädt erst bei Bedarf, mit eigenem Budget (Ausnahme von 20 kB, Entscheidung des Menschen); glTF/GLB aus dem Repo der App mit Nachweis auf der Medienübersicht; Poster ohne JavaScript; drehen/zoomen/zurücksetzen mit Maus, Touch und Tastatur; benannte Teile mit Markierung, Legende, ein- und ausblenden.
2. **Ausbau von `ordering`** (Quiz und Explainer): Verschieben mit Maus, Touch, Tastatur und Knöpfen, Ansage für Screenreader; Einträge mit Bild; Anordnung Liste, Zeitleiste, Kreislauf; gleichwertige Schritte; Rückmeldung je Eintrag und typische Fehler (`mistakes`).

Auftraggeber: Orchestrator session_016Nmpwb2ZWifwvNn6AiZ9Lx. Entwurf melden und auf Antwort warten; PR mit Beispielen, Einheits- und e2e-Tests. Merge und Release macht der Mensch.

## Key Decisions
*(Entwurf, wartet auf Freigabe; siehe „Entwurf“ unter Explore)*

## Notes
- Vorbilder: `dec-vetted-engine` (SQL: Laden beim ersten Klick, Größe vor dem Klick, Budget im Build, Nachweis je Datensatz), `dec-spreadsheet` (Baustein in der Runtime), `dec-explainer-video-two-click`, `dec-ordering-places`, `dec-media-overview`.
- Messung three.js 0.187.0 (MIT, 2026-10-30): `WebGLRenderer` + `GLTFLoader` + `OrbitControls`, mit esbuild minifiziert: 644 kB, **160 kB gzip**; kein `eval`, kein `new Function`. Paket 24 MB in node_modules.
- Code-Orte: Fragetypen `runtime/shared/questions/` (question.ts, render.ts, engine.ts, validate.ts, e2e.ts, question.v1.schema.json); Blöcke `runtime/explainer/content.ts`, Medien `runtime/explainer/media.ts`; Tutor `tutor.ts`, Ergebnis `result.ts`, Übungen `exercises.ts`.
- Die Antwort einer Reihenfolge ist heute „für jeden Eintrag sein Platz“; das bleibt.
- Skills `lernapps-explainer` und Regeln liegen in **lernapps/tooling** (nicht in dieser Session freigegeben). Tooling-Regeln `explainer-visual` und `explainer-interaction` zählen Bilder/Übungen aus dem Seitentext; ein neuer Block zählt dort erst nach einer Anpassung in tooling (nur Hinweise, kein Fehler).
- Suche in der Org (nur freigegebene Repos): keine App spricht `select[data-item]` in eigenen Tests an. Ungeprüft: Repos, die diese Session nicht sieht.

## Explore
### Tasks
- [ ] Antwort des Orchestrators auf den Entwurf

### Completed
- [x] Created development plan file
- [x] Fragetyp `ordering`, Blöcke, Medienübersicht, SQL-Engine und Rechenblatt gelesen
- [x] three.js gemessen
- [x] tooling 0.23.2 angesehen (Regeln, Skills)

### Entwurf

**Teil 1: 3D-Betrachter**

- **E1 Einordnung:** eingebauter Block `model` des Explainers (wie `video`), keine Vue-Komponente. Grund: `dec-explainer-only-content` („braucht eine Komponente mehr, wird sie ein Block“); der Build sieht den Block im Inhalt und braucht keine Erklärung in `app.yaml`. Nur im Explainer, nicht im Material von Quizfragen (kann später folgen).
- **E2 Bibliothek:** three.js (MIT), exakt gepinnt, als optionale Peer-Abhängigkeit wie DuckDB; eine App mit `model`-Block nennt sie in den devDependencies, sonst bricht der Build mit Hinweis ab. Nur `WebGLRenderer`, `GLTFLoader`, `OrbitControls`; kein Draco, kein Meshopt, kein KTX2 (die bräuchten WebAssembly bzw. weitere Dateien). Eigener Chunk, dynamischer Import.
- **E3 Laden:** beim Klick auf „3D-Modell laden (≈ x kB)“; der Knopf nennt Bibliothek + Modell, gemessen im Build. Alles vom eigenen Ursprung. Ohne WebGL sagt der Block das und lässt das Poster stehen.
- **E4 Budget Bibliothek:** 250 kB gzip (gemessen 160 kB; Reserve für Updates). Der Build misst, meldet, Fehler darüber. 20 kB gilt weiter für den eigenen Code des Blocks.
- **E5 Modelle:** `src/models/<name>.glb` mit `<name>.yaml` (title, source, author, licence; alle Pflicht, sonst Build-Fehler). Nur GLB 2.0, alle Puffer und Texturen eingebettet (keine `uri`, also kein Nachladen); `extensionsRequired` nur aus einer Liste ohne Dekoder. Jedes Modell wird benutzt. Medienübersicht: neue Art „3D-Modell“ mit Quelle, Urheber, Lizenz, Seiten.
- **E6 Budget Modell:** Datei ≤ 3 MB (Warnung ab 1,5 MB), ≤ 150 000 Dreiecke, Texturen ≤ 2048 px Kante. Grund: zusammen mit der Bibliothek ≈ 3,3 MB → im mobilen Netz (≈ 5 Mbit/s) ≈ 5 s, im WLAN einer Klasse mit vielen Geräten ähnlich; 150 000 Dreiecke und 2048-px-Texturen (16 MB GPU-Speicher je Textur) laufen flüssig auf Schul-Tablets mit 3 GB RAM (z. B. iPad 9. Gen.). Ungeprüft: Messung auf einem echten Gerät.
- **E7 Ohne JavaScript und vor dem Laden:** `poster` = gebündeltes Bild (wie `figure`: alt, caption) und darunter die Legende als Liste (Marker, Name, Text). Die Seite bleibt vollständig.
- **E8 Bedienung:** OrbitControls für Maus/Touch (ziehen = drehen, Rad/Pinch = zoomen); Tastatur auf der Zeichenfläche: Pfeile drehen, +/− zoomen, Pos1/0 zurücksetzen; sichtbare Knöpfe „drehen ←/→/↑/↓“, „vergrößern“, „verkleinern“, „zurücksetzen“. Kein Animations-Loop: gezeichnet wird nur bei Änderung. Keine automatische Drehung; bei `prefers-reduced-motion` auch kein Nachschwingen (Damping aus). Fokus und Kontrast wie die übrigen Knöpfe der Runtime.
- **E9 Beschriftung:** `parts: [{ node, label, text?, marker? }]`; `node` ist der Name im Modell (kein Lerntext), `label`/`text` sind Lerntexte (übersetzbar). Marker sind HTML-Knöpfe über der Zeichenfläche, an der Mitte des Teils; verdeckte Marker blass. Die Legende listet die Teile mit Kästchen „anzeigen“; Auswahl eines Teils hebt es hervor. Der Build prüft, dass jeder `node` im Modell existiert.
- **E10 Übung „Zeige auf …“:** nicht in diesem PR, als nächster Schritt. Grund: braucht Anbindung an Übung, Tutor-Seite, Selbsteinschätzung und eine gleichwertige Bedienung ohne Maus und ohne Sicht; das sprengt den PR. Für „Benenne das Teil“ gibt es heute `matching` mit `pairsFrom: material` auf einer beschrifteten Abbildung.

**Teil 2: Reihenfolge (Ausbau von `ordering`)**

- **R1 Ausbau statt neuer Typ:** ja. Bestehende `items: [Text]` bleiben gültig, die Antwortform (Platz je Eintrag) bleibt. Gilt für Quiz und Explainer.
- **R2 Einträge:** `items` erlaubt je Eintrag einen Text oder `{ text?, image?, alt?, source?, licence? }` (mindestens Text oder Bild; Bild braucht `alt`). Bilder aus `src/images/`, auf der Medienübersicht.
- **R3 Gleichwertige Schritte:** ein Eintrag darf `{ group: [Eintrag, …] }` sein: diese Einträge stehen in beliebiger Reihenfolge untereinander. Geprüft: Folge der Ränge aufsteigend.
- **R4 Anordnung:** `layout: list | timeline | cycle` (Standard `list`). `timeline` waagerecht, unter 480 px senkrecht. `cycle`: Einträge im Kreis mit Pfeilen, jeder Startpunkt richtig, Richtung fest; schmal als Liste mit „→ zurück zum Anfang“.
- **R5 Bedienung mit JavaScript:** die Auswahllisten werden zu einer Liste zum Verschieben: Ziehen mit Pointer Events (Maus, Touch, Stift; kein HTML5-Drag-and-drop, das auf Touch nicht geht), Knöpfe „nach oben/unten“ (Zeitleiste „nach links/rechts“, Kreislauf „früher/später“), Ansage in einem `aria-live`-Bereich („Magen: jetzt Platz 3 von 6“). Die Liste schreibt in die versteckten Auswahllisten, die die Antwort bleiben. Ohne JavaScript: Auswahllisten wie heute.
- **R6 Rückmeldung:** nach dem Prüfen je Eintrag „richtig“ / „falsch“ (Symbol und Text, nicht nur Farbe), dazu die Zahl. Beim Kreislauf zählt der Startpunkt mit den meisten richtigen Einträgen.
- **R7 Typische Fehler:** `mistakes: [{ order: [Eintrag, …], message }]`; `order` nennt 2 oder mehr Einträge (Text oder Index) in der falschen Reihenfolge. Trifft zu, wenn die Antwort sie in dieser Folge hat (alle Einträge = genau diese Folge; zwei = „vertauscht“). Der Build prüft, dass keine richtige Antwort zutrifft. Erster Treffer gibt den Hinweis.
- **R8 Mischen:** wie bisher über `mixed(id)` im Build und über den Seed im Browser; Selbsteinschätzung und Tutor-Seite beschreiben Anordnung, Gruppen und Kreislauf.

**Offene Entscheidungen (an den Orchestrator)**
1. Name des Blocks: `model` (Vorschlag) oder `model-3d`?
2. Laden: nur auf Klick (Vorschlag, wie SQL, spart mobiles Datenvolumen) oder automatisch, sobald der Block sichtbar wird?
3. three.js als optionale Peer-Abhängigkeit, die die App nennt (Vorschlag, wie DuckDB), oder feste Abhängigkeit der Runtime (+24 MB für jede App bei `npm install`)?
4. Budgets: Bibliothek 250 kB gzip; Modell 3 MB / 150 000 Dreiecke / 2048 px. Einverstanden?
5. Übung „Zeige auf …“ als nächster Schritt (Vorschlag) statt in diesem PR?
6. Gruppen als `{ group: […] }` in `items` (Vorschlag) oder als Feld `same: [[1, 2]]` mit Indizes?
7. Mit JavaScript ersetzt die Verschiebe-Liste die Auswahllisten bei **allen** Reihenfolgen, auch in bestehenden Apps (Format bleibt, Bedienung ändert sich). Freigabe nötig? Das e2e-Werkzeug der Runtime wird angepasst.
8. Skill `lernapps-explainer` und die Regeln `explainer-visual`/`explainer-interaction` liegen in lernapps/tooling. Zweiter PR dort? Dann brauche ich Zugriff auf lernapps/tooling.

## Plan
### Tasks
- [ ] *To be added when this phase becomes active*

### Completed
*None yet*

## Code
### Tasks
- [ ] *To be added when this phase becomes active*

### Completed
*None yet*

## Commit
### Tasks
- [ ] *To be added when this phase becomes active*

### Completed
*None yet*



---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
