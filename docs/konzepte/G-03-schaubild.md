# G-03 Schaubild: Wer bestimmt? (`SchaubildAnzeige`)

Kästen für Ämter, Versammlungen und Gruppen, Pfeile mit einem Verb. Für Verfassungen und Herrschaftsordnungen.
Die Komponente zeigt nur.

Zuerst gebaut in: noch keine App (baut `lernapps/geschichte-griechenland`, #503, attische Demokratie).

## Wer es nutzt

#503 Athen, #506 Römische Republik, #514 Absolutismus (Form `sonne`), #515 Gewaltenteilung und Verfassung 1791,
#517 Kaiserreich; später #520, #521, #524.

## Aussehen

Mockup: [mockups/G-03-schaubild.html](mockups/G-03-schaubild.html).

- Kastenarten mit Farbe **und** Rand: `volk` grün durchgezogen, `amt` blau, `versammlung` orange gestrichelt,
  `herrscher` lila doppelt.
- Feste Plätze statt freier Lage: `oben`, `links`, `rechts`, `mitte`, `unten` (und `unten-links`, `unten-rechts`).
- Pfeile mit einem Verb aus der festen Liste: wählt, ernennt, entlässt, kontrolliert, beschließt, löst auf, berät,
  setzt ein, gehorcht, zahlt.
- Ein Pfeil kann `weg` sein (gestrichelt, durchgestrichen, mit Datum) – für verlorene Rechte (#521).
- Form `sonne` (#514): Herrscher in der Mitte, Strahlen nach außen.
- Unter dem Bild die Liste der Pfeile als Sätze („Die Volksversammlung wählt die Strategen.“), für Screenreader und
  zum Nachlesen.
- 360 px: Schaubild skaliert; wird es zu eng, stehen die Kästen untereinander und die Liste trägt die Pfeile.

## Props

| Prop | Typ | Bedeutung |
|---|---|---|
| `kaesten` | `{ id, art, platz, name, zeile? }[]` | Kästen |
| `pfeile` | `{ von, nach, verb, weg?: string }[]` | Pfeile; `weg` = Datum des Verlusts |
| `form` | `"standard" \| "sonne"` | Anordnung |
| `texte` | Objekt | Verben, Satzvorlagen je Sprache |

## Üben mit Blöcken

- `single-choice` mit dem Verfassungstext als `quote` im Material („Wer ernennt …?“).
- `matching`: Aufgaben den Organen zuordnen. Vergleich zweier Ordnungen als `table`.
