# Gemeinsame Konzepte der Deutsch-Explainer

> **Branch `konzepte/deutsch`. Wird nie gemergt.** Der Pflicht-Check `check` schlägt hier absichtlich immer fehl, damit
> der Branch nicht aus Versehen auf `main` kommt. Er dient als Ablage, die alle Sessions lesen können.

Die Deutsch-Explainer (Überblick [lernapps/apps#488](https://github.com/lernapps/apps/issues/488)) teilen Werkzeuge:
Satzglied-Karten, Zeitstrahl, Checklisten, Figurenkarten und andere. Eine App kann keinen Code aus einer anderen App
laden. Deshalb braucht jedes Werkzeug eine Beschreibung, nach der jede App es gleich baut. Diese Beschreibungen stehen
hier, an einer Stelle.

## Regeln

1. **Die Beschreibung hier ist verbindlich.** Sie legt fest, wie das Werkzeug aussieht, was das Kind tut, was die
   Aufgabe ist, was als Antwort zählt und was die Rückmeldung sagt. Die Explainer-Issues verweisen hierher und sagen
   nur, wie sie das Werkzeug einsetzen.
2. **Wer es zuerst braucht, baut es.** Die erste App, die ein Werkzeug braucht, baut es nach der Beschreibung und
   meldet es dem Orchestrator. Ab dann ist sie die Vorlage.
3. **Alle anderen kopieren.** Spätere Apps übernehmen die Dateien von der App, die es zuerst gebaut hat. Im Kopf jeder
   Datei steht die Herkunft (Repo und Pfad). Sie dürfen erweitern, also neue Modi, Felder oder Baupläne ergänzen. Den
   Kern bauen sie nicht um.
4. **Erweiterungen werden gemeldet.** Ergänzt eine App einen Modus, ein Feld oder einen Bauplan, meldet sie es dem
   Orchestrator. Er trägt in der Beschreibung ein, in welchem Repo die Erweiterung zuerst gebaut ist. Wer später kopiert,
   nimmt die vollständigste dort genannte Fassung.
5. **Ändern geht nur hier.** Braucht ein Werkzeug eine Änderung am Kern, ändert man zuerst die Beschreibung hier. Der
   Orchestrator meldet die Änderung allen laufenden Sessions. Die Apps ziehen nach.
6. **Ausnahme: Komponenten der Plattform.** K-16 (annotierter Text) liegt in `@lernapps/app-templates` selbst und wird
   nie kopiert. Die App wickelt die Komponente in eine dünne eigene Komponente.

## Dateien und Daten

- In `src/components/` stehen nur `<Name>.vue`, `<Name>.ts` und `<Name>.test.ts`, in PascalCase.
- **Daten ohne Logik** (Steckbriefe, Geschichten, Schreibformen, Streitfragen, Wortlisten) stehen in
  `src/data/<name>.yaml` und gehen als Props in die Komponente. Wo eine Beschreibung ein Datenmodul `<Name>.ts` nennt,
  ist das gleichwertig mit einer YAML-Datei. Ein Modul mit Logik (zum Beispiel der Satzbaukasten) bleibt `.ts`.
- **Anzeige ist eine eigene Komponente.** Eine Komponente, die `answer` meldet, behandelt der Explainer immer als Übung
  (mit „Prüfen“ und Beispielen). Eine reine Anzeige (Steckbrief, Treppe, Fahrplan zum Ansehen) ist deshalb eine eigene
  Komponente `<Name>Anzeige.vue` mit denselben Daten, kein Modus `anzeigen`.
- **Auswahl nie mit „✓“ markieren.** Kinder lesen ein Häkchen vor „Prüfen“ als „richtig“. Gewählt heißt: Rahmen oder
  „➜“.
- **`reason` verrät die Lösung nicht** (Regel `quiz-feedback-explains`). Es nennt Probe, Signal oder Frage und was an
  der Wahl nicht passt. Die Lösung zeigt „Lösung zeigen“ (`solution`).
- **Zurücksetzen nur beim neuen Seed.** Eine Komponente setzt die Eingabe des Kindes nur zurück, wenn sich `seed`
  ändert: `watch(() => props.seed, …)`, nie `watch(task, …)`. `task` wird bei jedem neuen Prop-Objekt neu berechnet,
  auch beim „Prüfen“, und löscht sonst die Antwort. `generate` liest kein `checked`. (Gefunden in E04, 2026-12-14.)
- **Erst das Modell, dann die Karten** (Rückmeldung des Menschen, 2026-12-14). Wo Kinder Karten auf ein Modell legen
  (Steckbrief, Figurenkarte, Treppe, Kurve, Fahrplan, Regal, Strahl), steht das Modell oben und die Karten darunter. Bei
  der Handlungstreppe kommt die Lehre zuletzt.
- **Geschichten stehen auf der Seite.** Fragen zu einer Geschichte bringen ihren Text mit (Zitat-Block mit Quelle) oder
  beziehen sich auf einen Text auf derselben Seite.
- **Die Aufgabe trägt ihre Lösung.** `check(task, answer)` bekommt keine Props. Was `check` zum Urteilen braucht (zum
  Beispiel `richtig` je Karte), legt `generate` in die Aufgabe.
- **Texte für Kinder kommen über Props,** auch die Meldungen von `reason` als Vorlagen mit Platzhaltern.

## Konzepte

| Kennung | Konzept | Beschreibung | Mockup |
|---|---|---|---|
| K-01 | Schreibfahrplan | [K-01-schreibfahrplan.md](K-01-schreibfahrplan.md) | [Mockup](mockups/K-01-schreibfahrplan.html) |
| K-02 | Wachsende Checkliste | [K-02-checkliste.md](K-02-checkliste.md) | [Mockup](mockups/K-02-checkliste.html) |
| K-03 | Proben | [K-03-proben.md](K-03-proben.md) | [Mockup](mockups/K-03-proben.html) |
| K-04 | Satzglied-Karten und Feldermodell | [K-04-satzkarten.md](K-04-satzkarten.md) | [Mockup](mockups/K-04-satzkarten.html) |
| K-05 | Figurenkarte und Handlungstreppe | [K-05-figurenkarte.md](K-05-figurenkarte.md) | [Mockup](mockups/K-05-figurenkarte.html) |
| K-06 | Gattungs-Steckbrief | [K-06-steckbrief.md](K-06-steckbrief.md) | [Mockup](mockups/K-06-steckbrief.html) |
| K-07 | Erzählkurve | [K-07-erzaehlkurve.md](K-07-erzaehlkurve.md) | [Mockup](mockups/K-07-erzaehlkurve.html) |
| K-08 | Erzähler-Kamera | [K-08-erzaehlerkamera.md](K-08-erzaehlerkamera.md) | [Mockup](mockups/K-08-erzaehlerkamera.html) |
| K-09 | Deutungstreppe | [K-09-deutungstreppe.md](K-09-deutungstreppe.md) | [Mockup](mockups/K-09-deutungstreppe.html) |
| K-10 | Argumentationsbaukasten | [K-10-argumentbaukasten.md](K-10-argumentbaukasten.md) | [Mockup](mockups/K-10-argumentbaukasten.html) |
| K-11 | Quellen-Check | [K-11-quellencheck.md](K-11-quellencheck.md) | [Mockup](mockups/K-11-quellencheck.html) |
| K-12 | Zeitstrahl | [K-12-zeitstrahl.md](K-12-zeitstrahl.md) | [Mockup](mockups/K-12-zeitstrahl.html) |
| K-13 | Regler zwischen zwei Polen | [K-13-regler.md](K-13-regler.md) | [Mockup](mockups/K-13-regler.html) |
| K-14 | Wortnetz | [K-14-wortnetz.md](K-14-wortnetz.md) | [Mockup](mockups/K-14-wortnetz.html) |
| K-15 | Satzbaukasten (Modul ohne Oberfläche) | [K-15-satzbaukasten.md](K-15-satzbaukasten.md) | [Mockup](mockups/K-15-satzbaukasten.html) |
| K-16 | Annotierter Text (Plattform) | [K-16-annotierter-text.md](K-16-annotierter-text.md) | [Mockup](mockups/K-16-annotierter-text.html) |

## Mockups ansehen

Die Mockups sind statische HTML-Seiten mit dem gemeinsamen Stylesheet [`mockups/mockup.css`](mockups/mockup.css),
in den Farben der Runtime. Lokal: Branch auschecken und `docs/konzepte/mockups/index.html` im Browser öffnen. Sie
zeigen Aussehen und Bedienung, nicht die fertige Logik.
