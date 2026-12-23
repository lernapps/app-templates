# K-03 Proben

Das Kind verändert ein Wort oder einen Satz und beobachtet, was passiert: Eine Probe beantwortet eine Frage an die
Sprache.

Zuerst gebaut in: `lernapps/deutsch-wortarten` (E01, #1477), Branch `work`: `WortProbe.vue/.ts` mit den Proben `artikel`, `konjugation`, `steigerung`, `beugen`, `fall`; Prop `klein` (Satz in Kleinbuchstaben, damit die Großschreibung das Nomen nicht verrät); Schluss `rest` („eine andere Wortart“); Satzproben als Modi von `SatzKarten` (K-04).
Erweitert in: `lernapps/deutsch-verwandte-woerter-grossschreibung` (E06, #1481), Branch `work`, Commit `9399628`: Proben `verlaengern`, `ableiten`, `ersetzen-das` in `WortProbe.ts/.vue` (Kopie von deutsch-wortarten `d3db694`). Sätze als Daten (`src/data/proben.yaml`) statt aus dem Satzbaukasten, weil Rechtschreibung feste Wörter braucht. Antwort `{ ergebnis, schluss }`.

Es gibt zwei Familien. **Satzproben** (umstellen, ersetzen, weglassen, erweitern) fragen den Satz. Sie sind Modi der
Komponente `SatzKarten` und stehen im Vertrag von [K-04](K-04-satzkarten.md). **Wortproben** (Artikelprobe,
Konjugationsprobe, Steigerungsprobe, Verlängern und ihre Erweiterungen) fragen ein Wort. Sie sind die Komponente
`WortProbe`. Diese Beschreibung legt `WortProbe` fest und sagt, wofür die Nutzer die Satzproben brauchen.

## Wer es nutzt

- **E02 Sätze bauen** (`lernapps/apps#1478`): die vier Satzproben in `SatzKarten` (baut sie zuerst), dazu `WortProbe` (Kopie aus E01, das sie zuerst baut)
  mit der Konjugationsprobe, um das Prädikat zu finden.
- **E01 Wortarten** (`lernapps/apps#1477`): Artikel-, Konjugations- und Steigerungsprobe für die Wortarten; ergänzt
  die Beugeprobe und die Frageprobe nach dem Fall.
- **E04 Satzzeichen** (`lernapps/apps#1476`): Umstellprobe, um das Satzende zu finden; Weglassprobe, um zu sehen, ob
  der Begleitsatz der wörtlichen Rede ein eigener Satz ist. Beides in `SatzKarten`, keine neue Probe.
- **E06 Verwandte Wörter, Großschreibung, Nachschlagen** (`lernapps/apps#1481`): Verlängern und Artikelprobe für die
  Schreibung; ergänzt die Proben `ableiten` und `ersetzen-das`.
- **E17 Satz und Verb** (`lernapps/apps#1492`): Umstellprobe für das Vorfeld, Ersatzprobe mit Gliedsatz, Weglassprobe
  für die Verbklammer (alle in `SatzKarten`); Konjugationsprobe für Konjunktiv I und II in `WortProbe`.

## Aussehen und Bedienung

Mockup: [mockups/K-03-proben.html](mockups/K-03-proben.html).

- Oben steht der Satz. Das befragte Wort ist hervorgehoben: Rahmen **und** fett, nie nur Farbe.
- Darunter steht die Frage der Probe als Satz mit Lücke, zum Beispiel „Kann ich ‚ich‘, ‚du‘, ‚er‘ davorsetzen?
  ich ___“. Das Kind bildet die Form. Es wählt sie aus Angeboten oder tippt sie. Was die Seite verlangt, legt der
  Modus fest.
- Dann zieht das Kind den Schluss: eine Wahl aus zwei bis fünf Knöpfen (Wortart, Buchstabe, Fall, „das“ oder „dass“).
- Beide Schritte sind sichtbar getrennt: erst „Probe“, dann „Schluss“. So sieht das Kind, dass der Schluss aus der
  Probe folgt.
- Tastatur: Tab erreicht jedes Angebot und jeden Knopf. Angebote sind eine Radiogruppe mit Pfeiltasten. Das Tippfeld
  hat ein sichtbares Label.
- Screenreader: Die Probe ist eine Gruppe mit Namen („Probe: Konjugationsprobe“), der Schluss ebenso. Das befragte
  Wort wird im Satz als „befragtes Wort“ angesagt.
- Bei 360 px stehen Probe und Schluss untereinander. Angebote brechen um.
- „Prüfen“, Rückmeldung und „Lösung zeigen“ zeichnet die Runtime, nicht die Komponente.

## Modi

`WortProbe` hat die Props `probe` (welche Probe), `plaene` (ids der Baupläne von K-15) und `woerter` (Filter: welche Wortarten befragt werden dürfen). Das konkrete Wort trägt die Aufgabe aus `generate`, weil ein YAML-Block kein generiertes Wort übergeben kann (entschieden 2026-12-13 mit E01). Jede Probe ist ein
Modus. Die Aufgabe ist immer: ein Wort in seinem Satz und die Probe, die es befragt. Die Antwort ist immer ein Paar:
`{ ergebnis, schluss }`. `ergebnis` ist die gebildete Form (gewählt oder getippt), `schluss` die Folgerung.

| Probe | Herkunft | Aufgabe (`generate`) | Antwort | `check` | `reason`, Beispiel |
|---|---|---|---|---|---|
| `artikel` | Kern (E02) | ein Wort im Satz | Artikel vor der Grundform; Schluss: Wortart, bei E06 auch „groß“ | Artikel aus `formen(wort)`, Wortart aus dem Satz | „Vor ‚Klavier‘ passt ‚das‘. Es ist ein Nomen.“ |
| `konjugation` | Kern (E02) | ein Wort im Satz | eine Personalform („ich …“, „du …“); Schluss: Wortart | Form aus `formen(wort)`, Wortart aus dem Satz | „‚ich schenke, du schenkst‘: ‚schenkt‘ lässt sich konjugieren. Es ist ein Verb.“ |
| `steigerung` | Kern (E02) | ein Wort im Satz | Komparativ oder Superlativ, oder „geht nicht“; Schluss: Wortart | Formen aus `formen(wort)` | „‚gelb, gelber, am gelbsten‘: Das Wort lässt sich steigern.“ |
| `verlaengern` | Kern (E02) | ein Wort mit Lücke am Ende (b/p, d/t, g/k) | die verlängerte Form; Schluss: der Buchstabe | verlängerte Form und Buchstabe aus der Wortliste | „‚Hunde‘: Jetzt hörst du das d. Also ‚Hund‘.“ |
| `beugen` | Erweiterung E01 | ein Wort im Satz (Adjektiv oder Adverb) | das Wort gebeugt zwischen Artikel und Nomen, oder „geht nicht“; Schluss: Adjektiv oder Adverb | gebeugte Form aus `formen(wort)` | „‚Heute‘ lässt sich nicht zwischen ‚der‘ und ‚Tag‘ stellen und beugen. Es ist ein Adverb.“ |
| `fall` | Erweiterung E01 | eine Nominalgruppe im Satz | die Frage („Wer oder was?“, „Wessen?“, „Wem?“, „Wen oder was?“) mit der Antwort aus dem Satz; Schluss: der Fall | Kasus aus dem Satz | „Frag: Wem schenkt der Pinguin etwas? Dem Kaktus. Das ist der Dativ.“ |
| `ableiten` | Erweiterung E06 | ein Wort mit Lücke an ä/e oder äu/eu | ein verwandtes Wort mit a oder au, oder „keins“; Schluss: der Buchstabe | verwandte Form aus `Wortfamilien.ts` | „‚Bäume‘ kommt von ‚Baum‘. Also äu.“ |
| `ersetzen-das` | Erweiterung E06 | ein Satz mit Lücke bei „das“ oder „dass“ | ob „dieses“ oder „welches“ passt; Schluss: „das“ oder „dass“ | aus dem Bauplan (Artikel, Pronomen oder Konjunktion) | „‚Ich weiß, dieses Sofa …‘ passt nicht. Also ‚dass‘.“ |

Hinweise zu den Modi:

- Die Namen `beugen` und `fall` sind ein Vorschlag dieser Beschreibung. E01 nennt die Proben „Beugeprobe“ und
  „Frageprobe nach dem Fall“, aber keinen Bezeichner.
- E17 nutzt `konjugation` für Konjunktiv I und II und ergänzt keinen Modus. Dafür muss `formen(wort)` die
  Konjunktivformen liefern (siehe K-15).
- `reason` zeigt immer die richtig ausgeführte Probe und den Schluss daraus. Hat das Kind die Probe richtig, aber den
  Schluss falsch, sagt `reason` das: „Die Probe stimmt. Was folgt daraus?“ Nie nur „falsch“.
- `unanswered`: „Mach zuerst die Probe.“

### Satzproben in `SatzKarten`

Die Satzproben sind Modi von `SatzKarten`. Ihr Vertrag steht in [K-04](K-04-satzkarten.md): `umstellen` (welche
Wörter bilden ein Satzglied), `ersetzen` (welche Rolle hat die Karte), `weglassen` (was braucht der Satz),
`erweitern` (wo kann er wachsen), dazu `schneiden`. Die Nutzer setzen sie so ein:

- E02: alle vier, in Kapitel 2 einzeln, danach als Werkzeug für Rollen und Attribute.
- E04: `umstellen` zeigt, wo ein Satz endet. `weglassen` zeigt, ob der Begleitsatz ein eigener Satz ist.
- E17: `umstellen` findet das Vorfeld (genau eine Karte passt davor). `weglassen` zeigt, welche Verbteile zur
  Klammer gehören. `ersetzen` zeigt, dass ein Gliedsatz ein Satzglied ersetzt („Sein Tanzen überrascht alle“ →
  „Dass der Igel tanzt, überrascht alle“). Das ist eine Erweiterung von `ersetzen`, siehe „Offene Punkte“.

## Daten und Generator

- `generate(seed, props)` ruft `baue(bauplan, seed)` aus dem Satzbaukasten (K-15) und wählt ein Wort, das die Probe
  sinnvoll befragt. Die Probe darf nie ein Wort befragen, bei dem sie nichts entscheidet (zum Beispiel keine
  Steigerungsprobe an einem Nomen, außer die Aufgabe fragt gerade, ob es geht).
- `artikel`, `konjugation`, `steigerung`, `beugen`, `fall` lesen alles aus dem `Satz` und aus `formen(wort)`.
  Ablenker liefert `falsch(satz, merkmal, seed)`.
- `verlaengern` und `ableiten` brauchen echte Wörter mit ihrer verwandten Form. Sie lassen sich nicht frei bilden.
  Die Quelle ist eine kuratierte Liste (bei E06 `Wortfamilien.ts`): Wort, Stelle der Lücke, Buchstabe, verwandte
  Form. Jedes Wort ist am Amtlichen Wörterverzeichnis geprüft.
- `ersetzen-das` braucht Baupläne, in denen „das“ als Artikel, Demonstrativpronomen oder Relativpronomen steht, und
  Baupläne mit „dass“ nach Verben des Sagens und Denkens (E06).
- Derselbe Seed liefert dieselbe Aufgabe.
- `solution(task)` liefert `{ ergebnis, schluss }`. `wrong(task)` liefert einen falschen Schluss mit richtiger
  Probe. `describe` schreibt die Probe als Satz und die Lösung als Schluss. `about` nennt die Probe und die typischen
  Fehler (Wortart nach Sinn statt nach Probe).

## Dateien

- `src/components/WortProbe.vue` mit `WortProbe.test.ts`.
- `src/components/WortProbe.ts`: `generate`, `check`, `solution`, `wrong`, `reason`, `unanswered`, `describe`,
  `about`. Eine Funktion je Probe; neue Proben kommen als neue Funktion dazu (Vorschlag: `WortProbe<Probe>.ts`
  neben dem Logikmodul, damit Erweiterungen keine Zeile des Kerns ändern).
- Braucht `src/components/Satzbaukasten.ts` (K-15). E06 bringt `src/components/wortfamilien.ts` mit.
- Die Satzproben stecken in `src/components/SatzKarten.vue` und `SatzKarten.ts` (K-04).

## Bauen und Kopieren

Wer es zuerst braucht, baut es nach dieser Beschreibung. Alle späteren Apps kopieren die Dateien von der App, die es
zuerst gebaut hat, und nennen die Herkunft im Dateikopf (Repo und Pfad). Sie dürfen erweitern: neue Proben, neue
Antwortangebote, neue Schlüsse. Sie bauen nicht um: Props `probe`, `plaene` und `woerter`, die Antwort `{ ergebnis, schluss }`
und die vier Kernproben bleiben, wie sie hier stehen. Ändert sich das Konzept, ändert man diese Beschreibung.

## Grenzen aus der Prüfung von E01 (2026-12-13)

Die Frageprobe befragt keine Genitivattribute. Die Beugeprobe nimmt nur Adjektive nach „sein“. Die Steigerungsprobe
nimmt nie „sein“. Die Ersatzprobe meidet Sätze, in denen das Pronomen eine falsche Wortstellung ergäbe.

## Rückmeldung (entschieden 2026-12-13)

`reason` nennt die Probe und die Frage, die das Kind an das Wort stellen soll, aber nicht ihr Ergebnis und nicht den
Schluss. Grund: die Regel `quiz-feedback-explains` des Tooling. Die ausgeführte Probe mit Schluss zeigt „Lösung zeigen“
der Runtime (`solution`).

## Offene Punkte

1. **Quelle für `check`.** Der Kern sagt: `check` vergleicht mit `formen(wort)` aus dem Satzbaukasten. `verlaengern`
   und `ableiten` brauchen aber Wörter aus einer kuratierten Liste (E06: `Wortfamilien.ts`), die der Satzbaukasten
   nicht kennt. Vorschlag: `check` liest je Probe aus der Quelle, die die Aufgabe trägt; die Lösung steckt immer in
   der Aufgabe. Zu klären, bevor E06 baut.
2. **Schluss jenseits der Wortart.** Der Kern kennt als Schluss „Wortart oder Schreibung“. `fall` schließt auf den
   Kasus, `ersetzen-das` auf ein Wort. Der Typ von `schluss` muss offen genug sein (Vorschlag: Zeichenkette aus einer
   Liste, die der Modus mitbringt).
3. **Ersatzprobe mit Gliedsatz (E17).** `ersetzen` in `SatzKarten` prüft „passt in Fall, Genus, Numerus“. Ein
   Gliedsatz hat keinen Fall. E17 braucht ein eigenes Kriterium (gleiche Rolle). Das berührt den Kern von `ersetzen`.
4. **Konjunktiv in `formen(wort)` (E17).** Die Konjugationsprobe für Konjunktiv I und II braucht diese Formen in den
   Verblisten und in `formen`. Das ist eine Erweiterung von K-15, die die Hilfsfunktion `formen` berührt.
5. **Fachlich prüfen:** Die Steigerungsprobe allein trennt Adjektiv und Adverb nicht (oft, öfter; gern, lieber). Die
   Beugeprobe entscheidet. `reason` muss das sagen, wenn ein Kind nur nach der Steigerung urteilt. Die Artikelprobe
   für die Großschreibung trifft auch Nominalisierungen („das Lachen“); die Wortliste muss sie als Nomen führen.
   Bei der Beugeprobe meiden die Baupläne Adverbien mit einem verwandten Adjektiv („heute“ und „heutig“): Ein Kind,
   das „der heutige Tag“ bildet, hat ein anderes Wort gebeugt. Gute Adverbien für die Probe: gern, dort, oft, leider.
