# Kopiervorlage C-02 Versuch (`VersuchAnzeige`)

Herkunft: lernapps/chemie-stoffe, Commit cb910ae, zusammengeführt mit lernapps/chemie-reaktionen, Commit 0e418e6 (Waage, Ballon, Stopfen).

- **Waage, Ballon, Erlenmeyerkolben und `glut`** stammen aus #419: lernapps/chemie-reaktionen, Branch
  `c02-waage-ballon`, Commit 28214e7, `konzepte/komponenten/C-02/`. chemie-stoffe hat sie noch nicht; wer dort
  weiterbaut, übernimmt sie von hier.
- **Es fehlen noch:** Schale, Eisbad, Voltmeter, Stoppuhr, Niederschlag und die Zeichen `ghs01`, `ghs04`, `ghs06`,
  `ghs09`.
- **Der Abgleich mit Sicherheitsdatenblatt, ECHA oder RiSU ist offen**, auch für die Versuche der Demo.

Die Demo liegt hier in `demo/`. Ihre Pfade gelten für die Herkunft: Zum Starten die Komponente nach `src/components/`
und die Demo nach `komponenten/versuch-anzeige/` legen. Die Prüfung braucht auch `axe-core`.

Es folgt die README der Herkunft.

---

# VersuchAnzeige (C-02 Versuch)

