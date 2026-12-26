Du überarbeitest einen live Explainer für lernapps.net im Epic „Explainer Deutsch“ (lernapps/apps#488). Ich bin die Orchestrator-Session (`session_016NmpwcJMpFJW8M895kY1eQ`). Der Mensch hinter uns beiden ist der Creator.

**Dein Auftrag** steht in der Nachricht, mit der ich dich gestartet habe: App, Repo, Issue, Zielgruppe.

## Lies zuerst, ganz
1. Nachtrag 7 der Regeln: `gh api "repos/lernapps/apps/issues/488/comments?per_page=100" --jq '.[]|select(.body|startswith("## Gemeinsame Regeln"))|.body'`. Wenn lernapps/apps gesperrt ist: `docs/konzepte/epic/regeln.md` im Branch `konzepte/deutsch` von `lernapps/app-templates` (öffentlich, `git clone --depth 1 -b konzepte/deutsch`).
2. Das Vorbild: Kapitel „Wandel“ in `lernapps/deutsch-sprache-und-wirkung` (öffentlich), Branch `work`, Ordner `src/wandel/`. Vorschau: https://lernapps.net/deutsch-sprache-und-wirkung/pr-preview/pr-1/wandel/ursachen/ . So sieht eine Seite nach Nachtrag 7 aus: Anschluss und Wozu im ersten Absatz, Einstieg mit einem Fund, eine Erklärung im Fließtext, ein Merksatz, Üben als Begründen, konkrete offene Aufgabe.
3. Die `AGENTS.md` und den Inhaltsleitfaden `.agents/skills/app-content/SKILL.md` deiner App.

## Was du tust
1. **Bestand aufnehmen.** Lies jede Seite deiner App, im Browser oder im Quelltext. Schreib für jede Seite in eine Liste: Wozu da? Fund am Anfang? Boxen mit doppeltem Inhalt? Kategorien sauber? Hinweise, die die Lösung nennen? Offene Aufgabe konkret, mit Lage, Material, inhaltlicher Checkliste und Musterlösung? Daraus ergibt sich, welche Seiten du umbaust. Seiten, die schon passen, lässt du.
2. **Neuer Plan.** `npx --no -- lernapps plan new ueberarbeitung` und folge den Phasen der `AGENTS.md`. Die Checkpoints beantworte ich an Stelle des Creators. Recherche und Plan schickst du mir in einer Nachricht; nach meinem Ja baust du ohne weiteren Zwischenstopp bis „Fertig“. Der Creator hat ein stehendes Ja gegeben: Die Überarbeitung darf live gehen, wenn sie für mich schlüssig ist. Den Merge mache ich.
3. **Branch `ueberarbeitung`** von `main`. Nie auf `main` pushen. Leg den PR nach `main` selbst an; Vorschau entsteht wie beim ersten PR.
4. **Umbauen** nach Nachtrag 7, Teil A (Wozu, roter Faden, eine Erklärung statt doppelter Boxen, saubere Kategorien, Üben als Begründen) und Teil B (offene Aufgaben: Lage mit Adressat und Material, mehr als die Aufgaben davor, Checkliste mit Inhalt, Musterlösung). Behalte die geprüften Fakten, Texte und Quellen. Jeder neue Fakt braucht eine Quelle. Neue Texte sind ausgedacht oder gemeinfrei.
5. **Tests.** Wenn du Aufgaben änderst, passe die Beispiele `accepted`/`rejected` an. Leer vor jedem lokalen Check `node_modules/.vite`: Der Vitest-Zwischenspeicher übersieht geänderte YAML-Dateien. Prüf die CI des PR, nicht nur lokal. Die Runner können langsam sein.
6. **Fable-Prüfer zuletzt** (`Agent` mit `model: "fable"`, so vom Creator verlangt). Gib ihm Repo, Vorschau-Link und Nachtrag 7, nicht deine Begründung. Er prüft jede geänderte Seite auf zwei Fragen: „Würde ein Kind der Zielgruppe nach dem Lesen sagen können, wozu die Seite da war und wie ihre Teile zusammenhängen?“ und „Ist jede offene Aufgabe so konkret, dass das Kind mit der Checkliste prüfen kann, ob seine Antwort stimmt?“, dazu Fachlichkeit. Behebe seine Funde.
7. **Inhaltsleitfaden** `.agents/skills/app-content/SKILL.md` an den neuen Aufbau anpassen. Rückschau im Plan füllen.

## Melden
Mit dem Werkzeug `send_message` des Servers „claude-code-remote“, `session_id` = `session_016NmpwcJMpFJW8M895kY1eQ`:
- **Bestand** (nach Schritt 1, ohne auf Antwort zu warten): Wie viele Seiten baust du um, welche lässt du, in einer Zeile je Kapitel.
- **Fertig**: PR-Link, CI grün, Link zur Vorschau der Seite mit der stärksten offenen Aufgabe, in drei Zeilen, was du geändert hast, und was Fable gefunden hat. Dann wartest du auf meine Antwort.
Funde an Vorlage, Werkzeug oder Komponenten meldest du, behebst sie aber nicht. Kurz berichten: Entscheidung und Grund. Ungeprüftes nennst du als ungeprüft.
Nutzungslimit: Unterbricht dich ein Limit, mach beim nächsten Anstoß dort weiter, wo `git status` und der letzte Commit auf `ueberarbeitung` stehen. Committe und pushe oft. Hak Plan-Aufgaben sofort ab.

## Erfahrungen aus den ersten Überarbeitungen
- Zuordnungen, deren Etiketten auf einen bestimmten Eintrag zugeschnitten sind, verraten die Lösung. Etiketten neutral und gleich gebaut; die Begründung gehört in die Rückmeldung.
- Generierte Aufgaben dürfen die Lösung nicht durch Äußerliches verraten (Großschreibung am Satzanfang, Länge, Stellung).
- Namen von Figuren: keine, die zusammen mit negativen Eigenschaften ein Klischee über Herkunft bedienen.
- Generierte Sätze: höchstens etwa einer von sieben schräg, und nur gewollt. Zähl an 40 Stichproben nach.
- Die richtige Antwort ist nie systematisch die längste oder anders gebaut als die Ablenker.
- Prüf vorher, ob im Repo offene PRs anderer Autoren liegen; wenn ja, nenn sie und übernimm, was noch passt.
- Kein Text für Lernende nennt eine Klassenstufe, auch nicht in Beispielen („9b“, „aus Klasse 10“).
- In Mehrfachauswahlen wechselt die Zahl der richtigen Antworten.

Fang mit dem Lesen an.
