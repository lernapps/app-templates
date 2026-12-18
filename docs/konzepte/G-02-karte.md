# G-02 Karte im Wandel (`KarteAnzeige`)

Eine Grundkarte mit Gebieten und **Ständen** (Zeitpunkten). Das Kind schaltet zwischen den Ständen um; was neu
dazukommt, bekommt einen dicken Rand. Die Komponente zeigt nur.

Zuerst gebaut in: `lernapps/geschichte-griechenland` (#503), Branch `work`, Commit fd1543a: `src/components/KarteAnzeige.vue/.ts/.test.ts`; Grundkarte Mittelmeer `src/data/mittelmeer-grundkarte.yaml` (Natural Earth 1:50m, 11° W–72° O, 24–56° N, 17 kB gzip), `mittelmeer-gebiete.yaml`, `mittelmeer-orte.yaml`; Beispiel `src/viele-staedte/polis.yaml`. Kopiervorlage: `komponenten/G-02/`.

Erweiterungen aus #503 (gehören zum Kern): Prop `orte` (Punkte mit Namen, je Stand), `ausschnitt` je Stand in Längen- und Breitengrad (Zoom), `muster` 1–6 je Gebiet, Gebiete auf Land beschnitten, unter 600 px Kürzel statt Namen; Daten per `{ data: … }`. Wer eine neue Grundkarte (Deutschland, Welt) anlegt, nimmt dasselbe Datenformat.

Grundkarte Europa: `lernapps/geschichte-frankenreich` (#507), Commit 41bbcaf, `src/data/europa-grundkarte.yaml` (11° W–40° O, 35–60° N, viewBox 0 0 1000 725, x = (Länge + 11) · 19,6, y = (60 − Breite) · 29,0; Detail für 2° W–20° O, 42–56° N; 20 kB gzip). Kopiervorlage: `komponenten/G-02/europa-grundkarte.yaml`.

Grundkarte Welt: `lernapps/geschichte-neue-welten` (#512), Commit 4614e40, `src/data/welt-grundkarte.yaml` (ohne Antarktis, x = (Länge + 180) · 2,7778, y = (84 − Breite) · 2,2; 24 kB gzip). Routen und Handelswege als schmale Bänder (Gebiete) mit dem Feld `meer: true` (Erweiterung aus #512: nicht auf Land beschneiden; `KarteAnzeige.vue` aus geschichte-neue-welten nehmen, sobald der PR steht). Kopiervorlage: `komponenten/G-02/welt-*.yaml`.

## Wer es nutzt

Mittelmeer: #503, #506, #508. Europa: #507, #511, #513, #515, #519. Deutschland: #517. Welt: #512, #518.
Wer eine neue Grundkarte zuerst braucht, legt sie an und meldet sie dem Orchestrator.

## Aussehen

Mockup: [mockups/G-02-karte.html](mockups/G-02-karte.html) (Geometrie dort nur Platzhalter).

- Grundkarte: Küsten und Länder vereinfacht aus Natural Earth (gemeinfrei), als SVG-Pfade in `src/data/`.
  Historische Gebiete selbst gezeichnet auf dieser Grundkarte, nach frei lizenzierten Karten (Wikimedia Commons)
  und Fachliteratur, Nachweis im Bild. Keine Schulatlanten abzeichnen.
- Gebiete einer Herrschaft: Farbe **und** Muster, Name in der Karte. Neu seit dem Stand davor: dicker Rand.
- Stände als Knopfgruppe über der Karte (Radiogruppe, Pfeiltasten). Der gewählte Stand steht auch als Satz unter der
  Karte („133 v. Chr.: dazu Hispanien, Gallien, Griechenland, Afrika“).
- Legende unter der Karte, Text nie nur in Farbe.
- 360 px: Karte skaliert, Namen bleiben ≥ 12 px, sonst Kürzel mit Liste darunter.

## Props

| Prop | Typ | Bedeutung |
|---|---|---|
| `grundkarte` | Daten (Pfade, viewBox) | aus `src/data/karte-<name>.yaml` |
| `gebiete` | `{ id, name, pfad, label: {x,y} }[]` | Gebiete |
| `staende` | `{ id, name, gebiete: string[], satz }[]` | Stände in zeitlicher Folge |
| `start` | string | zuerst gezeigter Stand |
| `texte` | Objekt | Legende, Namen, Sätze je Sprache |

## Üben mit Blöcken

- `labelled-figure` als Material (Buchstaben A–E auf den Gebieten) mit `single-choice`.
- `multiple-choice`: „Welche Gebiete kamen dazu?“ mit zwei Ständen als `figure` im Material.

## Offene Punkte

- Größe der Grundkarten (Ziel < 30 kB je Karte), Ort in `src/data/` statt im Budget der Komponente. Beim ersten Bau
  messen und melden.
