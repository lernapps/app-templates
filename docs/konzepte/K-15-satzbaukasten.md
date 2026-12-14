# K-15 Satzbaukasten

Ein TypeScript-Modul ohne Oberfläche: Aus kuratierten Wortlisten mit grammatischen Merkmalen und aus Bauplänen setzt
es beliebig viele grammatisch richtige Sätze zusammen und kennt dabei jede Lösung, weil es den Satz selbst gebaut hat.

Zuerst gebaut in: `lernapps/deutsch-wortarten` (E01, #1477), Branch `work`: `Satzbaukasten.ts` mit Hilfen; Data-Props `nomen`, `verben`, `adjektive`, `adverbien`, `praepositionen`, `konjunktionen`, `bauplaene`, `texte`, dazu `plaene` (ids der Baupläne). Ergänzt von E01: Merkmal `besitzer`, `extra.ohneFach` (für „am“ in „am gelbsten“, „als“ im Vergleich), Valenz `ort` (Pflichtangabe wo/wohin bei legen, stellen, wohnen, liegen, stehen, gehen). Adverbart `kommentar` (Kommentaradverb nach VGGF, zum Beispiel „leider“). Größe gzip: gemeinsamer Teil 6,8 kB.

Es weiß, welches Wort welche Wortart hat, welches Satzglied welche Rolle, welches Verb welche Zeitform, wo ein Zeichen
stehen muss. Es rät nie aus einem fertigen Satz. Die meisten Sätze sind alltagsnah. Ab und zu ist zur Auflockerung
ein absurder Satz dabei, der grammatisch stimmt. Gibt es mehrere richtige Lösungen, nimmt `check` alle an.

## Wer es nutzt

- **E01 Wortarten** (`lernapps/apps#1477`), baut zuerst: Wortlisten, Kernlogik, die ersten Baupläne (einfache Sätze mit
  Nominalgruppen in allen vier Fällen, Präpositionalgruppen, Adjektive, Adverbien, Pronomen, zwei Sätze mit
  Konjunktion).
- **E02 Sätze bauen** (`lernapps/apps#1478`): Satzarten, Objekte und Adverbiale, Attribute (Adjektiv-, Genitiv-,
  Präpositionalattribut), Satzreihe, Satzgefüge, Relativsatz; je Bauplan Pflichtglieder und erlaubte Stellungen.
- **E03 Zeitformen** (`lernapps/apps#1479`): Zeitform und Zeitangabe, mehrteilige Prädikate (Perfekt,
  Plusquamperfekt, Futur I und II), Satzgefüge mit „nachdem“, „als“, „während“, „bevor“.
- **E04 Satzzeichen** (`lernapps/apps#1476`): Satzarten, wörtliche Rede, Aufzählung, Satzreihe, Satzgefüge; je Lücke
  das Zeichen, das stehen muss, das stehen darf, oder keins.
- **E06 Verwandte Wörter, Großschreibung, Nachschlagen** (`lernapps/apps#1481`): Nominalisierungen nach Artikel,
  „das“ als Artikel, Demonstrativ- und Relativpronomen, „dass“ nach Verben des Sagens und Denkens, Fehlertexte.
- **E17 Satz und Verb** (`lernapps/apps#1492`): Feldangabe je Karte, Adverbialsätze, Subjekt- und Objektsätze,
  Infinitiv- und Partizipgruppen, Passiv, Modalverben, Konjunktiv II, indirekte Rede; Konjunktiv I und II in den
  Verblisten.
- **E18 Schwierige Fälle: Komma und Rechtschreibung** (`lernapps/apps#1493`): Apposition, nachgestellte Erläuterung,
  Infinitiv- und Partizipgruppen mit Pflicht- oder Kann-Komma, Nominalisierungen mit Signalwörtern, Wortverbindungen;
  je Wort die Schreibung, die gelten muss oder darf.

Komponenten, die ihn brauchen: `SatzKarten` (K-03, K-04), `WortProbe` (K-03), `Zeitstrahl` (K-12) und eigene
Komponenten der Explainer (`WortartenRegal`, `Verbtabelle`, `Umbau`, `Schreibweise`).

## Aussehen und Bedienung

Keine. Das Kind sieht nur, was die Komponenten aus einem `Satz` machen. Das Mockup
[mockups/K-15-satzbaukasten.html](mockups/K-15-satzbaukasten.html) zeigt, was der Generator liefert: einen Bauplan,
mehrere Sätze aus ihm mit ihren Lösungsangaben als Tabelle, Ablenker aus `falsch` und wie ein Nutzer einen Bauplan
ergänzt.

Barrierefreiheit betrifft das Modul trotzdem: Jede Lösungsangabe muss sich als Text sagen lassen, damit `describe` und
`reason` der Komponenten ohne Bild auskommen.

## Modi

Das Modul hat keine Modi. Es hat Teile. Kern ist, was E01 baut; Erweiterungen sind neue Baupläne, Wörter und Felder.

### Kern (E01)

- **Wortlisten** mit allen Merkmalen.
  - Nomen: Grundform, Genus, Pluralform, Formen in allen vier Fällen und beiden Numeri, Sachgruppe (Tier, Ding, Essen,
    Ort, Zeit), Form als Erstglied einer Zusammensetzung.
  - Verben: Infinitiv, Präsensformen aller Personen, Präteritumformen, Partizip II, Hilfsverb im Perfekt (haben oder
    sein), stark, schwach oder unregelmäßig, trennbarer Teil, Valenz (welche Ergänzungen in welchem Fall, Pflicht
    oder frei).
  - Adjektive: Positiv, Komparativ, Superlativ, steigerbar ja oder nein.
  - Adverbien: Art (Zeit, Ort, Art und Weise, Grund).
  - Präpositionen: verlangter Fall (Akkusativ, Dativ, Genitiv, Wechsel).
  - Konjunktionen: nebenordnend oder unterordnend, Bedeutung.
  - Pronomen und Artikel als Tabellen.
- **Bauplan:** ein Objekt mit Satzart, Verbstellung, Zeitform und einer Liste von Gliedern. Jedes Glied hat eine
  Rolle (Subjekt, Prädikat, Objekt, Adverbiale, Attribut, Konjunktion, Nebensatz), eine Form (Nominalgruppe,
  Pronomen, Präpositionalgruppe, Adverb, Nebensatz) und, wo nötig, einen Fall.
- **`baue(bauplan, seed)`** liefert einen `Satz`: die Karten in ihrer Reihenfolge, den Text und alle Lösungsangaben.
  - Jede Karte ist ein Satzglied und kennt Rolle, Pflicht oder frei und ihre Wörter.
  - Jedes Wort kennt Grundform, Wortart und Merkmale (Genus, Numerus, Kasus, Person, Zeitform, finit oder infinit,
    Steigerungsstufe).
  - Zwischen den Karten liegen Lücken mit dem Zeichen, das stehen muss, und den Zeichen, die stehen dürfen.
- **Regeln der Kernlogik:**
  - Derselbe Seed liefert denselben Satz: eigener Zufallsgenerator mit Seed, nie `Math.random`.
  - Subjekt und Prädikat stimmen in Person und Numerus überein.
  - Artikel, Adjektiv und Nomen stimmen in Genus, Numerus und Kasus überein, mit starker, schwacher und gemischter
    Beugung des Adjektivs.
  - Das Verb bekommt genau die Ergänzungen seiner Valenz.
  - Die Präposition bestimmt den Fall. Bei Wechselpräpositionen verlangt Lage (wo?) den Dativ, Richtung (wohin?) den
    Akkusativ.
  - Satzanfang und Nomen sind großgeschrieben.
- **Hilfen für Übungen:** `formen(wort)` liefert die Tabellen (Konjugation, Deklination, Steigerung).
  `falsch(satz, merkmal, seed)` liefert eine plausible falsche Form, zum Beispiel den falschen Fall oder die falsche
  Person. So bekommen Auswahlaufgaben gute Ablenker.
- **Dreiklang jeder Übung, die den Satzbaukasten nutzt:** `generate(seed)` ruft `baue` auf und wählt, was gefragt
  wird. `check(aufgabe, antwort)` vergleicht mit den Lösungsangaben, nie mit einer zweiten Rechnung.
  `reason(aufgabe, antwort)` nennt die Karte oder das Wort, das Merkmal und die Probe, die entscheidet. Dazu liefern
  die Komponenten `solution`, `wrong`, `describe` und `about`, wie die Runtime sie verlangt; `wrong` nimmt seine
  Antwort aus `falsch`.
- **Test:** `satzbaukasten.test.ts` baut jeden Bauplan mit mindestens 1000 Seeds. Er prüft Übereinstimmung, Valenz,
  Großschreibung, vollständige Lösungsangaben und dass `check` die Lösung annimmt und jede Antwort aus `falsch`
  ablehnt.

### Erweiterungen der Nutzer

| Von | Baupläne | Neue Wörter oder Felder |
|---|---|---|
| E02 | drei Satzarten; Objekte und Adverbiale; Adjektiv-, Genitiv-, Präpositionalattribut; Satzreihe, Satzgefüge, Relativsatz direkt nach dem Nomen | je Bauplan: erlaubte Stellungen der Karten (für umstellen und erweitern) |
| E03 | Zeitform mit Zeitangabe; Perfekt, Plusquamperfekt, Futur I und II; Satzgefüge mit nachdem, als, während, bevor und festem Zeitverhältnis; Fehlertexte im Präteritum mit Sprung ins Präsens | Zeitangaben mit Platz auf dem Zeitstrahl (K-12); Verben mit schwankendem Hilfsverb (liegen, sitzen, stehen) markiert und ausgelassen |
| E04 | Satzarten; wörtliche Rede mit Redeverb und Begleitsatz vorn, hinten, in der Mitte; Aufzählung mit und ohne „und“, „oder“; Satzreihe; Satzgefüge mit Nebensatz vorn, hinten, in der Mitte; Fehlertexte | Lücken: Zeichen muss, darf, keins |
| E06 | Nominalisierung nach Artikel; „das“ als Artikel, Demonstrativ- und Relativpronomen; „dass“ nach Verben des Sagens und Denkens; Satz in Kleinbuchstaben für die Großschreibung; Fehlertexte mit Fehlern bekannter Art | Lücke für ein Wort aus `Wortfamilien.ts` |
| E17 | Adverbialsätze, Subjekt- und Objektsätze, Infinitiv- und Partizipgruppen, Passiv, Modalverben, Konjunktiv II, indirekte Rede | Feld je Karte (`vorfeld`, `linkeKlammer`, `mittelfeld`, `rechteKlammer`, `nachfeld`), auch im Nebensatz; Konjunktiv I und II in den Verblisten; alle richtigen Fassungen eines Umbaus |
| E18 | Apposition und nachgestellte Erläuterung (gleicher Fall wie das Bezugswort, das liefert der Kern); Infinitiv- und Partizipgruppen mit Pflicht- oder Kann-Komma; Nominalisierungen mit Signalwörtern; Wortverbindungen in verschiedenen Verbformen | Einschub-Bezug je Karte; je Wort Schreibung muss oder darf (groß/klein, getrennt/zusammen) |

## Daten und Generator

- Die Wortlisten sind kuratiert und kindgerecht. Grenzen: keine Gewalt, keine Beleidigung, keine echten Personen,
  nichts, was eine Gruppe herabsetzt.
- Jedes Wort trägt alle Merkmale, die der Kern verlangt. Ein Wort mit Lücke im Merkmal darf nicht in die Liste.
  Unsichere Fälle (schwankendes Hilfsverb, schwankender Plural, schwankendes Genus) bleiben draußen oder sind markiert
  und werden von Bauplänen gemieden.
- Ein Bauplan legt fest, was gefragt werden kann. Er meidet mehrdeutige Fälle (Präpositionalgruppe als Attribut oder
  Adverbiale; Genitivobjekt nur mit wenigen Verben wie gedenken, bedürfen).
- Absurde Sätze entstehen aus Sachgruppen: Ein Bauplan darf ein Ding als Subjekt eines Tierverbs nehmen („Am Montag
  schenkt der Pinguin dem Kaktus einen Wollschal.“), aber nie gegen die Grenzen oben.
- Ein Nutzer ergänzt einen Bauplan so: neue Datei oder neuer Abschnitt mit Bauplänen, neue Wörter mit allen
  Merkmalen, und jeder neue Bauplan in die Liste, die der Test durchläuft. Der Test läuft grün, bevor der Bauplan in
  eine Aufgabe geht.
- Derselbe Seed liefert in allen Apps denselben Satz, solange Wortlisten und Bauplan gleich sind. Wer Wörter ergänzt,
  ändert die Sätze späterer Seeds; das ist erlaubt.

## Dateien

- `src/components/Satzbaukasten.ts`: Kernlogik (`baue`, `formen`, `falsch`, Zufallsgenerator, Typen `Bauplan`,
  `Satz`, `Karte`, `Wort`). Es liegt unter `src/components/`, weil Komponenten nur von dort importieren dürfen.
- `src/components/satzbaukasten.test.ts`: der Test mit 1000 Seeds je Bauplan.
- Wortlisten und Baupläne in eigenen Dateien neben dem Kern (Vorschlag: `SatzbaukastenWoerter.ts`,
  `SatzbaukastenPlaene<Explainer>.ts`), damit ein Nutzer ergänzt, ohne die Kerndatei anzufassen.
- Verwandte, aber getrennte Module der Nutzer: `Wortfamilien.ts` (E06), `Schreibfaelle.ts` (E18), `Stil.ts` (E26).

## Bauen und Kopieren

Wer es zuerst braucht, baut es nach dieser Beschreibung. Alle späteren Apps kopieren die Dateien von der App, die es
zuerst gebaut hat, und nennen die Herkunft im Dateikopf (Repo und Pfad). Sie dürfen erweitern: neue Baupläne, neue
Wörter, neue Felder. Sie bauen die Kernlogik nicht um. Einen Fehler in der Kernlogik meldet man in dieser
Beschreibung als offenen Punkt; korrigiert wird er an einer Stelle und dann in alle Kopien übernommen. Ändert sich das
Konzept, ändert man diese Beschreibung.

## Kerntypen (entschieden 2026-12-13)

Die Kerntypen hat E01 vorgeschlagen und der Orchestrator bestätigt:
[`kerntypen.ts`](https://github.com/lernapps/deutsch-wortarten/blob/work/.vibe/sketches/kerntypen.ts) im Repo
`lernapps/deutsch-wortarten`. Nach dem Bauen gilt `src/components/Satzbaukasten.ts` dort.

- **Benannte optionale Felder für die Nutzer schon im Kern:** `Karte.feld` (E17), `Karte.stellungen` (E02),
  `Karte.einschubBezug` (E18), `Karte.zeit` (E03), `Wort.schreibung` (E06, E18), `Satz.fassungen` (E04, E17). Im
  Lexikon: `praet`, `partizip2`, `hilfsverb` (auch `"schwankt"`), `klasse`, `trennbar`, `konj1`, `konj2`. Jeder Typ hat
  `extra?` für Unvorhergesehenes. Damit sind die offenen Punkte 1 und 2 erledigt.
- **`Satz`** hat eine flache Liste `woerter` (Index, Grundform, Wortart, `merkmale`, `bezug`). Karten und Teilsätze
  zeigen per Index darauf. `teilsaetze` kennen `finit` und `einleitung`. `luecken` sind `{ nach, muss, darf }`.
- **`formen(wort)`** liefert `Record<string, string>` mit festen Schlüsseln (`"praesens.2.sg"`, `"dat.pl"`,
  `"superlativ"`, `"attr.schwach.nom.f"`). Konjunktiv kommt als neue Schlüssel dazu, die Signatur bleibt.
- **`Bauplan`** ist `{ id, satzart, verbstellung, zeitform, glieder, verb?, verbunden?, absurd? }`. Die Valenz steht
  am Verb.
- **Absurde Sätze:** Jedes Verb nennt im Lexikon die Sachgruppen seines Subjekts. Ein Subjekt außerhalb davon ergibt
  einen absurden Satz, mit der Rate `absurd` (Standard 0,15), am Satz markiert. Heikle Sachgruppen gibt es nicht.
- **Wortlisten sind Daten, nicht Code:** je Liste `src/data/<name>.yaml` (`nomen`, `verben`, `adjektive`, `adverbien`,
  `praepositionen`, `konjunktionen`), dazu `bauplaene.yaml` und `meldungen.yaml` (Texte und `reason`-Vorlagen als
  `{ id, text }` mit Platzhaltern). Die Blöcke reichen sie als Props durch (`nomen: { data: nomen }`), dazu
  `auswahl: [<ids der Baupläne>]`. Grund: Props zählen nicht zum 20-kB-Budget, und Nutzer ergänzen Wörter in YAML.
- **API mit Lexikon als Argument:** `baue(bauplan, seed, lexikon)`, `formen(wort, lexikon)`,
  `falsch(satz, merkmal, seed, lexikon)`; `Lexikon = { nomen, verben, adjektive, adverbien, praepositionen,
  konjunktionen }`. Im Code bleibt nur Logik: Regeln für Formen und Kongruenz, Tabellen von Artikel, Adjektivendung
  und Pronomen, Zufallsgenerator.
- **Formen werden berechnet.** Ein Eintrag speichert nur Ausnahmen (Plural, Genitivendung, n-Deklination, Umlaut,
  unregelmäßige Steigerung).

## Erweiterungen der Nutzer (gemeldet)

- **Zeitformen:** `SatzbaukastenZeitformen.ts` setzt einen gebauten `Satz` in eine Zeitform (finites Verb tauschen,
  Partizip II oder Infinitiv als zweite Prädikatskarte, `Karte.zeit` setzen). Der Kern bleibt Präsens. Zuerst gebaut
  in `lernapps/deutsch-zeitformen` (E03, #1479), Branch `work`: `inZeitform(satz, zeitform | zeitform[], lex)` mit
  trennbaren Verben (Feld `trennbar`), `mitZeitangabe`, `gefuege`, `fehlertext`, `verbformen`; Daten `verben.yaml` mit
  `praet`, `partizip2`, `hilfsverb`, `klasse`, dazu `zeitangaben.yaml`. E02, E17 und E20 kopieren es.
- **Fehlertexte:** eigene Komponente `Fehlertext` (Wort antippen, richtige Form schreiben; was falsch ist, kommt aus der
  Aufgabe). Zuerst gebaut in `lernapps/deutsch-zeitformen` (E03), Commit `e76c7f9` auf `work`: `Fehlertext.vue/.ts/.test.ts`,
  Texte in `meldungen.yaml` unter `fehlertext.*`. Aufgabe `{ auftrag, woerter: {text, zeichen, satz, antippbar}[],
  stellen: {wort, richtig[], satz, grund}[], werte }`; Antwort `{wort, text}[]`; `check`: genau die Stellen angetippt,
  jede Form in `richtig` (Groß-/Kleinschreibung und Leerzeichen zählen nicht). Neue Fehlerarten kommen als eigene
  `quelle` in `generate` (bisher `zeitform`); `check`, `reason` und Vue bleiben. **Offen:** Für Fehler der
  Großschreibung (E06, E18) braucht `check` einen Schalter, der Groß- und Kleinschreibung zählt. E04 und E18 kopieren.
- **Satzarten** (statt Verberst-Zweig im Kern): `SatzbaukastenSatzarten.ts` mit `inSatzart(satz, art, seed, lex)` baut
  aus einem fertigen Aussagesatz eine `entscheidungsfrage`, `ergaenzungsfrage` (Fragewort vorn, `extra.gefragt`,
  `extra.fragewort`) oder `aufforderung` (Befehlsform vorn); Lücke am Ende `muss: "?"` bzw. `"!"`, `satz.extra.satzart`.
  Neues Feld `imperativ` (du-Form) in `verben.yaml`. Achtung: Die Vue-Prop `verben` muss `imperativ?: string`
  deklarieren, sonst schneidet der Build das Feld ab. Zuerst gebaut in `lernapps/deutsch-saetze-bauen` (E02), Commit
  `b66f820` auf `work`.
- **Nebensatz vorn, Mitte, hinten:** `SatzbaukastenNebensatz.ts` mit Test; `nebensatzStellung(satz, "vorn" | "mitte" |
  "hinten")` stellt ein Satzgefüge aus `baue` um, indiziert neu, setzt Kommas vor und hinter dem Nebensatz (`muss: ","`);
  „mitte“ gibt `undefined`, wenn hinter dem Pfosten keine Karte steht; `extra.nebensatz`; Relativsätze ausgenommen.
  `SatzbaukastenSatzarten.ts` exportiert außerdem `zusammen` und `teileVon`. Zuerst gebaut in
  `lernapps/deutsch-saetze-bauen` (E02), Commit `1a8d5b0`.
- **Weitere Module aus E02** (`lernapps/deutsch-saetze-bauen`, Stand `e3cbb63`; alle bauen den Satz über
  `zusammen`/`teileVon` neu, der Kern bleibt): `SatzbaukastenTrennbar.ts` (`mitPartikel`, Feld `partikel` in
  `verben.yaml` für 12 trennbare Verben), `SatzbaukastenAngaben.ts` (`mitAngabe` zeit-akk und art),
  `SatzbaukastenAttribute.ts` (`attributeVon`, `mitPraepAttribut`). Neue Verben `bedürfen`, `gedenken` (valenz
  `[gen]`), Nomen `wasser`, `licht`, `schutz`. Baupläne siehe `bauplaene.yaml` von E02 (Abschnitt E02).
- **Achtung beim Kopieren der Daten:** Der Build kürzt Datensätze auf die Felder, die die Vue-Prop deklariert. Jedes
  neue Feld (`imperativ`, `partikel`, …) muss in der Prop der Komponente stehen, sonst fehlt es still.
- **Zeitformen ausgebaut** (E03, Stand `617a9c2`): `inZeitform` für alle Zeitformen, `gefuege`, `fehlertext` mit
  `fest`, Präteritum-Varianten, Baupläne `zeit-akk`, `zeit-ohne`, `zeit-bewegung`, `zeit-zustand`, `zeit-dauer`,
  `zeit-erzaehlen`.
- **Zeichen** (E04, `lernapps/deutsch-satzzeichen`, `bba543e`): `SatzbaukastenZeichen.ts` mit den Arten reihe,
  sondern, rede, ende, text, teilsaetze; Bauplan-Feld `extra.zeichen`; Redeverben in `redeverben.yaml`; Baupläne in
  `bauplaene.yaml` ab Abschnitt „E04“. Fehlertext dort mit Quelle `zeichen` (eine „Form“ ist Wort samt Zeichen,
  „Äpfel,“).
- **Bekannter Fehler in `SatzbaukastenSatzarten.ts`:** Ergänzungsfrage mit „Wer …?“ behielt das Verb im Plural („Wer
  tragen die Eier?“). Behoben in E02, Commit `0cba94f`, mit Test (`SatzbaukastenSatzarten.test.ts`).
- **Offen: Valenz Pflicht oder weglassbar.** `valenz` unterscheidet nicht, ob ein Objekt Pflicht ist (finden, holen,
  reparieren, legen, stellen) oder weglassbar (lesen, malen, essen, kochen, waschen, putzen, suchen, singen). Für die
  Weglassprobe wichtig. E02 nimmt dafür nur Verben mit echter Pflichtergänzung.
- **Kern-Erweiterungen aus E02** (`lernapps/deutsch-saetze-bauen`, in Arbeit; gelten als Kern, spätere Apps nehmen
  diese Fassung): trennbare Verben (Prädikatsrest am Ende),
  Adverbiale als Nominalgruppe im Akkusativ („jeden Morgen“) und als Adjektiv („laut“), Präpositionalattribut,
  `Karte.stellungen` gefüllt. Das Perfekt kommt nicht in den Kern, sondern aus `SatzbaukastenZeitformen.ts` (E03).

## Bekannte Fehler und Regeln aus der Arbeit (2026-12-13)

- **Aus der Prüfung von E01** (übernehmen, wer kopiert): Baupläne `faelle-ohne`, `konjugation-besonders`,
  `konjugation-regel`, `verbunden-gg-unter`, `verbunden-gg-neben`; Hilfe `fallEindeutig` (in `Wortarten.ts` von E01)
  meidet Aufgaben, in denen nur die Wortstellung Nominativ und Akkusativ trennt; Genitivattribut nur mit „des“ an einem
  Nomen im Singular; „sitzen“ nur mit Ortsangabe; „wissen“ entfernt. Nicht mehr generiert: Personalform nach „Sie“,
  Numerus bei gleichen Formen („Lehrer“), aber/obwohl bei kurzen Teilsätzen, Artikelprobe an nominalisierbaren Verben.

- Nomen eines Genitivattributs standen nicht in `benutzt`; derselbe Nomen konnte zweimal vorkommen („der Eule … der
  Eule“). Behoben im Kern von E01, Commit `ba3b727` (auch: nach Genitivpräpositionen nur Singular), mit Test.
- Nach „während“, „wegen“, „trotz“ nur Singular (sonst „während der Sommer“).

## Offene Punkte

1. **Neue Felder ändern die Typen.** Erlaubte Stellungen (E02), Zeitangabe mit Platz (E03), Feld je Karte (E17),
   Einschub-Bezug und Schreibung je Wort (E18), Konjunktivformen (E17) sind neue Felder an `Karte`, `Wort` oder
   Verbeintrag. Der Kern verbietet Umbau. Vorschlag: Die Typen haben von Anfang an optionale Felder für diese Angaben,
   oder ein freies Feld `extra` je Explainer. Zu klären, bevor E01 baut. Sonst muss jeder Nutzer den Kern ändern.
2. **Konjunktiv in `formen(wort)` (E17).** `formen` liefert Konjugationstabellen. Für Konjunktiv I und II muss `formen`
   neue Zeilen liefern. Das berührt eine Hilfsfunktion des Kerns.
3. **Mehrere richtige Fassungen (E17 `Umbau`, E04 Kann-Komma).** Lücken kennen „muss“ und „darf“. Ganze Umbauten
   (Passiv, Gliedsatz, indirekte Rede) haben mehrere richtige Sätze. Der `Satz` kennt nur einen Text. Vorschlag: Der
   Bauplan liefert eine Liste von Fassungen.
4. **Fehlertexte.** E03, E04 und E06 verbinden Sätze zu einem Text und setzen Fehler bekannter Art. Jeder baut das
   selbst. Vorschlag: eine Hilfe `fehlertext(saetze, fehlerarten, seed)` als Erweiterung neben dem Kern.
5. **Kuratierte Wortlisten außerhalb.** Verlängern, Ableiten, Wortfamilien (E06) und Getrennt- und Zusammenschreibung
   (E18) hängen an einzelnen echten Wörtern und liegen in eigenen Modulen. Sätze mit diesen Wörtern brauchen eine
   Brücke: ein Bauplan mit einer Lücke, die ein Wort von außen nimmt.
6. **Größe.** Die Runtime erlaubt höchstens 20 kB gzip je Komponente. Wortlisten mit allen Formen sind groß. Klären,
   ob das Modul mitzählt und ob Formen berechnet statt gespeichert werden.
7. **Fachlich prüfen:** Jedes Verb mit Valenz und Hilfsverb am Wörterbuch prüfen. Adjektivbeugung (stark, schwach,
   gemischt) mit Tabelle im Test. Apposition im gleichen Fall („dem Igel, einem guten Tänzer,“). Wechselpräpositionen
   nur mit klaren Verben der Lage (liegen, stehen; aber diese nicht im Perfekt, siehe E03) oder der Richtung (legen,
   stellen). Die Konjunktiv-II-Formen starker Verben, die kaum noch gebraucht werden („hülfe“), meiden.
