# G-04 Verlaufskurve (`VerlaufskurveAnzeige`)

Ereignisse waagrecht in ihrer Reihenfolge, senkrecht eine Skala mit fünf benannten Stufen. Zeigt, wie eine Lage
sich verändert. Die Komponente zeigt nur.

Zuerst gebaut in: `lernapps/geschichte-aufklaerung-revolution` (#515), Branch `work`, Commit 33928fc: `src/components/VerlaufskurveAnzeige.vue/.ts/.test.ts`. Kopiervorlage: `komponenten/G-04/`.

Erweiterung aus #515 (Kern): Prop `figuren` (`{ name, kuerzel, stufen[] }`, je Punkt eine Marke aus Form und Buchstabe, 0 = keine), `texte` mit `titel`, `satz`, `offen`, `figuren`. Layout in HTML/CSS; unter 34rem Containerbreite Nummer im Punkt und Sätze darunter.

## Wer es nutzt

#515 Revolutionskurve („gemäßigt“ bis „radikal“); später #520 Fieberkurve („stabil“ bis „schwere Krise“) und #525
Krisenbarometer („Entspannung“ bis „am Rand eines Atomkriegs“).

## Aussehen

Mockup: [mockups/G-04-verlaufskurve.html](mockups/G-04-verlaufskurve.html).

- Fünf Stufen mit Zahl und Wort links, Linie mit Punkten, Jahr und kurzer Name unter jedem Punkt.
- Ein offener Punkt (gestrichelt, „?“) zeigt das nächste Ereignis, das das Kind einschätzt.
- Optional je Figur eine eigene Markierung (Erweiterung, #515: Adliger, Pariser Bürger, Marktfrau, Bauer).
- Unter der Kurve ein Satz je Punkt („1793 Schreckensherrschaft: radikal (5)“).
- 360 px: Schrift ≥ 12 px nach Skalierung; sonst Kürzel und die Sätze darunter.

## Props

| Prop | Typ | Bedeutung |
|---|---|---|
| `stufen` | `string[5]` | Namen der Stufen, von 1 nach 5 |
| `punkte` | `{ jahr, name, stufe }[]` | eingetragene Ereignisse |
| `offen` | `{ jahr, name }` | nächstes Ereignis (optional) |
| `texte` | Objekt | Beschriftungen je Sprache |

## Üben mit Blöcken

Zwei Fragen nacheinander: Höhe (`multiple-choice` „Welche Höhen passen?“, wenn mehrere vertretbar sind, sonst
`single-choice`), dann der Grund (`single-choice`). Die nächste Seite zeigt den neuen Punkt in der Anzeige.
