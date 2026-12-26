# K-10 Argumentationsbaukasten

These, Begründung und Beispiel oder Beleg sind Bausteine, die das Kind zu einem Argument zusammensteckt, und Pro und Contra liegen auf einer Waage.

Zuerst gebaut in: `lernapps/deutsch-miteinander-sprechen-und-ueberzeugen` (E08, #1483), Branch `work`: `Argumentbaukasten.vue/.ts/.test.ts`, Daten `src/data/streitfragen.yaml` und `baukasten-texte.yaml`. Kernmodi `stecken`, `waage`, `pruefen`; Erweiterung `sortieren` (Prop `typen`: These, Begründung, Beispiel oder Grund, Überredung); Props `seiteVorgeben`, `mitStoerer`; Ablege-Knöpfe unter der Karte. Offen: Waage ohne Störer, Stecken mit nur einem Argument.

Erweitert in: `lernapps/deutsch-miteinander-sprechen-und-ueberzeugen` (Überarbeitung, PR #4): Feld `zwei` im Modus `stecken` (zwei Argumente stecken).

Erweitert in: `lernapps/deutsch-eroertern-debattieren` (E29, #1504), Commit `381b142`: Modi `dialektik` (Reißverschluss, Gegenseite zuerst) und `zerlegen` (mit Typ `information`), Feld `quelle` mit Quellenpflicht. Dazu eigene Komponente `Gliederung` (`765779e`).
Erweitert in: `lernapps/deutsch-argumentieren-und-diskutieren` (E23, #1498), Branch `work`, ab Commit `cfe73e6`: Beleg als eigener Typ beim Sortieren, Störer `zirkel`, Feld `warum` je Begründung, Meldung mit Fehlerzahl; Stand `8f47428`: Modi `vergleichen`, `ordnen`, `entkraeften`; Störer `zirkel` gilt beim Stecken auch als These; Meldungen mit `{typ}`, beim Prüfen je Teil.

- Die **These** sagt, was ich meine.
- Die **Begründung** sagt, warum.
- Das **Beispiel** oder der **Beleg** zeigt, dass es stimmt: Ein Beispiel erzählt einen Fall, ein Beleg sagt, woher man es weiß (Zählung, Befragung, Schriftstück, Fachperson). Eine Begründung nennt nie eine Quelle (geschärft in E23; „eine Zahl macht noch keinen Beleg“).
- Was keine Begründung ist, aber so tut (Drohung, Schmeichelei, Versprechen, „alle machen das“, Behauptung ohne Grund), ist **Überredung**. Solche Störer passen in keinen Slot.

## Wer es nutzt

- **E08 Miteinander sprechen und überzeugen** (lernapps/apps#1483): führt These, Begründung, Beispiel, die Waage und die Störer ein; an Station 2 des Schreibfahrplans (K-01) steckt das Kind die Argumente seiner Stellungnahme.
- **E09 Vortragen und Szenen spielen** (lernapps/apps#1484): nur in der Buchvorstellung; These ist die Empfehlung, das Beispiel eine Stelle aus dem Buch, die Waage zeigt, was gefallen hat und was weniger.
- **E23 Argumentieren und diskutieren** (lernapps/apps#1498): übt den Beleg, füllt das Gewicht, ordnet nach Gewicht, ergänzt Gegenargument und Entkräftung.
- **E29 Erörtern, debattieren, Argumentation untersuchen** (lernapps/apps#1504): zerlegt fremde Texte, ordnet beide Seiten nach Sanduhr oder Reißverschluss, gibt jedem Beleg eine Quelle; Baukasten und Gliederung liegen an Station 2 des Schreibfahrplans.

## Aussehen und Bedienung

Mockup: [mockups/K-10-argumentbaukasten.html](mockups/K-10-argumentbaukasten.html)

- Oben die Streitfrage. Links ein Vorrat an Bausteinen, rechts die Slots eines Arguments, darunter die Waage. Unter 30 rem steht alles untereinander: Vorrat, Slots, Waage.
- Jeder Slot trägt seinen Namen und seine Frage: These „Was meine ich?“, Begründung „Warum?“, Beispiel oder Beleg „Woran sieht man das?“.
- Das Kind tippt einen Baustein an und dann einen Slot. Ein Baustein im Slot lässt sich antippen und geht zurück in den Vorrat.
- Die Waage hat zwei Schalen mit Beschriftung (Standard „Pro“ und „Contra“). Mit Gewichten neigt sie sich; daneben steht die Summe als Text („Pro 5, Contra 3: Die Waage neigt sich zu Pro.“).
- Tastatur: Tab erreicht Bausteine, Slots und Schalen, Enter wählt und legt ab, Escape hebt die Wahl auf. In `ordnen` und `dialektik` verschieben Pfeil hoch und runter.
- Screenreader: Slots und Schalen sind Knöpfe mit Namen, Frage und Inhalt („Slot Begründung, leer“). Bausteine melden `aria-pressed`. Die Neigung der Waage steht als Text, nicht nur als Bild.
- Nie nur Farbe: Seiten tragen Wörter, Gewichte Zahlen und Punkte, Typen Namen.
- „Prüfen“, die Rückmeldung und „Lösung zeigen“ zeichnet die Runtime. Mit `checked` bleibt die Antwort stehen.

## Modi

### `stecken` (Kern, E08)

- **Aufgabe (`generate(seed, props)`, `props.modus`):** eine Streitfrage und ein Vorrat von Bausteinen. Bei generierten Streitfragen setzt ein Bauplan die Frage zusammen („Soll [wer] [was] bekommen?“) und zieht Begründungen und Beispiele aus kuratierten Listen zu diesem „was“. Dazu ein bis zwei Störer und ein bis zwei Bausteine eines anderen Arguments.
- **Antwort:** je Slot eine Baustein-ID: `{ these, begruendung, beispiel }`; der dritte Slot nimmt Beispiel oder Beleg.
- **`check`:** Der Typ passt zum Slot, die Begründung zur Seite der These, das Beispiel zur selben `argumentId` wie die Begründung. Passen mehrere Bausteine, gilt jeder.
- **`reason`:** nennt den Slot und die Frage, die der Baustein nicht beantwortet. Nie nur „falsch“. Beispiele: „Das ist ein Beispiel: Es erzählt einen Fall. Die Begründung muss sagen, warum. Frag: Beantwortet der Satz ‚Warum?‘“ – „Das ist Überreden: Der Satz droht, nennt aber keinen Grund.“ – „Das Beispiel zeigt etwas anderes als die Begründung.“

### `waage` (Kern, E08)

- **Aufgabe:** zwei bis sechs fertige Argumente einer Streitfrage.
- **Antwort:** je Argument die Seite, `Record<argumentId, 'pro' | 'contra'>`.
- **`check`:** Die Seite stimmt.
- **`reason`:** „Dieser Grund spricht gegen die These. Er gehört auf die andere Seite der Waage.“

### `pruefen` (Kern, E08)

- **Aufgabe:** ein gestecktes Argument mit einem Fehler.
- **Antwort:** der Slot, der nicht passt.
- **`check`:** Der fehlerhafte Slot ist gefunden.
- **`reason`:** nennt die Frage des Slots und warum der Baustein sie nicht beantwortet.

### Erweiterungen der Nutzer

| Erweiterung | Von | Was |
|---|---|---|
| Feld `gewicht` (1 bis 3) | im Kern angelegt, gefüllt von E23 (#1498) | folgt drei Fragen: Wie viele betrifft es? Wie schwer wiegt die Folge? Ist es belegt? Die Waage neigt sich nach der Summe der Gewichte. |
| Modus `ordnen` | E23 | Antwort: Reihenfolge der Argumente einer Seite. `check` nimmt jede Reihenfolge an, in der das Gewicht nicht fällt; gleiche Gewichte dürfen tauschen. `reason`: „‚Pinguine frieren sonst‘ wiegt schwerer als ‚Eis schmeckt gut‘: Es geht um die Gesundheit. Das stärkste Argument kommt zuletzt.“ |
| Typen `gegenargument` und `entkraeftung` | E23 | Eine Entkräftung hat die `argumentId` ihres Gegenarguments. In `stecken` gibt es dann die Slots Gegenargument, Entkräftung, eigenes Argument. `reason`: „Diese Antwort geht auf ein anderes Gegenargument ein.“ oder „Das wiederholt nur dein Argument. Eine Entkräftung zeigt, warum das Gegenargument nicht trägt oder weniger wiegt.“ |
| Modus `zerlegen` | E29 (#1504) | Aufgabe: ein fremder Text, in Sätze oder Satzgruppen geteilt. Antwort: je Teil ein Typ (These, Begründung, Beispiel, Beleg, Gegenargument, Entkräftung, Überredung, Information). `check` gegen die Lösung des Texts; trägt ein Satz zwei Typen, gilt jeder. `reason` zeigt die Frage zum Typ und das Signalwort („‚denn‘ leitet hier eine Begründung ein“). Die Texte sind fest. |
| Feld `quelle` am Beleg | E29 | Wer sagt das, wo steht es? Ein Beleg ohne Quelle meldet: „Woher stammt die Zahl? Gib die Quelle an.“ |
| Modus `dialektik` | E29 | Argumente beider Seiten in eine Reihenfolge nach einem Muster. Sanduhr: erst alle Argumente der Gegenseite vom stärksten zum schwächsten, dann die eigenen vom schwächsten zum stärksten. Reißverschluss: Pro und Contra wechseln, das eigene stärkste Argument kommt zuletzt. `check`: Seite und Gewicht passen zum Muster. `reason` nennt das Muster und die Stelle, an der es bricht. |
| Streitfrage aus einer Buchkarte („Soll ich dieses Buch lesen?“), Beispiel = Stelle aus dem Buch | E09 (#1484) | Daten |

## Daten und Generator

Datei `src/data/streitfragen.yaml` (Nachtrag 3):

- **Streitfrage:** `{ id, frage, these: { pro, contra }, bausteine }`.
- **Baustein:** `{ id, text, typ, seite, argumentId, art?, gewicht?, quelle? }`.
  - `typ`: `these`, `begruendung`, `beispiel`, `beleg`, `stoerer`; erweitert um `gegenargument`, `entkraeftung` (E23).
  - `seite`: `pro` oder `contra`.
  - `art` bei Störern: `drohung`, `schmeichelei`, `versprechen`, `alle-machen-das`, `behauptung-ohne-grund`.
  - `gewicht`: 1 bis 3, kuratiert.
  - `quelle`: beim Beleg, Text der Quellenangabe (E29).
- **Bauplan:** „Soll [wer] [was] bekommen?“; je „was“ eine kuratierte Liste von Begründungen, Beispielen und Belegen für beide Seiten.

Regeln der Daten:

- Jede Begründung beantwortet „Warum?“ und spricht für genau eine Seite.
- Jedes Beispiel und jeder Beleg gehört zu genau einer `argumentId` und stützt nur diese Begründung.
- Ein Störer passt in keinen Slot. Er klingt wie ein Grund, nennt aber keinen.
- Bausteine eines anderen Arguments als Ablenker gehören klar zu einer anderen Begründung.
- Gewichte folgen den drei Fragen und sind so verteilt, dass eine Aufgabe in `ordnen` eine eindeutige Richtung hat.
- Belege nennen erfundene, als erfunden erkennbare Quellen oder echte, geprüfte. Keine falsche Tatsache als Beleg.
- Meist alltagsnah, ab und zu absurd („Soll das Lehrerzimmer ein Trampolin bekommen?“), aber grammatisch richtig. Keine echten Personen, keine Gewalt, nichts, was eine Gruppe herabsetzt.

## Dateien

- `src/components/Argumentbaukasten.vue`: die Komponente.
- `src/components/argumentbaukasten.ts`: Logikmodul mit `generate`, `check`, `solution`, `wrong`, `reason`, `unanswered`, `describe`, `about`. Der Name in Kleinschreibung stammt aus dem alten Vertrag; die Runtime erwartet `<Name>.ts` neben `<Name>.vue`, also `Argumentbaukasten.ts`. Siehe Offene Punkte.
- `src/components/Argumentbaukasten.test.ts`: Tests.
- `src/data/streitfragen.yaml` (dazu `baukasten-texte.yaml`): Streitfragen und Bausteine, wie in E08 gebaut.
- Props: `modus` (`stecken`, `waage`, `pruefen`; erweitert `ordnen`, `zerlegen`, `dialektik`), `streitfrage` (optional, sonst generiert), `seiten` (Beschriftung der Schalen, Vorschlag), `seed`, `checked`.

## Bauen und Kopieren

Wer den Argumentationsbaukasten zuerst braucht, baut ihn nach dieser Beschreibung. Jede spätere App kopiert die Dateien von der App, die ihn zuerst gebaut hat, und nennt die Herkunft im Dateikopf. Sie darf Typen, Felder, Modi und Streitfragen ergänzen. Die Slots These, Begründung, Beispiel oder Beleg, die Störer, die Waage und die Form von Aufgabe und Antwort der Kernmodi ändert sie nicht. Ändert sich das Konzept, ändert man diese Beschreibung.

## Offene Punkte

1. **K-09 und K-10.** Deutungstreppe (E30, #1505) und Argumentationsbaukasten gehen beide von einer Aussage über einen Beleg zu einer Begründung. Aus dem Überblick #488: Vor dem Bauen klären, ob es ein Konzept ist.
2. **Neue Typen in `zerlegen`.** E29 nennt „Überredung“ und „Information“. „Überredung“ entspricht dem Typ `stoerer`; „Information“ gibt es im Kern nicht. Vorschlag: neuer Typ `information` (ein Satz, der nur informiert und nichts stützt), nur in `zerlegen`. Zu entscheiden.
3. **Arten von Argumenten.** E29 Kapitel „Sachtextanalyse“ bestimmt Faktenargument, Autoritätsargument, normatives Argument. Das wäre ein neues Feld an der Begründung (`argumentart`). Noch nicht im Vertrag.
4. **Andere Beschriftung der Waage.** E08 legt im Kapitel zu Konflikten die Anliegen zweier Menschen auf die Waage, E09 „hat gefallen“ und „weniger“. Vorschlag: Prop `seiten` beschriftet die Schalen; die Werte bleiben `pro` und `contra`. Zu entscheiden, ob die Konfliktwaage den Baukasten überhaupt nutzt; laut E08 sind Konflikte feste Aufgaben.
5. **Zirkel als Fehler.** E23 übt Begründungen, die nur die These wiederholen („Hausaufgaben sind schlecht, weil sie nicht gut sind“). Vorschlag: Störer-Art `zirkel`, oder `behauptung-ohne-grund` nutzen. Zu entscheiden.
6. **`dialektik` braucht die eigene Seite.** Sanduhr und Reißverschluss hängen davon ab, welche Seite das Kind vertritt. Die Aufgabe muss `eigeneSeite` tragen. Offen ist, ob der Reißverschluss mit Pro oder Contra beginnt; Vorschlag: mit der Gegenseite, damit die eigene Seite zuletzt steht.
7. **Name des Logikmoduls.** Erledigt: `Argumentbaukasten.ts` (PascalCase, Nachtrag 2).
8. **Plan-Werkzeug im Schreibfahrplan.** E08 und E29 lassen den Baukasten an Station 2 „sich öffnen“. Das gehört zu K-01, Offener Punkt 2.
