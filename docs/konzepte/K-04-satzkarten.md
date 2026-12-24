# K-04 Satzglied-Karten und Feldermodell

Ein Satz liegt als Kartenfolge da: Jede Karte ist ein Satzglied, das gebeugte Verb ist ein fester Pfosten, und das
Kind schiebt, benennt, ersetzt und trennt Karten, bis es den Bau des Satzes sieht.

Zuerst gebaut in: `lernapps/deutsch-saetze-bauen` (E02, #1478), Branch `work`: `SatzKarten.vue`, Verteiler `SatzKarten.ts`, Kern `SatzKartenKern.ts`, Modi `SatzKartenUmstellen.ts`, `SatzKartenSchneiden.ts` (weitere folgen). Größe gzip 2,1 + 8,5 kB samt Satzbaukasten.
Erweitert in: `lernapps/deutsch-satz-und-verb` (E17, #1492), Branch `work`: Modus `felder` (Vorfeld, linke Klammer, Mittelfeld, rechte Klammer, Nachfeld) mit kuratierten Sätzen aus `src/data/saetze.yaml` statt `baue`, weil Haupt- und Nebensatz zusammenpassen und die Formen stimmen müssen. Modus `gliedsatz` folgt in E17. Erweitert in `lernapps/deutsch-satzzeichen` (E04, PR #7): Modus `pfosten`, Props `ohneRahmen`, `umbau`.

Die Karten bleiben ein Modell für alle Klassen. Was bei der Umstellprobe zusammenbleibt, ist eine Karte. Der Pfosten
steht im Aussagesatz an zweiter Stelle, in der Entscheidungsfrage und in der Aufforderung an erster Stelle, im
Nebensatz am Ende. Hat das Prädikat mehrere Teile, steht der Rest am Satzende („hat … gegessen“, „ruft … an“). In
7-8 wandern die Karten in die fünf Felder: Vorfeld, linke Klammer, Mittelfeld, rechte Klammer, Nachfeld. Das Komma
ist ein Zaun zwischen Karten oder Feldern.

## Wer es nutzt

- **E02 Sätze bauen** (`lernapps/apps#1478`), baut zuerst: Pfosten, Rollen, Unterkarten (Attribute), zwei Pfosten
  (Haupt- und Nebensatz) und die Satzproben aus [K-03](K-03-proben.md).
- **E04 Satzzeichen** (`lernapps/apps#1476`): ergänzt den Modus `zeichen` (der Zaun) für Satzschlusszeichen, wörtliche
  Rede, Aufzählung, Satzreihe und Satzgefüge.
- **E17 Satz und Verb** (`lernapps/apps#1492`): ergänzt den Modus `felder` (Feldermodell), auch mit Nebensatz als
  Karte in einem Feld.
- **E18 Schwierige Fälle: Komma und Rechtschreibung** (`lernapps/apps#1493`): ergänzt Einschub-Karten und die
  Gruppe mit infinitem Verb im Modus `zeichen`, mit Pflicht- und Kann-Komma.

## Aussehen und Bedienung

Mockup: [mockups/K-04-satzkarten.html](mockups/K-04-satzkarten.html).

- Die Karten liegen nebeneinander und brechen um. Der Pfosten hat einen dicken Rahmen und fette Schrift. Er ist fest:
  Er wandert nicht mit.
- Attribute sind Unterkarten in ihrer Karte. Ein Relativsatz hängt als Unterkarte am Nomen, mit eigenem Pfosten.
- Rollen haben Farbe **und** Rahmenmuster (durchgezogen, gestrichelt, gepunktet, doppelt) und ein Etikett mit dem
  Namen. Nie nur Farbe.
- Bewegen: Karte antippen, dann die Zielstelle antippen. Dazu die Knöpfe „nach vorn“ und „nach hinten“ an der
  gewählten Karte. Tastatur: Tab wählt die Karte, Pfeil links und rechts verschiebt sie. Ziehen mit Maus oder Finger
  ist zusätzlich erlaubt. Ziehen allein reicht nie.
- Screenreader: Die Kartenfolge ist eine Liste mit Namen („Satz als Karten“). Jede Karte sagt ihren Text, ihre
  Stelle („Karte 3 von 5“), beim Pfosten „Pfosten, fest“ und nach der Wahl ihre Rolle. Nach jeder Verschiebung sagt
  eine Live-Region den neuen Satz an.
- Lücken (Modus `zeichen`) sind Knöpfe mit Namen („Lücke 2, leer“). Felder (Modus `felder`) sind beschriftete
  Ablagen.
- Bei 360 px brechen die Karten um. Die fünf Felder stehen dann als zwei Spalten untereinander, jedes mit seinem
  Namen.
- „Prüfen“, Rückmeldung und „Lösung zeigen“ zeichnet die Runtime, nicht die Komponente.

## Modi

Props: `satz` (ein `Satz` aus `baue`, K-15), `modus`, `rollen` (die Rollen, die in diesem Kapitel zur Wahl stehen).
Die Aufgabe entsteht in `generate(seed, props)` aus einem Bauplan des Satzbaukastens.

### Kern (E02)

| Modus | Aufgabe (`generate`) | Antwort | `check` |
|---|---|---|---|
| `schneiden` | der Satz als Wortreihe | Grenzen zwischen Wörtern | Die Grenzen sind die Satzglied-Grenzen des Bauplans. |
| `umstellen` | der Satz als Karten | die neue Reihenfolge, nachdem das Kind eine Karte nach vorn geholt hat | Der Pfosten steht an zweiter Stelle, genau eine Karte steht davor, keine Karte ist zerrissen. Die Reihenfolge der übrigen Karten prüft `check` nicht; die Komponente hält sie fest. |
| `rolle` | der Satz als Karten | je Karte eine Rolle: Subjekt, Prädikat, Akkusativobjekt, Dativobjekt, Genitivobjekt, Adverbiale der Zeit, des Ortes, der Art und Weise, des Grundes, Attribut, Konjunktion, Nebensatz | vergleicht mit dem Bauplan |
| `ersetzen` | eine markierte Karte und Angebote (Fragewörter, Pronomen) | das passende Angebot | Das Angebot passt in Fall, Genus und Numerus. |
| `weglassen` | der Satz als Karten | die Karten, die wegfallen können | vergleicht mit den Pflichtangaben aus der Valenz. Wo ein Objekt frei ist („Der Igel isst einen Apfel“), gelten beide Antworten. |
| `erweitern` | der Satz und eine neue Karte oder Unterkarte | die Stelle, an der sie steht | Die Stelle ist im Bauplan erlaubt. |

`reason` nennt die Probe und was sie zeigt:

- „‚dem Kaktus‘ und ‚einen Wollschal‘ wandern getrennt. Es sind zwei Satzglieder.“
- „Frag: Wem schenkt der Pinguin etwas? Dem Kaktus. Das ist das Dativobjekt.“
- „Ohne ‚einen Wollschal‘ fehlt dem Satz etwas: ‚schenken‘ braucht ein Akkusativobjekt.“

### Erweiterung `zeichen` (von E04)

- Darstellung: Zwischen den Karten und am Satzende liegen Lücken. In jede Lücke setzt das Kind ein Zeichen oder lässt
  sie leer.
- Aufgabe: die Karten des Satzes und die Lücken, in die ein Zeichen kommen kann.
- Antwort: je Lücke ein Zeichen (`.` `?` `!` `,` `:` `„` `“`) oder leer.
- `check`: vergleicht mit dem Bauplan. Wo ein Zeichen freiwillig ist (Komma vor „und“ oder „oder“ zwischen zwei
  Hauptsätzen), gelten beide Antworten.
- `reason`: nennt die Lücke und die Frage der Komma-Checkliste (K-02): „Zwischen ‚Bett‘ und ‚weil‘ beginnt ein neuer
  Satz: Der Satz hat zwei gebeugte Verben.“
- Regel des Modells: Zwei Pfosten sind zwei Sätze, und zwischen zwei Sätzen steht ein Zaun. Der Redebegleitsatz ist
  eine eigene Karte; vorn, hinten oder in der Mitte, und die Zeichen wandern mit.

### Erweiterung Einschub und infinite Gruppe (von E18, im Modus `zeichen`)

- Einschub-Karte: Eine Karte hängt als Einschub neben der Karte, die sie erklärt (Apposition, nachgestellte
  Erläuterung). Beide Lücken um den Einschub gehören zusammen.
- Gruppe mit infinitem Verb: eine Karte mit eigenem, nicht gebeugtem Verb (Infinitiv- oder Partizipgruppe), meist im
  Vor- oder Nachfeld.
- `check`: Wo ein Komma Pflicht ist, gilt nur das Komma. Wo es freiwillig ist (Infinitivgruppe ohne Pflichtgrund,
  Partizipgruppe am Satzanfang), gelten beide Antworten. Steht der Einschub in der Mitte, verlangt `check` beide
  Kommas.
- `reason`: „‚ein begabter Sänger‘ erklärt ‚der Kühlschrank‘. Ein Einschub steht zwischen zwei Kommas.“ – „Die Gruppe
  beginnt mit ‚um‘. Dann muss ein Komma stehen.“

### Erweiterung `felder` (von E17)

- Darstellung: Unter dem Satz liegen fünf Felder als Ablage. Die Karten sehen aus wie in 5-6.
- Aufgabe: ein Satz aus `baue`, dessen Karten ein Feld tragen (`vorfeld`, `linkeKlammer`, `mittelfeld`,
  `rechteKlammer`, `nachfeld`). Bei Satzgefügen trägt der Nebensatz zusätzlich seine eigenen Felder.
- Antwort: je Karte ein Feld. Karten lassen sich mit Maus, Finger und Tastatur in die Felder legen.
- `check`: vergleicht mit den Feldern aus dem Bauplan. Vorfeld und Nachfeld dürfen leer sein. Im Mittelfeld prüft
  `check` nur die Zugehörigkeit, nicht die Reihenfolge.
- `reason`: nennt erst die Klammer, dann das Feld: „‚wird‘ ist gebeugt und steht in der linken Klammer, ‚gebügelt‘ in
  der rechten. Was dazwischen steht, ist Mittelfeld.“
- Grenze: Nebensätze mit Relativpronomen oder Fragewort kommen nicht in Felder, nur Nebensätze mit Konjunktion.
  Grammatiken ordnen das Einleitewort dort unterschiedlich ein.

### Für alle Modi

- `solution(task)` liefert die Antwort des Bauplans; bei mehreren richtigen Antworten eine davon.
- `wrong(task)` liefert eine typische falsche Antwort: zerrissene Karte, Objekt mit Adverbiale vertauscht, fehlendes
  Pflichtkomma.
- `describe` schreibt den Satz mit Kartengrenzen als Text („Am Montag | schenkt | der Pinguin | …“) und die Lösung
  als Liste. `about` nennt Modus, Rollen des Kapitels und typische Fehler.
- `unanswered`: „Wähl zuerst eine Karte.“ (oder „eine Lücke“, „ein Feld“).

## Daten und Generator

- Alles kommt aus dem Satzbaukasten (K-15): `baue(bauplan, seed)` liefert Karten, Rollen, Pflicht oder frei, Wörter
  und die Lücken mit dem Zeichen, das stehen muss, und den Zeichen, die stehen dürfen.
- Jeder Bauplan merkt sich die Rolle jeder Karte, welche Karten Pflicht sind (aus der Valenz) und welche Stellungen
  erlaubt sind (für `umstellen` und `erweitern`).
- E04 braucht Baupläne für Satzarten, wörtliche Rede (Rede und Begleitsatz mit Redeverb in drei Stellungen),
  Aufzählung, Satzreihe und Satzgefüge.
- E17 braucht die Feldangabe je Karte und Baupläne für Adverbialsätze, Subjekt- und Objektsätze, Infinitiv- und
  Partizipgruppen, Passiv, Modalverben, Konjunktiv II und indirekte Rede.
- E18 braucht Baupläne für Apposition und nachgestellte Erläuterung (gleicher Fall wie das Bezugswort) und für
  Infinitiv- und Partizipgruppen mit Pflicht- oder Kann-Komma.
- Baupläne meiden mehrdeutige Fälle: keine Präpositionalgruppe, die Attribut oder Adverbiale sein könnte; keine
  Verben, deren Valenz schwankt.
- Ablenker für `ersetzen` liefert `falsch(satz, merkmal, seed)`.

## Dateien

- `src/components/SatzKarten.vue` mit `SatzKarten.test.ts`.
- `src/components/SatzKarten.ts`: `generate`, `check`, `solution`, `wrong`, `reason`, `unanswered`, `describe`,
  `about`. Verteilt nach `modus`. Vorschlag: je Modus ein Hilfsmodul `SatzKarten<Modus>.ts`, damit E04, E17 und E18
  einen Modus ergänzen, ohne den Kern zu ändern.
- Braucht `src/components/Satzbaukasten.ts` (K-15).
- Die Wortproben von K-03 sind eine eigene Komponente: `WortProbe`.

## Bauen und Kopieren

Wer es zuerst braucht, baut es nach dieser Beschreibung. Alle späteren Apps kopieren die Dateien von der App, die es
zuerst gebaut hat, und nennen die Herkunft im Dateikopf (Repo und Pfad). Sie dürfen erweitern: neue Modi, neue
Kartenarten, neue Rollen. Sie bauen nicht um: Props `satz`, `modus`, `rollen`, die Bedienung (antippen, Knöpfe,
Pfeiltasten) und die sechs Kernmodi bleiben. Wer einen Modus ergänzt, den es noch nicht gibt (`zeichen`, `felder`),
baut ihn nach dieser Beschreibung. Ändert sich das Konzept, ändert man diese Beschreibung.

## Entschieden (2026-12-13, mit E02)

- **Modus `satzart`:** Aufgabe ist ein Satz als Karten, Antwort die Satzart (aussage, entscheidungsfrage,
  ergaenzungsfrage, aufforderung) oder in Kap. 5 die Verbindung (einfach, satzreihe, satzgefuege). `reason` zeigt den
  Pfosten. Variante „umbauen“: Die Zielsatzart ist gegeben, das Kind stellt den Pfosten um; bei der Aufforderung wählt
  es die Befehlsform aus Angeboten.
- **Modus `bauen`:** lose Karten (auch Konjunktion, Relativsatz) in eine Reihenfolge bringen. `check`: alle Karten
  benutzt, Pfosten an der Stelle der Satzart oder des Teilsatzes, keine Karte zerrissen, übrige Reihenfolge aus
  `Karte.stellungen`.
- **`umstellen` mit Nebensatz:** Der Nebensatz ist eine Karte des Hauptsatzes. Der Kern-`check` bleibt.
- **Props:** `modus`, `rollen`, `plaene` (ids der Baupläne), Daten-Props (wie K-15) und `texte`. Der `Satz` kommt aus
  `generate`, nicht als Prop, weil ein YAML-Block keinen gebauten Satz übergeben kann.
- **Prop `einheit: wort | karte`** (Standard `karte`): In `umstellen` mit `wort` wählt das Kind einzelne Wörter und holt
  sie nach vorn; so entdeckt es die Satzglieder selbst. `check` bleibt der Kern-`check`.
- **Mehrdeutige Formen meiden:** Modi, die Karten bewegen, meiden Sätze, in denen Subjekt und Akkusativobjekt gleich
  aussehen oder Genitivattribut und Dativobjekt mit „der/einer“ verwechselbar sind, und doppelte Nomen. Filter
  `genDatMehrdeutig` und `nomAkkMehrdeutig` in `SatzKartenKern.ts` (E02). Gilt auch für E04, E17, E18.
- **Kein Verschmelzen nach „richtig“:** Die Komponente ruft `check` nicht auf und kennt das Ergebnis nicht. Die Idee
  „richtig → Wörter verschmelzen zu einer Karte“ entfällt.
- **Weitere Modi in E02** (Commit `b66f820`): `SatzKartenErsetzen.ts` (Prop `ersatz: pronomen | fragewort`),
  `SatzKartenWeglassen.ts`, `SatzKartenErweitern.ts`, `SatzKartenSatzart.ts` (Props `variante: erkennen | umbauen`,
  `arten`). „umbauen“ ist eine Wahl unter drei Fassungen (richtig / nur Satzzeichen geändert / Pfosten oder Befehlsform
  falsch), kein Verschieben.
- **Stand E02 (`e3cbb63`), alle Modi:** umstellen (`einheit`, `nebensatz: karte`), schneiden, ersetzen, weglassen,
  erweitern, satzart (erkennen, umbauen, verbindung), rolle (mehrteilig, angabe), pfosten, bauen, attribut (markieren,
  ergaenzen, relativpronomen). Zusätzliche Props: `ersatz`, `variante`, `arten`, `mehrteilig`, `angabe`, `nebensatz`,
  `praep`, `runde` (verschiebt den Seed, damit zwei Blöcke mit denselben Bauplänen nicht dieselben Sätze zeigen). Filter im Kern: `nomAkkMehrdeutig`, `nomAkkIrgendwo`, `genDatMehrdeutig`. `zeichen` (E04) und `felder` (E17)
  lässt der Verteiler zu.
- **Modus `zeichen`** (zuerst gebaut in `lernapps/deutsch-satzzeichen`, E04, Commit `bba543e`): `SatzKartenZeichen.ts`
  mit Lücken-UI in `SatzKarten.vue`, Props `zeichen`, `redeverben`. Antwort: je Lücke eine Zeichenfolge (auch „:„“,
  „“,“). Lücke `nach: -1` vor der ersten Karte bei wörtlicher Rede. `mistakes`/`about` um vier Fehler ergänzt.
- **Dateien in E02:** `SatzKarten.vue`, Verteiler `SatzKarten.ts`, je Modus ein Modul `SatzKarten<Modus>.ts`.

## Offene Punkte

- **Rollen Prädikativ und Präpositionalobjekt** fehlen. E02 meidet beides (keine Kopulasätze, keine
  Präpositionalobjekte). Wer sie braucht, ergänzt die Rolle und meldet es.

1. **Kein Modus für die Satzart.** E02 Kapitel 1 lässt die Satzart am Pfosten erkennen und einen Satz in eine andere
   Satzart umbauen; E02 Kapitel 5 sortiert Satzreihe und Satzgefüge. Der Kern hat dafür keinen Modus. Vorschlag:
   Modus `satzart` (Aufgabe: Satz als Karten; Antwort: Satzart oder Satzverbindung; `check` gegen den Bauplan;
   `reason` zeigt den Pfosten). Zu klären, bevor E02 baut.
2. **Sätze selbst bauen.** E02 nennt „Sätze selbst zusammenbauen“ als eine der vier Tätigkeiten. Kein Modus legt
   lose Karten zu einem Satz. E17 baut dafür `Umbau` als eigene Komponente. Prüfen, ob `Umbau` als Modus hierher
   gehört.
3. **`umstellen` mit Nebensatz.** E02 und E04 stellen den Nebensatz vor, hinter und in den Hauptsatz. `check` kennt
   nur „genau eine Karte vor dem Pfosten“. Ein Nebensatz in der Mitte des Hauptsatzes ist so nicht zu prüfen. Das
   berührt den Kern von `umstellen`.
4. **Ersatzprobe mit Gliedsatz (E17).** `ersetzen` prüft Fall, Genus und Numerus. Ein Gliedsatz („Dass der Igel
   tanzt, …“) hat keinen Fall. E17 braucht ein eigenes Kriterium. Berührt den Kern von `ersetzen`.
5. **Neue Felder im `Satz`.** Feld je Karte (E17), Einschub-Bezug (E18), erlaubte Stellungen (E02) und erlaubte
   Schreibungen (E18) sind neue Felder an Karte oder Wort. Sie sind Erweiterungen, aber sie ändern den Typ aus K-15.
   Siehe [K-15](K-15-satzbaukasten.md), offener Punkt 1.
6. **Großschreibung und Getrennt- und Zusammenschreibung (E18).** E18 sagt, die Karte zeige ihren Kern
   (Großschreibung) und ob zwei Teile eine Karte sind (Getrennt- und Zusammenschreibung). Der Vertrag in E18 baut
   dafür aber die eigene Komponente `Schreibweise`. Zu klären: Gehört das in `SatzKarten` oder nicht.
7. **Fehlertexte.** E04 (und E03, E06) verbinden generierte Sätze zu einem Text und setzen Fehler hinein. Keine
   Komponente ist dafür benannt. Prüfen, ob `zeichen` einen Text aus mehreren Sätzen tragen soll.
8. **Fachlich prüfen:** Die Feldbelegung folgt einer Grammatik; die Quelle steht im Inhaltsleitfaden der App. „jeden
   Morgen“ steht im Akkusativ, ist aber Adverbiale: `reason` nennt dort die Frage, nicht den Fall. Das freiwillige
   Komma zwischen Hauptsätzen mit „und“ und die Kann-Kommas bei Infinitiv- und Partizipgruppen folgen dem amtlichen
   Regelwerk; wer baut, nennt die Paragrafen im Inhaltsleitfaden.
