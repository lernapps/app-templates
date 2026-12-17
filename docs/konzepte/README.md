# Gemeinsame Konzepte der Geschichte-Explainer

> **Branch `konzepte/geschichte`. Wird nie gemergt.** Der Pflicht-Check `check` schlägt hier absichtlich immer fehl,
> damit der Branch nicht aus Versehen auf `main` kommt. Er dient als Ablage, die alle Sessions lesen können.
> Vorbild: Branch `konzepte/deutsch`.

Die Geschichte-Explainer (Überblick [lernapps/apps#546](https://github.com/lernapps/apps/issues/546)) teilen Werkzeuge:
Zeitstrahl, Karten, Schaubilder, Kurven. Eine App kann keinen Code aus einer anderen App laden.
Deshalb braucht jede gemeinsame Komponente eine Beschreibung, nach der jede App es gleich baut. Diese Beschreibungen stehen hier.

**Stand: verbindlich (2026-12-17, vom Menschen bestätigt).** Die gemeinsamen Regeln des Epics stehen in [`epic/regeln.md`](epic/regeln.md).

## Regeln

1. **Die Beschreibung hier ist verbindlich.** Sie legt fest, wie das Werkzeug aussieht, was das Kind tut, was als
   Antwort zählt und was die Rückmeldung sagt. Die Explainer-Issues verweisen hierher.
2. **Wer es zuerst braucht, baut es** und meldet es dem Orchestrator. Ab dann ist diese App die Vorlage.
3. **Alle anderen kopieren** die Dateien von dort, mit Herkunft (Repo und Pfad) im Dateikopf. Erweitern ist erlaubt
   (Modi, Felder, Formen), den Kern umbauen nicht.
4. **Erweiterungen werden gemeldet.** Der Orchestrator trägt hier ein, wo sie zuerst gebaut sind.
5. **Ändern geht nur hier.** Der Orchestrator meldet jede Änderung allen laufenden Sessions.

Dazu gelten die Regeln zu Dateien, Anzeige-Komponenten, Auswahl ohne „✓“, `reason` ohne Lösung und Zurücksetzen beim
neuen Seed aus `konzepte/deutsch` (`docs/konzepte/README.md`, Abschnitt „Dateien und Daten“) unverändert.

## Grundsatz: Komponente nur für eine besondere Darbietung

Eine eigene Komponente gibt es nur, wo die Plattform die Darbietung nicht kann. Diese Komponenten **zeigen nur**
(`<Name>Anzeige.vue`, keine Modi, keine eigene Prüfung). Geübt wird immer mit den Blöcken der Plattform:
`single-choice`, `multiple-choice`, `true-false`, `number`, `ordering`, `matching`. Material einer Übung sind
`text`, `figure`, `labelled-figure`, `table`, `quote` und `code`.

**Reihenfolge (`ordering`):** Keine Zahl in den Optionen – kein Jahr, keine Menge, keine Nummer („Gründung Roms“,
nicht „Gründung Roms (753 v. Chr.)“). Zahlen stehen in Rückmeldung und Lösung. (Hinweis für den Block
in app-templates: Auftrag an eine eigene Session, 2026-12-17.)

## Komponenten

| Kennung | Komponente | Beschreibung | baut zuerst | nutzen | Mockup |
|---|---|---|---|---|---|
| G-01 | `ZeitstrahlAnzeige` | [G-01-zeitstrahl.md](G-01-zeitstrahl.md) | #497 | alle | [Mockup](mockups/G-01-zeitstrahl.html) |
| G-02 | `KarteAnzeige` | [G-02-karte.md](G-02-karte.md) | #503 | #506–#508, #511–#513, #515, #517–#519, #522, #524, #525, #527 | [Mockup](mockups/G-02-karte.html) |
| G-03 | `SchaubildAnzeige` | [G-03-schaubild.md](G-03-schaubild.md) | #503 | #506, #514, #515, #517, #520, #521, #524 | [Mockup](mockups/G-03-schaubild.html) |
| G-04 | `VerlaufskurveAnzeige` | [G-04-verlaufskurve.md](G-04-verlaufskurve.md) | #515 | #520, #525 | [Mockup](mockups/G-04-verlaufskurve.html) |

## Konventionen ohne eigene Komponente

| Was | Block | So sieht es aus |
|---|---|---|
| **Quelle (Text)** | `quote` mit `origin` (Autor, Werk, Jahr) und Nachweis | Zitat, darunter Herkunft und Lizenz |
| **Quelle (Bild, Gegenstand)** | `figure` mit Bildunterschrift und Nachweis | Bild, darunter „Was, wer, wann“ |
| **Quellenkärtchen** | `table` mit zwei Spalten: Was? Wer? Wann? Für wen? Warum? Überrest oder Tradition? | gleich in allen Explainern, Reihenfolge der Zeilen fest |
| **Quelle oder Darstellung** | Darstellung als `text` mit „Darstellung:“ und Jahr; Quelle als `quote`/`figure` | Unterschied steht im Text, nicht nur in der Farbe |
| **Gesellschaftspyramide** (#501, #510, #515) | `labelled-figure` mit gemeinsamer SVG-Vorlage aus #501 (`komponenten/pyramide/`) | Stufen von oben (wenige) nach unten (viele), Beschriftung übersetzbar |
| **Stimmen und Perspektiven** | `text` mit Zeilen „**Name** (Rolle, erfunden): …“, Leerzeile dazwischen; Zuordnen mit `matching` | jede Figur mit Marke „erfunden“ oder „echt“ |
| **Leitfrage und Urteil** | `text` am Kapitelanfang („Leitfrage: …“) und am Ende; Belege mit `multiple-choice`, Urteilsart mit `single-choice` | dieselbe Frage am Anfang und am Ende |
| **Vergleichstabelle** (#499, #506, #527) | `table`; Einsortieren mit `matching` | |

## Für alle Darbietungen des Fachs

- **Epochenfarben** mit Farbe und Muster, gleich in Zeitstrahl und Karte: Urgeschichte braun (Punkte), Antike blau
  (senkrechte Linien), Mittelalter grün (schräge Linien), Neuzeit orange (flach). Werte in `mockups/mockup.css`.
- **Erfunden oder echt:** Erfundene Figuren stützen sich auf Quellen; echte Menschen sprechen nur mit Worten aus Quellen.
- **Jedes Bild hat seinen Inhalt auch als Text** (Liste der Pfeile, Stände der Karte, Punkte der Kurve).

## Mockups ansehen

Statische HTML-Seiten mit [`mockups/mockup.css`](mockups/mockup.css) und [`mockups/mockup.js`](mockups/mockup.js), in den
Farben der Runtime. Lokal: Branch auschecken und `docs/konzepte/mockups/index.html` im Browser öffnen. Sie zeigen
Aussehen und Bedienung, nicht die fertige Logik. Karten-Geometrie und Bilder sind Platzhalter.

## Spiegel der Epic-Texte

`epic/546-ueberblick.md` und `epic/issues/<n>.md` sind Kopien aus lernapps/apps für Sessions, die lernapps/apps nicht
lesen können. Maßgeblich ist GitHub.
