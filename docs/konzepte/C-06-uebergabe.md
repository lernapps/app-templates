# C-06 Übergabe (`UebergabeAnzeige`)

Ein Teilchen gibt etwas ab, ein anderes nimmt es auf. Das Bild bleibt gleich, nur das Übergebene wechselt: Sauerstoff
(#425, Kapitel 1), Elektronen (#425, Kapitel 2), Protonen (#426). Baut zuerst: #425.
Mockup: [ansehen](mockups/C-06-uebergabe.html).

## Aussehen und Bedienung

- Links der Geber (orange, durchgezogener Rand), rechts der Nehmer (blau, gestrichelt), dazwischen ein Pfeil.
- Drei Zeitpunkte: vorher, Übergabe, nachher. Darunter Satz und Gleichung.
- Im Bild steht „gibt ab“ und „nimmt auf“. *Donator* und *Akzeptor* führt der Text ein, wo die Stufe sie braucht.

## Fachlich fest

- Die Oxidation gibt Elektronen ab, die Reduktion nimmt sie auf. Beides läuft immer zusammen.
- In der ersten Fassung wandert Sauerstoff: Der Nehmer wird oxidiert, der Geber reduziert. In der zweiten wandern
  Elektronen: **Jetzt wird der Geber oxidiert.** Das dreht die Rollen um. Die Seite sagt das ausdrücklich.
- Ladung und Atomzahl stimmen vorher und nachher überein. Ein Test prüft das.

## Props

| Prop | Typ | Bedeutung |
|---|---|---|
| `geber`, `nehmer` | `{ vorher, nachher, nameVorher, nameNachher }` | Formeln und Namen |
| `was` | string | Übergebenes: „O“, „2 e⁻“, „H⁺“ |
| `saetze` | drei Texte | vorher, Übergabe, nachher |
| `gleichung` | string | Gleichung darunter |
| `worte` | `{ geber, nehmer, vorher, uebergabe, nachher, zeitpunkt, teilchen, formel }`, Pflicht | Beschriftungen |
| `draht` | Text, optional | Das Übergebene läuft durch einen Draht; der Text beschriftet ihn |

Zugänglichkeit und Text wie in allen Komponenten: Tastatur, Ziele ab 44 px, Satz unter dem Bild als `aria-live`, nie nur
Farbe, lesbar bei 360 px und im Dunkelmodus. Alle Texte kommen über Props, je Sprache. `nojs` beschreibt das Bild.

## Üben mit Blöcken

`matching` Teilchen und Rolle, `single-choice` „Welcher Stoff wird oxidiert?“ mit einer Reaktion, die die Seite nicht zeigt.
