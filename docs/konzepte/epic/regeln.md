# Gemeinsame Regeln für alle Sessions des Epics Chemie (lernapps/apps#428)

> **Stand: gilt seit 2026-12-23.** Nachträge stehen unten mit Datum; der Orchestrator meldet jeden einmal an alle. Bei
> Widerspruch gilt diese Liste vor dem Issue. Vieles stammt aus den Epics Geschichte und Physik, damit wir deren Fehler
> nicht wiederholen.

## 1. Zuschnitt

Ein Issue, ein Repo, eine Session. **Alle zehn laufen gleichzeitig** (Mensch, 2026-12-23), jede baut alle Kapitel ihres Issues.

| Issue | Repo | baut zuerst |
|---|---|---|
| #418 | `chemie-stoffe` (neu) | C-01 (`kugel`), C-02 |
| #419 | `chemie-reaktionen` (vorhanden) | Waage in C-02, Vorher-Nachher-Tafel |
| #420 | `anorganische-chemie` (vorhanden) | C-03, C-01 (`atom`, `ion`) |
| #421 | `chemie-gleichungen` (neu) | C-04 |
| #422 | `chemie-bindung` (neu) | |
| #423 | `chemie-kohlenstoff` (neu) | |
| #424 | `chemie-ph-wert` (neu) | C-05 |
| #425 | `chemie-redox` (neu) | C-06 |
| #426 | `chemie-loesungen` (neu) | |
| #427 | `chemie-energie` (neu) | |

- **Wer zuerst baut, baut die Komponente vor den Seiten** und meldet sie sofort. Die anderen warten darauf.
- **Wer wartet, baut inzwischen alles andere.** Fehlt eine Komponente noch, bleibt die Stelle auf der Seite offen und steht in
  der eigenen Liste. Niemand baut eine fremde Komponente nach.
- Was ein Kapitel aus einem anderen Explainer braucht, wiederholt es kompakt auf einer Wiederholung (`recap`).
- **Ändere die Lernlandkarte nicht.** Funde sammelst du im PR.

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

## 6. Ablauf und Rechte

- **Branch:** `work`, auch in den vorhandenen Apps. Nie auf `main` pushen. Am Ende ein PR `work` → `main` mit allen Kapiteln.
  Merge und Katalogeintrag machen Mensch und Orchestrator; den Schritt „Eintragen“ des Issues machst du nicht.
- **Gerüst neuer Repos:** `lernapps init` mit genau dem Repo-Namen, danach `lernapps update`.
- **Musterseite zuerst:** eine Seite fertig bauen und von einem frischen Agenten als Lernender prüfen lassen, dann die übrigen.
- **Zwei Prüfungen vor dem PR**, je ein neuer Agent ohne Vorwissen: einer als Kind der Zielstufe (beide Sprachen), einer
  fachlich (Chemie, Sicherheit, Bildrechte). Funde und Änderungen stehen im PR, Ungeprüftes heißt dort ungeprüft.
- `LICENSE`: „Copyright (c) 2026 Oliver Jägle“.
- Funde an Vorlage, Werkzeug und Karte sammelst du im PR. Du behebst sie nicht selbst.

### Kontext klein halten (Mensch, 2026-12-23)

- **Du koordinierst, Subagenten bauen.** Jedes Kapitel, jede Komponente und jede Prüfung bekommt einen eigenen Subagenten.
- Du liest weder Seiten noch Komponenten noch lange Skill-Referenzen selbst. Du gibst dem Subagenten die Pfade.
- Subagenten schreiben ihr Ergebnis in Dateien und antworten in höchstens zehn Zeilen: fertig, offen, Commit.
- Ausgaben kürzen (`| tail -20`). Den Stand hält die Plandatei, nicht der Verlauf.
- **Richtwert: unter 150.000 Token.** Der Orchestrator sieht nach.

### Meldungen

Melde dem Orchestrator per `send_message` nur dreierlei, je in höchstens fünf Zeilen: **Komponente fertig** (Repo, Pfad, Commit),
**blockiert** (Aktion im Wortlaut, Grund), **PR fertig** (Link, offene Punkte). Keine Zwischenstände. Offene Fragen entscheidest
du selbst und begründest sie im PR.

## Nachträge

**1 · 2026-12-23 · Pläne genehmigt der Orchestrator**
- Mensch, wörtlich: „Ja, guck dir die Pläne an und genehmige sie, wenn sie zum Gesamtplan passen. Ansonsten frag mich“.
  Das gilt für die Haltepunkte Recherche und Plan samt Inhaltsmethode, nicht für Merge und Veröffentlichen.
- Push Recherche und Plan zusammen auf `work` und melde „Plan bereit“ (Pfad, Commit). Ein frischer Agent prüft sie. Hake den
  Haltepunkt erst nach der Antwort ab und nenne dort den Orchestrator als Genehmiger.

**2 · 2026-12-23 · Keine fremden Zugangsdaten**
- Die Schnittstelle `gestis-api.dguv.de` ist tabu, ebenso jedes Token, jeder Schlüssel und jedes Passwort, das uns niemand
  gegeben hat, auch wenn es öffentlich im Netz oder aus Vorwissen bekannt ist. Das gilt auch für Subagenten: Schreib es in
  ihren Auftrag.
- Antwortet eine Quelle mit 401 oder 403, ist sie nicht für uns offen. Nimm eine andere.
- Gefahren belegst du mit Sicherheitsdatenblättern von Herstellern, der ECHA oder der RiSU der KMK. Das ersetzt „GESTIS“
  überall in diesen Regeln und Beschreibungen. Unbelegtes streichst du oder nennst es im PR.

**3 · 2026-12-23 · Prüfung der Lernbarkeit (Mensch)**
- Sind alle Kapitel gebaut, prüft ein neuer Agent mit `model: fable` die ganze App auf Lernbarkeit. Sein Auftrag:
  `konzepte/epic/lernpruefung.md`. Die Prüfung kommt zu den zwei Schlussprüfungen hinzu und liegt nach ihnen.
- Subagenten beheben alles unter „muss vor dem Merge“. Danach prüft derselbe Prüfer oder ein neuer mit `model: fable` nur die
  behobenen Stellen. Erst dann meldest du „PR fertig“. Was du nicht behebst, steht mit Grund im PR.
- Steht `fable` nicht zur Verfügung, nimm kein anderes Modell, sondern melde es.
- Wer noch baut, achtet gleich darauf: Jedes Kapitel beginnt mit einfachen, aber nicht trivialen Übungen und endet mit
  schwierigeren.

**4 · 2026-12-23 · Einstiege holen ab (Mensch)**
- Mensch, wörtlich: „sprachlich fällt oft eine Seite zu sehr ins Thema. Bspw. Anstatt ‚Du führst ein Laborbuch.‘ Wäre hilfreich
  ‚Chemie findet meist in einem Labor statt. Stell Dir vor, Du arbeitest in einem Labor. Über Deine Versuche führst du ein
  Laborbuch‘“. Die Regel dazu: `konzepte/epic/einstieg.md`. Sie gilt für jede Lernseite, de und en.
- Ein Subagent überarbeitet alle Einstiege der App in einem Zug, damit Welt und Rolle durchgehen. Übungen, IDs und Fachinhalt
  bleiben. Trag die Regel in `app-content` ein.
- Danach liest ein neuer Agent (`model: sonnet` genügt, so der Mensch) als Neuling nur den Anfang jeder Lernseite, auch einzeln und in anderer
  Reihenfolge, und prüft nach `einstieg.md`. Fachinhalt und Übungen prüft er nicht noch einmal.
