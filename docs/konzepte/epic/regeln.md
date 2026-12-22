# Gemeinsame Regeln für alle Sessions des Epics Geschichte (lernapps/apps#546)

> Gilt für jede Session eines Explainers aus diesem Epic. Nachträge stehen unten mit Datum. Der Orchestrator meldet
> jeden Nachtrag einmal an alle laufenden Sessions. Bei Widerspruch gilt diese Liste vor dem Text des einzelnen Issues.
> Stand: 2026-12-17.

## 1. Zuschnitt

Ein Issue, ein Repo, eine Session. Diese Runde baut **alle Kapitel der Stufen 5-6 und 7-8**. Kapitel der Stufe 9-10
(#517 Kapitel 4, #518 Kapitel 2) kommen später als Inkrement im selben Repo.

| Schicht | Issue | Repo | baut zuerst |
|---|---|---|---|
| 1 | #497 | `geschichte-zeit-und-quellen` | G-01 `ZeitstrahlAnzeige` |
| 1 | #503 | `geschichte-griechenland` | G-02 `KarteAnzeige` (Mittelmeer), G-03 `SchaubildAnzeige` |
| 2 | #499 | `geschichte-steinzeit` | |
| 2 | #501 | `geschichte-aegypten` | Vorlage Gesellschaftspyramide (`labelled-figure`) |
| 2 | #506 | `geschichte-rom` | |
| 2 | #507 | `geschichte-frankenreich` | Grundkarte Europa |
| 2 | #508 | `geschichte-religionen-mittelalter` | |
| 2 | #510 | `geschichte-leben-im-mittelalter` | |
| 2 | #511 | `geschichte-koenig-papst-fuersten` | |
| 2 | #512 | `geschichte-neue-welten` | Grundkarte Welt |
| 2 | #513 | `geschichte-reformation` | |
| 2 | #514 | `geschichte-absolutismus` | Form `sonne` von G-03 |
| 2 | #515 | `geschichte-aufklaerung-revolution` | G-04 `VerlaufskurveAnzeige` |
| 2 | #516 | `geschichte-industrialisierung` | |
| 2 | #517 | `geschichte-einheit-und-freiheit` (nur Kapitel 1–3) | Grundkarte Deutschland |
| 2 | #518 | `geschichte-imperialismus` (nur Kapitel 1) | |
| 2 | #519 | `geschichte-erster-weltkrieg` | |

**Runde 2 (ab 2026-12-21, Nachtrag 5): Stufe 9-10.**

| Schicht | Issue | Repo | baut zuerst |
|---|---|---|---|
| 3 | #520 | `geschichte-weimarer-republik` | Verfassungsschaubild Weimar (G-03), Fieberkurve (G-04) |
| 3 | #522 | `geschichte-zweiter-weltkrieg` | Karte Europa in Etappen 1938–1945 (G-02 `europa`) |
| 3 | #523 | `geschichte-holocaust` | |
| 3 | #525 | `geschichte-kalter-krieg` | Weltkarte in zwei Farben (G-02 `welt`) |
| 4 | #521 | `geschichte-ns-diktatur` | Treppe in die Diktatur; nutzt das Verfassungsschaubild aus #520 |
| 4 | #524 | `geschichte-neubeginn-und-teilung` | Karte vier Zonen (G-02 `deutschland`); Grundgesetz neben Weimar aus #520 |
| 4 | #527 | `geschichte-zwei-deutsche-staaten` | |
| 4 | #517 | `geschichte-einheit-und-freiheit`, Kapitel 4 | Inkrement |
| 4 | #518 | `geschichte-imperialismus`, Kapitel 2 | Inkrement |

- Was ein Kapitel aus einem anderen Explainer braucht, wiederholst du kompakt auf einer Wiederholung (`recap`) am
  Anfang des Kapitels. Du baust es nicht nach.
- **Ändere die Lernlandkarte nicht.** Funde meldest du dem Orchestrator.

## 2. Sprache und Texte

- **Deutsch und Englisch.** Deutsch ist die Ausgangssprache, Englisch eine vollständige Übersetzung (Texte, Übungen,
  Rückmeldungen, Glossar, Bildbeschriftungen). Deutsch in einfacher Sprache (ISO 24495), „du“. Englisch in plain
  English, „you“, Fachbegriffe wie im History-Unterricht in England (Key Stage 3).
- **Keine Klassenstufe** in Titel, Beschreibung, Texten, Katalogeintrag, Repo oder README. Die Themen werden je
  Bundesland in verschiedenen Jahren unterrichtet. Intern (Plan, Auftrag an Prüfer) darf die Stufe stehen.
- Fachwörter beim ersten Vorkommen **auf jeder Seite** kurz erklären (Seiten werden einzeln geöffnet) und ins Glossar.
- Jahreszahlen: „753 v. Chr.“, „800“, „um 1450“; Jahrhunderte als „16. Jahrhundert“. Englisch: „753 BC“, „AD 800“
  nur wo nötig, sonst „800“.

## 3. Prinzipien des Fachs (aus #546)

- **Leitfrage:** Jedes Kapitel beginnt mit einer Leitfrage, die Kinder verstehen, und endet mit einer begründeten
  Antwort (Konvention „Leitfrage und Urteil“ in `docs/konzepte/README.md`).
- **Zeitstrahl:** Jedes Kapitel beginnt mit der `ZeitstrahlAnzeige` (G-01).
- **Quelle oder Darstellung:** Jede Quelle trägt ihr Kärtchen (Konvention: `table` mit Was? Wer? Wann? Für wen?
  Warum?). Quellen als `quote` oder `figure` mit Herkunft und Nachweis.
- **Personen und Perspektiven:** Figuren tragen die Marke „erfunden“ (gestützt auf Quellen) oder „echt“. Echte
  Menschen sprechen nur mit Worten aus Quellen. Verschiedene Sichten stehen nebeneinander.
- **Karten im Wandel:** `KarteAnzeige` (G-02) mit Ständen.
- **Gegenwartsbezug** am Ende jedes Explainers.

## 4. Komponenten und Blöcke

- Eigene Komponenten gibt es nur vier, alle **nur zur Anzeige**: G-01 bis G-04. Verbindlich sind ihre Beschreibungen
  im Branch `konzepte/geschichte` von lernapps/app-templates (`docs/konzepte/G-0x-….md`, Mockups daneben).
- **Wer eine zuerst braucht, baut sie** nach der Beschreibung und meldet dem Orchestrator Repo, Pfad und Commit.
  Alle anderen **kopieren** sie aus `docs/konzepte/komponenten/` in diesem Branch (Kopie des Orchestrators; maßgeblich bleibt das bauende Repo), mit Herkunft im Dateikopf. Ist sie noch nicht
  da, baue zuerst die übrigen Seiten und frag beim Orchestrator nach.
- Alles andere mit den Blöcken der Plattform: `single-choice`, `multiple-choice`, `true-false`, `number`,
  `ordering`, `matching`; Material `text`, `figure`, `labelled-figure`, `table`, `quote`, `code`. Eine Übung kann
  keine Komponente als Material zeigen: Sie bringt mit, was sie braucht (Text, Zitat, Bild).
- **`ordering`: keine Zahl in den Optionen** – kein Jahr, keine Menge, keine Nummer, auch nicht in Klammern
  („Gründung Roms“, nicht „Gründung Roms (753 v. Chr.)“). Zahlen gehören in Rückmeldung und Lösung. Der Build
  warnt, sobald eine Option eine Ziffer enthält.
- Jede Seite außer einer Wiederholung hat eine Pflichtübung. Rückmeldung sagt, warum; sie verrät die Lösung nicht.
- Übungen sind allein verständlich (sie stehen auch in der Selbsteinschätzung): kein „oben“, kein „im Bild links“
  ohne das Bild im Material.

## 5. Quellen und Bilder

- **Fachlich:** die Lernlandkarte, `.vibe/research-geschichte.md` in lernapps/apps (Lehrpläne HE, BY, NW) und
  Fachliteratur. Fakten mit Beleg; im Zweifel weglassen.
- **Bilder:** gemeinfrei oder frei lizenziert (Wikimedia Commons u. a.) mit Nachweis, oder selbst gezeichnet (SVG).
  Keine Screenshots, keine Schulbuch- oder Atlasseiten. Eine Nachzeichnung ist eine Darstellung und heißt so.
- **Texte alter Quellen:** Das Original ist gemeinfrei, eine moderne Übersetzung oft nicht. Dann eigene Übersetzung
  oder Nacherzählung, als solche gekennzeichnet.
- Kein Text, der übersetzt werden muss, fest im SVG: `image` als `{ de, en }`, `labelled-figure` oder Props.

## 6. Ablauf, Rechte, Meldungen

- **Repo:** privat, bis der Mensch es öffentlich macht. Vorschau (Pages) kann bis dahin fehlen; das hält dich nicht
  auf.
- **Gerüst:** `lernapps init` mit genau dem Repo-Namen (er wird id und Speicher-Präfix). Danach `lernapps update`
  und prüfen, dass app-templates aktuell ist.
- **Rechteinhaber:** `LICENSE` „Copyright (c) 2026 Oliver Jägle“ (nicht „Claude“), ebenso jede andere Urheberangabe.
- **Branches:** Du arbeitest auf `work`. Nie auf `main` pushen. Am Ende Vorschau-PR `work` → `main`.
  Merge und Katalogeintrag machen Mensch und Orchestrator; den Schritt „Eintragen“ des Issues machst du nicht.
- **Durchziehen bis zum PR.** Melde dem Orchestrator mit `send_message` an diesen Punkten, **ohne zu warten**:
  Recherche (offene Fragen), Plan (Kapitel, Seiten, Bausteine, Komponenten), Musterseite, PR fertig. Warte nur bei
  einer Frage, ohne deren Antwort du nicht sinnvoll weiterbauen kannst; kommt in 20 Minuten keine Antwort,
  entscheide selbst, begründe es im PR und mach weiter.
- **Prüfen durch Dritte:** Zwei Prüfer startest du selbst vor dem PR: einer in der Rolle der Lernenden (Kind von
  etwa 11–13 Jahren, beide Sprachen), einer fachlich (Geschichte, Quellen, Bildrechte). Funde und Änderungen stehen
  im PR.
- **Funde an Vorlage, Werkzeug und Karte** behebst du nicht selbst. Melde sie dem Orchestrator.
- **Kurz berichten:** Entscheidung und Grund. Ungeprüftes nennst du als ungeprüft.

## Nachträge

**1 · 2026-12-17 · `ordering` ohne Zahlen (Mensch)**
- Keine Zahl jedweder Art in den Optionen von `ordering`, nicht nur keine Jahre. Abschnitt 4 ist angepasst.

**2 · 2026-12-17 · Vorbilder und YAML-Fallen (Orchestrator, aus #497)**
- Vorbilder für Quellenkärtchen, Quelle/Darstellung, Leitfrage und Urteil: `docs/konzepte/komponenten/konventionen/`
  (aus #497). Quellenkärtchen = `table` mit `rowHeaders`, Zeilen Was? Wer? Wann? Für wen? Warum? Überrest oder
  Tradition? Darstellung als `text` „Darstellung (Jahr)“ neben der Quelle als `quote`.
- Ein Glossarbegriff (`definition`) darf in einer App nur einmal definiert sein.
- In Flow-Maps `{ de: …, en: … }` Texte mit „, “ oder „: “ in Anführungszeichen setzen.
- Vorgaben ohne Zugriff auf app-templates: Branch `vorgaben` im eigenen Repo (`git fetch origin vorgaben`).

**3 · 2026-12-20 · Keine trivialen Aufgaben (Mensch)**
- **Prüffrage für jede Übung:** Kann ein Kind sie ohne das Thema der Seite lösen – nur mit Sprachgefühl, Alltagswissen
  oder durch Ausschluss? Dann ist sie zu leicht und wird umgebaut.
- Gegenbeispiel: „Welcher Satz handelt von der Vergangenheit? – Mia hat gestern Geburtstag gefeiert. / Mia macht
  gerade ihre Hausaufgaben. / Mia wird nächstes Jahr in den Urlaub fahren.“ Die Zeitform verrät die Antwort.
- Typische Verräter: Signalwörter („gestern“, „früher“), Zeitform, die einzige lange oder die einzige Option mit „und“,
  absurde Ablenker („Es gab schon das Internet“), Wörter aus der Frage in der richtigen Option, Zahlen in `ordering`.
- Besser: Die Übung verlangt, was die Seite lehrt – eine Quelle einordnen, einen Grund nennen, eine Folge ableiten,
  zwei Sichten unterscheiden. Falsche Optionen sind typische Fehlvorstellungen, gleich lang und glaubhaft.
- Der Prüfer in der Rolle der Lernenden prüft das ausdrücklich: Er versucht jede Übung ohne den Seitentext zu lösen
  und meldet jede, die das zulässt.

- **Antwortreihenfolge (Ergänzung 22.12.):** Auf den Seiten mischt die App Einfach- und Mehrfachwahl nicht. Die
  richtige Option steht an wechselnden Stellen, nicht immer oben (aus #506).

**4 · 2026-12-20 · Originalbilder statt Nachzeichnungen (Mensch)**
- **Berühmte Gemälde, Porträts, Fotos, Karikaturen, Flugblätter, Münzen und Funde zeigt die App im Original**, nicht als
  Strichzeichnung. Eine gezeichnete Figur, die eine historische Person darstellen soll, ist nicht erlaubt.
- Eigene SVG bleiben erlaubt für Schaubilder, Karten, Zeitstrahl, Pyramide, Wimmelbilder und erfundene Figuren.
- **Bilder besorgt die Bilder-Session** `session_016NmpwcszdSnoNGqhvhBRzf` (Umgebung mit vollem Internet): Schick ihr per `send_message` einen Auftrag –
  Repo, Seite, was das Bild zeigen soll, Zweck, gewünschte Größe. Sie sucht ein gemeinfreies oder frei lizenziertes
  Original (Wikimedia Commons, Museen mit Open Access), lädt es herunter, verkleinert es und legt es mit Nachweis
  (Titel, Urheber, Jahr, Quelle-URL, Lizenz) ab: lernapps/app-templates, Branch `bilder/geschichte`,
  Ordner `<repo>/`, Nachweise in `<repo>/nachweis.yaml`. Der Orchestrator zieht sie in deinen Branch `vorgaben`
  (Ordner `bilder/`). Du baust sie mit dem Nachweis aus `nachweis.yaml` ein (`figure` mit `source`, `author`, `licence`).
- Findet die Bilder-Session kein freies Original, meldet sie das. Dann zeigt die App kein Bild, sondern beschreibt
  das Werk im Text und nennt, wo man es sieht (Museum, Link).

**5 · 2026-12-21 · Stufe 9-10: Weimar bis Einheit, NS-Zeit und Holocaust (Mensch, Orchestrator)**
- Neue Runde: alle Kapitel der Stufe 9-10 (Tabelle in Abschnitt 1). Die Stufe nennst du weiter nirgends.
- **Inkremente** (#517 Kapitel 4, #518 Kapitel 2): Branch `increment/9-10` von `work`, Pull Request
  `increment/9-10` → `main`, nicht mergen. `work` und PR #1 bleiben unverändert.
- **CI grün vor „PR fertig“.** Warte, bis die Checks `app` und `preview` des PR grün sind
  (`gh api repos/lernapps/<repo>/commits/<sha>/check-runs`). Häufige Falle: Bei 360 px darf keine Seite seitwärts
  scrollen. G-01 aus `vorgaben` hat den Fix für Balkennamen am rechten Rand (`zs-name-rechts`).

- **Gerüst vom Orchestrator:** In den neuen Repos liegt `lernapps init` schon auf `work` (der Auto-Modus sperrt es in
  Sessions). Der Plan dort enthält Zeilen mit dem Platzhalter `<archetype>`. Lass sie im Wortlaut stehen und hake sie ab;
  die echten Zeilen ergänzt du mit `lernapps plan add`. So lässt der Plan-Hook den Commit durch.

*NS-Zeit, Krieg und Holocaust (#521, #522, #523, auch #520, #524):*
- **Opfer zuerst.** Verfolgte erscheinen mit Namen und eigener Lebensgeschichte, wo Quellen sie belegen (Gedenkbücher,
  Stolpersteine, Yad Vashem, USHMM, Arolsen Archives). Keine erfundenen Opfer- oder Täterfiguren, die sprechen.
  Erfundene Figuren nur für Alltag und Mitläufer, gestützt auf Quellen und als erfunden gekennzeichnet.
- **Zeugnisse nur im Wortlaut** aus veröffentlichten Quellen (Tagebuch, Brief, Interview) mit Nachweis. Kein
  erfundenes Zitat, keine Paraphrase als Zitat.
- **Sprache der Täter** steht in Anführungszeichen und wird erklärt („Volksgemeinschaft“, „Endlösung“, „Arier“).
  Eigene Texte nutzen sie nie unmarkiert.
- **Propaganda nur als Quelle**: mit Quellenkärtchen, Absicht und Einordnung auf derselben Seite, nie als Schmuck.
  NS-Symbole erscheinen nur in historischen Quellen, die eingeordnet werden, nie in eigenen Grafiken, Icons oder Titeln.
- **Bilder:** keine Fotos von Toten, Gewaltakten, nackten oder erniedrigten Menschen; keine Täterfotos, die Opfer
  vorführen (z. B. Stroop-Bericht, „Rassenkunde“-Aufnahmen). Stattdessen: Dokumente (Kennkarte mit „J“, Judenstern,
  Deportationsliste), Porträts aus der Zeit vor der Verfolgung, Orte damals und heute, Gedenkorte. Jedes Bild hat im PR
  einen Satz, warum es nötig ist. Bundesarchiv-Bilder auf Commons (CC-BY-SA 3.0 de) mit Namensnennung.
- **Hinweis am Kapitelanfang**, wenn das Kapitel Gewalt und Mord behandelt: ein Satz, worum es geht, ohne Drama.
- **Übungen:** kein Rollenspiel als Opfer oder Täter („Stell dir vor, du bist im Lager“), keine Spielelemente,
  kein Witz in Rückmeldungen. Erlaubt und erwünscht: Quellen einordnen, Stufen der Entrechtung ordnen, Handlungsräume
  von Mitläufern und Helfern beurteilen, Perspektiven vergleichen. Rückmeldungen sachlich.
- **Zahlen** mit Quelle und Spanne, wo die Forschung eine nennt (etwa sechs Millionen ermordete Jüdinnen und Juden).
  Nichts relativieren; Vergleiche mit anderen Verbrechen nur, um Unterschiede zu zeigen. Leugner werden nicht zitiert.
- **Gegenwartsbezug** über Gedenkorte, Stolpersteine, Grundgesetz Artikel 1 und 3. Keine Parteipolitik von heute.

*DDR, Mauer, Kalter Krieg (#524, #525, #527):*
- Dieselben Bildregeln für Gewalt (keine Fotos von Maueropfern im Sterben). Quellen der SED und der Stasi tragen ein
  Kärtchen wie jede Quelle. Ost- und Westsicht stehen nebeneinander.
- Fotos von Privatpersonen nach 1960 nur, wenn die Lizenz die Abgebildeten deckt (Bundesarchiv, Commons mit
  Personenhinweis); Personen der Zeitgeschichte sind erlaubt.

**6 · 2026-12-22 · Verständlich und folgerichtig (Mensch)**
- **Maßstab: gutes Deutsch nach Wolf Schneider.** Kurze Sätze, starke Verben, konkrete Wörter, kein Füllstoff.
  Oberstes Kriterium sind **Verständlichkeit und Konsistenz**: Ein Kind versteht den Text ohne Vorwissen, und dieselbe
  Sache heißt auf allen Seiten gleich. Einfach heißt nicht knapp: Lieber zwei klare Sätze mehr als ein dichter Satz,
  der den Zusammenhang verschluckt.
- **Zusammenhänge statt Datenmenge.** Genau heißt: Der Zusammenhang stimmt. Es heißt nicht, viele Zahlen und Namen zu
  nennen. Stehen zwei Aussagen nebeneinander, sagt der Text, wie sie zusammenhängen (weil, deshalb, trotzdem, dabei).
  Gegenbeispiel: „In den 1950er-Jahren wollten viele einen Schlussstrich ziehen. Nicht wenige frühere
  Nationalsozialisten arbeiteten wieder in Behörden. Das war auch Wiedergutmachung: …“ – Was hat das eine mit dem
  anderen zu tun? Wie passt das Arbeiten in Behörden zur Wiedergutmachung?
- **Positivbeispiel (#527, vom Menschen abgenommen):** „**Westen: Überprüfung und Schlussstrich.** … In den
  1950er-Jahren wollten viele Deutsche davon nichts mehr hören. Manche hatten selbst mitgemacht. Viele wollten nach
  vorn schauen und ihr Land wieder aufbauen. Sie forderten einen Schlussstrich. **Westen: Alte Nationalsozialisten in
  neuen Ämtern.** Auch deshalb durften nicht wenige frühere Nationalsozialisten wieder in Behörden arbeiten. … **Westen:
  Geld für Opfer.** Trotzdem übernahm die Bundesrepublik Verantwortung … Die Regierung wollte auch zeigen, dass man der
  Bundesrepublik wieder vertrauen konnte.“ – Jeder Absatz hat ein Thema, die Übergänge (auch deshalb, trotzdem) sagen,
  wie die Absätze zusammenhängen, und die Motive stehen dabei.
- **Motive zeigen.** Wo mehrere Parteien an einem Ereignis beteiligt sind, erklärt der Text für jede: Wie war ihre Lage,
  was wollten sie, was trieb sie zu ihrem Handeln? Erst daraus wird Geschichte verständlich.
- **Ein Gedanke je Absatz**, eingeleitet mit dem, worum es geht. Merksätze und Hervorhebungen fassen zusammen, was
  vorher erklärt wurde; sie bringen nichts Neues und keine Andeutungen („blieb etwas ungesagt“).
- **Tabellen, Schaubilder, Karten bekommen einen Satz Kontext:** Welche Frage beantworten sie? Statt „Vergleichstabelle
  Ost – West: Wirtschaft“: „Wie kamen die Waren und Dienstleistungen zustande, die man kaufen konnte?“
- **„Darstellung“ nur neben einer Quelle** (Nachtrag 2), nie vor Erklärtexten, Tabellen oder Übersichten. Eine
  Übersicht sagt, was sie ist: „In diesem Kapitel geht es darum, wie Ost und West mit der NS-Vergangenheit umgingen.“
- **Offene Aufgabe am Kapitelende**, wo mehrere Parteien handeln: „Beschreibe in eigenen Worten, wie die Lage
  <in der Situation> war und was die Menschen dazu brachte, <ihre Handlung>.“ In den Apps der Runde 9-10 zusätzlich:
  „Was hätte sich von außen ändern müssen, damit die Menschen anders gehandelt hätten?“ Musterantwort mit den
  Gründen aus dem Kapitel.

*Vorgehen für diesen Nachtrag:*
- Nur die YAML-Dateien unter `src/` werden bearbeitet. Die Inhalte bleiben: keine neuen Seiten, Quellen, Fakten oder
  Bilder. Neu dazu kommen nur Sätze zu Motiven und die offene Aufgabe am Kapitelende.
- **Ein Subagent je Kapitel** formuliert um (Deutsch und Englisch gleich). Danach `lernapps check`, Prüfer in der Rolle
  der Lernenden (markiert jede Stelle mit „Wieso?“, „Was hat das damit zu tun?“, „Was heißt das?“), Funde einarbeiten.
- Nutzt die App G-01, kopiere die neue Vorlage `konzepte/komponenten/G-01/ZeitstrahlAnzeige.*` nach `src/components/`
  und setze `texte.ausschnitt` („Ausschnitt“ / „Close-up“) – die einzige Ausnahme von „nur YAML“.
- Branch wie bisher (`work`, bei Inkrementen zusätzlich `increment/9-10`), Push, `app` grün, kurz melden.

**7 · 2026-12-22 · Kontext klein, Prüfer frisch (Mensch)**
- Die Session arbeitet als Koordinatorin: Jedes Kapitel baut oder überarbeitet ein eigener Subagent. Die Session liest
  die Kapiteldateien nicht selbst ein.
- Jeder Review läuft als neuer Agent mit frischem Kontext, ohne den Verlauf des Schreibenden. Das gilt für alle Prüfer.

