# Kopiervorlage C-04 Atom-Bilanz (`AtomBilanzAnzeige`)

Herkunft: lernapps/chemie-gleichungen, Commit 399dcd6 (Branch `work`), bis 463663e unverändert.
Stand nach dem Lerner-Check: neue Anordnung der Gleichung, Props unverändert.

| Datei hier | Pfad in der Herkunft |
|---|---|
| `AtomBilanzAnzeige.{vue,ts,test.ts}` | `src/components/` |
| `atom-bilanz.yaml` (Demo mit Einbindung) | `src/demo/`, Stand d9d04b3; in der Herkunft inzwischen entfernt |

Die drei Komponentendateien nach `src/components/` der App kopieren.

**Achtung:** `formel` und `symbol` brauchen Sprachkarten (`{ de: H2, en: H2 }`). Sonst bricht der Build ab.

Die Tests prüfen die Rechenlogik, die Lage der Kugeln und den Aufbau der Gleichung, nicht die Bedienung.