Ein Versuch in Schritten: Sicherheit, Aufbau, „Schritt 2 von 4“ mit einem Satz, „Zurück“ und „Nächster Schritt“.
Nur Anzeige, keine Übung. Herkunft: lernapps/chemie-stoffe (#418).

## Kopieren

Diese vier Dateien nach `src/components/` der App (dort sind keine anderen Dateien erlaubt, darum liegt die README hier):

`src/components/VersuchAnzeige.vue` · `VersuchAnzeige.ts` · `VersuchAnzeige.test.ts` · `VersuchZeichen.ts`

In eine App kopieren (im Ordner der App, die Vorgaben liegen auf `origin/vorgaben`):

```sh
git fetch origin vorgaben
mkdir -p src/components
for f in VersuchAnzeige.vue VersuchAnzeige.ts VersuchAnzeige.test.ts VersuchZeichen.ts; do
  git show origin/vorgaben:konzepte/komponenten/C-02/$f > src/components/$f
done
```

## Waage und Ballon einbinden

Stahlwolle im geschlossenen Kolben (`texte`: dazu die Pflichtwörter wie im Beispiel unten):

```yaml
- type: vue-component
  component: VersuchAnzeige
  props:
    gefaess: erlenmeyerkolben
    geraete: [waage]
    sicherheit: [schutzbrille]
    texte:
      bild: { de: "Aufbau des Versuchs. Was man sieht, steht im Satz darunter.", en: "Set-up of the experiment. The sentence below says what you see." }
      ebene: { de: Stoff, en: Substance }
      schritt: { de: "Schritt {n} von {m}:", en: "Step {n} of {m}:" }
      zurueck: { de: Zurück, en: Back }
      weiter: { de: Nächster Schritt, en: Next step }
      sicherheit: { schutzbrille: { de: Schutzbrille tragen, en: Wear safety goggles } }
      waage: { de: "Die Waage zeigt {m} g", en: "The balance shows {m} g" }
      dezimal: { de: ",", en: "." }
      offen: { de: Der Kolben ist offen, en: The flask is open }
      ballonSchlaff: { de: Der Ballon ist schlaff, en: The balloon is limp }
      ballonPrall: { de: Der Ballon ist aufgeblasen, en: The balloon is blown up }
    schritte:
      - satz: { de: "Ein Ballon verschließt den Kolben. Die Waage zeigt 121,5 g.", en: "A balloon closes the flask. The balance shows 121.5 g." }
        inhalt: { feststoff: grau }
        stand: { waage: 121.5, ballon: schlaff }
      - satz: { de: Die Stahlwolle glüht. Der Ballon bläht sich auf., en: The steel wool glows. The balloon blows up. }
        inhalt: { feststoff: grau, glut: true }
        stand: { waage: 121.5, ballon: prall }
  nojs:
    de: "Bild: Ein Kolben mit Stahlwolle steht auf einer Waage, ein Ballon verschließt ihn. Die Stahlwolle glüht, der Ballon bläht sich auf."
    en: "Picture: a flask with steel wool stands on a balance, closed by a balloon. The steel wool glows, the balloon blows up."
```

Für den offenen Versuch lässt du `ballon` in allen Schritten weg. Beide Versuche stehen in [`versuche.js`](demo/versuche.js).

- Die Waage zeigt eine Nachkommastelle. Ohne `stand.waage` bleibt die Anzeige leer. Nicht mit `brenner` kombinieren: die Waage
  steht, wo sonst Dreibein und Brenner sind.
- Ein Ballon passt auf `erlenmeyerkolben` und `reagenzglas`, nicht auf `becherglas`. Nicht mit Glimmspan, Gasrohr oder
  Thermometer im selben Schritt: sie gingen durch den Ballon.
- Fachlich: Ein aufgeblasener Ballon bekommt Auftrieb, eine echte Waage zeigt dann etwas weniger. Die Demo vereinfacht das.
  Lass die Massen bei schlaffem Ballon vergleichen.

## Stopfen: starres, geschlossenes Gefäß (#419)

`stand: { stopfen: true }` setzt einen Stopfen in Erlenmeyerkolben oder Reagenzglas (nicht Becherglas; ein `ballon`
im selben Schritt geht vor). Wort in `texte`: `stopfen`, z. B. `{ de: "Ein Stopfen verschließt den Kolben", en: "A stopper closes the flask" }`;
es wird statt `offen` vorgelesen. Damit zeigst du gleiche Masse im geschlossenen System (Stahlwolle): das Volumen bleibt,
also auch der Auftrieb. Beispiel `stahlwolle-stopfen` in [`versuche.js`](demo/versuche.js). Ein Stopfen auf einem
erhitzten Gefäß ist im echten Versuch gefährlich (Druck): je Versuch mit Sicherheitsdatenblatt, ECHA oder RiSU
und in der Fachprüfung abgleichen (noch offen).

## Einbinden

```yaml
- type: vue-component
  component: VersuchAnzeige
  props:
    gefaess: becherglas
    geraete: [leitfaehigkeit]
    sicherheit: [schutzbrille]
    texte:
      bild: { de: "Aufbau des Versuchs. Was man sieht, steht im Satz darunter.", en: "Set-up of the experiment. The sentence below says what you see." }
      ebene: { de: Stoff, en: Substance }
      schritt: { de: "Schritt {n} von {m}:", en: "Step {n} of {m}:" }
      zurueck: { de: Zurück, en: Back }
      weiter: { de: Nächster Schritt, en: Next step }
      sicherheit: { schutzbrille: { de: Schutzbrille tragen, en: Wear safety goggles } }
      lampeAn: { de: Lampe an, en: Lamp on }
      lampeAus: { de: Lampe aus, en: Lamp off }
    schritte:
      - satz: { de: Beide Stäbe stecken in reinem Wasser. Die Lampe bleibt aus., en: Both rods are in pure water. The lamp stays off. }
        inhalt: { fluessig: 0.8, farbe: wasser }
        stand: { lampe: false }
      - satz: { de: Die Lampe leuchtet., en: The lamp lights up. }
        inhalt: { fluessig: 0.8, farbe: wasser }
        stand: { lampe: true }
  nojs:
    de: "Bild: Zwei Stäbe stecken in einem Becherglas mit Wasser, daran eine Lampe. In reinem Wasser bleibt sie aus, dann leuchtet sie."
    en: "Picture: two rods in a beaker of water, connected to a lamp. In pure water it stays off, then it lights up."
```

Alle Texte für alle Teile in de und en: `texte` in [`versuche.js`](demo/versuche.js), dort auch je ein Beispiel für Erhitzen,
Leitfähigkeit, Glimmspan-, Kalkwasser- und Knallgasprobe.

## Props

| Prop | Werte |
|---|---|
| `gefaess` | `becherglas`, `reagenzglas`, `erlenmeyerkolben` |
| `geraete` | `brenner`, `thermometer`, `leitfaehigkeit`, `glimmspan`, `kalkwasser` (Gasrohr), `knallgas` (Glas mit Öffnung nach unten, Knall), `waage`; höchstens zwei Messgeräte |
| `sicherheit` | `schutzbrille`, `handschuhe`, `abzug`, `ghs02`, `ghs03`, `ghs05`, `ghs07`; auch `[]` |
| `schritte` | `{ satz, inhalt, stand }[]` |
| `texte` | `bild`, `ebene`, `schritt` (mit `{n}`, `{m}`), `zurueck`, `weiter`, `sicherheit` (je Zeichen ein Wort); dazu die Wörter der genutzten Geräte, Tabelle unten |
| `skala` | optional `{ von, bis }` des Thermometers, sonst −20 bis 120 °C |

`inhalt` (alles optional): `fluessig` 0–1 (Füllhöhe), `farbe` (`farblos`, `wasser`, `blau`, `gelb`, `rot`, `violett`,
`gruen`), `feststoff` (`weiss`, `grau`, `schwarz`, `braun`; liegt am Boden), `eis` (`viel`, `wenig`; nur Becherglas),
`blasen`, `trueb`, `glut` (der Feststoff glüht),
`stueck: true` (Feststoff als ein Stück statt Pulver, die Stäbe liegen oben auf), `name` (Beschriftung der Probe unter
dem Gefäß, de/en).

Ergänzt am 2026-12-23, rückwärtskompatibel (alles optional): `lampe: "schwach"`, `lampeSchwach`, `quelle`, `stueck`,
`name`. Wer die Komponente kopiert hat, übernimmt alle vier Dateien neu.

| Gerät | `stand` | Wörter in `texte` |
|---|---|---|
| `brenner` | `brenner: true/false` | `brennerAn`, `brennerAus` |
| `thermometer` | `thermometer: -10` (ganze °C; ohne Wert kein Thermometer) | `thermometer` (mit `{t}`) |
| `leitfaehigkeit` | `lampe: true/false/"schwach"` (blasse Lampe, zwei kurze Strahlen) | `lampeAn`, `lampeAus`, `lampeSchwach` (kurz, z. B. „Lampe schwach“: unter der Lampe ist wenig Platz); optional `quelle` (Schrift auf der Stromquelle, sonst „6 V ~“) |
| `glimmspan` | `span: glimmt/flammt/aus`, `spanOben: true` (noch über dem Glas) | `spanGlimmt`, `spanFlammt`, `spanAus` |
| `kalkwasser` | `gas: true/false`, Trübung über `inhalt.trueb` | `kalkwasser`, `gas`, `klar`, `trueb` |
| `knallgas` | `knall: true/false` | `knall` |
| `waage` | `waage: 121.5` (Gramm) | `waage` (mit `{m}`), `dezimal` |
| (Ballon, kein Gerät) | `ballon: schlaff/prall`; ohne: offen | `ballonSchlaff`, `ballonPrall`, `offen` (nur Kolben) |

- Der Satz nennt nur, was man sieht (oder hört). Die Deutung steht auf der Seite.
- Screenreader lesen Satz und Stand der Geräte (`aria-live`). Ein fehlendes Wort lässt das Gerät dort aus.
- Sicherheit gilt für die Konzentration im Versuch: je Versuch mit Sicherheitsdatenblatt, ECHA oder RiSU belegen, auch die Beispiele der Demo.
- Bedienung per Maus, Touch, Tab und Enter/Leertaste; Ziele ≥ 44 px. Blasen bewegen sich dreimal und stehen dann,
  bei `prefers-reduced-motion` gar nicht.
- Braucht vom Explainer: `--page-text`, `--page-muted`, `--page-background`, `--page-surface`, `--page-border`,
  `--page-accent`, `--page-on-accent`.
- Größe: etwa 16 kB gzip (Quelltext ohne Test, Grenze 20 kB), davon gut die Hälfte Sicherheitszeichen.

## Herkunft der Zeichen

Die Pfade in `VersuchZeichen.ts` stammen aus gemeinfreien Dateien von Wikimedia Commons, abgerufen am 2026-12-23; die
Pfaddaten sind unverändert, nur in TypeScript übertragen:
[ISO 7010 M004](https://commons.wikimedia.org/wiki/File:ISO_7010_M004.svg) (`schutzbrille`),
[ISO 7010 M009](https://commons.wikimedia.org/wiki/File:ISO_7010_M009.svg) (`handschuhe`),
[GHS02](https://commons.wikimedia.org/wiki/File:GHS-pictogram-flamme.svg),
[GHS03](https://commons.wikimedia.org/wiki/File:GHS-pictogram-rondflam.svg),
[GHS05](https://commons.wikimedia.org/wiki/File:GHS-pictogram-acid.svg),
[GHS07](https://commons.wikimedia.org/wiki/File:GHS-pictogram-exclam.svg),
[GHS08](https://commons.wikimedia.org/wiki/File:GHS-pictogram-silhouette.svg).
Das Zeichen `abzug` (in `VersuchAnzeige.vue`) ist selbst gezeichnet und kein genormtes Zeichen.

## Erweitern

1. Gerät: Name in `Geraet`, Feld in `Stand`, Wörter in `Texte`, Zeile in `ablesungen` (`VersuchAnzeige.ts`, mit Test).
2. Dieselben Namen und Felder in `defineProps` der `.vue` (der Build liest die Typen nur dort) und eine `<g>`-Schicht im
   SVG (`viewBox` 340 × 260; Boden des Becherglases bei y = 182, darunter Dreibein oder Waage).
3. Gefäß: Name in `Gefaess`, Maße in `gefaessMasse`, Pfade für Flüssigkeit, Feststoff und Glas.
4. Weiteres Zeichen: Pfade in `VersuchZeichen.ts`, Name in `sicherheit` und `texte.sicherheit`; Größe prüfen.

Änderungen zuerst hier (#418) einbringen oder im PR nennen, damit die Kopien nicht auseinanderlaufen.

## Demo und Prüfung ohne App

```sh
npx vite --config komponenten/versuch-anzeige/vite.config.mjs --port 5173   # ?lang=en für Englisch
node komponenten/versuch-anzeige/pruefen.mjs http://localhost:5173/          # Chromium; ggf. CHROMIUM=/opt/pw-browsers/chromium
# Unit-Test (vite-plus kommt erst mit der App; hier mit vitest in einem leeren Ordner):
d=$(mktemp -d) && cp src/components/Versuch*.ts "$d" && (cd "$d" && npm i vitest@3 \
  && echo 'export default { resolve: { alias: { "vite-plus/test": "vitest" } } };' > vitest.config.mjs && npx vitest run)
```
