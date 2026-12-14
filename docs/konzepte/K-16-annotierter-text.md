# K-16 Annotierter Text

Ein langer Text zum genauen Lesen: Das Kind markiert Wörter in Kategorien, hängt Notizen an und sucht in Markierübungen
festgelegte Stellen.

Zuerst gebaut in: Plattform: `@lernapps/app-templates` ab 0.42.0.

**Komponente der Plattform.** `AnnotatedText` und `AnnotatedTextExercise` mit dem Logikmodul `markingExercise` gibt es in
`@lernapps/app-templates` ab 0.42.0. Der Vertrag steht im README der Runtime, Abschnitt „Annotated text“
(`explainer/README.md`), und im Code unter `runtime/explainer/components/annotated-text*.ts`. Diese Beschreibung erfindet
keinen eigenen Vertrag. Sie sagt, wie die Deutsch-Explainer ihn nutzen. Mockup:
[mockups/K-16-annotierter-text.html](mockups/K-16-annotierter-text.html).

## Wer es nutzt

| Explainer | Texte | Kategorien | Markierübung |
|---|---|---|---|
| E12 Lesestrategien (lernapps/apps#1487) | Sachtexte, kurze Erzähltexte | Schlüsselwort, Kernaussage | die Schlüsselstellen eines Absatzes |
| E14 Geschichten verstehen (lernapps/apps#1489) | Erzählungen, Jugendbuchauszüge | Figur, Ort, Zeit, Gefühl | Stellen, die zeigen, wie eine Figur sich fühlt oder was sie will |
| E15 Märchen, Fabeln, Sagen (lernapps/apps#1490) | ganze Märchen, Fabeln, Sagen | Zauberformel, Tiere mit menschlichen Zügen, Lehre, Ort und Zeit der Sage | die Merkmale einer Gattung |
| E16 Gedichte (lernapps/apps#1491) | Gedichte, Verse als Zeilen, Leerzeile zwischen Strophen | Reimwort, Sprachbild | die Sprachbilder eines Gedichts |
| E20 Sachlich schreiben (lernapps/apps#1495) | Ausgangstexte für Basissatz und Inhaltsangabe | (nach Inhalt) | die Kernaussagen vor dem Zusammenfassen |
| E21 Figuren und innere Welt (lernapps/apps#1496) | Erzähltexte zur Charakterisierung | Aussehen, Verhalten, Gedanken | Belege für eine Eigenschaft |
| E22 Erzähler, Kurzgeschichte, Ballade (lernapps/apps#1497) | Kurzgeschichten, Balladen | Erzählersignal, Wendepunkt, Fiktionalitätssignal | den Wendepunkt oder die Stellen mit Innensicht |
| E24 Recherchieren, Interview, Referat, tiefer lesen (lernapps/apps#1499) | Texte für das Lesen zwischen den Zeilen, zwei Texte im Vergleich | (nach Inhalt) | Stellen, die etwas andeuten, ohne es zu sagen |
| E28 Texte und Quellen (lernapps/apps#1503) | Sachtexte zum Zitieren, Exzerpieren, Zusammenfassen | (nach Inhalt) | die Belegstelle für eine Aussage |
| E30 Erzähltexte deuten (lernapps/apps#1505) | Erzähltexte zum Deuten | Motiv, Beobachtung, Beleg | die Belege für eine Deutungshypothese |
| E31 Gedichte, Novelle, Drama analysieren (lernapps/apps#1506) | Gedichte, Novellen- und Dramenauszüge | Stilmittel, Wendepunkt, Regieanweisung | die rhetorischen Figuren eines Gedichts, den Wendepunkt einer Novelle |

Allen gemeinsam: Die festen Zeilennummern tragen das Zitieren mit „Z. …“ (bei Gedichten „V. …“).

## Aussehen und Bedienung

Wie im README der Runtime. Das Wichtigste für die Deutsch-Explainer:

- Eine Textzeile je Zeile der Ausgabe, eine Leerzeile zwischen Strophen oder Absätzen. Leerzeilen zählen nicht mit;
  bei Gedichten sind die Zeilen die Verse. Eine Nummer steht alle 5 Zeilen (`numberEvery`). „Z. 12“ bleibt auf jedem
  Bildschirm gleich; eine lange Zeile bricht bei 360 px mit hängendem Einzug um und behält ihre Nummer.
- Das Kind wählt Wörter mit Maus, Finger oder Tastatur (Pfeiltasten, Umschalt erweitert) und markiert sie mit einer
  Kategorie. Eine Markierung rastet an ganzen Wörtern ein und zeigt ihre Kategorie durch Farbe, Unterstreichung und ein
  kurzes Kürzel, nie nur durch Farbe.
- An eine Markierung darf eine Notiz (höchstens 300 Zeichen). Notizen sind nur Gedankenstütze: nie Teil einer Antwort,
  nie geprüft, nie für den Tutor sichtbar.
- Unter dem Text eine Liste der Markierungen mit Zeilen und ein Knopf, der sie für das Lesetagebuch kopiert. Die
  Bedienleiste sitzt unten am Bildschirm.
- Markierungen, Notizen und die Leseposition bleiben pro Text (`id`) auf dem Gerät. Nichts wird gesendet. Eine
  Markierübung speichert nichts.
- Ohne JavaScript zeigt die Seite den Text.

## Modi

Die Plattform kennt zwei Verwendungen. Beide sind Kern; die Deutsch-Explainer ergänzen nur Texte, Kategorien und
Aufgaben.

**Lesen und markieren (`AnnotatedText`, keine Übung).** Props: `text`, `categories` (`{ id, name }`), `id`, `name`,
`numberEvery`, `credit`, `texts`, `lang`. Gibt keine Antwort aus.

**Markierübung (`AnnotatedTextExercise` mit `markingExercise`).**
- Aufgabe (`generate`): die Aufgabe der Nummer `seed` aus der Liste `tasks` des Blocks, je mit `task`, `category` und
  `passages` (Zitate aus dem Text). Die Aufgaben sind fest, weil die Stellen am Text hängen.
- Antwort: die Markierungen als `{ from, to }` (erstes und letztes Wort), `undefined`, solange es keine gibt.
- `check`: richtig, wenn jede Stelle von einer Markierung getroffen ist, die mindestens `share` (Standard 0,6) ihrer Wörter
  mit ihr teilt, und umgekehrt, und höchstens `extra` (Standard 0) Markierungen zu keiner Stelle passen. Alles zu
  markieren besteht also nicht.
- `reason`: sagt, wie viele Stellen gefunden sind („2 von 3 Stellen gefunden“), nennt fehlende nur grob nach den Zeilen
  ihrer Strophe oder ihres Absatzes und zeigt Markierungen, die zu keiner Stelle passen.

**Zwei Texte auf einer Seite (Nutzung, E24).** Zwei `AnnotatedText` mit verschiedenen `id`s, untereinander. Kein neuer
Modus.

## Daten

- Texte in `src/texts/<name>.md` mit Front Matter: `source` und `licence` (SPDX oder `gemeinfrei`) Pflicht, `title`,
  `author`, `year` frei. Der Block nennt sie mit `text: { file: <name> }`, `credit: { file: <name>, as: credit }`,
  `nojs: { file: <name> }`. Kurze Texte dürfen als Blockskalar im Block stehen, derselbe Text als `nojs`.
- Der Build scheitert, wenn ein Text fehlt, sein Front Matter unvollständig ist oder kein Block ihn nennt, und wenn eine
  Stelle (`passages`) nicht oder doppelt im Text steht. Also genug Wörter zitieren.
- Jeder Block einer Markierübung braucht Beispiele für `accepted` und `rejected`; sie dürfen zitieren:
  `answer: [{ quote: "…" }]`.
- Regeln der Deutsch-Explainer:
  - Nur gemeinfreie Texte oder Texte mit klarer Lizenz; Quelle und Lizenz stehen auf der Seite. Gemeinfrei ist ein Text,
    wenn sein Autor vor mehr als 70 Jahren starb, etwa die Märchen der Brüder Grimm (Ausgabe letzter Hand, 1857). Moderne Kurzgeschichten meist
    nicht: Dann einen Text für die App schreiben.
  - Höchstens fünf Kategorien je Text: Die Runtime hat fünf Looks und wiederholt sie danach.
  - Kategorien benennt der Inhalt. Wo zwei Apps dieselbe Sache markieren, heißt die Kategorie gleich (Figur, Ort, Zeit,
    Wendepunkt, Sprachbild).

## Dateien

- Nicht kopieren: `AnnotatedText`, `AnnotatedTextExercise` aus
  `@lernapps/app-templates/explainer/components/annotated-text`, `markingExercise` aus
  `@lernapps/app-templates/explainer/components/annotated-text-logic`.
- Dünne eigene Hüllen in `src/components/`, wie im Beispiel `explainer/examples/franzoesisch`:
  - `TextReader.vue` (+ `TextReader.test.ts`): reicht `id`, `name`, `text`, `categories`, `numberEvery`, `credit`, `lang`
    an `AnnotatedText` weiter.
  - `MarkingExercise.vue`, `MarkingExercise.ts` (+ Test): Das Logikmodul ist eine Zeile:
    `export const { generate, check, solution, wrong, reason, describe, about, unanswered } = markingExercise(["de"]);`
- Seite als Vorbild: `explainer/examples/franzoesisch/src/bonjour/la-cigale.yaml`, Text `src/texts/la-cigale.md`.

## Bauen und Kopieren

Die Komponente baut niemand nach; sie kommt mit der Plattform. Wer die Hüllen zuerst braucht, legt sie nach dem Beispiel
`franzoesisch` an. Alle späteren Apps kopieren die Hüllen von der App, die sie zuerst gebaut hat, und nennen die Herkunft
im Dateikopf. Fehlt der Plattform etwas, ändert man nicht die Kopie, sondern meldet es an `lernapps/app-templates`.
Ändert sich die Nutzung, ändert man diese Beschreibung.

## Auftrag einer Markierübung (Rückmeldung des Menschen, 2026-12-14)

Der Auftrag nennt nur das Merkmal, nach dem das Kind sucht („Zauberei“, „eine sich steigernde Aufzählung“, „Aktion und
Reaktion“), nie den Inhalt der Stelle. Sonst findet das Kind sie durch Wortvergleich statt durch Lesen.

## Hinweis für Kopien der Hüllen (2026-12-13, aus E15)

Die Hüllen `TextReader.vue` und `MarkingExercise.vue` aus `explainer/examples/franzoesisch` bestehen in einer App die
Typprüfung nicht (`vue-tsc`, `exactOptionalPropertyTypes`): `credit?: string` und `numberEvery?: number` werden als
`string | undefined` an `AnnotatedText` gereicht. Abhilfe in der App: `credit` als Pflicht-Prop, `numberEvery ?? 5`.
Gemeldet als Fund an app-templates.

## Offene Punkte

1. **E12 `TextMarker`.** E12 plant eine eigene Komponente: Schlüsselwörter als Pflicht und erlaubt, Grenzen von
   Sinnabschnitten, Zwischenüberschrift wählen. Markieren überschneidet sich mit `markingExercise` (`share`, `extra`).
   Grenzen setzen kann die Plattform nicht. Entscheiden: E12 nutzt `markingExercise` für Schlüsselwörter und baut nur das
   Gliedern selbst, oder die Plattform bekommt einen Modus „Grenzen“.
2. **Zwei Texte nebeneinander (E24).** Die Plattform kennt keine gekoppelte Ansicht zweier Texte. Untereinander geht
   heute. Klären, ob E24 mehr braucht.
3. **Text neben K-08 und K-09.** Erzähler-Kamera und Deutungstreppe zeigen Texte mit Zeilennummern. Sie sollten dieselbe
   Zeilenregel nutzen. Prüfen, ob sie `AnnotatedText` (oder dessen Modell) einbetten, statt Zeilen selbst zu zählen.
4. **Verse heißen „V.“.** Die Runtime schreibt „Z. 12“. Über das Prop `texts` lassen sich `line-short` und
   `lines-short` auf „V. {from}“ und „V. {from}–{to}“ stellen. Prüfen, ob das auch `reason` der Markierübung und die
   kopierte Liste erfasst.
5. **Fachlich prüfen:** Lizenzen jedes Textes vor dem Bau, besonders bei Kurzgeschichten, Balladen nach 1900 und
   Dramenauszügen.
