## Gemeinsame Regeln für alle Sessions des Epics

> Gilt für jede Session eines Explainers aus diesem Epic. Nachträge stehen unten mit Datum. Der Orchestrator meldet jeden Nachtrag einmal an alle laufenden Sessions. Bei Widerspruch gilt diese Liste vor dem Text des einzelnen Issues. Die Methode und die gemeinsamen Konzepte stehen in der Beschreibung dieses Issues.

### 1. Zuschnitt

| Issue | Repo | Explainer | Welle |
|---|---|---|---|
| #1477 E01 | `deutsch-wortarten` | Strang-App `deutsch/sprache` | 1 |
| #1478 E02 | `deutsch-saetze-bauen` | Strang-App `deutsch/sprache` | 1 |
| #1479 E03 | `deutsch-zeitformen` | Strang-App `deutsch/sprache` | 1 |
| #1476 E04 | `deutsch-satzzeichen` | Strang-App `deutsch/schreiben` | 1 |
| #1490 E15 | `deutsch-maerchen-fabeln-sagen` | Einheiten-App (`subject: deutsch`) | 1 |

- **Ein Issue, ein Repo, eine Session.** Jeder Explainer liegt in genau einer Richtstufe und ist nach seiner Welle fertig.
- **Was ein Kapitel aus einem anderen Explainer braucht,** wiederholst du kompakt auf einer Wiederholung (`recap`) am Anfang des Kapitels. Du baust es nicht nach.
- **Ändere die Lernlandkarte nicht.** Funde notierst du im Issue mit dem Label `map-review`.

### 2. Begriffe und Schreibweisen

- **Nur Deutsch.** Deutsch ist hier Muttersprache, es gibt keinen englischen Seitenbaum. Einfache Sprache (ISO 24495), Lernende mit „du“ anreden. Fachwörter beim ersten Auftreten erklären und ins Glossar aufnehmen.
- **Fachausdrücke wie in den KMK-Bildungsstandards Deutsch** (Verzeichnis der Fachausdrücke, das auch die Karte nennt), mit deutschem Merkwort beim ersten Auftreten:
  - Wortarten: Nomen (nicht „Substantiv“), Artikel (bestimmter, unbestimmter), Verb, Adjektiv, Pronomen, Präposition, Konjunktion, Adverb.
  - Kasus: Nominativ (Wer oder was?), Genitiv (Wessen?), Dativ (Wem?), Akkusativ (Wen oder was?).
  - Zeitformen: Präsens, Präteritum, Perfekt, Plusquamperfekt, Futur I, Futur II.
  - Satzglieder: Subjekt, Prädikat, Objekt, adverbiale Bestimmung. Das Attribut ist ein Satzgliedteil.
- **Rechtschreibung und Zeichensetzung nach dem Amtlichen Regelwerk** des Rats für deutsche Rechtschreibung in der geltenden Fassung. Wo das Regelwerk Varianten erlaubt, nimmt `check` alle erlaubten an.
- **Gemeinsame Konzepte** (K-01 bis K-16) heißen und sehen in jeder App gleich aus. Verbindlich ist ihre Beschreibung im Branch `konzepte/deutsch` von lernapps/app-templates (`docs/konzepte/`, mit Mockups). Wer ein Werkzeug zuerst braucht, baut es danach und meldet es dem Orchestrator. Alle späteren Apps kopieren von dieser App.

### 3. Aufgaben und Rückmeldungen

- Jede Seite außer einer Wiederholung hat eine Pflichtübung (Frage oder `generated`), wie die Runtime es verlangt. Eine Übungskomponente zählt dafür nicht.
- **Generierte Aufgaben, so viele wie möglich.** Wo eine Mechanik geübt wird, kommen die Aufgaben aus einem Generator. Der Generator baut den Satz und kennt deshalb die Lösung. Er rät nie.
- **Absurd zur Auflockerung, falsch nie.** Die meisten Aufgaben sind alltagsnah. Ab und zu streut der Generator einen Satz ein, der grammatisch stimmt, aber keinen Sinn ergibt: „Ich gehe heute Abend früh ins Bett, weil mir Schokolade gut schmeckt.“ Absurde Sätze bleiben die Ausnahme. Keine Gewalt, keine Beleidigung, keine echten Personen, nichts, was eine Gruppe herabsetzt.
- **Rückmeldung sagt, warum.** Jede falsche Antwort nennt die Probe oder den Fehlertyp, nie nur „falsch“.
- **Komponenten:** Vue im Explainer, innerhalb des Budgets der Runtime (20 kB gzip). Eine gemeinsame Komponente kopierst du von der App, die sie zuerst gebaut hat, mit Herkunft im Dateikopf. Gibt es sie noch nicht, baust du sie nach ihrer Beschreibung in `docs/konzepte/`. Brauchst du am Kern etwas anderes, meldest du es dem Orchestrator, statt umzubauen. Ergänzt du einen Modus oder ein Feld, meldest du es ebenfalls. Der Orchestrator trägt in der Beschreibung ein, in welchem Repo es zuerst gebaut ist. Wer später kopiert, nimmt die vollständigste dort genannte Fassung. `AnnotatedText` und `AnnotatedTextExercise` (K-16) kommen aus `@lernapps/app-templates` ab 0.42.0 und werden nie kopiert.
- **Nichts außerhalb der App nötig:** keine Konten, keine fremden Websites. Beispiele mit Personen sind erfunden.

