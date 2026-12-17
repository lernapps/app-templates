# Gemeinsame Konzepte der Geschichte-Explainer

> **Branch `konzepte/geschichte`. Wird nie gemergt.** Der Pflicht-Check `check` schlägt hier absichtlich immer fehl,
> damit der Branch nicht aus Versehen auf `main` kommt. Er dient als Ablage, die alle Sessions lesen können.
> Vorbild: Branch `konzepte/deutsch`.

Die Geschichte-Explainer (Überblick [lernapps/apps#546](https://github.com/lernapps/apps/issues/546)) teilen Werkzeuge:
Zeitstrahl, Quellenkärtchen, Karten, Schaubilder, Stimmen. Eine App kann keinen Code aus einer anderen App laden.
Deshalb braucht jedes Werkzeug eine Beschreibung, nach der jede App es gleich baut. Diese Beschreibungen stehen hier.

**Stand: Entwurf.** Die Mockups liegen zur Abstimmung vor. Die Beschreibungen `G-xx-….md` folgen, wenn die Mockups
bestätigt sind.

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

## Für alle Werkzeuge des Fachs

- **Epochenfarben** mit Farbe und Muster, gleich in Zeitstrahl, Karte und Kärtchen: Urgeschichte braun (Punkte),
  Antike blau (senkrechte Linien), Mittelalter grün (schräge Linien), Neuzeit orange (flach). Werte in
  `mockups/mockup.css`.
- **Quelle und Darstellung sehen verschieden aus:** Quelle gelb mit durchgezogenem Rand, Darstellung grau gestrichelt.
- **Erfunden oder echt:** Jede Figur trägt eine Marke. Erfundene Figuren stützen sich auf Quellen; echte Menschen
  sprechen nur mit Worten aus Quellen.
- **Jedes Bild hat seinen Inhalt auch als Text** (Liste der Pfeile, Stände der Karte, Punkte der Kurve).

## Konzepte

| Kennung | Konzept | baut zuerst | nutzen | Mockup |
|---|---|---|---|---|
| G-01 | Zeitstrahl | #497 | alle | [Mockup](mockups/G-01-zeitstrahl.html) |
| G-02 | Quellenlupe und Quellenkärtchen | #497 | alle | [Mockup](mockups/G-02-quellenlupe.html) |
| G-03 | Karte im Wandel | #503 | #506–#508, #511–#513, #515, #517–#519, #522, #524, #525, #527 | [Mockup](mockups/G-03-karte.html) |
| G-04 | Schaubild: Wer bestimmt? | #503 | #506, #514, #515, #517, #520, #521, #524 | [Mockup](mockups/G-04-schaubild.html) |
| G-05 | Gesellschaftspyramide | #501 | #510, #515 | [Mockup](mockups/G-05-pyramide.html) |
| G-06 | Verlaufskurve | #515 | #520, #525 | [Mockup](mockups/G-06-verlaufskurve.html) |
| G-07 | Stimmen: Wer sieht es wie? | #503 | 16 Explainer | [Mockup](mockups/G-07-stimmen.html) |
| G-08 | Leitfrage und Urteil | #497 | alle | [Mockup](mockups/G-08-leitfrage.html) |

**Kein eigenes Konzept:** Vergleichstabellen (#499 Alt- und Jungsteinzeit, #506 Herrschaftsformen, #527 Ost und West)
nutzen `table` und `matching` der Runtime.

## Mockups ansehen

Statische HTML-Seiten mit [`mockups/mockup.css`](mockups/mockup.css) und [`mockups/mockup.js`](mockups/mockup.js), in den
Farben der Runtime. Lokal: Branch auschecken und `docs/konzepte/mockups/index.html` im Browser öffnen. Sie zeigen
Aussehen und Bedienung, nicht die fertige Logik. Karten-Geometrie und Bilder sind Platzhalter.

## Spiegel der Epic-Texte

`epic/546-ueberblick.md` und `epic/issues/<n>.md` sind Kopien aus lernapps/apps für Sessions, die lernapps/apps nicht
lesen können. Maßgeblich ist GitHub.
