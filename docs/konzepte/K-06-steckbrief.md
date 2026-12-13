# K-06 Gattungs-Steckbrief

Eine Karte hält die Merkmale einer Gattung als Fragen fest; Kinder legen Textstellen darauf und grenzen die Gattung von
ihrer Nachbarin ab.

Zuerst gebaut in: `lernapps/deutsch-maerchen-fabeln-sagen` (E15, #1490), Branch `work`: `src/components/Steckbrief.vue/.ts/.test.ts` (Modi `stelle-merkmal`, `merkmal-gattung`), `SteckbriefAnzeige.vue`, Hilfsmodul `Zufall.ts`, Daten `src/data/steckbriefe.yaml` und `src/data/steckbrief-karten.yaml`. Erweiterung aus E15: Karte mit optionalem Feld `art: stelle | merkmal`; `stelle-merkmal` nimmt nur Textstellen, `merkmal-gattung` nur Karten mit `unterschied`. Mockup:
[mockups/K-06-steckbrief.html](mockups/K-06-steckbrief.html). Platzhalter für `reason`: `{gewaehlt}`, `{signal}` (erstes Zitat aus `grund`, Hilfsfunktion `signalVon`). Die alten Platzhalter bleiben.

## Wer es nutzt

- **E15 Märchen, Fabeln, Sagen** (lernapps/apps#1490): legt das Konzept fest. Märchen, Sage, Fabel; die
  Lügengeschichte nur als Schreibmuster.
- **E22 Erzähler, Kurzgeschichte, Ballade** (lernapps/apps#1497): Kurzgeschichte und Ballade. Dazu ein Steckbrief
  „Motive“, dessen Felder Motive sind.
- **E25 Zeitung, Reportage, Werbung, Film, Theater** (lernapps/apps#1500): Nachricht, Kommentar, Reportage, Drama neben
  der Erzählung.
- **E31 Gedichte, Novelle, Drama analysieren** (lernapps/apps#1506): Novelle neben der Kurzgeschichte aus E22,
  geschlossenes Drama. Setzt den Drama-Steckbrief aus E25 fort.

## Aussehen und Bedienung

Ein Steckbrief ist eine Karte mit dem Namen der Gattung oben. Darunter steht je Merkmal ein Feld mit einer Frage, zum
Beispiel „Wann und wo spielt es?“ oder „Wer handelt?“. Den kurzen Merksatz zeigt erst die Anzeige, damit er die Lösung
nicht verrät. Über der Karte liegen Karten mit Textstellen oder Merkmalen. Das Kind tippt eine Karte an und dann ein
Feld.

Im Vergleich liegen zwei Steckbriefe nebeneinander, dazwischen ein Feld „beide“. Was am Ende auf der Karte liegt, bleibt
als Werkzeug stehen und dient beim Schreiben als Bauplan.

**Barrierefreiheit.**
- Tastatur: Tab erreicht jede Karte und jedes Feld; Enter oder Leertaste wählt und legt ab. Eine gewählte Karte hat
  `aria-pressed="true"`.
- Screenreader: Jedes Feld ist eine Gruppe mit der Frage als Namen und der Zahl der Karten darin. Ablegen meldet eine
  Live-Region („‚Es war einmal‘ liegt bei Märchen: Wann und wo spielt es?“).
- Nie nur Farbe: Jede Gattung hat Name, Farbe und Rahmenmuster; „beide“ ist ein Feld mit Wort, kein Farbverlauf.
- 360 px: Im Vergleich stehen die Steckbriefe untereinander, „beide“ zwischen ihnen. Die Felder nehmen volle Breite.
- Ziehen mit Maus oder Finger ist ein Zusatz, nie der einzige Weg.

„Prüfen“, die Rückmeldung und „Lösung zeigen“ zeichnet die Runtime.

## Modi

Beide Modi gehören zum Kern (E15). Nutzer dürfen sie nicht ändern, auch nicht das Feld „beide“ und die Form von Aufgabe
und Antwort.

**`stelle-merkmal` (Kern, E15): Textstelle → Merkmal.**
- Aufgabe (`generate(seed)`): ein Steckbrief liegt offen, vier bis acht Textstellen aus dem Vorrat, gemischt.
- Antwort: je Karte die `id` des Feldes.
- `check`: vergleicht mit den Merkmalen der Karte. Passt eine Karte zu mehreren Feldern desselben Steckbriefs, gilt jedes.
- `reason`: nennt die Karte und das Merkmal, das sie zeigt. „‚Die Ameise sagte zur Grille‘: Tiere sprechen wie
  Menschen. Das zeigt das Merkmal ‚Wer handelt?‘ der Fabel.“

**`merkmal-gattung` (Kern, E15): Merkmal → Gattung.**
- Aufgabe: zwei Steckbriefe nebeneinander, dazwischen „beide“. Vier bis acht Karten, Merkmale oder Textstellen, gemischt.
- Antwort: je Karte die `id` des Feldes (eine Gattung oder `beide`).
- `check`: Passt die Karte zu einer Gattung, ist diese richtig. Passt sie zu beiden, ist nur „beide“ richtig.
- `reason`: nennt die Karte, das Merkmal und den Unterschied zur Nachbarin. „‚In einem fernen Königreich, vor langer
  Zeit‘ nennt keinen echten Ort und keine genaue Zeit. Das ist typisch für das Märchen. Die Sage nennt oft einen Ort, den
  es wirklich gibt.“

**Anzeige (Kern, laut Konzept-Block).** Der gefüllte Steckbrief steht ohne Übung da, als Werkzeug und Bauplan beim
Schreiben. Er gibt keine Antwort aus. Siehe Offene Punkte 5.

Erweiterungen sind nur Daten:
- E15: Märchen, Sage, Fabel, Lügengeschichte (Schreibmuster).
- E22: Kurzgeschichte, Ballade; Steckbrief „Motive“ mit Motiven als Feldern (nur `stelle-merkmal`).
- E25: Nachricht, Kommentar, Reportage, Drama.
- E31: Novelle, geschlossenes Drama; Kurzgeschichte von E22.

## Daten und Generator

- Je Gattung: `id`, Name, Liste der Merkmale (`id`, Frage, kurzer Merksatz).
- Vorrat der Karten: je Karte `id`, Text, Art (Textstelle oder Merkmal), die Merkmale, die sie zeigt, die Gattungen, zu
  denen sie passt, und ein Satz für `reason` mit dem Unterschied zur Nachbarin.
- `generate(seed)` wählt Gattung oder Paar, dann vier bis acht Karten, gemischt.
- Regeln:
  - Im Modus `stelle-merkmal` zeigt jede gewählte Karte mindestens ein Merkmal des offenen Steckbriefs.
  - Im Modus `merkmal-gattung` passt jede Karte zu mindestens einer der beiden Gattungen. Vorschlag: je Aufgabe
    mindestens eine Karte für jede Gattung und für „beide“.
  - Merksätze sagen „oft“ oder „meist“, wo ein Merkmal nicht immer gilt. Kein Merkmal, das nur ein Lehrbuch so nennt.
  - Textstellen sind Zitate aus gemeinfreien Texten (mit Quelle) oder für die App geschrieben. Die Texte selbst sind fest;
    nur die Auswahl der Karten wechselt.
  - Gattungen, die mehrere Apps nutzen, behalten ihre `id` und ihre Merkmal-`id`s. Wer sie fortsetzt, ergänzt Merkmale,
    benennt aber keine um.

## Dateien

- `src/components/Steckbrief.vue`, `src/components/Steckbrief.ts` (Logikmodul: `generate`, `check`, `solution`, `wrong`,
  `reason`, `describe`, `about`), `Steckbrief.test.ts`.
- Daten: `src/components/steckbriefe.ts` (Gattungen und Vorrat der App), oder als Props im Block.

## Bauen und Kopieren

Wer es zuerst braucht, baut es nach dieser Beschreibung. Alle späteren Apps kopieren die Dateien von der App, die es
zuerst gebaut hat, und nennen die Herkunft im Dateikopf. Sie dürfen erweitern (neue Gattungen, Merkmale, Textstellen),
aber nicht umbauen. Ändert sich das Konzept, ändert man diese Beschreibung.

## Offene Punkte

1. **Drei Nachbarn (E25).** Nachricht, Reportage und Kommentar liegen auf einem Regler von „informieren“ bis „werten“.
   Der Kern vergleicht nur zwei Steckbriefe. E25 vergleicht paarweise (Nachricht und Reportage, Reportage und Kommentar).
   Drei Steckbriefe auf einmal würden den Kern umbauen.
2. **Steckbrief „Motive“ (E22).** Die Felder sind Motive, keine Merkmale einer Gattung. Das passt nur zu
   `stelle-merkmal`. Im Datentyp heißt die Karte besser „Steckbrief“ als „Gattung“, damit Motive kein Sonderfall sind.
   Vor dem ersten Bau entscheiden.
3. **Drama in zwei Stufen.** E25 (7-8) legt einen Drama-Steckbrief an, E31 (9-10) das geschlossene Drama. Klären: ein
   Steckbrief, den E31 um Merkmale ergänzt, oder zwei Gattungen (Drama, geschlossenes Drama) mit gemeinsamen Merkmal-`id`s.
4. **Kurzgeschichte und Novelle (E22 → E31).** E31 übernimmt die Kurzgeschichte von E22. Die Merkmal-`id`s müssen
   dieselben bleiben. Fachlich prüfen: Wendepunkt gilt für beide, „beide“ muss das tragen.
5. **Anzeige.** Der Konzept-Block nennt den Steckbrief als bleibendes Werkzeug, der Vertrag nennt keinen Anzeige-Modus.
   Vorschlag: Prop `anzeigen` ohne `answer`, wie die Anzeige der Handlungstreppe (K-05).
6. **Lügengeschichte** ist nur Schreibmuster. Klären, ob sie im Vergleich vorkommt (etwa neben dem Märchen) oder nur als
   Checkliste in K-01.
