# Kopiervorlage C-01 Teilchen-Lupe (`TeilchenAnzeige`)

Herkunft: lernapps/anorganische-chemie, Commit d3da4a1 (Branch `work`): `src/components/` und `komponenten/teilchen-anzeige/`.
Das Modell `kugel` stammt ursprünglich aus lernapps/chemie-stoffe, Commit 1d89e8b.

Die Demo liegt hier in `demo/`. Ihre Pfade gelten für die Herkunft: Zum Starten die Komponente nach `src/components/`
und die Demo nach `komponenten/teilchen-anzeige/` legen.

Offen:

- Das Herauslösen von Ionen fehlt (#426). Regler, Zusammenstöße, Stoppuhr (#419): [README-stoesse.md](README-stoesse.md).
- `kugeln` ist optional. Fehlt es bei `atom` oder `ion`, erscheint eine Kugel ohne Symbol. Die Seite gibt es immer an.
- Bei Teilchen aus mehreren Kugeln (SO₄²⁻) verdeckt die Ladungsmarke ein Stück einer Kugel.
- Die Farben stehen als Kopie in `TeilchenAnzeige.ts`. Kein Test liest `daten/elementfarben.yaml`.
- Die Styles sind nicht mehr `scoped`.

Es folgt die README der Herkunft.

---

# TeilchenAnzeige (C-01 Teilchen-Lupe), Modelle `kugel`, `atom`, `ion`

Zeigt Teilchen, mit Szenenwahl, Pause-Knopf und Satz darunter. Nur Anzeige, keine Übung.
`kugel` stammt aus lernapps/chemie-stoffe (#418), `atom` und `ion` aus lernapps/anorganische-chemie (#420).

## Kopieren

Diese drei Dateien nach `src/components/` der App, sie brauchen sonst nichts (keine Datendatei):

`src/components/TeilchenAnzeige.vue` · `TeilchenAnzeige.ts` · `TeilchenAnzeige.test.ts`

Die Stile sind nicht `scoped` (sonst entsteht eine Datei mit `_` am Anfang, die GitHub Pages nicht ausliefert).

## Einbinden

```yaml
- type: vue-component
  component: TeilchenAnzeige
  props:
    modell: ion
    texte:
      ebene: { de: Teilchen, en: Particles }
      wahl: { de: Salz, en: Salt }
      pause: { de: Pause, en: Pause }
      weiter: { de: Bewegen, en: Move }
    arten:
      - id: na
        name: { de: Natrium-Ion, en: sodium ion }
        ladung: 1
        kugeln: [{ symbol: { de: Na, en: Na }, x: 0, y: 0 }]
      - id: cl
        name: { de: Chlorid-Ion, en: chloride ion }
        ladung: -1
        kugeln: [{ symbol: { de: Cl, en: Cl }, x: 0, y: 0 }]
    szenen:
      - id: kristall
        name: { de: Salzkristall, en: salt crystal }
        anordnung: gitter
        satz: { de: Die Ionen wechseln sich ab., en: The ions take turns. }
        teilchen: [{ art: na, anzahl: 12 }, { art: cl, anzahl: 12 }]
  nojs:
    de: "Bild: Natrium-Ionen (Na+) und Chlorid-Ionen (Cl-) wechseln sich in einem Gitter ab."
    en: "Picture: sodium ions (Na+) and chloride ions (Cl-) take turns in a lattice."
```

## Props

| Prop     | Typ                                                            | Bedeutung                                                               |
| -------- | -------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `modell` | `"kugel" \| "atom" \| "ion"`                                   | siehe unten                                                             |
| `texte`  | `{ ebene, wahl, pause, weiter }`                               | Ebenen-Marke, Name der Szenenwahl, Knopf beim Laufen, Knopf beim Stehen |
| `arten`  | `{ id, name, kugeln?: { symbol, x, y }[], ladung? }[]`         | Teilchenarten; ab 2 mit Legende                                         |
| `szenen` | `{ id, name, satz, anordnung, teilchen: { art, anzahl }[] }[]` | eine Szene: ohne Szenenwahl                                             |
| `start`  | string, optional                                               | `id` der ersten Szene                                                   |

| `modell` | Bild                                                                                                 |
| -------- | ---------------------------------------------------------------------------------------------------- |
| `kugel`  | eine Kugel je Stoff ohne Symbol; höchstens 3 Arten: blau, orange mit Punkt, grün mit Kreuz           |
| `atom`   | eine Kugel je Atom mit Symbol, Farbe und Größe je Element; Moleküle als berührende Kugeln            |
| `ion`    | wie `atom`, dazu `ladung`: in der Kugel (Na⁺), bei mehreren Kugeln als Marke am Teilchen (SO₄ mit 2−) |

| `anordnung` | Bild                                                                                                                      |
| ----------- | ------------------------------------------------------------------------------------------------------------------------- |
| `fest`      | eng, geordnet, Schwingen am Platz                                                                                         |
| `fluessig`  | eng, ungeordnet, Reihen gleiten; Arten bleiben in der genannten Reihenfolge, die erste unten                              |
| `gas`       | weit entfernt, gerade Flugbahnen, Abprallen an den Wänden, Arten gemischt                                                 |
| `gitter`    | die Teilchen berühren sich, zwei Arten wechseln sich ab (1 : 1 Schachbrett, 1 : 2 schräge Reihen); `kugel`: wie `fest`    |
| `geloest`   | wie `fluessig`, gemischt. Mit geladenen **und** ungeladenen Arten (`ion`): Wasser umhüllt die Ionen, O zu +, H zu −       |

- `kugeln`: `x`, `y` vom Mittelpunkt des Teilchens, in Bild-Einheiten; spätere Kugeln liegen oben. Radius: H 11; C, N, O,
  F 13; Na bis Cl, Fe, Cu, Zn 15; K, Ca, Br, Ag, I, Pb 17. Bewährt: H₂ `H(-9,0) H(9,0)`, O₂ `O(-11,0) O(11,0)`, Wasser
  `H(-18,13) H(18,13) O(0,0)`. `symbol` ist eine Sprachkarte (`{ de: Na, en: Na }`).
- Farben: feste Kopie von `konzepte/daten/elementfarben.yaml` in `TeilchenAnzeige.ts`; unbekannte Symbole sind grau.
- Das Bild ist bei `atom` und `ion` 300 Einheiten breit, damit die Symbole bei 320 px lesbar bleiben (mindestens 11 px in
  der Demo). Die Höhe (ab 200) richtet sich nach der vollsten Szene und ist in allen Szenen gleich.
- Höchstens 40 Teilchen je Szene. **Zahl je Art in allen Szenen gleich halten** (Aufgabe der Seite; Wasser darf beim
  Lösen dazukommen). Atombilanz einer Reaktion prüft die Seite mit `atomzahlen(teilchen, arten)`.
- Nur einfache Lösungen: je Ion höchstens so viele Wasser-Moleküle, wie Platz haben (Na⁺, Cl⁻: 4 und mehr); der Rest
  liegt unten. Für die Hülle zählt jede ungeladene Art als Wasser.
- `id`, `art`, `start` sind sprachfrei (`@verbatim`), alle anderen Texte je Sprache.
- "Kein Maßstab" schreibt die Seite selbst, einmal in der App. Für Übungen Standbilder als `figure`, nicht die Komponente.
- Bedienung: Szenen per Klick oder Pfeiltasten, Pos1/Ende; Ziele ≥ 44 px. Bei `prefers-reduced-motion` steht das Bild,
  der Knopf startet es auf Wunsch. Ohne JavaScript steht der `nojs`-Text.
- Braucht vom Explainer: `--page-text`, `--page-background`, `--page-border`, `--page-accent`, `--page-on-accent`.

## Demo und Prüfung ohne App

```sh
npx vp dev --config komponenten/teilchen-anzeige/vite.config.mjs --port 5173   # ?lang=en für Englisch
node komponenten/teilchen-anzeige/pruefen.mjs http://localhost:5173/           # Chromium
npx vp test run src/components/TeilchenAnzeige
```