### 4. Quellen und Texte

- **Fachlich:** die Lernlandkarte Deutsch, die KMK-Bildungsstandards Deutsch und die Lehrpläne aus der Recherche (`.vibe/research-deutsch.md` in lernapps/apps), das Amtliche Regelwerk und das Amtliche Wörterverzeichnis. Weitere Fakten nur aus Primärquellen, mit Link.
- **Literarische Texte nur gemeinfrei oder mit klarer Lizenz,** mit Quelle auf der Seite. Achtung bei Übersetzungen und Bearbeitungen: Eine alte Fabel kann gemeinfrei sein, ihre moderne Übersetzung nicht. Im Zweifel eine eigene Nacherzählung, als solche gekennzeichnet.
- **Bilder:** selbst gezeichnet (SVG) oder mit freier Lizenz und Nachweis.

### 5. Ablauf, Rechte, Meldungen

- **Branches:** Du arbeitest auf `work`. Nie auf `main` pushen.
- **Vorschau-PR:** Push und Vorschau-PR nach `main` darfst du selbst anlegen. Merge und Katalogeintrag machen Mensch und Orchestrator. Den Schritt „Eintragen“ des Issues machst du nicht.
- **Checkpoints:** Melde dem Orchestrator an diesen vier Punkten mit `send_message` und warte auf Antwort:
  - **Recherche:** was du gelesen hast, offene Fragen.
  - **Plan:** Kapitel, Seiten, Bausteine, Komponenten.
  - **Musterseite:** eine Seite fertig und als Lernender geprüft, mit Link zur Vorschau.
  - **Veröffentlichen:** Vorschau-PR grün.
- **Prüfen durch Dritte:** Zwei Prüfer startest du selbst, bevor du „Veröffentlichen“ meldest. Einer prüft in der Rolle der Lernenden (Klasse 5-6), einer fachlich (Deutsch, mit Regelwerk). Ihre Funde und was du geändert hast, stehen im PR. Zuletzt prüft ein Fable-Agent (Nachtrag 4).
- **Funde an Vorlage, Werkzeug und Karte** behebst du nicht selbst. Melde sie dem Orchestrator, er sammelt sie als Issues.
- **Kurz berichten:** Entscheidung und Grund. Ungeprüftes nennst du als ungeprüft.
- **Rollen (vom Menschen bestätigt):** Der Orchestrator beantwortet fachliche und didaktische Fragen. Freigabe, Rechte und Stil entscheidet der Mensch.

### Nachträge

**1 · 2026-12-13 · Keine Klassenstufe in Titeln und Texten (Mensch)**
- Titel, Beschreibung und Texte der App nennen keine Klassenstufe: kein „für Klasse 5-6“, kein „in Klasse 6 lernst du“, auch nicht im Katalogeintrag, im Repo oder in der README.
- Die Einordnung leistet die Lernlandkarte: Jede Seite nennt ihre Bausteine, und die Bausteine tragen ihre Stufe. Mehr braucht es nicht.
- Intern darf die Stufe stehen, wo sie die Arbeit steuert: im Issue, im Plan, im Auftrag an die Prüfer („Kind der Klasse 5-6“).

