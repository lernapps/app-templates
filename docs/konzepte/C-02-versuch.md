# C-02 Versuch (`VersuchAnzeige`)

Ein Versuch läuft in Schritten ab. Das Kind schaltet weiter und beobachtet Farbe, Blasen, Flamme und Messgeräte. Das ist
das „virtuelle Labor“ der Issues. Mockup: [ansehen](mockups/C-02-versuch.html).

## Aussehen und Bedienung

- Oben die Sicherheit (Schutzbrille, Piktogramme, Abzug), immer an derselben Stelle.
- In der Mitte der Aufbau, darunter „Schritt 2 von 4“ und ein Satz, dann „Zurück“ und „Nächster Schritt“.
- **Der Satz nennt nur, was man sieht.** „Es sprudelt“, nicht „Kohlenstoffdioxid entsteht“. Die Deutung folgt auf der Seite.
- Thermometer und Voltmeter haben Zeiger oder Säule und Skala. Nur die Waage zeigt Ziffern, wie im Labor.
- Screenreader lesen im Satz auch den Stand der Messgeräte.

## Baukasten

| Teil | Werte |
|---|---|
| Gefäß | Becherglas, Erlenmeyerkolben (offen, mit Ballon), Reagenzglas, Schale |
| Inhalt | Flüssigkeit (Farbe, Höhe), Feststoff, Blasen, Niederschlag, Eis |
| Wärme | Gasbrenner, Eisbad |
| Messgerät | Thermometer, Waage, Leitfähigkeitsprüfer (Lampe), Voltmeter, Stoppuhr |
| Gasnachweis | Glimmspan, Kalkwasser, Knallgasprobe |

Ein Versuch nutzt ein Gefäß und höchstens zwei Messgeräte. Zwei Gefäße mit Draht (Daniell-Element, Elektrolyse) ergänzt #425.

## Props

| Prop | Typ | Bedeutung |
|---|---|---|
| `gefaess` | Liste oben | Gefäß des Versuchs |
| `geraete` | `string[]` | Wärme und Messgeräte |
| `sicherheit` | `string[]` | `schutzbrille`, `handschuhe`, `abzug`, `ghs01` bis `ghs09` |
| `schritte` | `{ satz, inhalt, stand }[]` | je Schritt: Satz, Inhalt des Gefäßes (`glut`: Feststoff glüht), Stand der Geräte (`waage` in Gramm, `ballon` `schlaff` oder `prall`) |
| `texte` | `{ bild, ebene, schritt, zurueck, weiter, sicherheit, … }`, Pflicht | alle Wörter, auch je Gerät; Liste in der Kopiervorlage |
| `skala` | `{ von, bis }`, optional | Thermometer, sonst −20 bis 120 °C |

Die [Kopiervorlage](komponenten/C-02/README.md) kann `becherglas`, `reagenzglas` und `erlenmeyerkolben`, aber noch keine
Schale; bei `sicherheit` fehlen `ghs01`,
`ghs04`, `ghs06`, `ghs08` und `ghs09`.

**Größe:** höchstens 20 kB gzip. Reicht das nicht, werden die Geräte auf zwei Komponenten verteilt. Beim ersten Bau messen.

Zugänglichkeit und Text wie in allen Komponenten: Tastatur, Ziele ab 44 px, Satz unter dem Bild als `aria-live`, nie nur
Farbe, lesbar bei 360 px und im Dunkelmodus. Alle Texte kommen über Props, je Sprache. `nojs` beschreibt das Bild.

## Sicherheit

- Gefahren gelten für die Konzentration im Versuch, abgeglichen mit GESTIS.
- Nachmachen zu Hause nur bei harmlosen Versuchen (Rotkohlsaft, Brause, Zitronenbatterie), und dann ausdrücklich so genannt.
  Thermit, Knallgas, Alkalimetalle und Halogene zeigt die App nur und nennt keine Mengen.

## Üben mit Blöcken

- **Vor dem Versuch:** `single-choice` „Womit prüfst du, ob der Stoff Strom leitet?“. So wählt das Kind Geräte, wie die
  Issues es wollen.
- **Nach dem Versuch:** `multiple-choice` „Was davon ist eine Beobachtung?“; Messwerte aus einer `figure` ablesen mit `number`.

## Umfang

#418 baut klein: Becherglas, Brenner, Thermometer, Leitfähigkeitsprüfer, Gasnachweise. #419 hat Waage, Ballon und Erlenmeyerkolben ergänzt.
Alles Weitere ergänzt, wer es braucht. Destillation, Titration und Daniell-Element sind eigene Bilder der jeweiligen App.
