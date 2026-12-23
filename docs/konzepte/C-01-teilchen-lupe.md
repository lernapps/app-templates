# C-01 Teilchen-Lupe (`TeilchenAnzeige`)

Ein Kasten zeigt, was die Lupe im Stoff sieht: Kugeln, Atome, Moleküle oder Ionen. Das Kind schaltet zwischen Szenen um
(fest, flüssig, gasförmig; vorher, nachher). Der Satz darunter sagt dasselbe in Worten.

Grundlage: `ParticleModel` aus lernapps/anorganische-chemie. Mockup: [ansehen](mockups/C-01-teilchen-lupe.html).

## Die Modelle

| `modell` | Zeigt | Ab |
|---|---|---|
| `kugel` | ein Kugeltyp je Stoff, ohne Symbol; zweiter Stoff mit zweiter Farbe **und** Muster | #418 |
| `atom` | ein Kugeltyp je Element, mit Symbol; Moleküle als berührende Kugeln | #420 |
| `ion` | Atomkugeln mit Ladung; Gitter oder von Wasser umhüllt | #420 (Teilchenart), #422, #426 |

Wer ein neues Modell einführt, sagt auf der Seite, was das alte nicht erklärt.

## Fachlich fest

- Beim Erwärmen werden die Teilchen **schneller, nicht größer**. Zahl und Größe bleiben in allen Szenen gleich.
- Fest: eng, geordnet, schwingen am Platz. Flüssig: fast so eng, ungeordnet, gleiten. Gasförmig: weit entfernt, fliegen frei.
- Zwischen den Teilchen ist **nichts**, keine Luft. Der Hintergrund bleibt leer.
- Ein Teilchen hat nicht die Farbe oder Härte des Stoffs. Die Farbe im Bild unterscheidet nur.
- Kein Maßstab. Das sagt ein Satz auf der ersten Seite mit der Lupe.
- Na⁺ ziehen die O-Atome der Wasser-Moleküle an, Cl⁻ die H-Atome.
- Bei einer Reaktion stimmen die Atomzahlen vorher und nachher überein. Ein Test prüft das.

## Props

| Prop | Typ | Bedeutung |
|---|---|---|
| `modell` | `"kugel" \| "atom" \| "ion"` | siehe oben |
| `szenen` | `{ id, name, satz, anordnung, teilchen: { art, anzahl }[] }[]` | Szenen; `anordnung`: `fest`, `fluessig`, `gas`, `gitter`, `geloest` |
| `arten` | `{ id, name, kugeln: { symbol, x, y }[], ladung? }[]` | Bau der Teilchen, Farben aus `daten/elementfarben.yaml` |
| `start` | string | zuerst gezeigte Szene |
| `regler` | `"temperatur"`, optional | Schieber für die Geschwindigkeit (#419) |
| `texte` | `{ ebene, wahl, pause, weiter }`, Pflicht | Ebenen-Marke, Name der Szenenwahl, Knopf beim Laufen, Knopf beim Stehen |
| `texte` | `{ ebene, wahl, pause, weiter }`, Pflicht | Ebenen-Marke, Name der Szenenwahl, Knopf beim Laufen, Knopf beim Stehen |

Die [Kopiervorlage](komponenten/C-01/README.md) kann erst `kugel`: `arten` nur mit `id` und `name` (höchstens 3), `anordnung`
ohne `gitter`, `start` optional, noch kein `regler`.

Die [Kopiervorlage](komponenten/C-01/README.md) kann erst `kugel`: `arten` nur mit `id` und `name` (höchstens 3), `anordnung`
ohne `gitter`, `start` optional, noch kein `regler`.

Bei „weniger Bewegung“ (`prefers-reduced-motion`) steht das Bild still. Erster Aufbau auf Server und im Browser gleich:
Die Plätze sind berechnet, nicht gewürfelt.

Zugänglichkeit und Text wie in allen Komponenten: Tastatur, Ziele ab 44 px, Satz unter dem Bild als `aria-live`, nie nur
Farbe, lesbar bei 360 px und im Dunkelmodus. Alle Texte kommen über Props, je Sprache. `nojs` beschreibt das Bild.

## Üben mit Blöcken

`matching` Bild und Zustand (drei `figure`), `single-choice` „Welches Bild zeigt das Wasser nach dem Verdampfen?“ mit den
Fehlvorstellungen als Ablenker: größere Teilchen, Luft dazwischen, zerfallene Moleküle.

## Umfang

#418 baut `kugel`. #420 ergänzt `atom` und `ion`. Zusammenstöße (#419) und das Herauslösen von Ionen (#426) sind eigene
Erweiterungen der App, die sie braucht.

Die Lupe hat einen **Pause-Knopf** (Mensch, 2026-12-23).
