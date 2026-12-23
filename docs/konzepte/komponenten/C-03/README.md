# Kopiervorlage C-03 Periodensystem (`PeriodensystemAnzeige`)

Herkunft: lernapps/anorganische-chemie, Commit 4c823d3 (Branch `work`).
Die Tafel zeigt links die Nummer der Periode. Der Text `hauptgruppe` kennt neben `{n}` (römisch) auch `{g}` (Gruppe 1–18).

| Datei hier | Pfad in der Herkunft |
|---|---|
| `components/PeriodensystemAnzeige.{vue,ts,test.ts}` | `src/components/` |
| `data/elemente.yaml` | `src/data/` |

`components/` und `data/` nach `src/` der App kopieren. Ein Beispiel zur Einbindung steht in der Herkunft in
`src/periodensystem/metalle-nichtmetalle.yaml`.

Die Werte in `data/elemente.yaml` gleichen denen in [`daten/elemente.yaml`](../../daten/elemente.yaml) (90 Elemente).

Offen:

- Bis 44rem Breite stehen die Werte nicht in den Feldern, sondern in einer Liste unter der Karte. Mit Nebengruppen ist
  sie lang (bei 320 px rund zwei Bildschirmhöhen).
- Mit Nebengruppen scrollt die Tafel auf schmalen Schirmen seitlich (nur sie, nicht die Seite). Sie ist per Tab erreichbar.
- Der Test importiert `vitest` statt `vite-plus/test`.
- Die Styles sind nicht `scoped`.
