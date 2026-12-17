# G-01 Zeitstrahl (`ZeitstrahlAnzeige`)

Ein waagrechter Strahl mit den Epochen als farbigen und gemusterten Abschnitten. Er zeigt, wo der Explainer liegt und
was davor kam. Er zeigt nur; geübt wird mit den Blöcken der Plattform.

Zuerst gebaut in: `lernapps/geschichte-zeit-und-quellen` (#497), Branch `work`, Commit 1c37655: `src/components/ZeitstrahlAnzeige.vue/.ts/.test.ts`, Beispiel `src/zeit/vergangenheit.yaml`. Props wie unten; `texte` je `{de,en}`, Epochennamen mit weichen Trennstrichen, Jahre v. Chr. negativ.

## Wer es nutzt

Alle Explainer. #497 legt den Strahl an (Kapitel 1: Lebensstrahl, Familie, große Zeitleiste). Jedes spätere Kapitel
beginnt mit der Anzeige: Abschnitt des Explainers hervorgehoben, frühere Explainer als Marken davor.

## Aussehen

Mockup: [mockups/G-01-zeitstrahl.html](mockups/G-01-zeitstrahl.html).

- Epochen von links nach rechts: Urgeschichte, Antike, Mittelalter, Neuzeit. Farben und Muster wie in
  `mockups/mockup.css` (`.ep-ur`, `.ep-antike`, `.ep-ma`, `.ep-nz`). Nie nur Farbe: Name im Abschnitt, Muster dazu.
- Grenzen ungefähr: ca. 3000 v. Chr. (Schrift), um 500, um 1500. Bei der Urgeschichte ein Bruch „≈“, weil sie
  viel länger ist.
- Marken unter dem Strahl: ca. 3000 v. Chr., Christi Geburt, 500, 1500, heute. Die letzte Marke bleibt im Rahmen.
- Hervorhebung: ein Balken mit dicker Kontur über dem Abschnitt des Explainers, beschriftet („Rom“).
- Maßstäbe (`massstab`): `leben` (ein Kästchen ein Jahr), `familie` (ein Kästchen ein Jahrzehnt), `gross` (Epochen).
- 360 px: Strahl bleibt waagrecht, Namen brechen mit weichen Trennstrichen um, kein waagrechtes Scrollen.
- Screenreader: `role="img"` mit einem Satz („Zeitstrahl: Rom von 753 v. Chr. bis 476 n. Chr., nach Ägypten und
  Griechenland“). Darunter die Marken früherer Explainer als Text.

## Props

| Prop | Typ | Bedeutung |
|---|---|---|
| `massstab` | `"leben" \| "familie" \| "gross"` | Maßstab |
| `abschnitt` | `{ von: number, bis: number, name: string }` | hervorgehobener Abschnitt; Jahre vor Christus negativ |
| `frueher` | `{ name: string, jahr: number }[]` | Marken früherer Explainer |
| `ereignisse` | `{ name: string, jahr: number }[]` | Ereignisse im Abschnitt (optional) |
| `texte` | Objekt | alle Beschriftungen (Epochen, Marken, Satz für Screenreader) je Sprache |

Texte kommen über Props (Deutsch und Englisch), nie als Strings im Code.

## Üben mit Blöcken

- `single-choice`: „In welche Epoche gehört …?“ – Grenzen im Text der Frage.
- `number`: Jahrhundert; Jahre über Christi Geburt (es gibt kein Jahr 0: 753 v. Chr. bis 476 n. Chr. sind 1228
  Jahre; Rückmeldung zu 1229 erklärt das).
- `ordering`: Ereignisse ordnen, **ohne Zahl in den Optionen** (kein Jahr, keine Menge, keine Nummer).

## Dateien

`src/components/ZeitstrahlAnzeige.vue` mit `ZeitstrahlAnzeige.test.ts`. Kopien nennen die Herkunft im Dateikopf.
