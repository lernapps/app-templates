# Gemeinsame Regeln für alle Sessions des Epics Chemie (lernapps/apps#428)

> **Stand: Vorschlag, 2026-12-23.** Gilt für jede Session eines Explainers, sobald der Mensch die Mockups abgenommen hat.
> Nachträge stehen unten mit Datum; der Orchestrator meldet jeden einmal an alle. Bei Widerspruch gilt diese Liste vor dem
> Issue. Vieles stammt aus den Epics Geschichte und Physik, damit wir deren Fehler nicht wiederholen.

## 1. Zuschnitt

Ein Issue, ein Repo, eine Session. Erst die Kapitel der Stufe 7-8, dann die Stufe 9-10 als Inkrement im selben Repo.
Die Reihenfolge folgt den `requires` der Lernlandkarte.

| Issue | Repo | 7-8, Schritt | 9-10, Schritt | baut zuerst |
|---|---|---|---|---|
| #418 | `chemie-stoffe` (neu*) | 1 | – | |
| #419 | `chemie-reaktionen` (vorhanden) | 2 | 1 | Vorher-Nachher-Tafel |
| #420 | `anorganische-chemie` (vorhanden) | 3 | 1 | C-03 |
| #427 | `chemie-energie` (neu*) | 3 | 4 | |
| #421 | `chemie-gleichungen` (neu*) | 4 | 2 | C-04 |
| #422 | `chemie-bindung` (neu*) | 4 | 2 | |
| #425 | `chemie-redox` (neu*) | 5 | 3 | C-06 |
| #424 | `chemie-ph-wert` (neu*) | – | 1 | C-05 |
| #423 | `chemie-kohlenstoff` (neu*) | – | 3 | |
| #426 | `chemie-loesungen` (neu*) | – | 3 | |

\* Name ist ein Vorschlag. Das Repo gibt es noch nicht.

- Was ein Kapitel aus einem anderen Explainer braucht, wiederholt es kompakt auf einer Wiederholung (`recap`).
- **Ändere die Lernlandkarte nicht.** Funde meldest du dem Orchestrator.

### Die vorhandenen Apps (Mensch, 2026-12-23)

- `anorganische-chemie` wird #420. Titel und Beschreibung ändern sich, die Adresse bleibt. Drei Seiten gehen an #418:
  `stoffe/reinstoffe-gemische`, `stoffe/stoffeigenschaften`, `teilchen/teilchenmodell`.
- `chemie-reaktionen` wird #419. `reaktionen/reaktionsgleichungen` geht an #421.
- **Eine Seite verschwindet erst aus der alten App, wenn ihr neuer Explainer online ist.** Bis dahin steht sie in beiden.
- IDs von Seiten und Übungen, die bleiben, ändern sich nicht: Links und Fortschritt der Lernenden hängen daran.
- Die alten Seiten sind Rohstoff, keine Vorgabe. Sie müssen dieselben Regeln erfüllen wie neue.

## 2. Sprache und Texte

- **Deutsch und Englisch.** Deutsch ist die Ausgangssprache, Englisch die vollständige Übersetzung. „du“ und „you“.
- Maßstab ist Verständlichkeit: kurze Sätze, starke Verben, ein Gedanke je Absatz. Der Text sagt, wie Aussagen
  zusammenhängen (weil, deshalb, trotzdem).
- **Keine Klassenstufe** in Titel, Beschreibung, Texten, Katalog, Repo oder README. Beim Ausbau der alten Apps fällt „Klasse
  7 und 8“ aus der Einleitung.
- Fachwörter beim ersten Vorkommen auf jeder Seite kurz erklären und einmal ins Glossar.

### Schreibweisen

