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
