# K-11 Quellen-Check

Vier Fragen an jede Quelle – Wer? Wann? Wozu? Belege? – zeigen je auf eine Stelle der Quelle, und aus den vier Antworten folgt ein Urteil in drei Stufen.

Zuerst gebaut in: `lernapps/deutsch-medien-entdecken` (E13, #1488), Branch `work`, Commit `e4faa3c`: `QuellenCheck.vue/.ts`, `QuelleAnzeige`, `Quellenbaukasten.ts`, Daten `quellentypen`, `quellenthemen`, `meldungen` (Quellentypen als Daten, damit E24 und E28 ergänzen). Modus `vergleichen` ab `4d50eae` (nur Paare mit verschiedenem Urteil). Entschieden in E13: „Kein Datum“ ist nie „passt“, höchstens „mit Vorsicht“; „Fachleute sagen“ ist kein Beleg; „nicht verlässlich“ bei drei Mängeln oder ohne Beleg und dazu unbekannt oder verkaufend; bei Netzwerk-Beiträgen nennt das Impressum den Betreiber. Erweitert in E13 (Checkliste, K-02): Prüfgegenstand „simulierte Quelle“, Commit `4d50eae`.

Erweitert in: `lernapps/deutsch-texte-und-quellen` (E28, #1503), Commit `1fd7315`: Modus `quellenangabe` mit `Angabenbau.ts`, neue Props optional. Fund E28 an der Fassung aus E24: „vor 2 Wochen“ und „letzten Monat“ gelten als aktuell, auch bei Tagesfragen; einige Rollennamen passen grammatisch nicht zum zufälligen Vornamen. E28 hat es in den Daten behoben, E24 noch nicht.

| Frage | fragt nach | Werte im Kern |
|---|---|---|
| Wer? | Person oder Einrichtung hinter der Quelle, und ob sie sich mit dem Thema auskennt | Name mit Fachbezug, Name ohne Fachbezug, unbekannt (kein Name, kein Impressum) |
| Wann? | ob die Quelle für das Thema aktuell genug ist | aktuell, alt, kein Datum |
| Wozu? | Zweck der Quelle | informieren, unterhalten, verkaufen, überzeugen |
| Belege? | ob die Quelle sagt, woher ihr Wissen kommt | Quellen genannt, nur „Fachleute sagen“, keine |

**Urteil** nach fester Regel:

- **verlässlich**, wenn Wer mit Fachbezug, Belege genannt, Wozu informieren und Wann passend;
- **nicht verlässlich**, wenn Wer unbekannt und keine Belege, oder wenn Wozu verkaufen und keine Belege;
- sonst **mit Vorsicht**.

„Wann passend“ hängt am Thema: Ein altes Datum ist bei der Höhe eines Berges kein Mangel, bei der Zahl der Einwohner einer Stadt schon.

## Wer es nutzt

- **E13 Medien entdecken** (lernapps/apps#1488): führt die vier Fragen ein, eine pro Seite, an Suchtreffern, Internetseiten, Beiträgen in einem erfundenen Netzwerk und Büchern; die Fragen bilden mit „Passt der Treffer zu meiner Suchfrage?“ eine wachsende Checkliste (K-02).
- **E24 Recherchieren, Interview, Referat, tiefer lesen** (lernapps/apps#1499): wendet die Fragen auf jedes Material eines Referats an; neue Quellentypen Website mit Unterseiten, Infografik, zwei Texte zum selben Thema, Interviewpartner; Modus „umgekehrt“ für eigene Beiträge.
- **E28 Texte und Quellen** (lernapps/apps#1503): baut aus Wer und Wann die Quellenangabe, prüft Falschmeldungen (Bildherkunft, Vergleich mit anderen Quellen) und fragt bei Beiträgen im Feed, warum die Plattform sie zeigt.

## Aussehen und Bedienung

Mockup: [mockups/K-11-quellencheck.html](mockups/K-11-quellencheck.html)

- Oben die simulierte Quelle in ihrem Typ: Suchtreffer, Internetseite, Beitrag, Buch. Sie hat feste Stellen: Kopf, Impressum, Datumszeile, Werbebanner, Fußnoten. Jede Stelle ist antippbar.
- Darunter die Quellenkarte mit den aktiven Fragen. Je Frage: die Werte als Auswahlknöpfe und darunter „Stelle: …“. Das Kind wählt einen Wert und tippt dann die Stelle in der Quelle an.
- Zuletzt das Urteil mit drei Knöpfen: verlässlich, mit Vorsicht, nicht verlässlich.
- Tastatur: Tab erreicht Werte, Stellen und Urteil. Werte und Urteil sind Gruppen mit Pfeiltasten. Nach der Wahl eines Werts führt „Stelle zeigen“ zum ersten Stellenknopf der Quelle; Enter setzt sie.
- Screenreader: Jede Frage ist eine `radiogroup` mit ihrem Namen. Die Stellen sind Knöpfe mit Namen („Stelle Impressum“). Die gewählte Stelle steht als Text bei der Frage.
- Nie nur Farbe: Urteile tragen Wörter und Zeichen (✓, !, ✗), Stellen ihren Namen.
- 360 px: Quelle und Karte stehen untereinander, Werte brechen um. Kein waagerechtes Scrollen.
- „Prüfen“, die Rückmeldung und „Lösung zeigen“ zeichnet die Runtime. Mit `checked` bleiben Werte, Stellen und Urteil stehen.
- Die Karte zeigt ihre Fragen mit der `Checkliste` (K-02, Modus `anzeigen`), wenn die App sie wachsen lässt (E13).

## Modi

### `pruefen` (Kern, E13)

- **Aufgabe (`generate(seed, props)`):** eine simulierte Quelle zu einer Suchfrage. Ein Bauplan legt fest: Typ, Thema, ob das Thema zeitkritisch ist, und je Frage einen Wert. Jeder Wert erscheint an einer festen Stelle der Quelle. Aus den Werten folgt das Urteil nach der Regel. Der Bauplan erzeugt nur Quellen, deren Urteil nach dieser Regel eindeutig ist.
- **Antwort:** je aktive Frage `{ wert, stelle }`, dazu `urteil`, wenn verlangt.
- **`check`:** vergleicht jeden Wert mit dem Bauplan. Die Stelle zählt, wenn sie eine der Stellen ist, an denen der Bauplan den Wert zeigt. Bei „Wann“ zählt das Thema. Das Urteil prüft `check` gegen die Regel.
- **`reason`:** nennt Frage und Stelle. Beispiele: „Wer? Auf der Seite steht kein Name, und das Impressum fehlt. Du weißt nicht, wer hier schreibt.“ – „Wozu? Neben dem Text steht ein Kaufknopf für den Schneckenturbo. Die Seite will vor allem verkaufen.“ Beim Urteil nennt `reason` die Antwort, die den Ausschlag gibt.
- **`unanswered`:** „Beantworte jede Frage und zeig die Stelle. Dann urteile.“
- **`solution`:** die Werte des Bauplans, je Wert die erste Stelle, das Urteil der Regel.
- **`wrong`:** ein falscher Wert bei „Wozu“.
- **`describe`:** die Quelle als Text mit benannten Stellen; Lösung als Liste „Frage → Wert, Stelle“ und Urteil.
- **`about`:** Aufgabe „eine Quelle mit vier Fragen prüfen und beurteilen“; typische Fehler: Datum ohne Blick auf das Thema bewertet, „Fachleute sagen“ als Beleg gezählt, Werbung übersehen.

Props: welche Fragen aktiv sind (für die wachsende Checkliste), welche Quellentypen vorkommen, ob das Urteil verlangt wird.

### Erweiterungen der Nutzer

| Erweiterung | Von | Kern berührt? |
|---|---|---|
| Quellentyp Website: Wer und Wann stehen auf Unterseiten (Impressum, „Über uns“), die das Kind über ein Menü findet | E24 (#1499) | neue Stellen, Daten |
| Quellentyp Infografik: Wer = Herausgeber und Erheber der Daten, Wann = Jahr der Erhebung, Belege = Quellenzeile unter der Grafik | E24 | neue Stellen, Daten |
| Quellentyp Interviewpartner: Wer = Rolle und Fachbezug (Fischerin, Schüler, Mitarbeiter des erfundenen Flussamts), Belege = eigene Erfahrung oder Messung | E24 | neue Werte bei Belege, siehe Offene Punkte |
| Zwei Texte zum selben Thema: der Quellen-Check erklärt, warum sie verschieden sind | E24, auch E13 („die verlässlichere wählen“) | möglicher Modus `vergleichen`, siehe Offene Punkte |
| Modus `umgekehrt`: Aufgabe ist der Entwurf eines eigenen Beitrags. Fragen: Wer sieht ihn (Freundesliste, alle)? Wie lange bleibt er (kann gespeichert und weitergeleitet werden)? Wozu teile ich ihn? Wen zeigt oder nennt er außer mir? Urteil: so teilen, ändern, nicht teilen. | E24 | eigene Fragen und Urteile, siehe Offene Punkte |
| Modus `quellenangabe`: Aus Wer und Wann baut das Kind die Quellenangabe in einer festen Form. `check` vergleicht Reihenfolge und Zeichen. `reason` nennt den ersten Teil, der falsch steht. | E28 (#1503) | neuer Modus |
| Falschmeldung: Merkmale Absender erkennbar oder nicht, Datum, Belege, Ton, Bildherkunft, Bestätigung durch andere Quellen | E28 | neue Werte, siehe Offene Punkte |
| Hinweis bei „Wozu?“ im Feed: Warum zeigt die Plattform diesen Beitrag? | E28 | Zusatzfrage, siehe Offene Punkte |

## Daten und Generator

Modul `Quellenbaukasten.ts`, gehört zum Konzept. `baue(bauplan, seed)` liefert eine Quelle mit allen Lösungsangaben.

- **Bauplan:** `{ typ, thema, zeitkritisch, wer, wann, wozu, belege }`.
- **Wortlisten:** erfundene Anbieter, Personen mit und ohne Fachbezug, Themen mit Zeitbezug, Werbesätze, Belege, Zweck-Signale (Kaufknopf, Meinungssätze, Witz).
- **Stellen je Typ:** Kopf, Impressum, Datumszeile, Werbebanner, Fußnoten; erweitert um Unterseiten, Quellenzeile, Rolle im Interview.
- **Quellenangabe (E28):** je Typ eine feste Form, zum Beispiel Buch „Name, Vorname: Titel. Ort: Verlag Jahr, S. x.“, Internetseite „Urheber: Titel. Adresse (Abruf: Datum).“ Die App sagt, dass es andere Formen gibt.

Regeln der Daten:

- Keine echten Personen, keine echten Marken, keine echten Plattformen. Adressen enden auf `.example`.
- Inhalte meist realistisch, ab und zu absurd, solange sie sprachlich stimmen, etwa das Banner „Riesenschnecken laufen jetzt Marathon. Kauf hier den Schneckenturbo!“.
- Eine Behauptung, die falsch ist, steht nur in einer Quelle mit dem Urteil „nicht verlässlich“, und Lösung oder `reason` sagen, dass sie falsch ist (Vorschlag).
- Jedes Thema trägt `zeitkritisch` und ist fachlich richtig eingeordnet.
- Keine Gewalt, nichts, was eine Gruppe herabsetzt.
- Die App fragt keine echten Daten ab und sendet nichts. Profile und Beiträge gehören erfundenen Figuren.

## Dateien

- `src/components/QuellenCheck.vue`: die Komponente.
- `src/components/QuellenCheck.ts`: Logikmodul mit `generate`, `check`, `solution`, `wrong`, `reason`, `unanswered`, `describe`, `about`.
- `src/components/QuellenCheck.test.ts`: Tests.
- `src/components/quellenbaukasten.ts`: Bauplan, Wortlisten, `baue(bauplan, seed)`.
- Nutzt `src/components/Checkliste.vue` (K-02) für die Liste der Fragen.
- Props: `fragen` (aktive Fragen), `typen` (Quellentypen), `urteil` (verlangt oder nicht), `modus` (`pruefen`; erweitert `umgekehrt`, `quellenangabe`), `seed`, `checked`.

## Bauen und Kopieren

Wer den Quellen-Check zuerst braucht, baut ihn nach dieser Beschreibung. Jede spätere App kopiert die Dateien von der App, die ihn zuerst gebaut hat, und nennt die Herkunft im Dateikopf. Sie darf Quellentypen, Stellen, Werte, Modi und Felder ergänzen. Die vier Fragen, die drei Stufen des Urteils und die Regel ändert sie nicht. Ändert sich das Konzept, ändert man diese Beschreibung.

## Offene Punkte

1. **„Wann“: Tatsache oder Urteil?** Die Werte sind „aktuell, alt, kein Datum“, die Frage lautet aber „aktuell genug für das Thema?“. Unklar, ob das Kind das Datum einordnet (alt) oder bewertet (zu alt für dieses Thema). Vorschlag: Werte „passt zum Thema“, „zu alt für das Thema“, „kein Datum“; `reason` nennt das Thema. Außerdem offen, wie „kein Datum“ bei einem Thema zählt, das sich nicht ändert.
2. **„Umgekehrt“ berührt den Kern.** E24 ersetzt die vier Fragen und die drei Urteile durch eigene und nennt keine Regel für das Urteil. Der Kern verbietet, Fragen, Stufen und Regel umzubauen. Vorschlag: `umgekehrt` ist ein eigener Modus mit eigener, fester Regel, etwa „nicht teilen“, wenn private Daten (Adresse, Telefonnummer, Standort, wann niemand zu Hause ist) für alle sichtbar sind; „ändern“, wenn andere zu erkennen sind und nicht gefragt wurden oder der Kreis zu groß ist; sonst „so teilen“. Zu entscheiden und fachlich zu prüfen.
3. **Neue Werte bei Belege.** E24 (Interview: eigene Erfahrung, Messung) und E28 (Bild aus anderem Zusammenhang, Bestätigung durch andere Quellen) bringen Werte, die die Regel nicht kennt. Vorschlag: Jeder neue Wert wird einem Kernwert gleichgestellt: Messung und Bestätigung wie „Quellen genannt“, eigene Erfahrung wie „nur ‚Fachleute sagen‘“, Bild aus anderem Zusammenhang wie „keine“. So bleibt die Regel. Fachlich prüfen.
4. **Ton der Falschmeldung.** E28 nennt den Ton („EILMELDUNG!!! Sofort teilen!“) als Merkmal. Vorschlag: Ton ist ein Signal für „Wozu: überzeugen“, kein eigener Wert.
5. **Feed-Frage.** E28 will bei Beiträgen im Feed zusätzlich fragen, warum die Plattform sie zeigt. Vorschlag: Zusatzfrage ohne Einfluss auf das Urteil, geprüft im eigenen `FeedSimulator` von E28.
6. **Vergleichen.** E13 („zwei Seiten vergleichen und die verlässlichere wählen“) und E24 („zwei Texte zum selben Thema“) brauchen zwei Quellen nebeneinander. Vorschlag: Modus `vergleichen`, Antwort ist die verlässlichere Quelle, `check` nach der Regel; nur Paare mit verschiedenem Urteil.
7. **Website über Unterseiten.** E24 lässt Wer und Wann auf Unterseiten suchen. Ob `QuellenCheck` selbst ein Menü zeigt oder die eigene `WebsiteSimulation` von E24 einbettet, ist offen. Vorschlag: `QuellenCheck` zeigt die Unterseiten als aufklappbare Stellen; die Navigation übt `WebsiteSimulation`.
8. **Form der Quellenangabe.** E28 legt eine Form fest. Die Form gilt dann für alle Apps, die den Modus kopieren; sie gehört hierher, sobald E28 sie festlegt.
