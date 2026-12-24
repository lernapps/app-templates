# K-09 Deutungstreppe

Eine Deutung steigt über vier Stufen, Beobachtung, Beleg, Deutung, Hypothese, und jede Stufe ruht auf der darunter.

Eine Beobachtung sagt, was im Text steht und wie es erzählt ist. Der Beleg zeigt die Stelle mit Zitat und Zeile. Die
Deutung sagt, was die Stelle bedeutet. Die Hypothese sagt, worum es im ganzen Text geht. Sie ist vorläufig: Belege
stützen sie, widersprechen ihr oder sagen nichts zu ihr. Widerspricht ein Beleg, wird sie geändert oder verworfen.

Zuerst gebaut in: `lernapps/deutsch-figuren-und-innere-welt` (E21, #1496), Commit `619f3bb`, Stand `59c4a19`: Deutungstreppe mit Stufen 2|3|4; bei zwei Ketten wählt das Kind je Deutung den Beleg (Paare aus `kette`, `auchBelege` für vertretbare Belege); freie eigene Deutung ungeprüft mit Musterlösung. Optionale Texte `paarFrage`, `paarLeer`, `meldungen.paarFalsch`. Offen: Ein Fehlgriff auf „Deutung“ verlangt trotzdem eine Belegwahl. Mockup:

Erweitert in: `lernapps/deutsch-gedichte-novelle-drama` (E31, #1506): Fehlertyp „Wirkung ohne Beobachtung“; Gedichtvergleich mit zwei Treppen untereinander.

Fund E30: `pruefen` verlangt alle `bauen`-Texte (leere Strings nötig); der Screenreader liest die Zeile im Beleg doppelt.

Erweitert in E30 (Fable-Runde): Die Hypothese (Stufe 4) zählt nur, wenn sie alle gewählten Ketten trägt (vorher `.some`, das ließ falsche Lösungen gelten). In E21 ohne Folgen, weil E21 zwei Ketten nur mit 3 Stufen nutzt. `pruefen`: stützt und widerspricht → nur „ändern“, nur widerspricht → nur „verwerfen“. K-16-Hülle MarkingExercise mit `numberEvery`.

Erweitert in: `lernapps/deutsch-erzaehltexte-deuten` (E30, #1505): Prop `numberEvery` (Zeilennummern bei kurzen Texten). Fund: Die Meldung `passtDoch` nutzt `{zeile}`, bei einer Hypothese ohne `kette` bleibt sie leer („Lies Zeile :“); E30 formuliert sie in den Daten ohne `{zeile}`.
[mockups/K-09-deutungstreppe.html](mockups/K-09-deutungstreppe.html).

## Wer es nutzt

- **E30 Erzähltexte deuten** (lernapps/apps#1505): legt das Konzept fest. Alle vier Stufen und das Prüfen der
  Hypothese. Die Treppe ist auch die Station „Planen“ der Interpretation (K-01).
- **E21 Figuren und innere Welt** (lernapps/apps#1496): nur die unteren Stufen. Erst zwei (Beobachtung, Beleg), dann drei
  (mit Deutung). Die Deutung ist eine Eigenschaft der Figur, die danach auf die Figurenkarte (K-05) wandert. E21 kommt
  meist vor E30 dran und baut die Komponente womöglich zuerst, dann mit allen vier Stufen.
- **E31 Gedichte, Novelle, Drama analysieren** (lernapps/apps#1506): Beobachtungen zu Form, Klang und Bild, Verse statt
  Zeilen als Belegstelle, zwei Treppen nebeneinander im Gedichtvergleich, Beobachtungen am Dramendialog.

## Aussehen und Bedienung

Links der Text mit Zeilennummern, rechts die Treppe mit vier Stufen von unten nach oben: Beobachtung, Beleg, Deutung,
Hypothese. Neben der Treppe ein Feld „passt nicht“. Die Bausteine liegen gemischt darunter. Das Kind tippt einen
Baustein an und dann eine Stufe oder „passt nicht“. Jede Stufe nennt ihre Frage („Was steht da?“, „Wo steht es?“, „Was
bedeutet es?“, „Worum geht es im ganzen Text?“).

Im Modus „Hypothese prüfen“ steht die Hypothese oben. Unter ihr die Belege, je mit drei Knöpfen: „stützt“,
„widerspricht“, „sagt nichts dazu“. Darunter die Entscheidung: halten, ändern, verwerfen.

**Barrierefreiheit.**
- Tastatur: Tab erreicht jeden Baustein, jede Stufe und „passt nicht“; Enter oder Leertaste wählt und legt ab. Urteile
  und Entscheidung sind `radiogroup`s.
- Screenreader: Die Stufen sind eine Liste von unten nach oben, je mit Namen und Zahl der Bausteine. Ein Beleg nennt
  seine Zeile in Worten („Zeile 7“). Ablegen meldet eine Live-Region.
- Nie nur Farbe: Jede Stufe hat Name, Frage und eigenes Rahmenmuster.
- 360 px: Text oben (einklappbar), Treppe darunter mit vollen Breiten; „passt nicht“ unter der Treppe.
- Zeilennummern zählen die Zeilen der Ausgabe, wie in K-16. Bei Gedichten zählen sie Verse und heißen „V.“.

„Prüfen“, die Rückmeldung und „Lösung zeigen“ zeichnet die Runtime.

## Modi

Beide Modi gehören zum Kern (E30). Nutzer dürfen die Reihenfolge der Stufen, die Regel, dass jede Stufe auf ihrer Kette
ruht, und die Form der Antwort nicht ändern. Sie dürfen obere Stufen ausblenden.

**`bauen` (Kern, E30): Treppe bauen.**
- Aufgabe (`generate(seed)`): ein Text, eine oder zwei Ketten, ein bis zwei Fehlgriffe, gemischt. Die Zahl der Stufen ist
  einstellbar (E21: zwei oder drei).
- Antwort: je Baustein die Stufe oder „passt nicht“.
- `check`: Jeder Baustein liegt auf seiner Stufe und über einem Baustein derselben Kette. Fehlgriffe liegen auf „passt
  nicht“.
- `reason`: nennt den Baustein und den Fehlertyp.
  - Deutung als Beobachtung: „Das steht so nicht im Text, das schließt du. Es gehört eine Stufe höher.“
  - Beleg zeigt etwas anderes: „Zeile 7 zeigt das nicht. Lies Zeile 7 noch einmal.“
  - Hypothese zu eng: „Das gilt nur für diese Stelle. Eine Hypothese gilt für den ganzen Text.“
  - Nacherzählung statt Deutung: „Das erzählt nach, was passiert. Eine Deutung sagt, was es bedeutet.“
  - Deutung ohne Grundlage: „Dafür findest du keine Zeile im Text.“
  - E21 nennt zusätzlich die Stufe und die Zeile, an der der Baustein scheitert.

**`pruefen` (Kern, E30): Hypothese prüfen.**
- Aufgabe: eine Hypothese oben, drei bis fünf Belege aus dem Vorrat.
- Antwort: je Beleg „stützt“, „widerspricht“ oder „sagt nichts dazu“, dazu die Entscheidung: halten, ändern, verwerfen.
- `check`: Urteile wie im Vorrat. Die Entscheidung passt zu den Urteilen: Widerspricht ein Beleg, darf die Hypothese
  nicht unverändert bleiben.
- `reason`: nennt den Beleg und warum er stützt oder widerspricht; bei der Entscheidung: „Zeile 12 widerspricht deiner
  Hypothese. So kann sie nicht bleiben.“

**Weniger Stufen (Erweiterung, E21).** Prop `stufen: 2 | 3 | 4`. `generate` wählt dann keine Bausteine der
ausgeblendeten Stufen und keine Fehlgriffe vom Typ „Hypothese zu eng“.

**Form, Klang, Bild (Erweiterung, E31).** Neue Arten von Beobachtungen (Feld `art`: Inhalt, Erzählweise, Form, Klang,
Bild, Dialog). Belegstelle in Versen. Neue Fehlertypen, etwa „Wirkung ohne Beobachtung“: „Welche Form im Gedicht zeigt
das?“ Beobachtungen am Dialog: Wer redet mehr, wer unterbricht, wer bestimmt das Thema, wer siezt oder duzt?

**Zwei Treppen (Erweiterung, E31).** Im Gedichtvergleich stehen zwei Treppen nebeneinander, je mit ihrem Text; das
Motiv verbindet sie. Siehe Offene Punkte 4.

## Daten und Generator

- Je Text ein Vorrat von Bausteinen. Jeder Baustein hat `id`, Text, Stufe, Kette und bei Belegen die Zeilen (oder Verse).
- Eine Kette ist eine Folge aus Beobachtung, Beleg und Deutung, die zusammengehört. Eine Hypothese gehört zu mehreren
  Ketten.
- Fehlgriffe sind Bausteine mit `passt: false` und einem Fehlertyp: Beleg zeigt etwas anderes, Deutung ohne Grundlage im
  Text, Hypothese zu eng, Nacherzählung statt Deutung. Nutzer ergänzen Fehlertypen.
- Für `pruefen`: je Hypothese die Belege mit ihrem Urteil.
- `generate(seed)` wählt Text, Ketten, Fehlgriffe und Modus und mischt die Bausteine. Die Texte sind fest; nur die Auswahl
  der Bausteine wechselt.
- Regeln:
  - Jeder Beleg zitiert wörtlich und nennt Zeilen, die es im Text gibt. Ein Test prüft das gegen den Text.
  - Jeder Fehlgriff ist eindeutig falsch und hat genau einen Fehlertyp.
  - Eine Deutung ist eine Deutung, die man am Text vertreten kann, keine Meinung.
  - Texte gemeinfrei oder mit klarer Lizenz; Quelle und Lizenz stehen auf der Seite. Für den Text selbst eignet sich K-16.

## Dateien

- `src/components/Deutungstreppe.vue`, `src/components/Deutungstreppe.ts` (Logikmodul: `generate`, `check`,
  `solution`, `wrong`, `reason`, `describe`, `about`), `Deutungstreppe.test.ts`.
- Daten: `src/components/deutungen.ts` (Bausteine je Text), Texte in `src/texts/<name>.md` wie bei K-16.

## Bauen und Kopieren

Wer es zuerst braucht, baut es nach dieser Beschreibung, mit allen vier Stufen und beiden Modi, auch wenn die eigene App
nur drei Stufen zeigt (E21). Alle späteren Apps kopieren die Dateien von der App, die es zuerst gebaut hat, und nennen
die Herkunft im Dateikopf. Sie dürfen erweitern (Texte, Bausteine, Fehlertypen, Arten von Beobachtungen, Stufen
ausblenden), aber nicht umbauen. Ändert sich das Konzept, ändert man diese Beschreibung.

## Offene Punkte

1. **Deutungstreppe und Argumentationsbaukasten (K-10)** sind sich ähnlich (aus lernapps/apps#488): Beide gehen von
   einer Aussage über einen Beleg zur Begründung. Vor dem ersten Bau klären, ob es ein Konzept ist.
2. **„Über einem Baustein derselben Kette“.** Die Antwort nennt nur die Stufe je Baustein, keine Kette und keinen Platz.
   Dann kann die Regel nicht eigens scheitern. Entscheiden: Die Treppe hat eine Spalte je Kette, und die Antwort nennt
   Stufe und Kette; oder die Regel folgt aus den Daten (jede Kette hat je Stufe genau einen Baustein) und `check`
   prüft nur die Stufe. Das berührt die Form der Antwort.
3. **Entscheidung im Modus `pruefen`.** Der Vertrag sagt nur: Widerspricht ein Beleg, nicht halten. Vorschlag: Widerspricht
   ein Beleg, gelten „ändern“ und „verwerfen“. Widerspricht keiner, gilt nur „halten“. Klären, ob mehrere Widersprüche
   „verwerfen“ verlangen.
4. **Zwei Treppen (E31).** Eine Ansicht mit zwei Treppen ändert die Form der Antwort. Vorschlag ohne Umbau: zwei Blöcke
   untereinander auf derselben Seite, die Verbindung über das Motiv im Seitentext. Bei 360 px ohnehin untereinander.
5. **Kontext-Säule (E30, Kapitel 4).** Neben die Treppe tritt eine Säule mit Wissen von außen (Entstehungszeit, Epoche,
   Leben). Der Vertrag kennt sie nicht. Eine fünfte Ablage berührt Aussehen und Antwort. Entscheiden: eigene Ablage
   „Kontext“ als Erweiterung, oder eine feste Aufgabe ohne die Komponente.
6. **Hypothese wählen (E30, Kapitel 3).** „Aus drei Hypothesen die wählen, die zu allen Ketten passt“ ist kein Modus des
   Vertrags. Vorschlag: eine Auswahlaufgabe der Runtime oder ein dritter Modus `waehlen` als Erweiterung.
7. **Text neben der Treppe.** Die Zeilen müssen dieselben sein wie in K-16 (Zeilen der Ausgabe, Nummer alle fünf
   Zeilen). Prüfen, ob die Komponente das Modell aus `annotated-text-model.ts` der Runtime nutzt, statt Zeilen selbst zu
   zählen.
8. **Fachlich prüfen:** die Fehlertypen in allen Apps gleich benennen; „Beobachtung“ bei Gedichten (Form) und bei Erzählungen
   (Erzählweise) gegeneinander abgrenzen.
