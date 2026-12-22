# Kopiervorlagen der Komponenten

Die Repos der Explainer sind privat; nicht jede Session darf sie lesen. Darum liegt hier eine Kopie der zuerst
gebauten Komponenten. **Maßgeblich ist das Repo, das sie zuerst gebaut hat**; der Orchestrator zieht diese Kopie nach.

| Ordner | Herkunft | Commit | Ziel in deiner App |
|---|---|---|---|
| `G-02/` | `lernapps/geschichte-neue-welten`, Branch `work` (Kern aus geschichte-griechenland fd1543a, mit `meer: true`) | 21d154f | `KarteAnzeige.*` → `src/components/`; `mittelmeer-*.yaml` → `src/data/`; `polis.yaml` nur Beispiel |
| `G-02/europa-grundkarte.yaml` | `lernapps/geschichte-frankenreich`, Branch `work` | 41bbcaf | Grundkarte Europa → `src/data/` |
| `G-02/welt-*.yaml` | `lernapps/geschichte-neue-welten`, Branch `work` | 4614e40 | Grundkarte Welt (180° W–180° O, 58° S–84° N, viewBox 0 0 1000 312.4) → `src/data/`; Gebiete/Orte als Beispiel (Routen als schmale Bänder) |
| `G-02/deutschland-grundkarte.yaml` | `lernapps/geschichte-einheit-und-freiheit`, Branch `work` | f017520 | Grundkarte Deutschland (4,5–24,5° O, 44,5–56,5° N, viewBox 0 0 1000 943,3, kx 50,0, ky 78,607; Zusatzfeld `grenzen` = heutige Staatsgrenzen; Gebiete-Beispiel `deutschland-gebiete.yaml`) → `src/data/` |
| `G-02/kalter-krieg/` | `lernapps/geschichte-kalter-krieg`, Branch `work` | 719e9b2 | Ländergebiete Welt (`kk-welt-gebiete.yaml`, world-atlas 110m) und Europa (`kk-europa-gebiete.yaml`, 50m) mit Erzeugungsskript `welt-gebiete.cjs` (Länderlisten oben im Skript) → für Ost/West-Färbung, Zonen, Blöcke (#524, #527) |
| `G-03/` | `lernapps/geschichte-weimarer-republik`, Branch `work` (Kern aus griechenland fd1543a, Form `sonne` aus absolutismus 7d5f5a6) | 6d07cae | `SchaubildAnzeige.*` → `src/components/` (mit Form `sonne` und Verbteil `partikel`); `demokratie.yaml`, `absolutismus.yaml` Beispiele; `weimar/` = Verfassungsschaubild Weimar (3 Datendateien + Einbau-Beispiel `praesidialkabinette.yaml`) für #521 und #524 |
| `pyramide/` | `lernapps/geschichte-aegypten`, Branch `work` | 8022147 | `gesellschaftspyramide-<n>.svg` → `src/images/`; Nutzung in `beschreibung.md`, Beispiel `pharao-und-gesellschaft.yaml`; `pyramide.py` erzeugt die SVG |
| `konventionen/` | `lernapps/geschichte-zeit-und-quellen`, Branch `work` | 50847d2 | Vorbilder, nicht kopieren: Quellenkärtchen und Quelle/Darstellung in `quelle-und-darstellung.yaml`; Leitfrage in `vergangenheit.yaml`, `spuren.yaml`; Urteil und Gegenwartsbezug in `epochen.yaml`, `archaeologie.yaml` |
| `G-04/` | `lernapps/geschichte-aufklaerung-revolution`, Branch `work` | 33928fc | `VerlaufskurveAnzeige.*` → `src/components/` |
| `G-01/` | `lernapps/geschichte-zeit-und-quellen`, Branch `work` | 1a525eb + steinzeit 7f78c98 (Ausschnitt-Achse, Schritte bis 2 000 000, Tausendertrennung) | `ZeitstrahlAnzeige.*` → `src/components/`; `vergangenheit.yaml` ist nur ein Beispiel für die Nutzung |

Beim Kopieren den Dateikopf mit der Herkunft behalten.

**Bekannter Fehler G-01:** Liegt `abschnitt` nahe am rechten Rand (z. B. 1789), läuft der Balkenname (`.zs-balkenname`, nowrap) bei 360 px über den Rand. Abhilfe: kurzer Name. (Fund aus #515.)
