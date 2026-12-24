# K-12 Zeitstrahl

Jede Zeitform bekommt einen Platz auf einem waagrechten Strahl: Ein Pfeil zeigt das Jetzt, ein zweiter Pfeil („dann“)
einen Bezugspunkt, und das Kind legt Sätze auf den Strahl oder wählt die Zeitform, die zu einem Platz passt.

Zuerst gebaut in: `lernapps/deutsch-zeitformen` (E03, #1479), Branch `work`: `Zeitstrahl.vue/.ts/.test.ts`, Modi `platz`, `zeitform` (Eingabe `zeitform`, `form`, `tippen`; dazu `textsorte`, `gefuege`), `reihenfolge`; Props `plaetze`, `bezug`, `modus`, `zeitformen`, `eingabe`, `textsorte`, `vermutung`, `gefuege`, `zeitangaben` und die Data-Props von K-15. Größe samt Satzbaukasten 11,7 kB gzip.

Erweitert in: `lernapps/deutsch-erzaehltexte-deuten` (E30, #1505), Commit `410dc12`: eigene schlanke Komponente `src/components/Zeitstrahl.{ts,vue,test.ts}`, nur Modus `erzaehlung` (Ereignisse nach Rang, zweite Spur Erzählzeit, „jetzt“-Pfeil), ohne Satzbaukasten. Raffung/Dehnung je Stelle nicht gebaut.
Erweitert in: `lernapps/deutsch-schreiben-planen-beschreiben` (E10, #1485), Branch `work`, Commit `10c18d9`: Modus `bericht` (3 bis 5 Berichtssätze aus Daten ordnen, `src/data/berichte.yaml`). Größe samt Satzbaukasten etwa 16,5 kB gzip.

Präsens liegt beim Jetzt; mit einer Zeitangabe wie „morgen“ kann es auch in der Zukunft liegen. Präteritum und Perfekt
liegen vor dem Jetzt. Sie unterscheiden sich nicht im Platz, sondern im Gebrauch: Präteritum vor allem im
schriftlichen Erzählen und Berichten, Perfekt vor allem im Gespräch. Plusquamperfekt liegt vor einem Bezugspunkt in
der Vergangenheit. Futur I liegt nach dem Jetzt. Futur II liegt vor einem Bezugspunkt in der Zukunft. Futur I und II
können auch eine Vermutung ausdrücken.

## Wer es nutzt

- **E03 Zeitformen** (`lernapps/apps#1479`), baut zuerst: alle sechs Zeitformen, beide Pfeile, Zeitverhältnisse
  (vorher, gleichzeitig, nachher).
- **E10 Schreiben planen, beschreiben, berichten** (`lernapps/apps#1485`): im Bericht (Kapitel 7). Das Ereignis liegt
  vor dem Jetzt, deshalb Präteritum. Mehrere Ereignisse eines Berichts liegen nacheinander auf dem Strahl.
- **E30 Erzähltexte deuten** (`lernapps/apps#1505`): erzählte Zeit und Erzählzeit. Die Ereignisse einer Geschichte
  liegen in zeitlicher Folge auf dem Strahl, darunter eine zweite Spur mit der Erzählzeit; Rückblende und
  Vorausdeutung werden markiert.

## Aussehen und Bedienung

Mockup: [mockups/K-12-zeitstrahl.html](mockups/K-12-zeitstrahl.html).

- Ein waagrechter Strahl mit Pfeilspitze nach rechts. Links steht „früher“, rechts „später“.
- Der Pfeil „jetzt“ steht fest über dem Strahl. Der Pfeil „dann“ erscheint nur, wenn `bezug` ihn zeigt, und steht
  links oder rechts vom Jetzt.
- Die Plätze sind feste Stufen, keine freie Skala: `vorvergangen`, `vergangen`, `jetzt`, `zukunft`, `vorzukunft`.
  Von links nach rechts: `vorvergangen`, `vergangen`, `jetzt`, `vorzukunft`, `zukunft`. Der Pfeil „dann“ steht in der
  Vergangenheit über `vergangen`, in der Zukunft über `zukunft`. Offen sind nur die Plätze, die `plaetze` nennt. Jeder Platz ist ein Knopf mit Namen („vor dem Jetzt“). Der gewählte
  Platz bekommt einen Rahmen, „➜“ und eine Markierung auf dem Strahl, nie nur Farbe.
- Ein Satz wird gelegt: Satz antippen, dann den Platz antippen. Tastatur: Tab erreicht die Plätze, Pfeil links und
  rechts wandert zwischen ihnen, Leertaste wählt. Die Plätze bilden eine Radiogruppe.
- Screenreader: Der Strahl ist eine Gruppe mit Namen („Zeitstrahl“). Jeder Platz sagt seinen Namen und, ob der Pfeil
  „jetzt“ oder „dann“ dort steht.
- Bei 360 px bleibt der Strahl waagrecht. Die Plätze werden schmaler, ihre Namen brechen in zwei Zeilen um. Ohne
  waagrechtes Scrollen.
- „Prüfen“, Rückmeldung und „Lösung zeigen“ zeichnet die Runtime, nicht die Komponente.

## Modi

Props: `plaetze` (die offenen Plätze dieses Kapitels), `bezug` (ob der Pfeil „dann“ sichtbar ist und wo er steht),
`modus`.

### Kern (E03)

| Modus | Aufgabe (`generate`) | Antwort | `check` |
|---|---|---|---|
| `platz` | ein Satz aus `baue` mit Zeitform und Zeitangabe | der Platz auf dem Strahl | Zeitform und Zeitangabe aus dem Bauplan, erlaubte Plätze aus der festen Tabelle |
| `zeitform` | ein Platz auf dem Strahl und ein Satzrahmen mit einem Verb im Infinitiv | die Zeitform (aus Angeboten) oder die gebildete Verbform (gewählt oder getippt) | Zeitform oder Form aus dem Bauplan und `formen(wort)`; erlaubte Zeitformen aus der Tabelle |
| `reihenfolge` | zwei Geschehen in einem Satz oder kurzen Text | beide Geschehen auf dem Strahl, oder „vorher“, „gleichzeitig“, „nachher“ | Zeitverhältnis aus dem Bauplan |

Die feste Tabelle in `check`:

| Platz | Zeitformen |
|---|---|
| `vorvergangen` | Plusquamperfekt (vor „dann“ in der Vergangenheit) |
| `vergangen` | Präteritum, Perfekt |
| `jetzt` | Präsens |
| `zukunft` | Futur I, Präsens mit Zukunftsangabe |
| `vorzukunft` | Futur II (vor „dann“ in der Zukunft) |

- Wo mehrere Antworten stimmen, gelten alle: Präteritum und Perfekt für `vergangen`, Präsens mit Zukunftsangabe und
  Futur I für `zukunft`.
- Nennt die Aufgabe eine Textsorte („Schreib es wie in einer Geschichte“), gilt nur die Zeitform, die zu ihr passt.
- `reason` nennt Zeitangabe und Verbform und den Platz, auf den sie zeigen: „‚gestern‘ und ‚sang‘ zeigen: Das liegt
  vor dem Jetzt.“ – „‚hatte gesungen‘ ist Plusquamperfekt. Es liegt vor dem anderen Geschehen in der Vergangenheit.“
- `solution`, `wrong`, `describe`, `about` wie in der Runtime verlangt. `describe` schreibt den Platz als Wort („vor
  dem Jetzt“). `wrong` vertauscht typisch: Plusquamperfekt auf `vergangen`, Futur II auf `zukunft`.

### Erweiterung Bericht (von E10)

- Im Modus `reihenfolge` liegen mehr als zwei Ereignisse: drei bis fünf Sätze eines Berichts, alle vor dem Jetzt.
- Antwort: die Ereignisse in zeitlicher Folge auf dem Strahl.
- `check`: Reihenfolge aus dem Bauplan des Berichts. Gleichzeitige Ereignisse dürfen tauschen.
- `reason`: nennt die Zeitangabe, die die Folge zeigt („‚danach‘ steht in Satz 3: Das kommt nach Satz 2.“).
- Dazu nutzt E10 `zeitform` für Verben aus dem Präsens ins Präteritum.

### Erweiterung Erzählung (von E30)

- Neuer Modus (Vorschlag: `erzaehlung`). Der Strahl zeigt die erzählte Zeit. Darunter liegt eine zweite Spur: die
  Erzählzeit, also wie viel Text jedes Ereignis bekommt (als Balken mit Länge **und** Zahl, zum Beispiel „4 Zeilen“).
- Nummern an den Ereignissen zeigen, in welcher Reihenfolge der Text sie erzählt. Der Pfeil „jetzt“ markiert den
  Punkt, von dem aus erzählt wird.
- Aufgabe: fünf bis sieben Ereignisse einer Geschichte, jedes mit Zeitpunkt, Dauer, Textlänge und Platz in der
  Erzählfolge; eine Erzählfolge mit oder ohne Rückblende; zu jedem Ereignis ein Satz aus dem Vorrat, raffend oder
  dehnend.
- Antwort: die Ereignisse in zeitlicher Folge auf dem Strahl, dazu die Markierung der Ereignisse, die außer der Reihe
  erzählt werden (Rückblende, Vorausdeutung). In Teilaufgaben: Raffung, Deckung oder Dehnung je Stelle.
- `check`: zeitliche Folge und Markierungen aus dem Bauplan.
- `reason`: zeigt beide Spuren nebeneinander („so viel Zeit, so viel Text“). Bei der Rückblende zeigt der Strahl, dass
  das Ereignis links von dem davor erzählten liegt.

## Daten und Generator

- Sätze kommen aus dem Satzbaukasten (K-15). Die Baupläne tragen Zeitform und Zeitangabe (gestern, jetzt, morgen,
  bis Freitag, vorher), mehrteilige Prädikate (Perfekt, Plusquamperfekt, Futur I und II) und Satzgefüge mit
  „nachdem“, „als“, „während“, „bevor“ mit festem Zeitverhältnis.
- Verben mit regional schwankendem Hilfsverb (liegen, sitzen, stehen) lässt der Bauplan aus.
- Jede Zeitangabe trägt in der Wortliste ihren Platz (Vergangenheit, Jetzt, Zukunft) und, wenn sie einen Bezugspunkt
  setzt, den Pfeil „dann“ („bis Freitag“).
- Die Tabelle Platz → Zeitformen ist eine Konstante im Logikmodul. Nutzer ergänzen sie nicht, sie ergänzen Baupläne.
- E10: Berichte aus drei bis fünf Ereignissen mit Zeitangaben der Folge (zuerst, dann, danach, schließlich).
- E30: kuratierter Vorrat an Ereignissätzen, raffend („Drei Sommer lang züchtete Frau Lindgrün Riesenradieschen.“)
  oder dehnend („Sie hob den Spaten. Ein Tropfen lief ihr über die Stirn.“). Ganze Texte am Kapitelende sind fest.

## Dateien

- `src/components/Zeitstrahl.vue` mit `Zeitstrahl.test.ts`.
- `src/components/Zeitstrahl.ts`: `generate`, `check`, `solution`, `wrong`, `reason`, `unanswered`, `describe`,
  `about`, dazu die Tabelle der Plätze.
- Braucht `src/components/Satzbaukasten.ts` (K-15). Die `Verbtabelle` in E03 ist eine eigene Komponente, kein Teil
  des Konzepts.

## Bauen und Kopieren

Wer es zuerst braucht, baut es nach dieser Beschreibung. Alle späteren Apps kopieren die Dateien von der App, die es
zuerst gebaut hat, und nennen die Herkunft im Dateikopf (Repo und Pfad). Sie dürfen erweitern: neue Modi, mehr
Ereignisse, neue Baupläne. Sie bauen nicht um: Props `plaetze`, `bezug`, `modus`, die fünf Plätze und die Tabelle
bleiben. Ändert sich das Konzept, ändert man diese Beschreibung.

## Entschieden (2026-12-13, mit E03)

- **Platz `immer`:** optionaler sechster Platz, nur wenn `plaetze` ihn nennt; als Band über den ganzen Strahl
  gezeichnet; nur für Präsens ohne Zeitangabe mit allgemeingültigem Inhalt.
- **Futur als Vermutung:** Futur I mit „wohl“ oder „sicher“ liegt auf `jetzt`, Futur II mit „wohl“ auf `vergangen`;
  `reason` nennt das Signalwort.

- **Auswahl ohne Häkchen:** Der gewählte Platz bekommt einen Rahmen oder „➜“, nie „✓“. Kinder lesen ein Häkchen vor
  „Prüfen“ als „richtig“.
- **`reason` ohne Lösung:** `reason` sagt, worauf das Kind achten soll (Zeitangabe, Verbform, Hilfsverb) und was an
  seiner Wahl nicht passt, aber nicht den richtigen Platz. Den zeigt „Lösung zeigen“ (Regel `quiz-feedback-explains`).

- **Erweiterungen aus E03 (Stand `617a9c2`):** Prop `streng` (es zählt nur die geübte Zeitform), `textsorte`,
  `gefuege` mit Sicht des Nebensatzes (nach „als“ gilt auch Plusquamperfekt), `vermutung`.

## Offene Punkte

1. **Feste Stufen gegen freie Zeit (E30).** Der Kern hat fünf feste Plätze. E30 braucht Zeitpunkte und Dauern vieler
   Ereignisse und eine zweite Spur mit Textlängen. Das ist mehr als ein Modus: Es braucht eine Skala. Das berührt den
   Kern der Darstellung. Vorschlag: Der Modus `erzaehlung` zeichnet die Ereignisse als geordnete Reihe (Stufe = Rang
   in der Zeit, nicht Abstand) und die Erzählzeit als zweite Spur. Zu klären vor dem Bau von E30.
2. **Was heißt „jetzt“?** In E03 ist „jetzt“ der Sprechzeitpunkt. In E30 ist es der Punkt, von dem aus erzählt wird.
   Die Beschriftung muss das sagen.
3. **Präsens für Allgemeingültiges.** E03 Kapitel 2: „Das Präsens kann auch über den Strahl reichen“ („Der Mond
   kreist um die Erde“). Kein Platz in `plaetze` fasst das. Vorschlag: ein sechster Platz `immer` als Strecke über den
   ganzen Strahl. Berührt die Platzliste.
4. **Vermutung im Futur.** „Der Igel wird wohl schon schlafen“ liegt im Jetzt, nicht in der Zukunft. Der Kern sagt
   nicht, wie `platz` das prüft. Vorschlag: Ein Satz mit „wohl“ oder „sicher“ hat den Platz `jetzt` (Futur I) oder
   `vergangen` (Futur II), und `reason` nennt das Signalwort.
5. **Überschneidung mit K-08.** Die Erzähler-Kamera bekommt in E30 den Regler „Tempo“ (dehnen, decken, raffen). Der
   Zeitstrahl zeigt dasselbe mit zwei Spuren. Die Begriffe müssen in beiden Konzepten gleich heißen.
6. **Fachlich prüfen:** Präteritum und Perfekt haben denselben Platz; `check` darf nie nach dem Platz zwischen ihnen
   unterscheiden, nur nach der Textsorte. Das Perfekt kann mit Zeitangabe auch Zukünftiges ausdrücken („Morgen habe
   ich es geschafft“); solche Sätze baut der Generator nicht. „als“ verlangt Gleichzeitigkeit in der Vergangenheit,
   „nachdem“ Vorzeitigkeit; die Zeitform des Nebensatzes muss dazu passen (Plusquamperfekt nach „nachdem“ bei
   Präteritum im Hauptsatz).
