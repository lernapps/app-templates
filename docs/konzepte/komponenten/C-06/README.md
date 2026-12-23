# Kopiervorlage C-06 Übergabe (`UebergabeAnzeige`)

Herkunft: lernapps/chemie-redox, Commit e985f72 (Branch `work`): `src/components/UebergabeAnzeige.{vue,ts,test.ts}`
(hier in `components/`) und `docs/UebergabeAnzeige.md` (unten).

Der Test prüft Atome und Ladung in jedem Block der YAML-Seiten. Ohne Block in einer Seite prüft er nur die Zähllogik.
Er prüft nicht die `gleichung`.

Es folgt die Anleitung der Herkunft.

---

# `UebergabeAnzeige` (C-06)

Ein Teilchen gibt etwas ab, ein anderes nimmt es auf: Sauerstoff, Elektronen, Protonen. Die Komponente zeigt nur; geübt
wird mit den Blöcken der Plattform (`matching`, `single-choice`). Links gibt immer ab, rechts nimmt immer auf, auch wenn
die Gleichung üblicherweise andersherum steht.

Vorlage: `konzepte/C-06-uebergabe.md` und Mockup (Branch `vorgaben`).

## Kopieren

Aus `lernapps/chemie-redox` nach `src/components/` übernehmen: `UebergabeAnzeige.vue`, `UebergabeAnzeige.ts`,
`UebergabeAnzeige.test.ts`. Herkunft (Repo, Commit) im Dateikopf nennen. Erweitern ja, den Kern nicht umbauen.
Der Test liest alle YAML-Dateien unter `src/` und braucht das Paket `yaml` (kommt mit den lernapps-Werkzeugen).

## Props

| Prop | Typ | Bedeutung |
|---|---|---|
| `geber`, `nehmer` | `{ vorher, nachher, nameVorher, nameNachher }` | Formeln und Namen |
| `was` | Text | Übergebenes: `O`, `2 e⁻`, `H⁺` |
| `saetze` | genau drei Texte | vorher, Übergabe, nachher |
| `gleichung` | Text | Gleichung darunter |
| `worte` | `{ geber, nehmer, vorher, uebergabe, nachher, zeitpunkt, teilchen, formel }` | Beschriftungen |
| `draht` | Text, optional | Das Übergebene läuft durch einen Draht; der Text beschriftet ihn |

`vorher`, `nachher`, `was` und `gleichung` sind Formeln: ein String für alle Sprachen (`@verbatim`). Alle anderen Texte sind je
Sprache `{ de, en }`.

Formeln mit Unicode schreiben (`H₃O⁺`, `Cu²⁺`), nicht mit `\ce{…}`. Der Test prüft für jeden Block: `vorher` minus `was`
ergibt beim Geber `nachher`, `vorher` plus `was` beim Nehmer. So stimmen Atomzahl und Ladung.

Im Text der Seite sagen: Bei Sauerstoff wird der Nehmer oxidiert, bei Elektronen der Geber.

## Beispiel

`nojs` beschreibt das Bild samt Inhalt und ist Pflicht.

```yaml
- type: vue-component
  component: UebergabeAnzeige
  props:
    geber:
      vorher: CuO
      nachher: Cu
      nameVorher: { de: Kupferoxid, en: Copper oxide }
      nameNachher: { de: Kupfer, en: Copper }
    nehmer:
      vorher: Fe
      nachher: FeO
      nameVorher: { de: Eisen, en: Iron }
      nameNachher: { de: Eisenoxid, en: Iron oxide }
    was: O
    saetze:
      - de: Kupferoxid enthält Sauerstoff. Eisen hat keinen.
        en: Copper oxide contains oxygen. Iron has none.
      - de: Kupferoxid gibt Sauerstoff ab. Eisen nimmt ihn auf.
        en: Copper oxide gives oxygen away. Iron takes it.
      - de: Kupfer ist übrig, Eisenoxid ist entstanden. Kupferoxid wurde reduziert, Eisen wurde oxidiert.
        en: Copper is left and iron oxide has formed. Copper oxide was reduced, iron was oxidised.
    gleichung: CuO + Fe → Cu + FeO
    worte:
      geber: { de: gibt ab, en: gives }
      nehmer: { de: nimmt auf, en: takes }
      vorher: { de: vorher, en: before }
      uebergabe: { de: Übergabe, en: handover }
      nachher: { de: nachher, en: after }
      zeitpunkt: { de: Zeitpunkt, en: Moment }
      teilchen: { de: Teilchen, en: Particles }
      formel: { de: Formel, en: Formula }
  nojs:
    de: "Links gibt Kupferoxid (CuO) Sauerstoff ab, rechts nimmt Eisen (Fe) ihn auf. Danach sind Kupfer und Eisenoxid (FeO) da: CuO + Fe → Cu + FeO."
    en: "On the left, copper oxide (CuO) gives oxygen away; on the right, iron (Fe) takes it. Afterwards there are copper and iron oxide (FeO): CuO + Fe → Cu + FeO."
```
