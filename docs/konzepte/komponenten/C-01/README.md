# Kopiervorlage C-01 Teilchen-Lupe (`TeilchenAnzeige`)

Herkunft: lernapps/chemie-stoffe, Commit 1d89e8b (Branch `work`): `src/components/` und `komponenten/teilchen-anzeige/`.

Hier gibt es nur das Modell `kugel`. `atom`, `ion` und `regler` fehlen noch: #420 ergänzt `atom` und `ion`, #419 den
`regler`.

Die Demo liegt hier in `demo/`. Ihre Pfade gelten für die Herkunft: Zum Starten die Komponente nach `src/components/`
und die Demo nach `komponenten/teilchen-anzeige/` legen.

Es folgt die README der Herkunft.

---

# TeilchenAnzeige (C-01 Teilchen-Lupe), Modell `kugel`

Zeigt Teilchen als Kugeln, mit Szenenwahl, Pause-Knopf und Satz darunter. Nur Anzeige, keine Übung.
Herkunft: lernapps/chemie-stoffe (#418).

## Kopieren

Diese drei Dateien nach `src/components/` der App (dort sind keine anderen Dateien erlaubt, darum liegt die README hier):

`src/components/TeilchenAnzeige.vue` · `TeilchenAnzeige.ts` · `TeilchenAnzeige.test.ts`

## Einbinden

```yaml
- type: vue-component
  component: TeilchenAnzeige
  props:
    modell: kugel
    texte:
      ebene: { de: Teilchen, en: Particles }
      wahl: { de: Zustand, en: State }
      pause: { de: Pause, en: Pause }
      weiter: { de: Bewegen, en: Move }
    arten:
      - { id: wasser, name: { de: Wasser-Teilchen, en: water particles } }
    szenen:
      - id: fest
        name: { de: fest, en: solid }
        anordnung: fest
        satz: { de: Die Teilchen liegen eng und geordnet., en: The particles are close together and in order. }
        teilchen: [{ art: wasser, anzahl: 24 }]
  nojs:
    de: "Bild: 24 Kugeln liegen eng und geordnet."
    en: "Picture: 24 balls lie close together and in order."
```

## Props

| Prop     | Typ                                                            | Bedeutung                                                                     |
| -------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `modell` | `"kugel"`                                                      | `atom` und `ion` ergänzt #420                                                 |
| `texte`  | `{ ebene, wahl, pause, weiter }`                               | Ebenen-Marke, Name der Szenenwahl, Knopf beim Laufen, Knopf beim Stehen       |
| `arten`  | `{ id, name }[]`                                               | Stoffe, höchstens 3: blau; orange mit Punkt; grün mit Kreuz. Ab 2 mit Legende |
| `szenen` | `{ id, name, satz, anordnung, teilchen: { art, anzahl }[] }[]` | eine Szene: ohne Szenenwahl                                                   |
| `start`  | string, optional                                               | `id` der ersten Szene                                                         |

| `anordnung` | Bild                                                                                            |
| ----------- | ----------------------------------------------------------------------------------------------- |
| `fest`      | eng, geordnet, Schwingen am Platz                                                               |
| `fluessig`  | eng, ungeordnet, Schichten gleiten; Arten bleiben in der genannten Reihenfolge, die erste unten |
| `geloest`   | wie `fluessig`, Arten gemischt                                                                  |
| `gas`       | weit entfernt, gerade Flugbahnen, Abprallen an den Wänden, Arten gemischt                       |

- Höchstens 40 Kugeln je Szene. **Zahl je Art in allen Szenen gleich halten** (Aufgabe der Seite); die Größe ist fest.
- `id`, `art`, `start` sind sprachfrei (`@verbatim`), alle anderen Texte je Sprache.
- "Kein Maßstab" schreibt die Seite selbst, einmal in der App. Für Übungen Standbilder als `figure`, nicht die Komponente.
- Bedienung: Szenen per Klick oder Pfeiltasten, Pos1/Ende; Ziele ≥ 44 px. Bei `prefers-reduced-motion` steht das Bild,
  der Knopf startet es auf Wunsch. Ohne JavaScript steht der `nojs`-Text.
- Braucht vom Explainer: `--page-text`, `--page-background`, `--page-border`, `--page-accent`, `--page-on-accent`.

## Demo und Prüfung ohne App

```sh
npx vite --config komponenten/teilchen-anzeige/vite.config.mjs --port 5173   # ?lang=en für Englisch
node komponenten/teilchen-anzeige/pruefen.mjs http://localhost:5173/          # Chromium
# Unit-Test (vite-plus kommt erst mit der App, darum in einem leeren Ordner):
d=$(mktemp -d) && cp src/components/TeilchenAnzeige*.ts "$d" && (cd "$d" && npm i vite-plus@1.4.0 && npx vp test run)
```
