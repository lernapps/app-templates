# Originalbilder für die Geschichte-Explainer (lernapps/apps#546)

> Branch `bilder/geschichte`. **Wird nie gemergt** (der Pflicht-Check schlägt hier wie auf `konzepte/geschichte` fehl).

Die Bilder-Session legt hier gemeinfreie oder frei lizenzierte Originale ab, nach Aufträgen der Explainer-Sessions.

- Ordner je Repo: `bilder/<repo>/` (z. B. `bilder/geschichte-rom/`).
- Dateien: JPEG oder WebP, längste Kante höchstens 1600 px, unter 400 kB; sprechender Dateiname (`augustus-prima-porta.jpg`).
- Nachweis je Repo in `bilder/<repo>/nachweis.yaml`:

```yaml
- datei: augustus-prima-porta.jpg
  seite: kaiserzeit/augustus          # Auftrag: Seite im Repo
  zeigt: Statue des Augustus von Prima Porta, um 20 v. Chr.
  urheber: unbekannt (römisch); Foto: Till Niermann
  jahr: um 20 v. Chr.
  quelle: https://commons.wikimedia.org/wiki/File:Statue-Augustus.jpg
  lizenz: CC BY-SA 3.0               # SPDX-Kurzform, z. B. CC0-1.0, PD (gemeinfrei), CC-BY-4.0
  hinweis: Ausschnitt, verkleinert
```

- Findet die Session kein freies Original, steht im Nachweis `datei: null` mit Grund und einem Link zum Werk.
