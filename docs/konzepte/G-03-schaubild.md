# G-03 Schaubild: Wer bestimmt? (`SchaubildAnzeige`)

Kästen für Ämter, Versammlungen und Gruppen, Pfeile mit einem Verb. Für Verfassungen und Herrschaftsordnungen.
Die Komponente zeigt nur.

Zuerst gebaut in: `lernapps/geschichte-griechenland` (#503), Branch `work`, Commit fd1543a: `src/components/SchaubildAnzeige.vue/.ts/.test.ts`; Beispiel `src/demokratie-athen/demokratie.yaml`. Kopiervorlage: `komponenten/G-03/`.

Erweiterungen aus #503 (gehören zum Kern): Prop `verben` `[{ id, text, mehr }]` mit Mehrzahl, Kastenfelder `satzVon`, `satzNach`, `mehrzahl` für richtige Sätze, Verb `bildet`; Pfeile weichen Kästen aus; unter 600 px Kästen untereinander. Form `sonne` gebaut in `lernapps/geschichte-absolutismus` (#514), Commit 7d5f5a6 (Sonne-Scheibe und Strahlen, eigene viewBox 760 × 500; Dativ-Erweiterung `satzDat`/`verb.dativ` für „gehorcht“, „zahlt“; mehrere Pfeile je Kastenpaar mit Versatz). Beispiel `absolutismus.yaml`. Diese Fassung ist jetzt die Kopiervorlage `komponenten/G-03/`.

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
