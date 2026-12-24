# K-07 Erzählkurve

Einleitung, Spannungsaufbau, Höhepunkt und Schluss liegen als Kurve auf dem Bildschirm, und das Kind legt Textstücke darauf, prüft Geschichten und plant eigene.

Zuerst gebaut in: `lernapps/deutsch-maerchen-fabeln-sagen` (E15, #1490), Branch `work`: `Erzaehlkurve.vue/.ts` (Modi `legen` mit `folgen`, `planen`; `pruefen` noch nicht gebaut). Entschieden: Einleitung und Schluss müssen erst ab vier Stichworten belegt sein. Platzhalter für `reason`: `{gewaehlt}`. Die alten Platzhalter bleiben.

Erweitert in: `lernapps/deutsch-gedichte-novelle-drama` (E31, #1506): Erzählkurve fünfteilig (Zone „fallend“), mit markierbarem retardierendem Moment.
Erweitert in: `lernapps/deutsch-eine-erzaehlung-schreiben` (E11, #1486), Branch `work`, ab Commit `b517dd0`: Modi `pruefen` (die Geschichte steht in Reihenfolge da, nicht auf der Kurve, sonst sieht man die leere Zone ohne Nachdenken) und `vergleichen` (`versatz` weit oder knapp); Geschichten aus `Erzaehlbaukasten` (Prop `themen`); `reizlisten`; freie Pläne (`plan.frei`, `muster`; Rückmeldung prüft nur: jedes Wort hat einen Platz, genau ein Höhepunkt, Einleitung und Schluss ab vier Wörtern); Kurve nach „Prüfen“.

Die vier Grundzonen und ihre Reihenfolge stehen fest:

| Zone | Was dort geschieht | Kurve |
|---|---|---|
| Einleitung | stellt Figuren, Ort und Zeit vor | flach |
| Spannungsaufbau | ein Problem taucht auf und wird größer | steigt |
| Höhepunkt | hier entscheidet sich, wie es ausgeht | oben |
| Schluss | löst die Spannung und rundet ab | fällt |

Hauptteil heißt alles von Spannungsaufbau bis Höhepunkt.

## Wer es nutzt

- **E11 Eine Erzählung schreiben** (lernapps/apps#1486): führt die Kurve ein, nutzt sie als Schreibplan (Reizwörter, Erzählkern) und als Prüfwerkzeug für eigene Texte.
- **E15 Märchen, Fabeln, Sagen** (lernapps/apps#1490): im Schreibkapitel; die Lügengeschichte steigert ihre Übertreibungen bis zum Höhepunkt, die Fabel ist eine kurze, steile Kurve mit der Pointe als Höhepunkt.
- **E22 Erzähler, Kurzgeschichte, Ballade** (lernapps/apps#1497): die Kurzgeschichte bricht die Kurve; Einleitung fehlt, der Schluss bleibt oft offen, dazu die Marke „Wendepunkt“.
- **E31 Gedichte, Novelle, Drama analysieren** (lernapps/apps#1506): fünf Abschnitte für das geschlossene Drama und die Marke „Wendepunkt“ für die Novelle.

## Aussehen und Bedienung

Mockup: [mockups/K-07-erzaehlkurve.html](mockups/K-07-erzaehlkurve.html)

- Oben eine gezeichnete Kurve (SVG), darunter vier Zonen als Ablagen in derselben Reihenfolge. Jede Zone trägt Nummer, Namen und eine Leitfrage: „Wer, wann, wo?“, „Wird das Problem größer?“, „Entscheidet sich hier, wie es ausgeht?“, „Wie endet die Geschichte?“ (geändert aus E11: „Löst es sich?“ war irreführend, weil sich das Problem im Höhepunkt löst)
- Die Abschnitte liegen als Karten unter den Zonen. Das Kind tippt eine Karte an und dann eine Zone. Im Spannungsaufbau verschiebt es die Karten mit „hoch“ und „runter“ in die Reihenfolge.
- Tastatur: Tab erreicht Karten und Zonen, Enter wählt. Die Ziffern 1 bis 4 legen die gewählte Karte in eine Zone. In einer Zone verschieben Pfeil hoch und runter die Karte. Escape hebt die Wahl auf.
- Screenreader: Die Kurve ist Schmuck (`aria-hidden`), die Zonen sind eine geordnete Liste von Knöpfen mit Namen und Zahl der Karten. Karten melden `aria-pressed`; eine gelegte Karte nennt Zone und Platz („Spannungsaufbau, Platz 2 von 3“).
- Nie nur Farbe: Zonen haben Nummer und Namen, die Marke „Wendepunkt“ ist ein Wort mit Rahmen, eine fehlende Zone trägt das Wort „fehlt“.
- Nach dem Prüfen (`checked`) zeichnet die Komponente die Kurve so, wie die Antwort des Kindes sie ergibt. So sieht es, wo seine Kurve zu früh steigt oder zu früh fällt (E11).
- 360 px: Die Kurve skaliert auf die Breite. Unter 30 rem stehen die Zonen untereinander; ihre Nummern stehen auch auf der Kurve. Kein waagerechtes Scrollen.
- „Prüfen“, die Rückmeldung und „Lösung zeigen“ zeichnet die Runtime.

## Modi

### `legen` (Kern)

- **Aufgabe (`generate(seed, props)`):** drei bis acht Abschnitte einer Geschichte, gemischt.
- **Antwort:** je Abschnitt die Zone; im Spannungsaufbau zusätzlich die Reihenfolge. Form: `{ zonen: Record<abschnittId, zoneId>, folge: abschnittId[] }`.
- **`check`:** Jede Zone stimmt. Im Spannungsaufbau stimmt die Reihenfolge. Erlaubt eine Geschichte zwei Reihenfolgen, steht das in den Daten, und beide gelten.
- **`reason`:** nennt das Merkmal der richtigen Zone. Beispiele: „Dieser Abschnitt stellt Figur, Ort und Zeit vor. Das ist die Einleitung.“ – „Hier entscheidet sich noch nichts, das Problem wird nur größer. Das gehört zum Spannungsaufbau.“ Bei der Reihenfolge: „‚Er suchte sogar in der Gießkanne‘ kommt nach ‚Der Schlüssel fehlte‘: Erst taucht das Problem auf, dann wird es größer.“

### `planen` (Kern)

- **Aufgabe:** statt Abschnitten Stichworte oder Reizwörter (E11: drei Wörter aus drei Listen, Figur oder Gegenstand, Ort, Ereignis; meist passend, ab und zu absurd).
- **Antwort:** je Stichwort die Zone.
- **`check`:** Jedes Stichwort hat einen Platz, genau ein Stichwort liegt am Höhepunkt, Einleitung und Schluss sind belegt. Mehr prüft `check` nicht, denn es gibt viele gute Pläne. Siehe Offene Punkte zum Widerspruch bei drei Reizwörtern.
- **`reason`:** nennt die leere Zone („Die Einleitung ist noch leer. Wer, wo, wann?“) oder sagt, dass zwei Höhepunkte gesetzt sind.

### `pruefen` (Kern, im alten Vertrag nur genannt)

Der Vertrag führte `pruefen` als Wert der Prop `modus`, beschrieb ihn aber nicht. E11 übt: „Den Abschnitt finden, der fehlt: Hat die Geschichte keinen Schluss oder keinen Höhepunkt?“ Vorschlag:

- **Aufgabe:** die Abschnitte einer Geschichte, schon auf der Kurve gelegt; eine Zone fehlt.
- **Antwort:** die Zone, die fehlt (`zoneId`).
- **`check`:** gegen die fehlende Zone der Aufgabe.
- **`reason`:** nennt die Frage der fehlenden Zone („Wie geht es aus? Die Geschichte endet am Höhepunkt. Es fehlt der Schluss.“).

### Erweiterungen der Nutzer

| Erweiterung | Von | Kern berührt? |
|---|---|---|
| Eigene Geschichten und Beschriftungen, etwa „Ausgangslage“ für das Märchen | E15 (#1490) | nein, Daten |
| Abschnitte aus Fabeln und Lügengeschichten; `reason` nennt, ob ein Abschnitt die Übertreibung steigert oder löst | E15 | nein, Daten |
| Zone als „fehlt“: In den Daten fehlt eine Zone (Kurzgeschichte ohne Einleitung). Im Modus `legen` markiert das Kind die Zonen, die fehlen. Antwort bekommt `fehlt: zoneId[]`. | E22 (#1497) | Antwort wird erweitert, siehe Offene Punkte |
| Marke „Wendepunkt“: Das Kind setzt sie auf genau einen Abschnitt. Antwort bekommt `wendepunkt: abschnittId`. `check` vergleicht mit dem Abschnitt, den die Daten als Wendepunkt führen. | E22, E31 (#1506) | Antwort wird erweitert |
| Fünf Abschnitte des geschlossenen Dramas: Exposition, steigende Handlung, Höhepunkt, fallende Handlung mit retardierendem Moment, Katastrophe. Die Grundzonen werden beschriftet und unterteilt: Einleitung = Exposition, Spannungsaufbau = steigende Handlung, Höhepunkt = Höhepunkt, Schluss = fallende Handlung + Katastrophe. | E31 | Unterteilung einer Zone, siehe Offene Punkte |
| Marke „retardierendes Moment“ in der fallenden Handlung („Wo scheint die Rettung noch möglich?“) | E31 | wie Wendepunkt, Vorschlag |

## Daten und Generator

Eine Geschichte ist: `{ id, titel, abschnitte, folgen?, fehlt?, wendepunkt?, bauform? }`.

- `abschnitte`: `{ id, text, zone, rang }`. `rang` ordnet die Abschnitte innerhalb einer Zone.
- `folgen`: weitere erlaubte Reihenfolgen im Spannungsaufbau.
- `fehlt`: Zonen, die in dieser Geschichte fehlen.
- `bauform`: Standard die vier Grundzonen. Eine Bauform darf Beschriftungen ergänzen und eine Zone in Teile unterteilen (Drama).
- `zonen`-Prop: Standard die vier Zonen; Nutzer ergänzen Beschriftungen.

Generiert werden kurze Geschichten aus einem Bauplan (in E11 das eigene Modul `Erzaehlbaukasten.ts`): Figur, Ort, Zeit (Einleitung), Problem, zwei bis drei Steigerungen (Spannungsaufbau), Entscheidung (Höhepunkt), Lösung (Schluss). Jedes Glied liefert einen Abschnitt im Präteritum und kennt seine Zone. So weiß der Generator die Lösung, bevor er mischt. Fest sind Geschichten, die als Ganzes stimmen müssen: Spannungsmittel in echten Texten, Kurzgeschichten, Novellen, Dramen.

Regeln der Daten:

- Ein Abschnitt hat ein bis drei Sätze und gehört eindeutig zu einer Zone.
- Jede Geschichte hat genau einen Höhepunkt, außer die Zone steht in `fehlt`.
- Steigerungen sind sichtbar gesteigert: Jede folgende macht das Problem größer. Ist die Reihenfolge offen, stehen alle erlaubten Folgen in `folgen`.
- Geschichten aus dem Bauplan stehen im Präteritum.
- Werke anderer nur gemeinfrei oder mit klarer Lizenz, mit Quelle auf der Seite.
- Meist alltagsnah, ab und zu absurd, aber grammatisch richtig. Keine Gewalt, keine echten Personen, nichts, was eine Gruppe herabsetzt.
- Die App speichert und sendet keine Texte der Kinder.

## Dateien

- `src/components/Erzaehlkurve.vue`: die Komponente.
- `src/components/Erzaehlkurve.ts`: Logikmodul mit `generate`, `check`, `solution`, `wrong`, `reason`, `unanswered`, `describe`, `about`.
- `src/components/Erzaehlkurve.test.ts`: Tests.
- `src/components/geschichten.ts` (Vorschlag für den Namen): feste Geschichten der App.
- `src/components/erzaehlbaukasten.ts`: Bauplan für generierte Geschichten. Gehört zu E11, nicht zum Konzept; wer generieren will, kopiert ihn mit.
- Props: `abschnitte`, `zonen`, `modus` (`legen`, `planen`, `pruefen`), `seed`, `checked`.

## Bauen und Kopieren

Wer die Erzählkurve zuerst braucht, baut sie nach dieser Beschreibung. Jede spätere App kopiert die Dateien von der App, die sie zuerst gebaut hat, und nennt die Herkunft im Dateikopf. Sie darf Geschichten, Beschriftungen, Bauformen, Marken und Felder ergänzen und eine Zone unterteilen. Die vier Grundzonen und ihre Reihenfolge ändert sie nicht. Ändert sich das Konzept, ändert man diese Beschreibung.

## Offene Punkte

1. **`pruefen` ist nicht beschrieben.** Der alte Vertrag nennt den Modus, aber weder Aufgabe noch Antwort. Vorschlag oben: die fehlende Zone finden. E11 übt außerdem „zwei Geschichten vergleichen, von denen eine ihren Höhepunkt zu früh verrät“; das wäre ein vierter Modus `vergleichen`. Zu entscheiden.
2. **Drei Reizwörter, vier Bedingungen.** E11 Kapitel 3 legt drei Reizwörter auf Einleitung, Auslöser des Problems und Höhepunkt. `check` im Modus `planen` verlangt aber auch einen belegten Schluss. Mit drei Wörtern geht beides nicht. Vorschlag: Im Modus `planen` prüft `check` nur „jedes Wort hat einen Platz, genau ein Höhepunkt“; Einleitung und Schluss nur, wenn die Aufgabe mindestens vier Stichworte hat. Zu entscheiden.
3. **„Fehlt“ und „offen“.** E22 sagt: Die Kurzgeschichte endet oft offen. Ein offenes Ende ist ein letzter Abschnitt ohne Lösung, kein fehlender Schluss. Zu entscheiden, ob „offen“ ein eigener Zustand neben „fehlt“ wird oder ob der letzte Abschnitt im Schluss liegt und `reason` das offene Ende nennt.
4. **Wendepunkt und Höhepunkt.** In der Kurzgeschichte und im Drama ist der Wendepunkt oft der Höhepunkt (E31: „Höhepunkt: Die Handlung wendet sich“). Vorschlag: Wendepunkt ist eine Marke auf einem Abschnitt, unabhängig von der Zone. Fachlich prüfen, ob die App beide Begriffe für dieselbe Stelle nutzen darf und wie `reason` den Unterschied erklärt.
5. **Kurvenform des Dramas.** Beim Drama liegt der Höhepunkt in der Mitte (3. Akt), bei der Erzählung spät. Die fallende Handlung steigt am retardierenden Moment kurz an. Vorschlag: Die Bauform trägt ihre eigene Kurvenform als Daten; Zonen und Reihenfolge bleiben. Fachlich prüfen.
6. **Antwort wird größer.** „Fehlt“, Wendepunkt und retardierendes Moment erweitern die Antwort um optionale Felder. Das bleibt rückwärts verträglich, wenn `check` fehlende Felder nur dann verlangt, wenn die Aufgabe sie verlangt.