| So | Nicht so |
|---|---|
| Iod, Oxid, Cobalt, Bismut, Calcium | Jod, Oxyd, Kobalt, Wismut, Kalzium |
| Kochsalz (Natriumchlorid) beim ersten Mal, danach ein Name | Namen auf einer Seite wechseln |
| alkalisch (Lösung), Base (Teilchen) | basische Lösung |
| Oxonium-Ion H₃O⁺, Hydroxid-Ion OH⁻ | Hydronium-Ion, H⁺ als Teilchen in Wasser |
| Ausgangsstoffe, Produkte | Edukte (nur als Glossarwort) |
| Schmelztemperatur, Siedetemperatur | Schmelzpunkt, Siedepunkt |
| Konzentration c in mol/L, molare Masse M in g/mol, Atommasse in u | Molarität, Molgewicht |
| „Wasser“ für den Stoff, „Wasser-Molekül“ für das Teilchen | „ein Wasser“ |

## 3. Prinzipien des Fachs

- **Beobachten vor Erklären.** Jedes Kapitel beginnt mit einem Versuch (C-02). Erst danach kommt das Modell.
- **Drei Ebenen.** Jedes Bild trägt die Marke Stoff, Teilchen oder Formel. Der Text wechselt die Ebene nie stillschweigend:
  „Kupfer ist rot“ gilt für den Stoff, nicht für das Atom.
- **Modelle wachsen.** Ein neues Modell beginnt mit einem Befund, den das alte nicht erklärt.
- **Fehlvorstellungen sind die Ablenker:** Teilchen wachsen beim Erwärmen, zwischen ihnen ist Luft, beim Verbrennen
  verschwindet Stoff, Salz verschwindet beim Lösen, Bindungen brechen setzt Energie frei.

## 4. Komponenten und Übungen

- Gemeinsam sind nur C-01 bis C-06 (`docs/konzepte/README.md`). Steckbrief, Tafel und Gleichungen sind Blöcke der Plattform.
- Jede Komponente bekommt beim ersten Einsatz eine kleine Geschichte, dann: Das siehst du, das bedienst du.
- Nichts Ungenutztes: keine Legende, kein Regler, den die Seite nicht braucht.
- **Keine trivialen Aufgaben.** Kann man sie ohne die Seite lösen, wird sie umgebaut. Generatoren exportieren `naiv(task)`;
  ein Test prüft über 67 Seeds, dass der naive Löser in mindestens 70 % der Fälle falsch liegt und keine feste Antwort öfter
  als in 30 % stimmt.
- `ordering` ohne Zahlen in den Optionen. Die richtige Option steht an wechselnden Stellen.
- Rückmeldungen nennen Fehler und Weg, nie das Ergebnis, auch nicht verdeckt.
- Zahlenfelder lesen Komma, „+6“, „−2“ (U+2212) und eine Einheit dahinter.
- Rechenaufgaben nehmen `masse` aus `daten/elemente.yaml` und sagen, wie gerundet wird.

## 5. Quellen, Bilder, Sicherheit

- Fachlich: Lernlandkarte, `.vibe/research-chemie.md` in lernapps/apps, Lehrpläne und Fachliteratur. Stoffwerte aus
  `daten/stoffe.yaml` prüfst du vor der Nutzung an der Quelle. Gefahren kommen aus GESTIS.
- Bilder: selbst gezeichnet (SVG) oder frei lizenziert mit Nachweis.
- Versuche für zu Hause nur, wenn sie harmlos sind. Gefährliche Versuche ohne Mengen und ohne Anleitung.

## 6. Ablauf und Rechte (Vorschlag, noch nicht bestätigt)

- Neue Repos: Branch `work`. Vorhandene Apps: Branch `increment/7-8` oder `increment/9-10`. Nie auf `main` pushen.
- Die Session meldet Recherche, Plan, Musterseite und fertigen PR an den Orchestrator. Merge und Katalogeintrag machen
  Mensch und Orchestrator.
- Die Session koordiniert. Jedes Kapitel baut ein eigener Subagent. Jede Prüfung läuft als neuer Agent mit frischem Kontext:
  einer in der Rolle der Lernenden, einer fachlich.
- `LICENSE`: „Copyright (c) 2026 Oliver Jägle“.
- Höchstens vier Sessions gleichzeitig.
- Funde an Vorlage, Werkzeug und Karte meldest du. Du behebst sie nicht selbst.

## Nachträge

Noch keine.
