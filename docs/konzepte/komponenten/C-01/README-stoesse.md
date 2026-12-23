# TeilchenStoesse: C-01 mit Zusammenstößen, Temperatur und Stoppuhr (#419)

Eigene Komponente neben `TeilchenAnzeige`, damit sich #419 und #420 (`atom`, `ion`) nicht in die Quere kommen. Sie
ändert keine Zeile von `TeilchenAnzeige`; sie nutzt nur `WIDTH`, `HEIGHT`, `RADIUS` und `lage` aus deren `.ts`.

## Kopieren

`TeilchenStoesse.vue` · `TeilchenStoesse.ts` · `TeilchenStoesse.test.ts` nach `src/components/`, dazu
`TeilchenAnzeige.ts` (mit `TeilchenAnzeige.vue` und `.test.ts`, falls noch nicht da).

## Das Modell

- Teilchen A und B fliegen, stoßen aneinander und an die Wände. Jeder dritte Stoß zwischen einem A und einem B, die noch
  nicht reagiert haben, macht aus beiden Teilchen des neuen Stoffs ("nicht jeder Stoß führt zur Reaktion"). Keine
  Aktivierungsenergie.
- Die Stoppuhr hält an, wenn `ziel` Paare reagiert haben. Wärmer: dieselben Kugeln, gleich groß, schneller, also mehr
  Stöße je Sekunde und kürzere Zeit. Der Lauf ist ohne Zufall und in jedem Browser gleich. Die Temperatur spielt ihn nur
  schneller ab, die Zeit ist darum genau `1 / tempo`.
- **Die Sekunden sind Modellzeit, keine Messwerte.** Das sagt die Seite selbst, ebenso "kein Maßstab". Mit den Vorgaben
  (`anzahl` 10, `ziel` 6) zeigt `tempo` 0.5 / 1 / 2 etwa 15 / 7 / 4 s; genaue Werte liest man an der Komponente ab.

## Einbinden

Beispiel mit allen Props in de und en: [`demo/stoesse.js`](demo/stoesse.js).

| Prop | Typ | Bedeutung |
|---|---|---|
| `arten` | `{ name }[]`, genau 3 | A, B, neuer Stoff: blau; orange mit Punkt; grün mit Kreuz |
| `stufen` | `{ name, tempo }[]` | Stufen des Temperatur-Reglers, kalt zuerst |
| `anzahl` | number, optional | Kugeln je A und B, 2 bis 20, Vorgabe 10 |
| `ziel` | number, optional | Paare bis zum Ende, Vorgabe 6 |
| `texte` | siehe Demo | `uhr` mit `{t}`, `stoesse` `{s}`, `reagiert` `{n}` `{m}`, `fertig` `{temperatur}` `{t}` `{s}` `{n}`, `messung` `{temperatur}` `{t}` `{j}` |

- Bedienung: Regler mit Pfeiltasten, Pos1/Ende; Knöpfe ≥ 44 px. Nichts bewegt sich vor dem Start. Bei
  `prefers-reduced-motion` blitzen Stöße nicht; "Ohne Bewegung messen" zeigt das Ergebnis sofort.
- Screenreader: Bildbeschreibung mit Zahl der reagierten Paare, Stoppuhr als `timer` (nicht laufend angesagt), Satz mit
  `aria-live` bei Start, Pause und Ende.
- `nojs` gibt die Seite (beschreibt Bild und Ergebnis).

## Demo und Prüfung ohne App

```sh
npx vite --config komponenten/teilchen-anzeige/vite.config.mjs --port 5173   # /stoesse.html, ?lang=en
node komponenten/teilchen-anzeige/pruefen-stoesse.mjs http://localhost:5173/stoesse.html
```
