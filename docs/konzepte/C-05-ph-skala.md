# C-05 pH-Skala (`PhSkalaAnzeige`)

Ein Farbband von 0 bis 14 mit den Farben von Universalindikator und Rotkohlsaft. Ein Regler wählt den pH-Wert.
Baut zuerst: #424. Mockup: [ansehen](mockups/C-05-ph-skala.html).

## Aussehen und Bedienung

- Zwei Bänder mit Zahlen, darunter „sauer“, „neutral“, „alkalisch“. Der Satz nennt den Farbnamen.
- Zweiter Satz, zuschaltbar: das Verhältnis der Oxonium- zu den Hydroxid-Ionen.
- Haushaltsstoffe als Marken auf der Skala, mit Spanne und Quelle.

## Fachlich fest

- Ein Schritt auf der Skala ändert die Konzentration der Oxonium-Ionen um das Zehnfache.
- Auch neutrales Wasser enthält beide Ionen, gleich viele und sehr wenige.
- Beim Verdünnen nähert sich der pH-Wert der 7, er überschreitet sie nicht.
- Die Farben sind Näherungen. **#424 belegt sie mit einer Quelle**, bevor die Komponente als Vorlage gilt.

## Props

| Prop | Typ | Bedeutung |
|---|---|---|
| `indikatoren` | `{ name, satz, farben: { ph, farbe, wort }[] }[]` | Farbbänder; `satz` mit `{farbe}`, `farbe` als Zahl `0xrrggbb` |
| `stoffe` | `{ name, von, bis, quelle, url }[]`, optional | Marken |
| `ionen` | boolean, optional | zweiten Satz zeigen |
| `wert` | number, optional | Startwert, sonst 7 |
| `texte` | `{ regler, sauer, neutral, alkalisch, satz, ionenNeutral, ionenSauer, ionenAlkalisch, stoffe, punkt, spanne, quelle, dezimal }`, Pflicht | alle Wörter und Sätze |

Zugänglichkeit und Text wie in allen Komponenten: Tastatur, Ziele ab 44 px, Satz unter dem Bild als `aria-live`, nie nur
Farbe, lesbar bei 360 px und im Dunkelmodus. Alle Texte kommen über Props, je Sprache. `nojs` beschreibt das Bild.

## Üben mit Blöcken

`ordering` von Haushaltsstoffen (ohne Zahlen in den Optionen), `number` zur Verdünnungsreihe.
