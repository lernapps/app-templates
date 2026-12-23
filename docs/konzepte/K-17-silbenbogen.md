# K-17 SilbenBogen und Wortkasten

Zuerst gebaut in: `lernapps/deutsch-silben-und-laute` (E05, #1480), Branch `work`, Commit `d5fc975`: `SilbenBogen.vue/.ts/.test.ts`, `SilbenBogenAnzeige.vue/.test.ts` (nur Anzeige), `Wortkasten.ts` (Generator). Wortliste `src/data/woerter.yaml`, ausgedachte Wörter `src/data/fantasie.yaml`.

## Wofür
Silben als Bögen unter dem Wort: Silben setzen, Wortbausteine erkennen, trennen, Vokallänge bestimmen, Lücken füllen. Für E05 Silben und Laute, später für E06 und E18 (Rechtschreibung).

## Modi
- `silben`: Bögen setzen (Grenze antippen).
- `bausteine`: Vorsilbe, Stamm, Endung.
- `trennen`: Schreibtrennung nach dem Amtlichen Regelwerk, auch am Zeilenende, mit „bleibt ganz“.
- `vokal`: Kern lang oder kurz.
- `luecke`: Schreibung eintippen. Der Hinweis nennt Laut und Länge, nie die Schreibung.

## Entscheidungen aus E05
- Sprechsilben werden wie die Schreibtrennung geprüft (Zu-cker, Wes-pe). Die Seite sagt das als Regel.
- Ausnahmen der Regel „offen = lang“ (la-chen, Ta-sche, Mond) stehen nur im Merkkasten, nicht in Aufgaben.
- Hören entscheidet keine Aufgabe. „summt“ oder „zischt“ steht als Zeichen am Bogen.
- Keine Wörter über 11 Buchstaben in Tipp-Aufgaben.
- **Ausgedachte Wörter nur aus der geprüften Liste `fantasie.yaml`.** Ein Generator, der frei zusammensetzt, erzeugte anstößige Wörter. Wer K-17 kopiert, übernimmt die Liste.

## Offen
- In Vokal-Aufgaben fallen „offen“ und „lang“ zusammen.
- Die Wortliste ist nur zum Teil am Wörterverzeichnis geprüft.
