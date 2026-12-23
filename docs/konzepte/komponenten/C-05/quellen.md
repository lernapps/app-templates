# Quellen der pH-Skala (C-05)

Alle abgerufen am 2026-12-23. Die Farbwörter folgen den Quellen. Die Farbtöne (`0xrrggbb` in
`src/data/indikatoren.yaml`) sind von uns für den Bildschirm angenähert und nicht gemessen. Je nach Hersteller und
Zubereitung weichen Farben ab.

## Universalindikator

- <https://en.wikipedia.org/wiki/Universal_indicator> (Wikitext abgerufen), Tabelle: „≤ 3 Red; 4–6 Orange or Yellow;
  7 Green; 8–10 Blue; ≥ 11 Indigo or Violet“.
- <https://de.wikipedia.org/wiki/Universalindikator> (Wikitext abgerufen), Tabelle „für einen typischen
  Universalindikator“: „< 3 Rot; 3–6 Orange/Gelb; 7 Grün; 8–11 Türkis; > 11 Dunkelblau“.

Unsere Wahl, wo die Quellen Spannen nennen oder abweichen:

| pH | Farbwort | Grund |
|---|---|---|
| 0–3 | rot | bei pH 3 nennt de „Orange/Gelb“, en „Red“; wir folgen en |
| 4, 5, 6 | orange, gelborange, gelb | beide nennen nur „Orange/Gelb“; die Stufen sind unsere Aufteilung |
| 7 | grün | beide |
| 8–10 | blau | en; de nennt „Türkis“ |
| 11 | blauviolett | Übergang zwischen „Indigo or Violet“ und „Dunkelblau“ |
| 12–14 | violett | en |

## Rotkohlsaft

- <https://www.compoundchem.com/2017/05/18/red-cabbage/>, Grafik „Making an Indicator from Red Cabbage“ (Andy
  Brunning, CC BY-NC-ND). Sie zeigt je pH-Wert von 0 bis 14 einen Farbkreis. Wir übernehmen weder Bild noch Datei, nur
  die Beobachtung, welche Farbe bei welchem pH-Wert steht. Die Farbwörter sind unsere Benennung der Kreise. Die
  Bildunterschrift der Grafik ist gröber: „Red (pH <3), Violet (pH 4–7), Blue (pH 7–8), Yellow green (pH >8)“.
- Gegenprobe: <https://nanoscience.unibas.ch/fileadmin/user_upload/nanoscience/07_Outreach/Experimente_und_Basteleien/Anleitungen_PDF/anleitung_rotkohl_pro.pdf>
  (Universität Basel): „Bei einem pH-Wert von 6 bis 7 ist Cyanidin violett. Bei niedrigeren pH-Werten ist Cyanidin
  rot, bei höheren pH-Werten blau und schliesslich grün.“
- Gegenprobe: <https://de.wikipedia.org/wiki/Universalindikator>: im Sauren rot, im schwach Basischen blau und grün, im
  stark Basischen gelb.

Die Universität Bayreuth (Methodenbaustein 32) erhält mit Haushaltsstoffen nur Rot-, Violett- und Blautöne: Grün und
Gelb brauchen stark alkalische Lösungen. Seiten sollten sie nicht für Haushaltsversuche versprechen.

## Haushaltsstoffe

| Stoff | Wert | Quelle |
|---|---|---|
| Zitronensaft | 2,4 | <https://de.wikipedia.org/wiki/PH-Wert>, Beispieltabelle |
| Seifenlauge | 9 bis 10 | ebenda, Eintrag „Seife“ |
| Leitungswasser | 6,5 bis 9,5 | <https://www.gesetze-im-internet.de/trinkwv_2023/anlage_3.html>: „≥ 6,5 und ≤ 9,5“ (Grenzwerte, keine Messung) |

Die Seiten zu pH-Wert und Trinkwasserverordnung wurden über ein Abrufwerkzeug gelesen, das Auszüge zurückgibt.

## Abweichungen vom Mockup

- Universalindikator: pH 2 und 3 rot (Mockup orange), pH 6 gelb (gelbgrün), pH 8 und 9 blau (blaugrün), pH 11
  blauviolett (blau).
- Rotkohlsaft: pH 2 hellrot (rot), pH 3 rosa (rot), pH 4 rosaviolett (rosa), pH 5 violett (rosaviolett), pH 7 violett
  (violett, Farbton bläulicher), pH 12 gelb (gelbgrün).
