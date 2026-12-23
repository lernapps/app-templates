# Kopiervorlage C-03 Periodensystem (`PeriodensystemAnzeige`)

Herkunft: lernapps/anorganische-chemie, Commit 5e03f37 (Branch `work`).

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
- Mit Nebengruppen sind die Felder bei 320 px etwa 16 px breit, die Symbole 8 px groß. Gewählt wird dann über das
  Auswahlfeld.
- Der Test importiert `vitest` statt `vite-plus/test`.
- Die Styles sind nicht `scoped`.
