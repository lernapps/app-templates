# Deutsch-Epic: Warteschlange (Orchestrator)

Regeln des Creators (2026-12-23): Timer alle 5 h 1 min weckt Sessions. Nach den Fable-Prüfungen von Welle 1 alle restlichen Explainer starten, nie mehr als vier gleichzeitig (Sonnet). Sind alle erledigt, Timer löschen.
"Erledigt" für eine Session = am Checkpoint „Veröffentlichen“ (Vorschau-PR grün, wartet auf Freigabe des Creators). Merge nur nach Ja des Creators.
Timer: trig_01AeSNs793goEzqvGeQRPmhF (fällig 2026-12-24T13:19Z)

## Fable-Prüfung Welle 1
| App | Session | Stand |
|---|---|---|
| E01 Wortarten | session_016Nmpwaxgc39CEhUbKQgTr4 | Checkpoint, PR #7 grün |
| E02 Sätze bauen | session_016NmpwZWFbZRoPcAyqeLHpB | Checkpoint, PR #7 grün |
| E03 Zeitformen | session_016NmpwZyFoMZDDgakrcqcYM | Checkpoint, PR #7 grün |
| E04 Satzzeichen | session_016NmpwZFHCKCvDZxfdRgbgv | Checkpoint, PR #7 grün (Konflikt mit offenem PR #3 Sprachprüfung) |
| E15 Märchen | session_016NmpwacXuJLxmr6zH4UNuf | Checkpoint, PR #7 grün |

## Warteschlange (Reihenfolge = Start)
| Issue | Repo | Session | Stand |
|---|---|---|---|
| #1480 Silben und Laute | deutsch-silben-und-laute | session_016NmpwcMTqbp5scTv6ajGrZ | Checkpoint, PR #1 grün |
| #1481 Verwandte Wörter, Großschreibung, Nachschlagen | deutsch-verwandte-woerter-grossschreibung | session_016NmpwaX2G2bgGKGHr717o9 | Checkpoint, PR #1 grün |
| #1482 Wörter und Sprachebenen | deutsch-woerter-und-sprachebenen | session_016NmpwaVtnryijumncv288c | Checkpoint, PR #1 grün |
| #1483 Miteinander sprechen und überzeugen | deutsch-miteinander-sprechen-und-ueberzeugen | session_016Nmpwau1Lsm23Unm5L3Z5d | Checkpoint, PR #1 grün |
| #1484 Vortragen und Szenen spielen | deutsch-vortragen-und-szenen-spielen | session_016NmpwZRFxzhHsNzSyTM4zE | Checkpoint, PR #1 grün |
| #1485 Schreiben planen, beschreiben, berichten | deutsch-schreiben-planen-beschreiben | session_016NmpwaBy2qDqxGytpUUGBg | Checkpoint, PR #1 grün |
| #1486 Eine Erzählung schreiben | deutsch-eine-erzaehlung-schreiben | session_016NmpwcTWETSNMAo9ncSAyq | Checkpoint, PR #1 grün |
| #1487 Lesestrategien | deutsch-lesestrategien | session_016NmpwansFzWYnxNdymMCZE | Checkpoint, PR #1 grün |
| #1488 Medien entdecken | deutsch-medien-entdecken | session_016NmpwZKWS4moJRNAXFHY3z | Checkpoint, PR #1 grün |
| #1489 Geschichten verstehen | deutsch-geschichten-verstehen | session_016NmpwaThL81QYTCyr6VNY2 | Checkpoint, PR #1 grün |
| #1491 Gedichte | deutsch-gedichte | session_016Nmpwa8DKFFtiFGxF5gexz | Checkpoint, PR #1 grün |
| #1492 Satz und Verb | deutsch-satz-und-verb | session_016NmpwZRZaEs4pxSJdtRKqw | Checkpoint, PR #1 grün (Plan-Haken offen, Creator) |
| #1493 Schwierige Fälle: Komma und Rechtschreibung | deutsch-schwierige-faelle | session_016NmpwZGFV4q2AYUw1qFrz2 | Checkpoint, PR #1 grün |
| #1494 Sprache in Gebrauch | deutsch-sprache-in-gebrauch | session_016NmpwZFUbNywkn5jowqfQF | Checkpoint, PR #1 grün |
| #1495 Sachlich schreiben | deutsch-sachlich-schreiben | session_016NmpwaBUmHfeqxPXsqduW5 | läuft |
| #1496 Figuren und innere Welt | deutsch-figuren-und-innere-welt | session_016NmpwZhHcqYJpxYAGG2YbM | läuft |
| #1497 Erzähler, Kurzgeschichte, Ballade | deutsch-erzaehler-kurzgeschichte-ballade | session_016NmpwbqSKBr6LiEwsjFx1Q | läuft |
| #1498 Argumentieren und diskutieren | deutsch-argumentieren-und-diskutieren | session_016NmpwZbrCG2qfYArRs5oDc | läuft |
| #1499 Recherchieren, Interview, Referat, tiefer lesen | deutsch-recherche-referat-lesen | – | wartet |
| #1500 Zeitung, Reportage, Werbung, Film, Theater | deutsch-zeitung-werbung-film-theater | – | wartet |
| #1501 Sprache und Wirkung | deutsch-sprache-und-wirkung | – | wartet |
| #1502 Schule und Beruf | deutsch-schule-und-beruf | – | wartet |
| #1503 Texte und Quellen | deutsch-texte-und-quellen | – | wartet |
| #1504 Erörtern, debattieren, Argumentation untersuchen | deutsch-eroertern-debattieren | – | wartet |
| #1505 Erzähltexte deuten | deutsch-erzaehltexte-deuten | – | wartet |
| #1506 Gedichte, Novelle, Drama analysieren | deutsch-gedichte-novelle-drama | – | wartet |

## Zuteilung neuer Konzepte
- K-10 Argumentbaukasten: E08 (#1483) baut.
- K-14 Wortnetz: E06 (#1481) baut Kern verbinden + Wortfamilie + bauen; E07 (#1482) kopiert nach Commit-Meldung und ergänzt Modi.
- K-17 SilbenBogen/Wortkasten: E05 (#1480) baut, neu (für E06/E18).
- K-03: E06 ergänzt Proben verlaengern, ableiten, ersetzen-das (Kopie von wortarten work d3db694).
- K-01: E08 kopiert von maerchen work (PR #7).
- Lese-Werkzeugkasten: E12 (#1487) baut zuerst (für E24, E28).
- Sortieren/Ordnen: E10 (#1485) gebaut (b8595fc, 5eb7fac).
- K-11 QuellenCheck: E13 (#1488) baut zuerst (für E24, E28).
- K-05 Modus urteil: E14 (#1489) baut zuerst.
- K-09 Deutungstreppe: E21 (#1496) baut zuerst. Figurenkonstellation: E21 (für E31).
- K-08 ErzaehlerKamera: E22 (#1497) baut zuerst.
