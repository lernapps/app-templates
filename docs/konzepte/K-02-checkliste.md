# K-02 Wachsende Checkliste

Eine Liste aus Ja-Nein-Fragen wächst von Kapitel zu Kapitel um eine Frage und bleibt am Ende als Werkzeug; als Übung prüft das Kind etwas mit Mängeln und zeigt je Frage Urteil und Stelle.

Zuerst gebaut in: `lernapps/deutsch-satzzeichen` (E04, #1476), Commit `bba543e`: `Checkliste.vue/.ts` (Modus `pruefen`; Antwort `{frageId: {urteil, stelle}}`), `ChecklisteAnzeige.vue` als eigene Anzeige, Daten `checkfragen.yaml` und `checkmaengel.yaml`, Hilfe `textMitMaengeln` (auch für Fehlertexte).
Erweitert in: `lernapps/deutsch-vortragen-und-szenen-spielen` (E09, #1484), Branch `work`, Commit `1147714`: Erzeuger „Notizen“ („Stell dir vor, du hast dir folgende Notizen gemacht: …“), optionales `textFremd` je Frage (Fragen über den Vortrag anderer), auch in `ChecklisteAnzeige`.

Jede Frage ist so gebaut, dass man sie mit „ja“ oder „nein“ beantworten und die Stelle zeigen kann.

## Wer es nutzt

- **E10 Schreiben planen, beschreiben, berichten** (lernapps/apps#1485): die Schreib-Checkliste mit sieben Fragen, eine pro Kapitel. Fragen 1 bis 4 gelten für jeden Text, 5 bis 7 gehören zu Beschreiben, Anleiten, Berichten.
- **E04 Satzzeichen** (lernapps/apps#1476): die Komma-Checkliste mit vier Fragen; geprüft werden Fehlertexte aus generierten Sätzen.
- **E18 Schwierige Fälle: Komma und Rechtschreibung** (lernapps/apps#1493): setzt die Komma-Checkliste aus E04 fort, mit den Fragen nach Einschub und Infinitivgruppe.
- **E09 Vortragen und Szenen spielen** (lernapps/apps#1484): der Feedback-Bogen mit sechs Fragen; geprüft wird ein Vortrag über Notizen in Stichpunkten, die das Kind „sich gemacht hat“.
- **E13 Medien entdecken** (lernapps/apps#1488): der Quellen-Check als Liste mit fünf Fragen, die innerhalb eines Kapitels um eine Frage pro Seite wächst; `QuellenCheck` (K-11) zeigt die Liste mit dieser Komponente.
- **E20 Sachlich schreiben** (lernapps/apps#1495): die Checkliste der Sachlichkeit mit fünf Fragen; sie setzt die Schreib-Checkliste aus E10 fort.
- Außerdem zeigt der **Schreibfahrplan** (K-01) an Station 4 die Checkliste der Schreibform.

## Aussehen und Bedienung

Mockup: [mockups/K-02-checkliste.html](mockups/K-02-checkliste.html)

- **Anzeigen:** eine nummerierte Liste der Fragen bis zum aktuellen Kapitel. Fragen des aktuellen Kapitels tragen das Etikett „neu“ und einen dicken Rahmen. Der Hinweis einer Frage lässt sich aufklappen.
- **Prüfen:** Oben steht der Prüfgegenstand, in Stellen geteilt (Sätze oder Absätze, beim Vortrag Notizen). Jede Stelle trägt sichtbar ihre Nummer („Satz 3“). Darunter steht je Frage eine Zeile mit zwei Knöpfen „erfüllt“ und „nicht erfüllt“. Wählt das Kind „nicht erfüllt“, tippt es danach die Stelle an. Die Zeile zeigt dann „Stelle: Satz 3“ als Text.
- Tastatur: Tab erreicht Urteilsknöpfe und Stellen. Die beiden Urteile einer Frage sind eine Gruppe mit Pfeiltasten. Nach „nicht erfüllt“ erreicht Tab die Stellen; Enter setzt die Stelle für diese Frage.
- Screenreader: Jede Frage ist eine `radiogroup` mit dem Fragetext als Namen. Die Stellen sind Knöpfe mit `aria-pressed` und dem Namen „Satz 3: …“. Die gewählte Stelle steht als Text in der Fragezeile.
- Nie nur Farbe: „neu“ ist ein Wort, das Urteil ein beschrifteter Knopf, die Stelle eine Nummer.
- 360 px: Text und Fragen stehen untereinander, die Urteilsknöpfe brechen unter den Fragetext. Kein waagerechtes Scrollen.
- „Prüfen“, die Rückmeldung und „Lösung zeigen“ zeichnet die Runtime. Mit `checked` bleiben Urteile und Stellen sichtbar stehen.

## Modi

### `anzeigen` (Kern)

Keine Antwort. Zeigt die Fragen mit `kapitel <= bisKapitel`, die mit `kapitel === bisKapitel` als „neu“.

### `pruefen` (Kern)

- **Aufgabe (`generate(seed, props)`):** ein Text mit Mängeln. Der Generator nimmt einen fehlerfreien Mustertext und baut aus dem Mängelkatalog ein bis drei Mängel ein. Jeder Mangel gehört zu einer Frage und hat eine Stelle. Der Generator weiß deshalb vorher, welche Frage erfüllt ist und wo der Mangel steht. Geprüft werden nur die Fragen bis `bisKapitel`.
- **Antwort:** je Frage `{ urteil: 'erfuellt' | 'nicht-erfuellt', stelle?: stellenId }`; bei „nicht erfüllt“ ist die Stelle Pflicht. Fehlt ein Urteil oder eine Stelle, ist die Antwort `undefined`.
- **`check`:** Das Urteil je Frage stimmt, und jede gezeigte Stelle gehört zu einem Mangel dieser Frage.
- **`reason`:** nennt die Frage und den Mangel. Beispiele: „Frage 5 ist nicht erfüllt: In Satz 3 steht ‚wunderschön‘. Das ist eine Wertung. Eine Beschreibung sagt, was man sieht.“ Bei einer erfüllten Frage, die das Kind als „nicht erfüllt“ markiert hat: „Frage 7 ist erfüllt: Der Bericht steht ganz im Präteritum.“ Stimmt das Urteil, aber nicht die Stelle: „Frage 4 ist richtig nicht erfüllt. Der Mangel steht aber nicht in Satz 2. Lies, welches Wort zu oft klingt.“ (Vorschlag)
- **`unanswered`:** „Entscheide bei jeder Frage: erfüllt oder nicht erfüllt? Zeig bei ‚nicht erfüllt‘ die Stelle.“
- **`solution`:** Urteile aus dem Mängelplan, je Mangel die erste seiner Stellen.
- **`wrong`:** eine nicht erfüllte Frage als „erfüllt“.
- **`describe`:** Text mit nummerierten Stellen und den Fragen; Lösung als Liste „Frage → Urteil, Stelle, Grund“.
- **`about`:** Aufgabe „einen Text mit Mängeln Frage für Frage prüfen“; typische Fehler: Wertung übersehen, Stelle der falschen Frage zugeordnet, erfüllte Frage aus Vorsicht als Mangel markiert.

### Erweiterungen der Nutzer

| Erweiterung | Von | Kern berührt? |
|---|---|---|
| Eigene Fragen und eigener Mängelkatalog | alle Nutzer | nein, Daten |
| Prüfgegenstand „Notizen zu einem Vortrag“: Einen Vortrag kann das Kind am Bildschirm nicht hören. Die Aufgabe beginnt deshalb mit „Stell dir vor, du hast dir beim Zuhören folgende Notizen gemacht:“ und zeigt Stichpunkte, so wie ein Kind sie beim Mitschreiben notiert. Der Generator wählt zu jeder Frage passende oder mangelhafte Notizen aus einem Katalog. Jede Notiz ist eine Stelle. Kein Mustertext, keine Beschreibung in ganzen Sätzen. | E09 (#1484) | neue Art des Generators, Antwort und `check` bleiben |
| Prüfgegenstand „simulierte Quelle“: Stellen sind Kopf, Impressum, Datumszeile, Werbebanner, Fußnoten. Die Mängel sind fehlende oder verdächtige Angaben. | E13 (#1488), mit K-11 | wie oben |
| Generierter statt fester Mustertext: mehrere Sätze aus dem Satzbaukasten (K-15) werden zu einem Fehlertext, Zeichen werden weggelassen oder falsch gesetzt | E04 (#1476), E18 (#1493) | wie oben |
| Fragen aus einer früheren App gelten weiter (Komma-Checkliste aus E04 in E18, Schreib-Checkliste aus E10 in E20) | E18, E20 | Feld `herkunft`, siehe Offene Punkte |
| Liste wächst pro Seite statt pro Kapitel | E13 (#1488) | Zählweise von `kapitel`, siehe Offene Punkte |

## Daten und Generator

- **Fragen:** `{ id, text, kapitel, hinweis }`. `text` ist eine Ja-Nein-Frage in der Ich-Form („Beschreibe ich sachlich …?“). `hinweis` sagt in einem Satz, woran man den Mangel erkennt.
- **Mustertext:** fest, fehlerfrei, in Stellen geteilt (`{ id, art: 'satz' | 'absatz', text }`). Er erfüllt jede Frage der Liste.
- **Mängelkatalog:** je Eintrag `{ frage, stellen, ersetze | entferne | fuegeEin, grund }`. `grund` ist der Satz für `reason`.

Regeln der Daten:

- Jeder Mangel verletzt genau eine Frage. Baut er zugleich gegen eine andere Frage, gehört er nicht in den Katalog.
- Mängel gibt es nur für Fragen bis `bisKapitel`.
- Zwei Mängel einer Aufgabe liegen nie an derselben Stelle (Vorschlag).
- Fehlt etwas (Schluss, Absatz), ist die Stelle der Absatz, an dessen Ende es fehlt. Der Katalog nennt sie.
- Ein Mangel darf mehrere Stellen haben (ein Wort klingt in Satz 4 und 5 zu oft); jede gilt.
- Inhalte meist alltagsnah, ab und zu absurd, aber grammatisch richtig. Keine echten Personen, keine Gewalt, nichts, was eine Gruppe herabsetzt. Figuren werden nicht nach ihrem Körper bewertet.
- Die App speichert und sendet keine Texte der Kinder.

## Dateien

- `src/components/Checkliste.vue`: die Komponente.
- `src/components/Checkliste.ts`: Logikmodul mit `generate`, `check`, `solution`, `wrong`, `reason`, `unanswered`, `describe`, `about`.
- `src/components/Checkliste.test.ts`: Tests.
- `src/components/checklisten.ts` (Vorschlag für den Namen): Fragen, Mustertexte, Mängelkataloge der App.
- Props: `fragen` (Liste aus Kennung, Text, Kapitel, Hinweis), `bisKapitel`, `modus` (`anzeigen` oder `pruefen`), `seed`, `checked`.

## Bauen und Kopieren

Wer die Checkliste zuerst braucht, baut sie nach dieser Beschreibung. Jede spätere App kopiert die Dateien von der App, die sie zuerst gebaut hat, und nennt die Herkunft im Dateikopf. Sie darf Fragen, Mängelkataloge, neue Prüfgegenstände und neue Felder ergänzen. Das Muster aus Frage, Urteil und Stelle ändert sie nicht. Ändert sich das Konzept, ändert man diese Beschreibung.

## Offene Punkte

1. **Fortgesetzte Listen.** E18 setzt die Liste aus E04 fort, E20 die aus E10. Beide nummerieren eigene Kapitel ab 1. Vorschlag: übernommene Fragen tragen `kapitel: 0` und `herkunft` („aus Klasse 5-6“), gelten von Anfang an und erscheinen nie als „neu“. Die Nummer vor der Frage zählt die ganze Liste durch. Zu entscheiden.
2. **Wachsen pro Seite.** E13 lässt die Liste innerhalb eines Kapitels pro Seite wachsen. `bisKapitel` passt dem Namen nach nicht. Vorschlag: Die Zahl in `kapitel` ist nur eine steigende Stufe der App; der Name bleibt, die Doku sagt es.
3. **Eine Stelle oder alle?** Der Vertrag verlangt bei „nicht erfüllt“ eine Stelle. Hat eine Frage zwei Mängel, reicht eine. Fachlich prüfen, ob das Kind alle finden soll; das würde die Antwort umbauen.
4. **Ich-Form oder Du-Form.** E09 nutzt die Liste ab Kapitel 4 als Feedback-Bogen für andere („Spricht sie …?“ statt „Spreche ich …?“). Vorschlag: ein optionales Feld `textFremd` je Frage. Zu entscheiden.
5. **Notizen ohne Mustertext.** Beim Vortrag (E09) gibt es keinen fehlerfreien Text, sondern einen Katalog guter und mangelhafter Notizen in Stichpunkten je Frage. Prüfen, dass jede Aufgabe zu jeder Frage mindestens eine Notiz enthält, sonst ist „erfüllt“ nicht zu begründen.
