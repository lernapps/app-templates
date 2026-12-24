# K-13 Regler zwischen zwei Polen

Das Kind schiebt Äußerungen auf einem Regler mit Stufen zwischen zwei Polen hin und her (gesprochen – geschrieben,
Nähe – Distanz, informieren – beeinflussen) und begründet den Platz mit Merkmalen, die es an der Äußerung zeigen kann.

Zuerst gebaut in: `lernapps/deutsch-woerter-und-sprachebenen` (E07, #1482), Branch `work`: `Regler.vue/.ts/.test.ts`. Erweiterungen aus E07: Modus `fassung` nimmt optional `situationen`; Polpaar optional `zusammen` (alle Äußerungen aus einer Gruppe, für Wortfelder) und `mitte` (Name der Mittelstufe); `einordnen` verlangt neben der Stufe ±1 die richtige Reihenfolge der Äußerungen untereinander, und jede Runde hat je eine Äußerung von Stufe 1 und 5.
Erweitert in: `lernapps/deutsch-zeitung-werbung-film-theater` (E25, #1500), Branch `work`, Commit `fc9e85f`: Äußerungen aus einem Bauplan. Datei `src/data/regler-bauplaene-*.yaml`, je Zeile `botschaft`, `satz` mit Stellen `{name}`, `fakt`, `signale[{stelle, ohne?, mit, name, gewicht}]`; alle Kombinationen, Stufe = 1 + Summe der Gewichte (höchstens 5). Props `bauplaene`, `fassungen: []`. Polpaare in `regler-polpaare.yaml` (darunter „informieren-beeinflussen“). E26 kopiert.
Erweitert in: `lernapps/deutsch-sprache-in-gebrauch` (E19, #1494), PR #1: Modus `situation` (das Kind schiebt auf die Stufe, die die Situation verlangt; Nachbarstufe zählt), `nah` mit Situationen.
Erweitert in E07 (PR #1, Stand `4398130`): Option `nah` (Fassungen benachbarter Stufen), Feld `botschaften` je Situation.

Der Regler hat Stufen, keine zwei Fächer. Die meisten Äußerungen liegen irgendwo dazwischen. Den Platz bestimmen
Merkmale, zum Beispiel „äh“, ein abgebrochener Satz oder ein langes Satzgefüge.

## Wer es nutzt

- **E07 Wörter und Sprachebenen** (`lernapps/apps#1482`), baut zuerst: Polpaare „langsam – schnell“ (Wortfeld),
  „gesprochen – geschrieben“ und „Alltagssprache – Bildungssprache“.
- **E19 Sprache in Gebrauch** (`lernapps/apps#1494`): Polpaar „Nähe – Distanz“ mit dem Schalter „Laut – Schrift“,
  Polpaar „Jugendsprache – Standardsprache“, dazu Situationen, die die Zielstufe festlegen.
- **E25 Zeitung, Reportage, Werbung, Film, Theater** (`lernapps/apps#1500`): Polpaare „informieren – werten“ und
  „informieren – beeinflussen“, Äußerungen aus einem Bauplan mit Wertungssignalen.
- **E26 Sprache und Wirkung** (`lernapps/apps#1501`): sechs Polpaare, eines je Kapitel: „Dialekt – Standardsprache“,
  „Verbalstil – Nominalstil“, „Alltagssprache – Fachsprache“, „Sachebene – Beziehungsebene“, „informieren –
  beeinflussen“ (von E25, mit Merkmalen der Beeinflussung) und „sachlich – abwertend“.

## Aussehen und Bedienung

Mockup: [mockups/K-13-regler.html](mockups/K-13-regler.html).

- Eine waagerechte Leiste. Links und rechts ein Pol mit Namen, darunter je ein Satz Erklärung (aufklappbar).
- Dazwischen Stufen (Standard: fünf), jede als Kerbe mit Nummer. Die Stufen sind Knöpfe, keine freie Skala.
- Jede Äußerung steht als Karte über ihrer eigenen kleinen Leiste. Das Kind tippt die Stufe an. Die gewählte Stufe
  bekommt Rahmen, „➜“ und Nummer, nie nur Farbe und nie „✓“. Im Modus `reihe` liegen die Fassungen als Liste mit den Knöpfen
  „nach oben“ und „nach unten“.
- Tastatur: Die Stufen einer Äußerung sind eine Radiogruppe. Tab springt zur Gruppe, Pfeil links und rechts schiebt
  eine Stufe weiter. Jede Stufe sagt ihren Namen („Stufe 2 von 5, näher an gesprochen“).
- Mit `schalter`: ein Umschalter mit zwei Werten (zum Beispiel „Laut“ und „Schrift“) neben jeder Karte, als zwei
  Knöpfe mit `aria-pressed`.
- Bei 360 px bleibt alles untereinander. Die Polnamen stehen über den Enden der Leiste.
- „Prüfen“, Rückmeldung und „Lösung zeigen“ zeichnet die Runtime, nicht die Komponente.

## Modi

Props: `polpaar` (die Kennung des Polpaars), `modus`, optional `schalter` (Kennung der zweiten Größe). Aufgabe:
`generate(seed, props)`. Die Lösung je Äußerung ist die Stufe und eine Toleranz (Standard: ±1; bei einem Regler ohne
Mitte, also gerader Stufenzahl mit zwei Seiten, 0).

### Kern (E07)

| Modus | Aufgabe | Antwort | `check` |
|---|---|---|---|
| `einordnen` | drei bis sechs Äußerungen, gemischt aus verschiedenen Botschaften | je Äußerung eine Stufe | Stufe innerhalb der Toleranz |
| `fassung` | eine vorgegebene Stufe und drei Fassungen einer Botschaft | die Fassung, die auf diese Stufe passt | die Fassung, deren Stufe innerhalb der Toleranz liegt; liegen zwei darin, gelten beide |
| `reihe` | drei bis sechs Fassungen einer Botschaft | ihre Reihenfolge von Pol zu Pol | jede Reihenfolge, die zu den Stufen passt; gleiche Stufen dürfen tauschen |
| `schalter` (optional zu jedem Modus) | wie oben, dazu eine zweite Größe mit zwei Werten | zusätzlich je Äußerung der Wert des Schalters | der Schalter muss stimmen |

`reason` nennt die Äußerung und die Merkmale, die sie zum anderen Pol ziehen. Nie nur „falsch“.

- „‚Äh, das Känguru, das kommt halt später, ne?‘ liegt näher an ‚gesprochen‘: Füllwort ‚äh‘, ‚ne‘ am Ende, das
  Subjekt doppelt.“
- Steht der Schalter falsch, sagt `reason` das zuerst: „Kleinschreibung, Emoji, Satz ohne Subjekt: Das zieht zur
  Nähe, obwohl es geschrieben ist.“

`solution` liefert die Stufen des Bauplans. `wrong` legt eine Äußerung an den falschen Pol. `describe` schreibt jede
Äußerung mit ihrer Stufe als Text („Stufe 1 von 5, ganz bei ‚gesprochen‘“). `about` nennt Polpaar und Merkmale.

### Erweiterungen

- **Situation (E19, Kapitel 5).** Zu jeder Aufgabe kommt eine Situation (Gegenüber, Ort, Medium), die die Zielstufe
  festlegt. Im Modus `fassung` ersetzt die Situation die vorgegebene Stufe. Vorschlag: In einem neuen Modus
  `situation` schiebt das Kind den Regler selbst auf die Stufe, die die Situation verlangt. `reason`: zeigt, wo die
  gewählte Fassung liegt, wo die Situation sie haben will, und die Merkmale, die den Abstand machen.
- **Äußerungen aus einem Bauplan (E25, E26).** Statt kuratierter Fassungen baut `generate` die Äußerung: eine
  Sachaussage und null bis drei Signale (E25: wertende Adjektive, „endlich“, „leider“, „zum Glück“, Aufforderungen,
  Superlative; E26: Schlagwort, beschönigendes Wort, suggestive Frage, Verallgemeinerung, rhetorische Frage). Jedes
  Signal hat ein Gewicht. Zahl und Gewicht der Signale bestimmen die Stufe. `check` nimmt die Stufe des Bauplans und
  ihre Nachbarstufe an. `reason` nennt die Signale: „‚endlich‘ und ‚kluge‘ werten. Eine Nachricht würde nur sagen,
  was beschlossen wurde.“
- **Zwei Regler zugleich (E26, Kapitel 3; zwei Regler-Instanzen auf einer Seite, kein Umbau am Kern).** Ein Absatz wird auf „Verbalstil – Nominalstil“ **und** „Alltagssprache
  – Fachsprache“ eingeordnet. Das Kind sieht, dass beide oft zusammen wandern.
- **Wörter statt Äußerungen (E07, Kapitel 1).** Auf „langsam – schnell“ liegen Wörter eines Wortfelds (schleichen,
  schlendern, gehen, laufen, rennen). Ihr Merkmal ist eine Bedeutungsangabe („gemütlich und ohne Ziel“).

## Daten und Generator

- Je Polpaar eine Datendatei. Ein Polpaar hat zwei Namen, je einen Satz Erklärung, die Zahl der Stufen und eine Liste
  von Merkmalen. Jedes Merkmal hat einen Namen („Füllwort ‚äh‘“, „Satz bricht ab“, „Fremdwort“), eine Richtung (zu
  welchem Pol es zieht) und ein Gewicht.
- Zu jeder Botschaft gibt es kuratierte Fassungen auf verschiedenen Stufen, jede mit ihren Merkmalen. Der Generator
  zieht Botschaften und Fassungen und mischt sie. Er erfindet keine Fassung.
- Die Merkmale einer Fassung müssen ihre Stufe tragen: Eine Fassung ohne Merkmal steht in der Mitte oder am Pol, den
  das Polpaar als neutral erklärt.
- Die Beispiele sind meist alltagsnah, ab und zu absurd („Der Drache hat voll keinen Bock auf Brokkoli.“). Keine
  echten Personen, keine Marken. Abwertende Beispiele (E26 „sachlich – abwertend“) zielen nie auf eine echte Gruppe
  und wiederholen keine Schimpfwörter; sie nutzen erfundene Gruppen oder Dinge („Die aus der 9c sind alle …“ nur als
  Muster).
- Dialektbeispiele (E26) sind belegt und nennen die Region.
- Ein Polpaar, das zwei Explainer brauchen („informieren – beeinflussen“), hat eine Datei. Wer es zuerst baut, legt
  sie an; der zweite ergänzt Merkmale und Botschaften.

## Dateien

- `src/components/Regler.vue` mit `Regler.test.ts`.
- `src/components/Regler.ts`: `generate`, `check`, `solution`, `wrong`, `reason`, `unanswered`, `describe`, `about`.
  Das Issue E07 nennt das Modul `Regler.ts`; die Runtime verlangt den Namen der Komponente, also `Regler.ts`.
- `src/data/regler-<polpaar>.yaml`: je Polpaar eine Datendatei, zum Beispiel `src/data/regler-gesprochen-geschrieben.yaml` (Nachtrag 3)
  (Name ein Vorschlag).

## Bauen und Kopieren

Wer es zuerst braucht, baut es nach dieser Beschreibung. Alle späteren Apps kopieren die Dateien von der App, die es
zuerst gebaut hat, und nennen die Herkunft im Dateikopf (Repo und Pfad). Sie dürfen erweitern: neue Polpaare, neue
Merkmale, neue Botschaften, neue Modi. Sie bauen nicht um: Stufen statt Fächer, die drei Kernmodi, Toleranz und
Schalter bleiben. Ändert sich das Konzept, ändert man diese Beschreibung.

## Offene Punkte

1. **Zwei Quellen für Äußerungen.** Der Kern zieht kuratierte Fassungen. E25 und E26 bauen Äußerungen aus Sachaussage
   und gewichteten Signalen. Beide Wege müssen dieselbe Aufgabe liefern (Äußerung, Stufe, Merkmale). Vorschlag: Die
   Datendatei eines Polpaars darf statt Fassungen einen Bauplan tragen. Das berührt `generate` im Kern.
2. **Zwei Regler zugleich (E26).** Zwei Komponenten nebeneinander oder ein Regler mit zwei Leisten? Zwei Leisten
   ändern Antwort und `check` im Kern. Zwei Komponenten brauchen keinen Umbau, zeigen aber den Zusammenhang schlechter.
3. **Situation (E19).** Ist sie ein eigener Modus oder ein Feld der Aufgabe in `fassung`? Zu klären vor dem Bau von
   E19.
4. **Toleranz.** E25 sagt „Stufe und Nachbarstufe“, das ist ±1. Der Kern sagt „bei zwei Polen ohne Mitte 0“. Gemeint
   ist vermutlich ein Regler mit nur zwei Stufen. Beim Bau festlegen.
5. **Wortfeld auf dem Regler (E07).** Die Wörter eines Wortfelds stehen auch im Wortnetz (K-14, `Wortschatz.ts`).
   Ihre Stufe gehört in eine der beiden Dateien, nicht in beide.
6. **Fachlich prüfen:** Das Modell „Nähe – Distanz“ mit getrenntem Medium folgt Koch und Oesterreicher; die
   Inhaltsleitfäden nennen die Quelle. „Alltagssprache – Bildungssprache“ vereinfacht: Bildungssprache ist auch
   Standardsprache. Das Kapitel sagt das dem Kind (E07). Jede Fassung prüft ein Mensch, bevor sie in die Datei kommt.
