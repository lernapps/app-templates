# Kopiervorlage C-04 Atom-Bilanz (`AtomBilanzAnzeige`)

Herkunft: lernapps/chemie-gleichungen, Commit 08b4be8 (Branch `work`).
Stand nach dem Lerner-Check. Neu und freiwillig: `molar` (molare Massen in g/mol, linke Seite zuerst) schaltet eine
Päckchen-Ansicht zu: Jedes Bild steht für 1 mol, darunter die Massen. Die Texte dazu nennt der Prop-Typ `texte`.

| Datei hier | Pfad in der Herkunft |
|---|---|
| `AtomBilanzAnzeige.{vue,ts,test.ts}` | `src/components/` |
| `atom-bilanz.yaml` (Demo mit Einbindung) | `src/demo/`, Stand d9d04b3; in der Herkunft inzwischen entfernt |

Die drei Komponentendateien nach `src/components/` der App kopieren.

**Achtung:** `formel` und `symbol` brauchen Sprachkarten (`{ de: H2, en: H2 }`). Sonst bricht der Build ab.

Die Tests prüfen die Rechenlogik, die Lage der Kugeln und den Aufbau der Gleichung, nicht die Bedienung.
