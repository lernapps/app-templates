# Development Plan: app-templates (feat/labelled-figure-3d-followup branch)

*Generated on 2026-12-08 by Vibe Feature MCP*
*Workflow: [epcc](https://codemcp.github.io/workflows/workflows/epcc)*

## Goal
Folge-PR zum 3D-Betrachter in `labelled-figure` (0.39.0), Funde aus den Biologie-Apps #403, #407, #410 (Auftrag Oliver über den Orchestrator session_016Nmpwb2ZWifwvNn6AiZ9Lx):
1. Marker im Modell unabhängig vom Poster.
2. Knopf „3D-Modell laden“ verdeckt bei 360 px keine Marker und kein Lizenz-Abzeichen.
3. Höhe des Betrachters begrenzen (~70vh), Legende daneben auf breiten Bildschirmen.
4. Nach dem Laden zwischen Zeichnung und 3D wechseln, ohne neu zu laden; Zustand bleibt; Tastatur und Screenreader erfahren den Wechsel.
Plan an den Orchestrator melden, bevor ich baue; dann PR mit Tests und CI. Merge und Release macht der Mensch.

## Key Decisions
Plan vom Orchestrator freigegeben (2026-12-08):
- Marker: sichtbarer Punkt des Teils nahe seiner Mitte in der ersten Ansicht, mit Abstand zu den anderen; optional `at: <Knotenname>` (ein Empty im Modell; im Schema begründen). Keine Warnung Poster ↔ Modell.
- Knopf „3D-Modell laden“ unter dem Bild, nie darüber.
- Höhe ≤ 70dvh, Legende ab 960 px daneben, nur bei Abbildungen mit Modell; im PR als Kandidat für alle hohen Bilder nennen (#410).
- Umschalten Zeichnung ↔ 3D ohne Neuladen, Zustand bleibt; nur das Poster als 2D-Ansicht.

## Notes
- Heute: `anchorOf` in runtime/explainer/model/viewer.ts sucht den Punkt des Teils, der den Poster-Koordinaten am nächsten liegt; der Knopf liegt absolut über dem Bild (blocks.css `.block-model-load`); die Zeichenfläche nimmt das Seitenverhältnis des Posters und die volle Breite.
- Die Explainer-Seiten haben heute keine eigene Regel für hohe Bilder (explainer.css: kein max-height für Abbildungen).

## Explore
### Tasks

### Completed
- [x] Created development plan file
- [x] Viewer, CSS und Explainer-CSS gelesen
- [x] Plan an den Orchestrator, freigegeben

## Plan
### Tasks
- [ ] *To be added when this phase becomes active*

### Completed
*None yet*

## Code
### Tasks
- [ ] PR mit Tests und CI; Link an den Orchestrator

### Completed
- [x] Marker unabhängig vom Poster: `model/anchors.ts` (`placeMarkers`, rein), sichtbarer Punkt nahe der Mitte, Abstand 40 px, durchsichtige Hülle am Rand; `at: <Knoten>` (Schema, Prüfung, `data-at`); Beispielmodell mit Empty `Zellmembran-Punkt`
- [x] Knopf „3D-Modell laden“ unter dem Bild (`.block-model-offer`)
- [x] Höhe ≤ 70dvh; Legende neben dem Bild, wo Platz ist (Flex-Umbruch statt fester 960 px: die Spalte des Explainers ist auch auf großen Bildschirmen ~650 px breit, ein breites Bild ließe daneben keinen Platz); hohe Abbildung in der Fixture (`teile`)
- [x] Umschalten Zeichnung ↔ 3D (`data-model-state` drawing/live), Ansicht und ausgeblendete Teile bleiben, aria-live
- [x] Tests: 30 Einheitstests; e2e (Knopf unter dem Bild, Höhe, Abstand der Marker, Umschalten ohne Neuladen); `lernapps check --pre-push` der Fixture grün
- [x] arc42 dec-labelled-figure-3d ergänzt
- [x] Bedienleiste in einer Zeile (Mensch, 2026-12-09, Vorschlag A): Symbole 36 px, 2D/3D zuerst, Zurücksetzen (Haus) zuletzt, Namen als aria-label und Tooltip, Hinweis zu Ziehen und Tasten erst ab 480 px; 360 px: 36 px statt 113 px hoch
- [x] Auge vor dem Namen (Mensch, 2026-12-09): alle Augen in einer Spalte, ein langer Name bricht neben dem Auge um, nie das Auge allein
- [x] Beispiel statt Fixture (Mensch, 2026-12-09): `explainer/examples/biologie/src` (vorher test/fixtures/explainer-biology), eigener CI-Job `explainer-example-biologie`, in der Vorschau unter explainer-biologie/

### Completed
*None yet*

## Commit
### Tasks
- [ ] *To be added when this phase becomes active*

### Completed
*None yet*



---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
