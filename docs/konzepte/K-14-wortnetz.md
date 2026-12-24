# K-14 Wortnetz

Ein Wort steht als Knoten in der Mitte, Kandidaten liegen im Kreis darum, und das Kind benennt jede Verbindung:
Synonym, Gegenwort, Ober- oder Unterbegriff, andere Bedeutung, Wortfamilie oder keine.

Zuerst gebaut in: `lernapps/deutsch-verwandte-woerter-grossschreibung` (E06, #1481), Branch `work`, Commit `3de8b4a`: `Wortnetz.vue/.ts/.test.ts`, `Zufall.ts`, Daten `src/data/verbindungsarten.yaml` (Verbindungsarten als Daten: `{id, name, muster, probe}`), `meldungen.yaml` (`netz.*`, `art.*`), `wortfamilien.yaml`. Modi als Einträge der Tabelle `MODI`. Format: `{id, kern:{wort,art,artikel?,stamm?}, nachbarn:[{wort,art,verbindungen:[ids]}], bauteile?}`; leere `verbindungen` = keine. Stämme der Kandidaten werden erst nach „Prüfen“ markiert. E07 ergänzt die Modi `bedeutung`, `einsetzen` und die Verbindung `wortfeld`.

Erweitert in: `lernapps/deutsch-gedichte-novelle-drama` (E31, #1506): Steckbrief mit Drama-Daten (Gattung „geschlossenes Drama“) und Feld `eigen` (eigene Aussage ohne Anführungszeichen).
Erweitert in E19 (PR #1): Steckbrief mit `wandel.spur`, `auch`, `ohneSpur`.
Erweitert in: `lernapps/deutsch-sprache-in-gebrauch` (E19, #1494), Branch `work`, Commits `bd1c286`, `0610d20`: Modus `steckbrief` (Gruppe Erbwort, Lehnwort, Fremdwort und Herkunftssprache aus Wort und Spur; Herkunft am DWDS geprüft). Kopie aus E07 `9c01a9a` plus E06 `8f0ba70`.
Erweitert in: `lernapps/deutsch-woerter-und-sprachebenen` (E07, #1482), PR #1, Stand `4398130`: Modi `bedeutung` und `einsetzen`, Auftrag je Verbindungsart, Netzfilter, Verbindung `wortfeld`. Offen: Netze markieren nicht jedes falsche Wort; kleine Pools.

Jede Verbindung hat einen Namen, und jeder Name hat eine Probe. Ein Synonym ersetzt das Wort im Satz, ohne dass sich
der Sinn ändert. Ein Gegenwort dreht den Sinn um. Beim Ober- und Unterbegriff gilt der Satz „Ein X ist ein Y“. Eine
andere Bedeutung zeigt sich, wenn dasselbe Wort in zwei Sätzen Verschiedenes meint. Die Wortfamilie teilt den
Wortstamm. Ab 7-8 trägt der Knoten einen Steckbrief, zuerst mit Herkunft.

## Wer es nutzt

- **E07 Wörter und Sprachebenen** (`lernapps/apps#1482`), baut zuerst: Wortfeld, Synonym, Gegenwort, Ober- und
  Unterbegriff, andere Bedeutung, Redewendungen. Legt Wortfamilie und Steckbrief im Vertrag an, übt sie aber nicht.
- **E06 Verwandte Wörter, Großschreibung, Nachschlagen** (`lernapps/apps#1481`): nur die Wortfamilie; Stamm farbig,
  „klingt ähnlich, ist aber nicht verwandt“, Wörter aus Vorsilbe, Stamm und Nachsilbe bauen.
- **E19 Sprache in Gebrauch** (`lernapps/apps#1494`): füllt den Steckbrief mit `herkunft` und `wandel`.
- **E26 Sprache und Wirkung** (`lernapps/apps#1501`): Steckbrieffelder `ursache` und `wertung`; Fachwort und
  Alltagswort als Synonyme; beschönigende Wörter.

## Aussehen und Bedienung

Mockup: [mockups/K-14-wortnetz.html](mockups/K-14-wortnetz.html).

- Das Kernwort steht in der Mitte, bei Nomen mit Artikel. Optional darüber ein Kontextsatz, der die Bedeutung
  festlegt.
- Vier bis acht Kandidaten liegen im Kreis darum. Bei 360 px und bei vielen Kandidaten werden sie eine Liste unter dem
  Kernwort; der Kreis ist nur Schmuck, die Reihenfolge im Code ist die Liste.
- Das Kind wählt einen Kandidaten und dann eine Verbindung. Die Linie zum Kernwort trägt danach den Namen der
  Verbindung als Wort und ein eigenes Linienmuster (durchgezogen, gestrichelt, gepunktet, doppelt). Nie nur Farbe.
- Tastatur: Tab erreicht jeden Kandidaten; die Verbindungen sind eine Radiogruppe mit Pfeiltasten.
- Screenreader: Jeder Kandidat sagt sein Wort und die gewählte Verbindung („Sparkasse: Synonym“). Das Netz ist eine
  Liste mit Namen („Wörter um ‚Bank‘“).
- Mit Wortfamilie (E06): Der Stamm steht in jedem Wort hervorgehoben (fett **und** unterstrichen), Vorsilben und
  Nachsilben in einer zweiten Auszeichnung (kursiv).
- Mit Steckbrief: eine Karte am Knoten mit beschrifteten Feldern; das Feld `wandel` als kleine Zeitleiste „früher →
  heute“.
- „Prüfen“, Rückmeldung und „Lösung zeigen“ zeichnet die Runtime, nicht die Komponente.

## Modi

Props: `modus`, `verbindungen` (die Verbindungen, die in diesem Kapitel zur Wahl stehen), optional `feld` (das
Steckbrieffeld). Aufgabe: `generate(seed, props)`: ein Kernwort, optional ein Kontextsatz, und vier bis acht
Kandidaten aus den Beziehungen des Kernworts, dazu ein bis zwei Wörter ohne Beziehung. Jeder Kandidat trägt seine
Lösung.

### Kern (E07)

| Modus | Aufgabe | Antwort | `check` |
|---|---|---|---|
| `verbinden` | Kernwort und Kandidaten | je Kandidat eine Verbindung: `synonym`, `gegenwort`, `oberbegriff` (in beide Richtungen: einer ist Oberbegriff des anderen), `andere-bedeutung`, `wortfamilie`, `keine` | je Kandidat gegen die Wortliste; hat ein Kandidat mehrere richtige Verbindungen, gilt jede |
| `bedeutung` | das Kernwort in zwei bis vier Sätzen | je Satz die Bedeutung, die gemeint ist | je Satz gegen die Wortliste |
| `einsetzen` | ein Satz mit Lücke und drei bis fünf Wörter aus dem Netz | die Wörter, die passen (oft mehrere) | alle Wörter, die die Wortliste für diese Bedeutung führt |
| `steckbrief` | ein Feld des Steckbriefs (ab 7-8) | der Wert, den das Kind wählt | gegen das Feld in der Wortliste |

`reason` nennt die Probe für die Verbindung, die das Kind gewählt hat, und zeigt das Ergebnis im Satz:

- „Setz ‚flüstern‘ für ‚schreien‘ ein: ‚Der Hamster flüstert vom Dach.‘ Der Sinn dreht sich um. Das ist ein
  Gegenwort, kein Synonym.“
- „‚Bank‘ heißt hier Geldinstitut: Im Satz geht es um Taschengeld. ‚Parkbank‘ gehört zur anderen Bedeutung.“

`solution` liefert die Lösung jedes Kandidaten. `wrong` wählt Synonym statt Gegenwort oder die andere Bedeutung.
`describe` schreibt das Netz als Liste („Bank – Sparkasse: Synonym“). `about` nennt Kernwort und Verbindungen.

### Erweiterungen

- **Wortfamilie und Modus `bauen` (E06).** Der Stamm ist markiert. Neuer Fall in `verbinden`: „klingt ähnlich, ist
  aber nicht verwandt“ („fahren“ und „Farbe“) hat die Lösung `keine`. Neuer Modus `bauen`: Das Kind steckt aus
  Vorsilbe, Stamm und Nachsilbe ein Wort. `check` vergleicht mit der Liste echter Wörter. `reason` zeigt den Stamm:
  „‚Fahrt‘ und ‚Fähre‘ haben den Stamm ‚fahr‘. ‚Farbe‘ nicht.“
- **Steckbrieffelder `herkunft` und `wandel` (E19).** `herkunft`: `erbwort`, `lehnwort`, `fremdwort`, dazu die
  Herkunftssprache und die Merkmale, an denen man es erkennt. `wandel`: frühere Bedeutung, heutige Bedeutung, Art
  (`erweiterung`, `verengung`, `verbesserung`, `verschlechterung`, `uebertragung`). `reason` nennt bei `herkunft` das
  Merkmal: „‚Restaurant‘: Endung und Aussprache sind französisch geblieben. Das ist ein Fremdwort.“
- **Steckbrieffelder `ursache` und `wertung` (E26).** `ursache`: Sprachkontakt, neue Sache oder Technik,
  Sprachökonomie, digitale Kommunikation, Wandel der Norm. `wertung`: `aufwertend`, `neutral`, `abwertend`. Bei
  `wertung` nennt `reason` das Synonym mit anderer Wertung: „‚Preisanpassung‘ und ‚Preiserhöhung‘ meinen dasselbe.
  ‚Anpassung‘ klingt harmlos.“
- **Redewendungen (E07, Kapitel 3).** Der Knoten ist eine ganze Wendung mit wörtlicher und übertragener Bedeutung.
  Modus `bedeutung`; die Aufgaben sind fest und in zufälliger Auswahl, weil jede Wendung an einem Wörterbuch geprüft
  sein muss.

## Daten und Generator

- Wortliste `Wortschatz.ts`. Jeder Eintrag: das Wort, bei Nomen der Artikel, seine Bedeutungen (je eine kurze
  Erklärung und Beispielsätze mit Lücke) und zu jeder Bedeutung Synonyme, Gegenwörter, Oberbegriff und Unterbegriffe.
  Optional die Wortfamilie und der Steckbrief.
- Die Einträge sind kuratiert. Der Generator erfindet keine Beziehung. Er wählt nur aus.
- Jede Beziehung gilt für eine Bedeutung, nicht für das Wort. „Bank“ (Sitz) hat den Oberbegriff „Sitzmöbel“, „Bank“
  (Geldinstitut) das Synonym „Sparkasse“. Wo Artikel oder Plural die Bedeutung verraten, führt die Liste beide (der
  Kiefer, die Kiefer; die Bänke, die Banken).
- Beziehungen sind symmetrisch gespeichert oder werden beim Laden gespiegelt: Ist A Synonym von B, ist B Synonym von A.
- Ein Steckbrieffeld kommt nur in die Liste, wenn es belegt ist. Wörter mit umstrittener Herkunft bleiben draußen.
- Beispielsätze sind meist alltagsnah, ab und zu absurd. Keine abwertenden Wörter gegen echte Gruppen.
- E06 zieht Wortfamilien aus `Wortfamilien.ts` (Stämme, Ableitungen, Zusammensetzungen). Siehe „Offene Punkte“.

## Dateien

- `src/components/Wortnetz.vue` mit `Wortnetz.test.ts`.
- `src/components/Wortnetz.ts`: `generate`, `check`, `solution`, `wrong`, `reason`, `unanswered`, `describe`, `about`.
  Das Issue E07 nennt das Modul `Wortnetz.ts`; die Runtime verlangt den Namen der Komponente, also `Wortnetz.ts`.
- `src/data/wortschatz.yaml` (oder `wortfamilien.yaml`): die Netze im gebauten Format `{id, kern:{wort,art,artikel?,stamm?}, nachbarn:[{wort,art,verbindungen:[ids]}], bauteile?}`; Verbindungsarten in `verbindungsarten.yaml`. Aktueller Stand: E06 Commit `8f0ba70`, dazu die Modi aus E07 (Nachtrag 3). Ein Explainer ergänzt Einträge und Felder, er ändert keine
  bestehenden.

## Bauen und Kopieren

Wer es zuerst braucht, baut es nach dieser Beschreibung. Alle späteren Apps kopieren die Dateien von der App, die es
zuerst gebaut hat, und nennen die Herkunft im Dateikopf (Repo und Pfad). Sie dürfen erweitern: neue Modi, neue
Steckbrieffelder, neue Einträge. Sie bauen nicht um: die Verbindungen, die Struktur eines Eintrags und die vier
Kernmodi bleiben. Ändert sich das Konzept, ändert man diese Beschreibung.

## Offene Punkte

1. **Zwei Wortlisten (E06).** E06 legt Wortfamilien in `Wortfamilien.ts`, der Kern in `Wortschatz.ts` (Feld
   Wortfamilie). Die Verbindung `wortfamilie` braucht eine Quelle. Vorschlag: `Wortschatz.ts` verweist auf den Stamm,
   `Wortfamilien.ts` hält die Familie. Zu klären vor dem Bau von E06.
2. **Modus `bauen` passt schlecht ins Netz.** Er steckt Bausteine zusammen und hat kein Kernwort mit Kandidaten.
   Vielleicht gehört er in eine eigene Komponente von E06. Er ist als Erweiterung angemeldet; er darf den Kern nicht
   ändern.
3. **Wortfeld.** E07 Kapitel 1 ordnet Wörter einem Wortfeld zu und sortiert Fremde aus. Im Kern ist das `verbinden`
   mit dem Feldnamen als Kernwort und den Lösungen `oberbegriff` oder `keine`. Ein Wortfeldname ist aber nicht immer
   ein Oberbegriff („sich fortbewegen“). Beim Bau festlegen, ob es eine eigene Verbindung `wortfeld` gibt.
4. **Steckbrief mit Zeitleiste (E19).** Das Feld `wandel` soll als kleine Zeitleiste erscheinen. Das ist Darstellung,
   nicht Vertrag; sie darf K-12 nicht kopieren müssen.
5. **Größe.** Die Runtime erlaubt höchstens 20 kB gzip je Komponente. Eine große Wortliste kann das sprengen. Klären,
   ob Datendateien mitzählen.
6. **Fachlich prüfen:** Echte Synonyme sind selten; `reason` sagt das (E07). Lehnwort und Fremdwort sind nicht scharf
   getrennt; nur Wörter mit klarer Einordnung in einem Herkunftswörterbuch kommen in die Liste. Beim Bedeutungswandel
   nur gut belegte Beispiele („Hochzeit“: früher jedes hohe Fest, heute die Eheschließung; Verengung).
