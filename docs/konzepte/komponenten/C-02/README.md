# Kopiervorlage C-02 Versuch (`VersuchAnzeige`)

Herkunft: lernapps/chemie-stoffe, Commit c1cda9f (Branch `work`): `src/components/` und `komponenten/versuch-anzeige/`.

- **Waage und Ballon fehlen.** #419 ergänzt sie.
- **Der GESTIS-Abgleich ist offen**, auch für die Versuche der Demo.
- Den Gasstrom aus dem Rohr (`stand.gas`) liest der Screenreader nicht als Gerätestand. Der Satz muss ihn nennen.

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
| `gefaess` | `becherglas`, `reagenzglas` |
| `geraete` | `brenner`, `thermometer`, `leitfaehigkeit`, `glimmspan`, `kalkwasser` (Gasrohr), `knallgas` (Glas mit Öffnung nach unten, Knall); höchstens zwei Messgeräte |
| `sicherheit` | `schutzbrille`, `handschuhe`, `abzug`, `ghs02`, `ghs03`, `ghs05`, `ghs07`; auch `[]` |
| `schritte` | `{ satz, inhalt, stand }[]` |
| `texte` | `bild`, `ebene`, `schritt` (mit `{n}`, `{m}`), `zurueck`, `weiter`, `sicherheit` (je Zeichen ein Wort); dazu die Wörter der genutzten Geräte, Tabelle unten |
| `skala` | optional `{ von, bis }` des Thermometers, sonst −20 bis 120 °C |

`inhalt` (alles optional): `fluessig` 0–1 (Füllhöhe), `farbe` (`farblos`, `wasser`, `blau`, `gelb`, `rot`, `violett`,
`gruen`), `feststoff` (`weiss`, `grau`, `schwarz`, `braun`; liegt am Boden), `eis` (`viel`, `wenig`; nur Becherglas),
`blasen`, `trueb`.

| Gerät | `stand` | Wörter in `texte` |
|---|---|---|
| `brenner` | `brenner: true/false` | `brennerAn`, `brennerAus` |
| `thermometer` | `thermometer: -10` (ganze °C; ohne Wert kein Thermometer) | `thermometer` (mit `{t}`) |
| `leitfaehigkeit` | `lampe: true/false` | `lampeAn`, `lampeAus` |
| `glimmspan` | `span: glimmt/flammt/aus`, `spanOben: true` (noch über dem Glas) | `spanGlimmt`, `spanFlammt`, `spanAus` |
| `kalkwasser` | `gas: true/false`, Trübung über `inhalt.trueb` | `kalkwasser`, `gas`, `klar`, `trueb` |
| `knallgas` | `knall: true/false` | `knall` |

- Der Satz nennt nur, was man sieht (oder hört). Die Deutung steht auf der Seite.
- Screenreader lesen Satz und Stand der Geräte (`aria-live`). Ein fehlendes Wort lässt das Gerät dort aus.
- Sicherheit gilt für die Konzentration im Versuch: je Versuch mit GESTIS abgleichen, auch die Beispiele der Demo.
- Bedienung per Maus, Touch, Tab und Enter/Leertaste; Ziele ≥ 44 px. Blasen bewegen sich dreimal und stehen dann,
  bei `prefers-reduced-motion` gar nicht.
- Braucht vom Explainer: `--page-text`, `--page-muted`, `--page-background`, `--page-surface`, `--page-border`,
  `--page-accent`, `--page-on-accent`.
- Größe: etwa 14 kB gzip (Grenze 20 kB), davon gut die Hälfte Sicherheitszeichen.

## Erweitern (Waage, Ballon, Erlenmeyerkolben: #419)

1. Gerät: Name in `Geraet`, Feld in `Stand`, Wörter in `Texte`, Zeile in `ablesungen` (`VersuchAnzeige.ts`, mit Test).
2. Dieselben Namen und Felder in `defineProps` der `.vue` (der Build liest die Typen nur dort) und eine `<g>`-Schicht im
   SVG (`viewBox` 340 × 260; Boden des Becherglases bei y = 182, darunter das Dreibein). Die Waage ersetzt das Dreibein
   und zeigt Ziffern.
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
