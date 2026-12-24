# K-08 Erzähler-Kamera

Der Erzähler ist eine Kamera mit Reglern; das Kind stellt sie ein und sieht, wie derselbe Text sich ändert.

Die Kamera steht in der erzählten Welt. Wer sie gebaut hat, die Autorin oder der Autor, steht draußen.

Zuerst gebaut in: `lernapps/deutsch-erzaehler-kurzgeschichte-ballade` (E22, #1497), Branch `work`, Commit `2f377e2`: `ErzaehlerKamera*`, `KameraBild`; der Modus `verschieben` (nur Anzeige, keine Antwort) als eigene `ErzaehlerKameraAnzeige`, weil die Laufzeit jede Komponente mit Antwort als Übung behandelt. Mockup:

Erweitert in: `lernapps/deutsch-erzaehltexte-deuten` (E30, #1505), Commit `410dc12`: KameraBild reagiert auch auf den Regler `verhalten`; `about.mistakes` nennt Form und Verhalten; Regler `verhalten` und `tempo` sind nur Daten.
[mockups/K-08-erzaehlerkamera.html](mockups/K-08-erzaehlerkamera.html).

## Wer es nutzt

- **E22 Erzähler, Kurzgeschichte, Ballade** (lernapps/apps#1497): legt das Konzept fest. Regler Form, Sicht, Abstand.
- **E30 Erzähltexte deuten** (lernapps/apps#1505): ergänzt die Regler Erzählverhalten und Tempo.
- **E25 Zeitung, Reportage, Werbung, Film, Theater** (lernapps/apps#1500): überträgt die Kamera auf den Film, mit
  Einstellungsgröße und Perspektive.

## Aussehen und Bedienung

Links die Szene als Text mit Zeilennummern, rechts die Kamera mit Reglern. Jeder Regler hat zwei oder mehr Stufen und
ist eine Gruppe von Knöpfen mit Wörtern („Ich“ | „Er/Sie“), kein stufenloser Schieber. Über den Reglern ein kleines
Kamerasymbol, das die Stellung zeigt (nah oder fern, in der Figur oder außen); es schmückt nur, die Wörter tragen.

**Barrierefreiheit.**
- Tastatur: Jeder Regler ist eine `radiogroup`; Pfeiltasten wechseln die Stufe, Tab springt zum nächsten Regler.
- Screenreader: Jeder Regler hat einen Namen („Form“), jede Stufe ein Wort. Wechselt die Fassung (Modus `verschieben`),
  meldet eine Live-Region „Fassung geändert: Er/Sie-Form, innen, nah“.
- Nie nur Farbe: Die gewählte Stufe ist gefüllt und trägt Rahmen und „➜“, nie „✓“.
- 360 px: Text oben, Kamera darunter. Die Stufen eines Reglers brechen um, wenn sie nicht in eine Zeile passen.
- Zeilennummern zählen die Zeilen der Szene, nicht die Zeilen des Bildschirms, wie in K-16.

„Prüfen“, die Rückmeldung und „Lösung zeigen“ zeichnet die Runtime.

## Modi

Die drei Modi gehören zum Kern (E22). Nutzer dürfen sie nicht ändern, auch nicht die Form der Antwort (ein Objekt mit
einer Stellung je Regler) und die Regel, dass falsche Fassungen sich in genau einem Regler unterscheiden.

**`bestimmen` (Kern, E22): Einstellung bestimmen.**
- Aufgabe (`generate(seed)`): eine Szene in einer Fassung. Die Regler stehen leer.
- Antwort: ein Objekt mit einer Stellung je Regler, zum Beispiel `{ form: 'ich', sicht: 'innen', abstand: 'nah' }`.
- `check`: Regler für Regler gleich der Einstellung der Fassung. Ein Regler `offen` nimmt jede Stellung an.
- `reason`: nennt den falschen Regler und das Signal im Text. „Hier steht ‚ich‘ außerhalb der wörtlichen Rede (Z. 2).
  Die Kamera sitzt in einer Figur.“ „Der Text sagt, was Mia denkt (Z. 3). Die Kamera schaut innen.“ Fällt das Kind auf
  ein „ich“ in wörtlicher Rede herein, sagt `reason` ausdrücklich: Ein „ich“ in wörtlicher Rede macht keinen
  Ich-Erzähler.

**`waehlen` (Kern, E22): Fassung wählen.**
- Aufgabe: Die Kamera steht fest. Zwei bis vier Fassungen derselben Szene. Jede falsche Fassung unterscheidet sich von
  der richtigen in genau einem Regler.
- Antwort: die `id` der Fassung.
- `check`: die Fassung mit der Einstellung der Kamera.
- `reason`: nennt den Regler, in dem sich die gewählte Fassung unterscheidet, und das Signal.

**`verschieben` (Kern, E22): Kamera verschieben.** Das Kind verstellt einen Regler und sieht die Fassung wechseln. Der
Modus erkundet und prüft nichts. Er gibt keine `answer` aus; der Block ist darum keine Übung, und die Runtime zeichnet
kein „Prüfen“.

**Regler `verhalten` und `tempo` (Erweiterung, E30).** Neue Regler, kein neuer Modus:
- `verhalten: 'auktorial' | 'personal' | 'neutral'`. `reason`: „Der Erzähler weiß hier, was morgen geschieht (Z. 4).
  Das kann nur ein auktorialer Erzähler.“ Gehen Form und Verhalten durcheinander, erinnert `reason`: Die Form sagt, wer
  erzählt (ich oder er/sie). Das Verhalten sagt, wie viel der Erzähler weiß und ob er sich einmischt.
- `tempo: 'dehnen' | 'decken' | 'raffen'`. `reason` nennt das Verhältnis von Zeit und Text: „Drei Sommer vergehen in
  einem Satz. Der Text rafft.“

**Filmkamera (Erweiterung, E25).**
- Regler Einstellungsgröße (Weit, Totale, Halbtotale, Amerikanisch, Halbnah, Nah, Groß, Detail) und Perspektive
  (Vogelperspektive, Aufsicht, Normalsicht, Untersicht, Froschperspektive).
- Die Szene ist eine Zeichnung. `generate` schneidet die Einstellungsgröße als Bildausschnitt aus einer großen
  Zeichnung; die Perspektiven sind fest gezeichnete Bilder.
- Antwort und Modi wie im Kern.
- `check` nimmt die Einstellungsgröße des Bauplans an und, wo zwei Größen ineinander übergehen, beide.
- `reason`: „Du siehst nur die Augen der Figur. Das ist eine Detailaufnahme, keine Großaufnahme: Bei ‚Groß‘ siehst du
  das ganze Gesicht.“
- Jedes Bild hat eine Beschreibung in Worten, die das Bild beschreibt, ohne die Lösung zu nennen.
- Siehe Offene Punkte 1.

## Daten und Generator

- **Szene:** `id`, Titel, eine Folge von Sätzen. Jeder Satz liegt in mehreren Fassungen vor, eine je Einstellung.
- **Fassung:** `id`, die Sätze dieser Einstellung, die Einstellung als Objekt, zum Beispiel
  `{ form: 'ich' | 'er-sie', sicht: 'innen' | 'aussen', abstand: 'nah' | 'fern' }`. Ein Regler, den die Szene nicht
  entscheidet, heißt `offen`. Je Regler und Fassung ein Signal mit Zeile für `reason`.
- **Regler:** `id`, Name, Stufen (`id` und Wort). Nutzer ergänzen Regler und Stufen als Daten.
- `generate(seed)` wählt Szene, Fassung und Modus. Für `waehlen` nimmt es nur Fassungen, die es gibt; es erfindet keine.
- Regeln:
  - Die Fassungen sind von Hand geschrieben; die Texte sind fest. Jede Fassung ist ein guter Text, keine mechanische
    Umformung.
  - Für `waehlen` braucht eine Szene zu jeder benutzten Einstellung mindestens eine Nachbarin, die sich in genau einem
    Regler unterscheidet.
  - Jede Fassung zeigt jede gesetzte Stellung an einem Signal, das das Kind finden kann. Fehlt es, steht der Regler
    auf `offen`.
  - Wörtliche Rede mit „ich“ kommt absichtlich vor, damit `reason` die Falle zeigen kann.
  - Meist alltagsnah, ab und zu absurd, immer sprachlich richtig. Keine Gewalt, keine Beleidigung, keine echten Personen.

## Dateien

- `src/components/ErzaehlerKamera.vue`, `src/components/ErzaehlerKamera.ts` (Logikmodul: `generate`, `check`, `solution`,
  `wrong`, `reason`, `describe`, `about`), `ErzaehlerKamera.test.ts`.
- Daten: `src/components/szenen.ts` (Szenen und Regler der App), oder als Props im Block.

## Bauen und Kopieren

Wer es zuerst braucht, baut es nach dieser Beschreibung. Alle späteren Apps kopieren die Dateien von der App, die es
zuerst gebaut hat, und nennen die Herkunft im Dateikopf. Sie dürfen erweitern (neue Regler, Stufen, Szenen), aber nicht
umbauen. Ändert sich das Konzept, ändert man diese Beschreibung.

## Offene Punkte

1. **Filmkamera berührt den Kern.** Die Szene ist ein Bild statt Text, die Fassung ein Bildausschnitt, und `check` nimmt
   benachbarte Größen an. Das ist eine andere Form der Daten und eine andere Regel als `offen`. Entscheiden: ein Modus
   von `ErzaehlerKamera` mit eigenem Datentyp, oder eine eigene Komponente `FilmKamera`, die nur die Regler übernimmt.
   Zeichnungen als SVG in der App; die Größengrenze von 20 kB gzip je Komponente beachten.
2. **Unmögliche Einstellungen.** Mit fünf Reglern entstehen Paare, die sich widersprechen: `sicht: 'innen'` mit
   `verhalten: 'neutral'`, `sicht: 'aussen'` mit `verhalten: 'personal'`. Eine falsche Fassung „in genau einem Regler
   anders“ darf keine solche Einstellung tragen. Festlegen, welche Paare verboten sind. Fachlich prüfen.
3. **Sicht und Verhalten überschneiden sich.** Neutral heißt außen, personal heißt innen bei einer Figur. Klären, ob
   E30 den Regler `sicht` ausblendet, wenn `verhalten` da ist.
4. **Ich-Erzähler und Verhalten.** Ein Ich-Erzähler kann im Rückblick mehr wissen als damals (erzählendes und erlebendes
   Ich). Fachlich prüfen, welche Stellungen von `verhalten` bei `form: 'ich'` gelten.
5. **Tempo wechselt im Text.** Eine Szene kann erst raffen und dann dehnen. Vorschlag: Tempo gilt je Fassung nur, wenn es
   durchgehend gleich ist; sonst `offen`, oder die Szene wird geteilt.
6. **`verschieben` und die Runtime.** Ein Block, der keine `answer` ausgibt, ist keine Übung. Prüfen, dass die Komponente
   in diesem Modus kein `answer` sendet und kein Beispiel für `accepted`/`rejected` braucht.
7. **Lyrisches Ich (E22, Kapitel 6)** nutzt das Bild der Kamera, nicht die Komponente. Keine Erweiterung nötig.
