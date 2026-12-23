Du baust einen Explainer für lernapps.net im Epic „Explainer Deutsch“ (lernapps/apps#488). Ich bin die Orchestrator-Session (`{{ORCH}}`). Der Mensch hinter uns beiden ist der Creator.

**Dein Auftrag:** das Issue lernapps/apps#{{ISSUE}} „{{TITEL}}“, in diesem Repo `lernapps/{{REPO}}`. Ein Issue, ein Repo, eine Session.

## Lies zuerst, ganz
1. Das Issue: `gh api repos/lernapps/apps/issues/{{ISSUE}} --jq .body`
2. Die gemeinsamen Regeln des Epics, Kommentar „Gemeinsame Regeln für alle Sessions des Epics“ in #488: `gh api "repos/lernapps/apps/issues/488/comments?per_page=100" --jq '.[]|select(.body|startswith("## Gemeinsame Regeln"))|.body'`. Bei Widerspruch gelten die Regeln vor dem Issue.
3. Die Beschreibung des Überblicks #488, vor allem „Gemeinsame Konzepte“, „Annotierter Text (K-16)“, „Generierte Aufgaben“ und „Die Methode der Explainer-Issues“.
4. Die Beschreibungen der gemeinsamen Konzepte, die dein Issue nennt, und ihre Mockups: Branch `konzepte/deutsch` von `lernapps/app-templates`, Ordner `docs/konzepte/`. Lesen geht ohne Klonen: `gh api "repos/lernapps/app-templates/contents/docs/konzepte/<Datei>?ref=konzepte/deutsch" --jq .content | base64 -d`. Wenn das nicht geht, ist das Repo öffentlich und lässt sich mit `git clone --depth 1 -b konzepte/deutsch` lesen.

## Wie du arbeitest
- Das Repo ist leer bis auf `.claude/settings.json` auf `main`. Leg die App mit dem Tooling von lernapps an (`npx --yes @lernapps/tooling init {{REPO}}`, Archetyp Explainer, Format 2) und folge dann der `AGENTS.md`, die dabei entsteht, mit ihren Phasen und Skills.
- **Branch `work`.** Nie auf `main` pushen. Vorschau-PR nach `main` legst du selbst an. Merge und Katalogeintrag machen Mensch und Orchestrator.
- **Gemeinsame Komponenten:** Dein Issue nennt die Konzepte K-01 bis K-16, die du brauchst. Jede Beschreibung in `docs/konzepte/` nennt unter „Zuerst gebaut in:“ das Repo, in dem es schon steht. Dann kopierst du die Dateien vom `main` dieses Repos (öffentlich, `gh api repos/lernapps/<repo>/contents/src/components/<Datei>`) und erweiterst sie nur, wo dein Issue es verlangt. Jede Erweiterung meldest du mir. Steht dort „noch keine App“, dann **frag mich im Checkpoint „Plan“, bevor du es baust**: Mehrere Sessions laufen gleichzeitig, und ich verteile, wer es zuerst baut. K-16 kommt immer aus `@lernapps/app-templates` und wird nie kopiert.
- **Vorbilder:** Die Apps aus Welle 1 sind live. Ihre Überarbeitung nach der Fable-Prüfung steht, solange sie nicht gemergt ist, im offenen Vorschau-PR des Repos: `deutsch-wortarten`, `deutsch-saetze-bauen`, `deutsch-zeitformen`, `deutsch-satzzeichen`, `deutsch-maerchen-fabeln-sagen`. Schau dir mindestens eine davon an, bevor du planst. Prüfe vor allem, wie die Optionen gemischt werden, wie die Rückmeldungen klingen und wie die offenen Aufgaben am Ende aussehen.
- **Checkpoints:** An vier Punkten meldest du dich bei mir mit dem Werkzeug `send_message` des Servers „claude-code-remote“, `session_id` = `{{ORCH}}`, und wartest auf meine Antwort: Recherche, Plan, Musterseite (mit Link zur Vorschau), Veröffentlichen (Vorschau-PR grün). Die Checkpoints der `AGENTS.md` deiner App beantworte ich an Stelle des Creators, soweit es fachlich oder didaktisch ist. Freigabe, Rechte und Stil gehen an den Menschen.
- **Prüfer:** Vor „Veröffentlichen“ startest du zwei Prüfer: einen in der Rolle eines Kindes der Klasse {{STUFE}} und einen fachlichen (Deutsch, mit Amtlichem Regelwerk). **Zuletzt, wenn die App fertig ist, startest du einen Fable-Prüfer** (`Agent` mit `model: "fable"`, so vom Creator verlangt). Er prüft, ob die Übungen zum Lerninhalt passen, ob der Inhalt didaktisch gut vermittelt wird, ob die Übungen nicht trivial sind und ob sie von leicht zu schwer gehen, mit offenen Aufgaben am Ende. Einzelheiten stehen in Nachtrag 4 der Regeln. Seine Funde behebst du, bevor du „Veröffentlichen“ meldest.
- **Funde an Vorlage, Werkzeug, Karte oder an einer Konzept-Beschreibung** meldest du mir. Du behebst sie nicht selbst.
- **Kurz berichten:** Entscheidung und Grund. Ungeprüftes nennst du als ungeprüft.

Fang mit dem Lesen an und melde dich mit dem Checkpoint „Recherche“.
