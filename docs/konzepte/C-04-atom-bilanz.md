# C-04 Atom-Bilanz (`AtomBilanzAnzeige`)

Das Kind ändert die Zahlen vor den Formeln. Kugelbilder und Zählleiste zeigen, ob links und rechts gleich viele Atome
stehen. Baut zuerst: #421. Mockup: [ansehen](mockups/C-04-atom-bilanz.html).

## Aussehen und Bedienung

- Oben die Gleichung. Jeder Stoff hat ein Kästchen: Die Zahl steht direkt vor der Formel, darunter „−“ und „+“ (1 bis 6).
  **Die Formeln sind fest**, nur die Zahlen davor ändern sich. Bei `fest` entfallen die Knöpfe und die Zahl 1.
- Reicht die Breite nicht, rutschen die Produkte samt Pfeil in die nächste Zeile.
- Das Mockup zeigt noch die alte Anordnung (Knöpfe neben der Formel). Es gilt diese Beschreibung.
- Darunter die Teilchen (Zeichnung wie C-01, gleiche Farben), dann die Zählleiste: Atomart, links, rechts, Vergleich.
- „links fehlen 2“ steht als Wort da, nicht nur als Farbe.
- Ist die Gleichung ausgeglichen, aber kürzbar, sagt der Satz: „Du kannst alle Zahlen noch durch 2 teilen.“

## Props

| Prop | Typ | Bedeutung |
|---|---|---|
| `links`, `rechts` | `{ formel, atome: { symbol, anzahl }[] }[]` | Stoffe der Gleichung |
| `start` | `number[]` | Zahlen am Anfang, meist 1 |
| `fest` | boolean, optional | nur zeigen, nicht ändern (#425) |
| `texte` | `{ formel, teilchen, pfeil, weniger, mehr, atomart, links, rechts, vergleich, gleich, linksFehlen, rechtsFehlen, ausgeglichen, unausgeglichen, kuerzbar }`, Pflicht | alle Wörter und Sätze; Platzhalter `{formel}` und `{n}` |

Zugänglichkeit und Text wie in allen Komponenten: Tastatur, Ziele ab 44 px, Satz unter dem Bild als `aria-live`, nie nur
Farbe, lesbar bei 360 px und im Dunkelmodus. Alle Texte kommen über Props, je Sprache. `nojs` beschreibt das Bild.

## Üben mit Blöcken

`generated` mit einer gesuchten Zahl, an **anderen** Gleichungen als in der Anzeige. Typische Fehler: Formel geändert statt
Zahl davor; Index und Zahl davor verwechselt.
