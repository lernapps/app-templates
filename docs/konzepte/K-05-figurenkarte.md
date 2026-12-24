# K-05 Figurenkarte und Handlungstreppe

Jede Figur bekommt eine Karte mit vier Feldern, und die Handlung steigt als Treppe aus Schritten bis zum Höhepunkt.

Zuerst gebaut in: `lernapps/deutsch-maerchen-fabeln-sagen` (E15, #1490), Branch `work`: `Handlungstreppe.vue/.ts` (Modus `ordnen`, Erweiterung `lehre`), `HandlungstreppeAnzeige.vue`, `Figurenkarte.vue/.ts` (Modi `felder`, `eigenschaft`; `urteil` noch nicht gebaut), Hilfsmodul `Zufall.ts`. Mockup:

Erweitert in: `lernapps/deutsch-gedichte-novelle-drama` (E31, #1506): Figurenkarte mit Modus `absicht` (aus E09) in der Fassung von E25, damit eine vollständigste Fassung; Rahmen/Binnen als zwei Handlungstreppen plus Sortieren, Modus `rahmen` weiter nicht gebaut.
Erweitert in: `lernapps/deutsch-geschichten-verstehen` (E14, #1489), Branch `work`, Commit `b2318dd`: Handlungstreppe optional `themen` und `groesse` (3 bis 8 Stufen, aus `Geschichtenbaukasten.ts`), `hoehepunktFrage` (die Rückmeldung nennt den Höhepunkt nicht); `HandlungstreppeAnzeige` optional `hoehepunkt`-Markierung. Modus `urteil` der Figurenkarte (Commit `e0ed38f`, Feldrahmen `c939533`): Das Kind beurteilt eine Figur und belegt das Urteil mit einer Textstelle; die Rückmeldung prüft, ob die Stelle das Urteil stützt.
Erweitert in: `lernapps/deutsch-vortragen-und-szenen-spielen` (E09, #1484), Branch `work`, Commit `56ab528`: Modus `absicht` der Figurenkarte.
[mockups/K-05-figurenkarte.html](mockups/K-05-figurenkarte.html). Platzhalter für `reason`: `{gewaehlt}`. Die alten Platzhalter bleiben.

## Wer es nutzt

- **E14 Geschichten verstehen** (lernapps/apps#1489): legt das Konzept fest. Treppe mit Fuß und Höhepunkt, Karte mit
  vier Feldern, Eigenschaft erschließen, Urteil belegen. Die Treppe dient auch als Anzeige im Lesetagebuch.
- **E09 Vortragen und Szenen spielen** (lernapps/apps#1484): nur die Karte. Textstellen sind Repliken und
  Regieanweisungen einer Szene. Eine Zusatzfrage fragt, was die Figur in genau dieser Szene will.
- **E15 Märchen, Fabeln, Sagen** (lernapps/apps#1490): Figuren aus Märchen und Fabel. Die Treppe der Fabel bekommt
  neben der obersten Stufe die Stufe „Lehre“.
- **E21 Figuren und innere Welt** (lernapps/apps#1496): nur die Karte. Rückseite „innere Welt“ und der Modus
  „Konstellation“ (Figuren als Schaubild mit Pfeilen).
- **E22 Erzähler, Kurzgeschichte, Ballade** (lernapps/apps#1497): Schritte und Figuren aus Kurzgeschichten und Balladen.
- **E25 Zeitung, Reportage, Werbung, Film, Theater** (lernapps/apps#1500): zwei Treppen nebeneinander, Buch und Film.
  Zwei Karten derselben Figur, Buch und Film.
- **E31 Gedichte, Novelle, Drama analysieren** (lernapps/apps#1506): zwei Treppen für Rahmen- und Binnenhandlung,
  Schritte eines Dramendialogs. Übernimmt „Konstellation“ aus E21. Das Feld „Wünsche“ hält die Absicht im Gespräch.

## Aussehen und Bedienung

**Figurenkarte.** Eine Karte mit Namen, einem Schild „Hauptfigur“ oder „Nebenfigur“ und vier Feldern: Aussehen (was man
sehen oder hören kann), Eigenschaften (wie die Figur ist, oft aus dem Handeln erschlossen), Wünsche (was sie will,
hofft oder fürchtet), Beziehungen (zu wem sie wie steht). Darüber liegen Textstellen als Kärtchen. Das Kind tippt ein
Kärtchen an und dann ein Feld. Mehrere Karten dürfen nebeneinander liegen.

**Handlungstreppe.** Unten der Fuß mit Ort, Zeit und Figuren. Darüber drei bis acht Stufen, von links unten nach rechts
oben. Die Schritte liegen gemischt als Kärtchen daneben. Das Kind tippt ein Kärtchen an und dann eine Stufe. Ein
Knopf je Stufe setzt die Marke „Höhepunkt“. Ort und Zeit wählt das Kind aus einer Auswahl, es tippt nichts. Jede Figur
im Fuß bekommt „Haupt“ oder „Neben“. Die Treppe zeigt die Ereignisse in der Reihenfolge, in der sie geschehen, nicht in
der Reihenfolge des Erzählens.

**Barrierefreiheit.**
- Tastatur: Tab erreicht jedes Kärtchen, jedes Feld und jede Stufe. Enter oder Leertaste wählt ein Kärtchen und legt es
  ab. Auf einer Stufe verschieben Pfeil hoch und runter das Kärtchen um eine Stufe.
- Screenreader: Felder und Stufen sind Gruppen mit Namen („Stufe 3 von 6“, „Feld Wünsche, 2 Kärtchen“). Ablegen meldet
  eine Live-Region („‚Trägt eine gelbe Mütze‘ liegt in Aussehen“).
- Nie nur Farbe: Felder tragen Überschrift und Symbol, der Höhepunkt trägt Wort und Rahmen, Haupt- und Nebenfigur tragen
  ein Schild mit Text.
- 360 px: Die Felder der Karte stehen untereinander. Die Treppe bleibt eine Treppe, aber mit kleinem Versatz je Stufe;
  die Stufen behalten volle Breite für den Text. Kein waagerechtes Scrollen.
- Ziehen mit Maus oder Finger ist ein Zusatz, nie der einzige Weg.

„Prüfen“, die Rückmeldung und „Lösung zeigen“ zeichnet die Runtime.

## Modi

### Handlungstreppe

**`ordnen` (Kern, E14).**
- Aufgabe (`generate`): eine kurze Geschichte, ihre Schritte als Kärtchen, gemischt, dazu der Fuß. Jeder Schritt im
  Bauplan kennt seine Nummer, die Schritte, die vor ihm geschehen sein müssen, und ob er der Höhepunkt ist. Jede Figur
  ist als Haupt- oder Nebenfigur markiert. Gleichzeitige oder vertauschbare Schritte stehen im Bauplan.
- Antwort: die Reihenfolge der Kärtchen auf den Stufen, der markierte Höhepunkt, Ort und Zeit (aus der Auswahl), je
  Figur Haupt oder Neben.
- `check`: Reihenfolge wie im Bauplan; vertauschbare Schritte gelten in beiden Reihenfolgen. Der Höhepunkt ist der
  markierte Schritt. Ort, Zeit und Rollen der Figuren wie im Bauplan.
- `reason`: nennt den Schritt und den Grund aus dem Bauplan. „‚Berta öffnet die Kiste‘ kann nicht vor ‚Berta findet
  den Schlüssel‘ stehen: Ohne Schlüssel geht die Kiste nicht auf.“ Beim Höhepunkt: „Hier ist die Spannung am größten:
  Schafft Berta es oder nicht? Danach löst sich alles auf.“
- Props: Zahl der Stufen (3 bis 8), Fuß zeigen ja oder nein, Höhepunkt markieren ja oder nein, `anzeigen` oder
  `bearbeiten`.

**Anzeige (Kern, E14).** Die Treppe zeigt nur, zum Beispiel im Lesetagebuch. Sie gibt keine Antwort aus und ist damit
keine Übung.

**`lehre` (Erweiterung, E15).** Wie `ordnen`. Neben der obersten Stufe liegt die Stufe „Lehre“ mit drei Lehren zur
Wahl. Die Antwort bekommt das Feld `lehre`. `check`: die Lehre aus dem Bauplan. `reason`: „Der Fuchs lobt den Raben nur,
um an den Käse zu kommen. Die Lehre warnt also vor Schmeichlern, nicht vor Käse.“

**`vergleich` (Erweiterung, E25).** Zwei Treppen nebeneinander, Buch und Film. Das Kind verbindet die Schritte und
markiert jeden mit „gleich“, „weggelassen“, „hinzugefügt“ oder „verändert“. Antwort: Paare von Schritten und je
Schritt die Marke. `check`: Paare und Marken wie im Bauplan. `reason`: nennt den Schritt und was der Film daraus macht.
Siehe Offene Punkte 1.

**`rahmen` (Erweiterung, E31).** Zwei Treppen, Rahmen- und Binnenhandlung. Das Kind ordnet jeden Schritt einer Treppe
zu und bringt beide in Reihenfolge. Siehe Offene Punkte 1.

Daten-Erweiterungen ohne neuen Modus: Schritte aus Kurzgeschichten und Balladen (E22), Schritte eines Gesprächs im
Dramendialog (E31: wer eröffnet, wo entsteht der Konflikt, wo wendet sich das Gespräch, wie endet es).

### Figurenkarte

**`felder` (Kern, E14, Stufe 1).**
- Aufgabe (`generate`): eine Figur mit Namen und Textstellen. Jede Textstelle trägt im Bauplan ihr Feld.
- Antwort: je Textstelle das Feld.
- `check`: Feld wie im Bauplan.
- `reason`: nennt die Verwechslung. „‚Sie möchte endlich fliegen‘ sagt, was Berta will. Das gehört zu Wünsche.“
  „‚Trägt eine gelbe Mütze‘ kannst du sehen. Das ist Aussehen, keine Eigenschaft.“

**`eigenschaft` (Kern, E14, Stufe 2).**
- Aufgabe: eine Handlung der Figur und eine Auswahl von Eigenschaftswörtern.
- Antwort: ein Eigenschaftswort.
- `check`: Jedes Wort aus der Liste des Bauplans gilt („mutig“ und „furchtlos“).
- `reason`: nennt die Handlung und fragt, was sie über die Figur sagt.

**`urteil` (Kern, E14, Stufe 3).**
- Aufgabe: Urteile über das Verhalten der Figur und die Textstellen der Karte.
- Antwort: ein Urteil und die Textstelle, die es belegt.
- `check`: prüft nicht die Meinung. Ein Beleg muss gewählt sein und laut Bauplan zum Urteil passen.
- `reason`: „Deine Meinung darfst du haben. Zeig mir die Stelle, an der du sie festmachst.“

**`absicht` (Erweiterung, E09 und E31).** Eine Szene oder ein Gesprächsausschnitt, dazu die Frage: Was will die Figur
hier? Antwort: eine Absicht aus einer Auswahl (E31: überzeugen, drohen, ausweichen, verbergen, versöhnen). `check`: die
Absicht aus dem Bauplan. `reason`: nennt die Replik oder Regieanweisung, die die Absicht zeigt. Die Textstellen sind in
E09 Repliken und Regieanweisungen.

**Rückseite „innere Welt“ (Erweiterung, E21).** Die Karte dreht sich um. Felder: Gedanken, Gefühle, Ziele. Antwort und
`check` wie bei `felder`. Siehe Offene Punkte 3.

**`konstellation` (Erweiterung, E21, übernimmt E31).**
- Aufgabe: drei bis sechs Figuren eines Textes und Textstellen zu ihren Beziehungen.
- Antwort: je Figurenpaar ein Pfeil mit Beziehungsart (befreundet, verwandt, verfeindet, verliebt, abhängig, Rivalen)
  und, wo sie nur in eine Richtung gilt, der Richtung.
- `check`: vergleicht Paare, Art und Richtung.
- `reason`: nennt die Textstelle, die die Beziehung zeigt.
- Bedienung ohne Ziehen: Figur A wählen, Figur B wählen, Art wählen. Die Pfeile stehen zusätzlich als Liste unter dem
  Schaubild („Lena → Tom: abhängig“), damit ein Screenreader sie liest.

**Buch und Film (Erweiterung, E25).** Zwei Karten derselben Figur nebeneinander. Siehe Offene Punkte 5.

Daten-Erweiterungen ohne neuen Modus: Figuren aus Märchen und Fabel (E15), aus Kurzgeschichten und Balladen (E22).

## Daten und Generator

- **Bauplan einer Geschichte:** Schritte mit `id`, Text, `vor` (Liste der Schritte, die vorher geschehen sein müssen),
  `grund` (Satz für `reason`), `hoehepunkt` (ja oder nein), Gruppen vertauschbarer Schritte. Fuß: Ort und Zeit mit je zwei
  bis drei falschen Angeboten, Figuren mit `haupt` oder `neben`.
- **Bauplan einer Figur:** Name, Haupt- oder Nebenfigur, Textstellen mit `feld`. Stellen zum Erschließen tragen eine
  Liste passender Eigenschaftswörter. Urteile tragen die Liste der Stellen, die sie belegen.
- **`Geschichtenbaukasten.ts`** (E14, eigenes Modul, kein gemeinsames Konzept): Wortlisten für Figuren (Tiere, Dinge,
  Kinder mit erfundenen Namen), Orte, Zeiten, Wünsche, Hindernisse, Lösungen. `baue(bauplan, seed)` liefert eine kurze
  Geschichte mit allen Lösungsangaben.
- Regeln:
  - Jeder Schritt folgt aus dem vorigen; `vor` ist frei von Kreisen. Genau ein Höhepunkt, wenn er markiert werden soll.
  - Jede Textstelle gehört eindeutig zu einem Feld. Was man sehen oder hören kann, ist Aussehen; was man erschließt, ist
    Eigenschaft. Zweifelsfälle kommen nicht in den Vorrat.
  - Eigenschaftswörter einer Liste sind Synonyme; die falschen Angebote passen sicher nicht.
  - Meist alltagsnah, ab und zu absurd, immer sprachlich richtig. Keine Gewalt, keine Beleidigung, keine echten
    Personen, nichts, was eine Gruppe herabsetzt.
  - Feste Texte (E22, E25, E31) geben ihre Schritte und Stellen als Daten. Sie müssen gemeinfrei sein, eine klare Lizenz
    haben oder für die App geschrieben sein.

## Dateien

- `src/components/Handlungstreppe.vue`, `src/components/Handlungstreppe.ts` (Logikmodul: `generate`, `check`,
  `solution`, `wrong`, `reason`, `describe`, `about`), `Handlungstreppe.test.ts`.
- `src/components/Figurenkarte.vue`, `src/components/Figurenkarte.ts`, `Figurenkarte.test.ts`.
- Hilfsmodul in E14: `src/components/geschichtenbaukasten.ts`. Datenmodule der Nutzer liegen ebenfalls in
  `src/components/`, denn Komponenten dürfen nur von dort, `vue` und der Runtime importieren.

## Bauen und Kopieren

Wer es zuerst braucht, baut es nach dieser Beschreibung. Alle späteren Apps kopieren die Dateien von der App, die es
zuerst gebaut hat, und nennen die Herkunft im Dateikopf. Sie dürfen erweitern (neue Modi, Felder, Baupläne), aber nicht
umbauen. Ändert sich das Konzept, ändert man diese Beschreibung.

## Offene Punkte

1. **Zwei Treppen.** E25 (Buch und Film) und E31 (Rahmen und Binnenhandlung) brauchen beide zwei Treppen. Die Antwort von
   E25 (Paare und Marken) hat eine andere Form als der Kern (Reihenfolge). Das berührt den Kern. Vorschlag: eine
   gemeinsame Erweiterung „zwei Treppen“, die die Antwort des Kerns je Treppe enthält und nur Zusatzfelder anhängt
   (Paare, Marken, Zuordnung zur Treppe). Vor dem ersten Bau klären.
2. **Lehre (E15)** hängt ein Feld an die Antwort. Das ist erlaubt, wenn der Kern ein optionales Zusatzfeld vorsieht.
   Klären, ob der Kern das allgemein vorsieht.
3. **„Ziele“ und „Wünsche“ überschneiden sich.** Die Rückseite von E21 hat „Ziele“, die Vorderseite „Wünsche“. Eine
   Textstelle darf nicht in beide passen. Vorschlag: „Wünsche“ bleibt vorn; die Rückseite heißt „Gedanken, Gefühle,
   Ziele“, und Ziele sind nur langfristige Pläne. Oder die Rückseite nennt das Feld anders. Fachlich entscheiden.
4. **`konstellation` hat eine eigene Antwortform** (Graph statt Feld je Stelle). Klären, ob sie ein Modus von
   `Figurenkarte` bleibt oder eine eigene Komponente `Figurenkonstellation` wird. Fachlich prüfen: Welche Arten sind
   gerichtet? Vorschlag: „abhängig“ und „verliebt“ gerichtet, die übrigen ungerichtet.
5. **Buch und Film (E25)** nennt keine Aufgabe, Antwort und `check`. Vorschlag: je Textstelle „gleich“ oder „verändert“
   wie bei `vergleich`. Vom Nutzer festlegen lassen.
6. **`absicht`:** E09 nennt keine Auswahl von Absichten, E31 fünf. Eine gemeinsame Liste festlegen, die beide tragen.
7. **Höhepunkt in Kurzgeschichten.** Eine Kurzgeschichte hat oft einen Wendepunkt und ein offenes Ende, keinen klaren
   Höhepunkt. E22 und E31 sollten „Höhepunkt markieren“ dort ausschalten. Fachlich prüfen.
8. **Generator und feste Texte.** `generate` braucht einen Bauplan. In E14 liefert ihn `Geschichtenbaukasten.ts`, in den
   übrigen Apps die festen Daten. Festlegen, dass die Komponente beide Quellen über dieselbe Form des Bauplans annimmt.
9. **Größe.** Die Runtime erlaubt höchstens 20 kB gzip je Komponente. Prüfen, ob ein großer Vorrat im Code das sprengt;
   sonst den Vorrat als Props im Block geben.
