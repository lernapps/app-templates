# C-03 Periodensystem (`PeriodensystemAnzeige`)

Eine Karte der Elemente, in allen Explainern gleich. Umschalten ändert, was die Felder zeigen. Ein Tipp öffnet das Kärtchen.

Grundlage: `PeriodicTable` aus lernapps/anorganische-chemie, dort nur mit Hauptgruppen. **#420 erweitert sie** um
Nebengruppen, Atommasse und Elektronegativität. Mockup: [ansehen](mockups/C-03-periodensystem.html).

## Aussehen und Bedienung

- Start mit den Hauptgruppen. „Mit Nebengruppen“ zeigt alle 18 Spalten.
- Sichten: Art (Metall, Nichtmetall, Grenzfall mit Farbe und Rand), Atommasse, Elektronegativität. Jede App zeigt nur die
  Sichten, die sie braucht.
- Pfeiltasten bewegen die Auswahl, Tab verlässt die Karte (wie heute).
- 360 px: Mit Nebengruppen sind die Felder kleiner als 44 px. Dazu kommt ein Auswahlfeld mit allen Elementen.
- Hauptgruppen I bis VIII, darunter die IUPAC-Nummer. Lanthanoide und Actinoide fehlen.
- Helium steht über den Edelgasen, hat aber zwei Außenelektronen. Der Text sagt das, wo Außenelektronen Thema sind.

## Props

| Prop | Typ | Bedeutung |
|---|---|---|
| `elemente` | `{ data: elemente }` | aus `daten/elemente.yaml` |
| `sichten` | `("art" \| "masse" \| "en")[]` | verfügbare Sichten |
| `nebengruppen` | `"aus" \| "zuschaltbar" \| "an"` | Standard `zuschaltbar` |
| `auswahl` | string, optional | zuerst gewähltes Element |
| `texte` | `{ tafel, hinweis, nummer, periode, hauptgruppe, nebengruppe, ohne, komma, metall, nichtmetall, grenzfall, unbekannt, … }`, Pflicht | alle Wörter; die übrigen je nach Sicht und Auswahl, siehe Kopiervorlage |

Zugänglichkeit und Text wie in allen Komponenten: Tastatur, Ziele ab 44 px, Satz unter dem Bild als `aria-live`, nie nur
Farbe, lesbar bei 360 px und im Dunkelmodus. Alle Texte kommen über Props, je Sprache. `nojs` beschreibt das Bild.

## Üben mit Blöcken

`ElementFinder` (Übung, schon gebaut), `generated` mit `from: { data: elemente }` für molare Massen.
