# Kopiervorlage C-04 Atom-Bilanz (`AtomBilanzAnzeige`)

Herkunft: lernapps/chemie-gleichungen, Commit d9d04b3 (Branch `work`).

| Datei hier | Pfad in der Herkunft |
|---|---|
| `AtomBilanzAnzeige.{vue,ts,test.ts}` | `src/components/` |
| `atom-bilanz.yaml` (Demo mit Einbindung) | `src/demo/` |

Die drei Komponentendateien nach `src/components/` der App kopieren.

**Achtung:** `formel` und `symbol` brauchen Sprachkarten (`{ de: H2, en: H2 }`). Sonst bricht der Build ab.

Die Tests prüfen die Rechenlogik und die Lage der Kugeln, nicht die Bedienung.
