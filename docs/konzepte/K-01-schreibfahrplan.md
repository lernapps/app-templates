# K-01 Schreibfahrplan

Schreiben ist ein Weg mit vier Stationen, und der Fahrplan bleibt in jeder Schreibform derselbe: Nur Auftrag, Karten und Checkliste wechseln.

Zuerst gebaut in: `lernapps/deutsch-maerchen-fabeln-sagen` (E15, #1490), Branch `work`: `Schreibfahrplan.vue/.ts` (Modus `zuordnen`), `SchreibfahrplanAnzeige.vue/.ts` (mit `planHinweis` an Station 2 und Checkliste an Station 4). Platzhalter für `reason`: `{gewaehlt}`, `{gewaehltNr}`, `{gewaehltName}`, `{gewaehltFrage}`. Die alten Platzhalter bleiben.
Erweitert in: `lernapps/deutsch-schule-und-beruf` (E27, #1502), Commit `fb1bf05`: `zusatz` je Station auch im Übungsmodus `Schreibfahrplan.vue` (bisher nur in der Anzeige); die festen Stationsnamen bleiben.
Erweitert in: `lernapps/deutsch-vortragen-und-szenen-spielen` (E09, #1484), Branch `work`, Commit `5dc692d`: Zusatzzeile je Station am Auftrag; die festen Namen der Stationen bleiben.

Die vier Stationen, ihre Namen und ihre Reihenfolge stehen fest:

| Nr. | Station | Leitfrage |
|---|---|---|
| 1 | Ziel und Adressat | Für wen schreibe ich, und wozu? |
| 2 | Plan | Welche Ideen brauche ich, und in welcher Reihenfolge? |
| 3 | Schreiben | Wie sage ich meinen Plan in Sätzen? |
| 4 | Überarbeiten | Erfüllt mein Text jede Frage der Checkliste? |

## Wer es nutzt

- **E10 Schreiben planen, beschreiben, berichten** (lernapps/apps#1485): führt die Stationen in den Kapiteln 1 bis 4 einzeln ein und fährt die ganze Strecke mit Beschreiben, Anleiten und Berichten.
- **E08 Miteinander sprechen und überzeugen** (lernapps/apps#1483): Stellungnahme mit eigener Checkliste; an Station 2 liegt der Argumentbaukasten (K-10).
- **E09 Vortragen und Szenen spielen** (lernapps/apps#1484): zwei Aufträge, Kurzvortrag und Spielszene, mit Karten und Checklisten.
- **E11 Eine Erzählung schreiben** (lernapps/apps#1486): Erzählaufträge; an Station 2 liegt die Erzählkurve (K-07), an Station 4 die Erzähl-Checkliste mit fünf Fragen.
- **E15 Märchen, Fabeln, Sagen** (lernapps/apps#1490): Checkliste „Nach Muster schreiben“ für Fabel und Lügengeschichte; ihre Fragen kommen aus dem Gattungs-Steckbrief (K-06).
- **E16 Gedichte** (lernapps/apps#1491): nur Kapitel 5; Station 2 ist das leere Gedicht-Raster, Checkliste „Gedicht nach Muster“.
- **E20 Sachlich schreiben** (lernapps/apps#1495): fünf Schreibformen (sachlicher Brief, Bildbeschreibung, informierender Text, Paraphrase, Inhaltsangabe); Station 2 heißt hier oft „Material ordnen“.
- **E21 Figuren und innere Welt** (lernapps/apps#1496): Checklisten für Charakterisierung, inneren Monolog und Schilderung; Station 2 ist die Figurenkarte (K-05).
- **E27 Schule und Beruf** (lernapps/apps#1502): Lebenslauf, Anschreiben, Vorstellungsgespräch, Folienpräsentation, Protokoll; bei den Sprechformen heißen Station 3 und 4 „Sprechen“ und „Probe“.
- **E28 Texte und Quellen** (lernapps/apps#1503): Exzerpt, Zusammenfassung, Text mit Zitaten; beim Exzerpt ist Station 1 die eigene Frage an den Text.
- **E29 Erörtern, debattieren, Argumentation untersuchen** (lernapps/apps#1504): sechs Schreibformen mit fünf Checklisten; an Station 2 liegen Argumentbaukasten und Gliederung.
- **E30 Erzähltexte deuten** (lernapps/apps#1505): Checkliste „Interpretation“; Station 2 ist die Deutungstreppe (K-09).

## Aussehen und Bedienung

Mockup: [mockups/K-01-schreibfahrplan.html](mockups/K-01-schreibfahrplan.html)

- Oben steht der Auftrag als Karte: Anlass, Adressat, Schreibform.
- Darunter liegt die Linie mit vier Haltestellen. Jede Haltestelle zeigt Nummer, Namen und Leitfrage. Die aktive Station hat einen dicken Rahmen und den Text „Du bist hier“.
- An Station 4 klappt die Checkliste der Schreibform auf, als einfache nummerierte Liste.
- In der Übung liegen drei bis sechs Karten unter der Linie. Das Kind tippt eine Karte an und dann die Haltestelle. Die Karte wandert unter die Haltestelle und trägt danach die Stationsnummer als Text.
- Tastatur: Tab erreicht Karten und Haltestellen, Enter oder Leertaste wählt. Die Ziffern 1 bis 4 legen die gewählte Karte direkt an eine Station. Escape hebt die Wahl auf.
- Screenreader: Die Linie ist eine geordnete Liste, die aktive Station trägt `aria-current="step"`. Jede Haltestelle ist ein Knopf mit Namen, Leitfrage und Zahl der Karten („Station 2, Plan, 1 Karte“). Eine gewählte Karte meldet `aria-pressed="true"`.
- Nie nur Farbe: Die aktive Station hat Rahmen und Text, jede gelegte Karte zeigt ihre Nummer.
- 360 px: Ab 30 rem Breite liegt die Linie waagerecht, darunter senkrecht mit den Haltestellen untereinander. Kein waagerechtes Scrollen.
- „Prüfen“, die Rückmeldung und „Lösung zeigen“ zeichnet die Runtime. Mit `checked` zeigt die Komponente bei jeder Karte die gewählte Station unverändert, damit die Rückmeldung darauf zeigen kann.

## Modi

Die Komponente hat zwei Modi. Der Vertrag des bisherigen Besitzers nannte keine Prop für den Modus. Vorschlag: `modus: 'anzeigen' | 'zuordnen'`, wie bei der `Checkliste` (K-02).

### `anzeigen` (Kern)

Kein Prüfen, keine Antwort. Zeigt Auftrag, Linie, aktive Station (`station`, optional) und an Station 4 die Checkliste. Dient als Kopf einer Schreibseite.

### `zuordnen` (Kern)

- **Aufgabe (`generate(seed, props)`):** ein Schreibauftrag und die Checkliste seiner Schreibform, dazu drei bis sechs Karten aus dem Vorrat der Schreibform. Jede Karte ist ein Textschritt („Ich sammle Ideen in einer Mindmap.“) oder eine Überarbeitung („Ich ersetze das dritte ‚dann‘ durch ‚danach‘.“) und kennt ihre Station.
- **Antwort:** je Karte die Station, `Record<kartenId, 1 | 2 | 3 | 4>`. Solange eine Karte frei liegt, ist die Antwort `undefined`.
- **`check`:** Jede Karte liegt an einer ihrer Stationen. Passt eine Karte an zwei Stationen (Vorlesen zur Probe passt zu Plan und Überarbeiten), steht das in den Daten, und beide gelten.
- **`reason`:** nennt die erste falsch gelegte Karte, die richtige Station und deren Leitfrage. Beispiel: „‚Ich sammle Ideen in einer Mindmap.‘ gehört zu Station 2, Plan: Hier ordnest du Ideen, bevor du Sätze schreibst.“
- **`unanswered`:** „Leg jede Karte an eine Station.“
- **`solution`:** jede Karte an ihrer ersten Station.
- **`wrong`:** eine Karte an eine Station, die nicht zu ihr gehört.
- **`describe`:** Auftrag und Karten als Liste; Lösung als Liste „Karte → Station“.
- **`about`:** Aufgabe „Schritte eines Schreibwegs den vier Stationen zuordnen“; typische Fehler: Überarbeitung schon beim Schreiben, Plan und Schreiben verwechselt, Ziel und Adressat übersprungen.

### Erweiterungen der Nutzer

Alle Erweiterungen sind Daten. Keine baut die Komponente um.

| Erweiterung | Von | Art |
|---|---|---|
| Aufträge, Karten und Checklisten der eigenen Schreibformen | alle Nutzer | Daten |
| Zwei Aufträge in einer App (Kurzvortrag, Spielszene) | E09 (#1484) | Daten |
| Zusatz-Beschriftung einer Station, etwa „Material ordnen“ an 2, „Sprechen“ und „Probe“ an 3 und 4, „Deine Frage an den Text“ an 1 | E20 (#1495), E27 (#1502), E09 (#1484), E28 (#1503) | Feld am Auftrag, siehe Offene Punkte |
| Hinweis auf das Plan-Werkzeug an Station 2: Argumentbaukasten, Gliederung, Erzählkurve, Gedicht-Raster, Figurenkarte, Steckbrief, Deutungstreppe | E08, E29, E11, E16, E21, E15, E30 | Feld am Auftrag, siehe Offene Punkte |
| Checkliste aus den Feldern eines Steckbriefs | E15 (#1490) | Daten |

## Daten und Generator

Datei `Schreibformen.ts` (Vorschlag für den Namen). Je Schreibform:

- `id`, Name, Checkliste (Fragen wie bei K-02: Kennung, Text, Kapitel, Hinweis).
- Aufträge: Anlass, Adressat, Ziel (informieren, anleiten, um etwas bitten, unterhalten, überzeugen), Schreibform. Optional `beschriftung` je Station und `planWerkzeug` (siehe Offene Punkte).
- Kartenvorrat: Text und `stationen` (eine oder zwei Nummern).

`generate` wählt mit dem Seed einen Auftrag und zieht drei bis sechs Karten aus dem Vorrat seiner Schreibform, dazu Karten, die für jede Schreibform gelten.

Regeln der Daten:

- Jede Karte steht in der Ich-Form, im Präsens und nennt genau eine Tätigkeit.
- Jede Karte kennt mindestens eine Station. Zwei Stationen nur, wenn beide fachlich stimmen; sonst eine.
- Eine Aufgabe enthält Karten für mindestens zwei verschiedene Stationen (Vorschlag).
- Die Checkliste einer Schreibform hat Ja-Nein-Fragen nach K-02.
- Inhalte meist alltagsnah, ab und zu absurd, aber grammatisch richtig. Keine echten Personen, keine Gewalt, nichts, was eine Gruppe herabsetzt.
- Die App speichert und sendet keine Texte der Kinder.

## Dateien

- `src/components/Schreibfahrplan.vue`: die Komponente.
- `src/components/Schreibfahrplan.ts`: Logikmodul mit `generate`, `check`, `solution`, `wrong`, `reason`, `unanswered`, `describe`, `about`.
- `src/components/Schreibfahrplan.test.ts`: Tests.
- `src/components/schreibformen.ts`: Aufträge, Karten, Checklisten der App.
- Props: `auftrag` (Anlass, Adressat, Schreibform), `checkliste` (Fragen der Schreibform), `station` (1 bis 4, optional), `modus`, `seed`, `checked`.

## Bauen und Kopieren

Wer den Schreibfahrplan zuerst braucht, baut ihn nach dieser Beschreibung. Jede spätere App kopiert die Dateien von der App, die ihn zuerst gebaut hat, und nennt die Herkunft im Dateikopf. Sie darf Aufträge, Karten, Checklisten, Beschriftungen und neue Felder ergänzen. Die vier Stationen, ihre Namen, ihre Reihenfolge und die Form von Aufgabe und Antwort ändert sie nicht. Ändert sich das Konzept, ändert man diese Beschreibung.

## Offene Punkte

1. **Beschriftungen gegen feste Namen.** E10 sagt: Namen der Stationen ändern Nutzer nicht. E27 will „Sprechen“ und „Probe“ an 3 und 4, E20 „Material ordnen“ an 2, E09 eigene Stationen für den Vortrag (Ziel und Zuhörer, Gliederung, Stichwortzettel und Plakat, Probevortrag), E28 „die eigene Frage“ an 1. Vorschlag: Der feste Name bleibt und steht immer da; der Auftrag darf eine Zeile darunter ergänzen („2 Plan · Material ordnen“). Zu entscheiden.
2. **Plan-Werkzeug an Station 2.** Sieben Nutzer wollen an Station 2 ein anderes Werkzeug „öffnen“. Eine Übungskomponente hat aber genau eine Antwort; eine Komponente in der Komponente würde den Vertrag umbauen. Vorschlag: Das Werkzeug steht als eigener Block direkt unter dem Fahrplan. Der Fahrplan zeigt an Station 2 nur einen Hinweis mit Namen und Sprungmarke („Dein Plan: die Erzählkurve unten“). Zu entscheiden.
3. **Modus-Prop.** Der alte Vertrag kennt keinen Modus, nur `station` als optional. Vorschlag oben: `anzeigen` und `zuordnen`.
4. **Doppelte Station „Vorlesen zur Probe“.** Fachlich prüfen, ob die Karte zu Plan und Überarbeiten passt oder eher zu Schreiben und Überarbeiten.
5. **Sprechformen.** Bei Vortrag, Szene und Vorstellungsgespräch ist Station 3 kein Schreiben. Fachlich prüfen, ob die Leitfragen dort passend umformuliert werden müssen; das hängt an Punkt 1.
