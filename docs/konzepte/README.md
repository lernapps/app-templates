# Gemeinsame Komponenten der Chemie-Explainer

> **Branch `konzepte/chemie`. Wird nie gemergt.** Der Pflicht-Check `check` schlägt hier absichtlich immer fehl, damit
> der Branch nicht aus Versehen auf `main` kommt. Vorbilder: `konzepte/deutsch`, `konzepte/geschichte`.

Die zehn Chemie-Explainer (Überblick [lernapps/apps#428](https://github.com/lernapps/apps/issues/428)) zeigen dieselben
Bilder: Teilchen, Versuche, Periodensystem. Eine App kann keinen Code aus einer anderen App laden. Deshalb steht hier, wie
jede gemeinsame Komponente aussieht und was sie tut. Jede App baut oder kopiert sie genau so.

**Stand: abgenommen (Mensch, 2026-12-23).** Die Mockups gelten samt den Vorschlägen zu ihren offenen Punkten. Die Regeln des Epics stehen in [`epic/regeln.md`](epic/regeln.md).

## Regeln

1. **Die Beschreibung hier ist verbindlich**. Bei Widerspruch gilt sie vor dem Issue.
2. **Wer zuerst baut, steht in der Tabelle.** Er baut nur, was seine Seiten brauchen, und meldet dem Orchestrator Repo, Pfad
   und Commit. Bewährt sich die Komponente dort, wird sie Kopiervorlage in `komponenten/`.
3. **C-01, C-02 und C-03 kopieren alle anderen.** Bei C-04 bis C-06 ist nur das Bild verbindlich, nicht der Code: Die zweite
   App entscheidet selbst, ob sie kopiert. Wer kopiert, übernimmt die Dateien und nennen die Herkunft im Dateikopf. Erweitern ist erlaubt, den Kern umbauen nicht.
4. **Erweiterungen melden.** Der Orchestrator trägt sie hier ein.
5. **Ändern geht nur hier.** Der Orchestrator meldet jede Änderung einmal an alle laufenden Sessions.

## Grundsatz: Komponenten zeigen, Blöcke üben

Die Komponenten zeigen nur (`<Name>Anzeige.vue`, kein `answer`). Geübt wird mit den Blöcken der Plattform: `single-choice`,
`multiple-choice`, `true-false`, `number`, `ordering`, `matching`, `generated`. Eine Übung kann keine Komponente als
Material zeigen. Sie bringt ihr Bild als `figure` mit. Ausnahme: Übungskomponenten, die `anorganische-chemie` schon hat
(`AtomBuilder`, `ElementFinder`), bleiben.

## Komponenten

| Kennung | Komponente | baut zuerst | nutzen | Mockup |
|---|---|---|---|---|
| [C-01](C-01-teilchen-lupe.md) | `TeilchenAnzeige` | #418 | #419, #420, #422, #424, #426 | [ansehen](mockups/C-01-teilchen-lupe.html) |
| [C-02](C-02-versuch.md) | `VersuchAnzeige` | #418 | #419, #420, #422, #424, #425, #426, #427 | [ansehen](mockups/C-02-versuch.html) |
| [C-03](C-03-periodensystem.md) | `PeriodensystemAnzeige` | #420 | #421, #422, #425 | [ansehen](mockups/C-03-periodensystem.html) |
| [C-04](C-04-atom-bilanz.md) | `AtomBilanzAnzeige` | #421 | #425 | [ansehen](mockups/C-04-atom-bilanz.html) |
| [C-05](C-05-ph-skala.md) | `PhSkalaAnzeige` | #424 | #426 | [ansehen](mockups/C-05-ph-skala.html) |
| [C-06](C-06-uebergabe.md) | `UebergabeAnzeige` | #425 | #426 | [ansehen](mockups/C-06-uebergabe.html) |

**Nicht gemeinsam**, jede App baut ihr Bild selbst: Energiediagramm (#427), Bindungsbaukasten (#422), Molekülbaukasten
(#423), Atom-Lupe mit Schalen und Energiestufen (#420; braucht #422 sie, kopiert es sie von dort).

## Konventionen ohne eigene Komponente

| Was | Block | So sieht es aus |
|---|---|---|
| **Die drei Ebenen** | Marke über jedem Bild | **Stoff** grün, **Teilchen** blau, **Formel** violett, immer mit dem Wort |
| **Stoff-Steckbrief** | `table` mit `rowHeaders` | Zeilen in fester Folge: Aussehen · Zustand bei 20 °C · Leitet Strom? · Löst sich in Wasser? · Schmelztemperatur · Siedetemperatur · Dichte · Gefahr. Eine Zeile erscheint erst, wenn die Seite sie eingeführt hat |
| **Vorher-Nachher-Tafel** (#419, #425) | `table`, darunter die Wortgleichung | Spalten: Ausgangsstoffe links, Produkte rechts. Zeilen: Name, Aussehen, eine Eigenschaft, die sich geändert hat |
| **Wortgleichung** | `text` | „Kupfer + Schwefel → Kupfersulfid“. Der Pfeil heißt „reagieren zu“ |
| **Reaktionsgleichung** | `formula` mit `\ce{…}` | Zustände (s), (l), (g), (aq) nur, wo die Seite sie erklärt |
| **Sicherheit** | Teil von C-02, sonst `figure` | Schutzbrille und Piktogramme aus `daten/piktogramme/`, immer mit Wort |
| **Beobachtung und Deutung** | zwei Abschnitte | „Das siehst du“ nennt nur Sichtbares. „So erklärst du es“ folgt danach |

## Daten

| Datei | Inhalt | Quelle |
|---|---|---|
| [`daten/elemente.yaml`](daten/elemente.yaml) | 118 Elemente: Name, Gruppe, Periode, Atommasse, Elektronegativität, Art | CIAAW, Pauling-Tabelle der Wikipedia, Wikidata |
| [`daten/elementfarben.yaml`](daten/elementfarben.yaml) | Farbe, Schriftfarbe und Größe von 20 Atomkugeln | eigene Festlegung |
| [`daten/stoffe.yaml`](daten/stoffe.yaml) | 33 Stoffe mit Kenneigenschaften und Gefahren | Wikipedia; die Leitfähigkeit ist noch nicht belegt |
| [`daten/piktogramme/`](daten/piktogramme/nachweis.yaml) | GHS01 bis GHS09, Schutzbrille, Schutzhandschuhe | Wikimedia Commons, gemeinfrei |

Kopiere nach `src/data/` nur die Einträge, die deine App zeigt. Die Runtime erwartet Textwerte je Sprache; wo ein Feld
(`formel`, `hinweis`, `leitet`, `ghs`) keine Sprachen hat, ergänzt du sie oder lässt es weg.

## Mockups ansehen

Branch auschecken und `docs/konzepte/mockups/index.html` im Browser öffnen. Die Mockups zeigen Aussehen und Bedienung.
Sie sind keine fertige Komponente.

## Spiegel der Issues

`epic/428-ueberblick.md` und `epic/issues/<n>.md` sind Kopien für Sessions, die lernapps/apps nicht lesen können.
Maßgeblich ist GitHub.
