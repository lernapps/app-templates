# Kopiervorlage C-05 pH-Skala (`PhSkalaAnzeige`)

Herkunft: lernapps/chemie-ph-wert, Commit 35ad24c (Branch `work`).

| Datei hier | Pfad in der Herkunft |
|---|---|
| `components/PhSkalaAnzeige.{vue,ts,test.ts}` | `src/components/` |
| `data/indikatoren.yaml` | `src/data/` |
| `quellen.md` | `docs/quellen.md` |

`components/` und `data/` nach `src/` der App kopieren. Der Test liest `../data/indikatoren.yaml`.

Die Marken (`stoffe`) bringt jede App selbst mit. `quellen.md` nennt Belege für drei Haushaltsstoffe.

## Farben

- **Die Hex-Töne sind angenähert**, nicht gemessen.
- Universalindikator: Die Farbnamen folgen der englischen Wikipedia. Die deutsche nennt für 8–11 „Türkis“. Die
  Aufteilung von 4–6 in Orange, Gelborange und Gelb ist eine eigene Wahl.
- Rotkohlsaft: Die Quelle zeigt je pH-Wert nur eine Farbfläche, keine Namen. Die Namen sind eigene Benennungen. Die
  Bildunterschrift derselben Grafik ist gröber (pH 7–8 „Blue“, über 8 „Yellow green“).