**2 · 2026-12-13 · Dateinamen und Pflichtübung (Orchestrator, aus der Recherche von #1477)**
- **Dateinamen in `src/components/` in PascalCase**, nur `<Name>.vue`, `<Name>.ts` und `<Name>.test.ts`. Also `Satzbaukasten.ts`, `SatzbaukastenWoerter.ts`, `SatzbaukastenPlaeneWortarten.ts`, `WortProbe.ts`. Wo Issues kleingeschriebene Namen nennen (`satzbaukasten.ts`, `quellenbaukasten.ts` …), gilt der PascalCase-Name. Die Beschreibungen in `docs/konzepte/` sind angepasst.
- **Pflichtübung und generierte Aufgaben:** Jede Seite braucht als Pflichtübung eine Frage oder einen `generated`-Block der Runtime; eine Komponente zählt nicht. Der `generated`-Block kann keine TS-Module wie den Satzbaukasten laden. Deshalb: Die Pflichtübung ist je Seite eine feste Frage zur Probe oder zum typischen Fehler. Den großen generierten Übungsvorrat liefern die Komponenten. Wortlisten stehen nur einmal, im Modul, nicht zusätzlich im YAML.
- **Mehrere Seiten je Baustein sind erlaubt** (Regel `one-competency-per-page`). Der offene Punkt aus #488 ist damit erledigt.

**3 · 2026-12-13 · Daten und Texte der Komponenten (Orchestrator, aus dem Plan von #1490)**
- **Daten** (Steckbriefe, Geschichten, Schreibformen, Wortlisten ohne Logik) stehen in `src/data/<name>.yaml` und gehen als Props in die Komponente. Ein Modul mit Logik (zum Beispiel der Satzbaukasten) steht als PascalCase-`.ts` in `src/components/`.
- **Texte für Kinder kommen über Props**, nicht als Strings im Code. Das gilt auch für die Meldungen von `reason`: Sie stehen als Vorlagen mit Platzhaltern in den Daten. Wer eine Komponente kopiert, übernimmt die Vorlagen.

**4 · 2026-12-23 · Zuletzt ein Fable-Prüfer (Mensch)**
- **Wann:** als letzter Schritt vor „Veröffentlichen“, nach den beiden anderen Prüfern und nach deinen Korrekturen. Die App ist fertig, die Vorschau steht.
- **Wie:** Du startest einen Agenten mit dem Modell Fable (`Agent`, `model: "fable"`). Das hat der Creator ausdrücklich so verlangt. Gib ihm das Repo, den Link zur Vorschau, das Issue und diese vier Prüffragen. Gib ihm nicht dein eigenes Urteil mit.
- **Die vier Prüffragen, je Seite und für die ganze App:**
  1. **Passen die Übungen zum Lerninhalt?** Jede Übung prüft, was die Seite erklärt hat. Nichts wird gefragt, was nicht erklärt wurde. Kein Inhalt bleibt ungeübt.
  2. **Wird der Inhalt didaktisch gut vermittelt?** Erst das Prinzip, dann ein Beispiel, ein Gegenbeispiel und der typische Fehler. Die Sprache ist klar, die Schritte sind klein, und eine Probe oder ein Werkzeug hilft beim Entscheiden.
  3. **Sind die Übungen nicht trivial?** Die Antwort lässt sich nicht am Wortlaut, an der Länge oder an der Position der Antwort ablesen. Falsche Optionen sind glaubhaft. Eine Übung verlangt die Probe, nicht bloßes Wiedererkennen.
  4. **Steigt die Schwierigkeit?** Die Aufgaben gehen innerhalb jedes Kapitels von leicht zu schwer. Am Ende stehen offene Aufgaben: ein eigener Satz, ein eigener Text, eine eigene Deutung, mit Checkliste oder Musterlösung zur Selbstkontrolle.
- **Danach:** Du behebst die Funde. Die Funde, die Korrekturen und was offen bleibt (mit Grund), stehen im Vorschau-PR. Beim Checkpoint „Veröffentlichen“ nennst du sie dem Orchestrator in drei Zeilen.

**5 · 2026-12-23 · Was die Fable-Prüfung in Welle 1 fand (Orchestrator)**
Alle fünf Apps hatten dieselben Schwächen. Bau sie gar nicht erst ein:
- **Die richtige Option steht nicht immer an derselben Stelle.** Die Runtime mischt `single-choice` nicht zuverlässig. Prüfe es in der Vorschau, und wechsle die Stelle sonst selbst. Ein Test prüft die Verteilung der Lösungen.
- **Gleich viele Angebote** bei jeder Aufgabe. Die Zahl der Optionen verrät sonst die Lösung.
- **Glaubhafte Ablenker:** aus demselben Wort, demselben Satz oder demselben Text, nicht aus fremdem Material.
- **Der Generator lehnt keine richtige Lösung ab.** Jede zulässige Variante (zum Beispiel „ich wünsche“, beide Kommastellen, Synonyme) zählt als richtig. Ein Test geht alle Aufgaben eines Generators durch.
- **Am Ende jedes Kapitels steht eine offene Aufgabe**, mit Checkliste oder Musterlösung zur Selbstkontrolle. Vorher steigt die Schwierigkeit.
- **Nichts ist vormarkiert**, was das Kind finden soll.
- **Jede Probe, die erklärt wird, wird auch geübt.**
- Die beiden Prüfer laufen nach den Korrekturen des Fable-Prüfers noch einmal über die geänderten Seiten.

**6 · 2026-12-24 · Was die Musterseiten in Welle 2 und 3 zeigten (Orchestrator)**
- **Absurde Sätze nur in generierten Übungen**, etwa einer von sieben. Beispiele, die eine Regel erklären (Einleitung, Regel, Tabelle, Probe), sind alltäglich.
- **Eindeutige Aufgaben:** Lässt ein Satz zwei Lesarten zu (Apposition oder Aufzählung, Reihenfolge ohne Signal), nimmt die Aufgabe beide an und erklärt das, oder der Satz wird eindeutig gebaut. Die Rückmeldung nennt das Signal im Text, an dem die Lösung hängt.
- **Ein Werkzeug, eine Karte, ein Begriff erscheint erst auf der Seite, die ihn einführt.**
- **Eigene Komponenten speichern nichts**, auch nicht im Browser (zum Beispiel Medientag, Buchblatt, Schreibfelder), und kein Feld fragt nach dem Namen oder nach Daten, die ein Kind erkennbar machen. Was die Laufzeit selbst auf dem Gerät hält (Selbsteinschätzung, Leseposition, Markierungen im annotierten Text), bleibt erlaubt. Ebenso erlaubt: eine Komponente, die Übungsstoff (etwa eigene Fehlerwörter) über `@lernapps/tooling/storage` nur auf dem Gerät hält, wenn das Issue es verlangt und das Feld sagt, dass dort keine Namen hingehören.
- **Tatsachen in Sachtexten** sind an einer genannten Quelle geprüft. Was sich nicht belegen lässt, wird ersetzt.

### Nachtrag 7 (Creator, nach der Probe „Wandel“ in deutsch-sprache-und-wirkung)

Der Creator: „Ich verstehe den Aufbau vieler Kapitel nicht, es wird wenig hergeleitet, warum man etwas lernt. Dafür werden viele Boxen aneinandergereiht, deren Zusammenhang sich mir nicht immer erschließt.“ Und zu den offenen Aufgaben: „sie sind wiederum zu unkonkret.“ Vorbild ist das neu gebaute Kapitel „Wandel“ in `lernapps/deutsch-sprache-und-wirkung`.

**A. Wozu und roter Faden, auf jeder Seite**
1. Der erste Absatz knüpft an die vorige Seite an und sagt in einem Satz, wozu das Kind das lernt, an einer Lage aus seinem Leben (nicht „Hier lernst du …“).
2. Einstieg mit einem Fund oder Rätsel, an dem das Kind selbst etwas bemerkt, nicht mit einer Definition.
3. Eine zusammenhängende Erklärung als Fließtext, die genau diesen Fund erklärt. Höchstens ein Merksatz. Keine zweite Box mit demselben Inhalt in anderer Form (Liste, dann „Merke“ mit denselben Punkten, dann Fehler mit denselben Punkten). Definitionskarten nur für ein neues Fachwort.
4. Fachlich saubere Ordnung: Kategorien, die das Kind zuordnen soll, liegen auf einer Ebene und überlappen nicht, oder die Überlappung ist selbst Thema der Aufgabe.
5. Üben heißt begründen und anwenden, nicht Etiketten raten. Kein Hinweis nennt die Lösung.

**B. Offene Aufgaben konkret**
1. Eine echte Lage mit Adressat und Material (ein ausgedachter Leserbrief, eine Nachricht, eine Szene), auf der Seite abgedruckt.
2. Sie verlangt mehr als die geschlossenen Aufgaben davor: Transfer, Unterscheiden, Urteil. Kein Fall wie vorher mit anderem Wort.
3. Die Checkliste nennt den Inhalt, der an diesem Material drinstehen muss, nicht die Form („Ich habe bei ‚Krimi‘ gesagt, dass ein langes Wort gekürzt wurde, weil man es oft sagt“, nicht „Ich habe einen Grund genannt“). Drei bis vier Punkte.
4. Eine Musterlösung erfüllt genau diese Punkte.


---
_Generated by [Claude Code](https://claude.ai/code)_
