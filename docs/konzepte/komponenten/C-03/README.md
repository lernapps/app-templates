# Kopiervorlage C-03 Periodensystem (`PeriodensystemAnzeige`)

Herkunft: lernapps/anorganische-chemie, Commit 9aa34cf (Branch `work`).

| Datei hier | Pfad in der Herkunft |
|---|---|
| `components/PeriodensystemAnzeige.{vue,ts,test.ts}` | `src/components/` |
| `data/elemente.yaml` | `src/data/` |

`components/` und `data/` nach `src/` der App kopieren. Ein Beispiel zur Einbindung steht in der Herkunft in
`src/periodensystem/metalle-nichtmetalle.yaml`.

Die Werte in `data/elemente.yaml` gleichen denen in [`daten/elemente.yaml`](../../daten/elemente.yaml) (90 Elemente).

Offen:

- Bis 44rem Breite zeigen die Felder keine Werte. Die Sicht Elektronegativität zeigt dann nur Farbe, die Sicht
  Atommasse nichts. Den Wert nennt erst der Satz nach der Wahl.
- Der Test importiert `vitest` statt `vite-plus/test`.
- Die Styles sind nicht `scoped`.
