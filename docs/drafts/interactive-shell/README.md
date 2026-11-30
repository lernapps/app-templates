# Entwurf: die Hülle einer interactive App (#256)

Dies ist ein Entwurf zur Wahl. Der Prototyp liegt auf dem Branch `draft/interactive-shell` und wird nicht gemergt.
Die Bilder zeigen zwei Apps:

- **coding**: die Programmierwerkstatt, 49 Routen. Für die Bilder habe ich die Routen lokal in 10 Gruppen geteilt
  (`groups`) und die Titel ohne den Gruppennamen geschrieben („Stufe 2: Die Treppe“). Ihre eigene Regel
  `h1 { hyphens: auto }` habe ich für die Bilder abgeschaltet, denn die Hülle übernimmt das.
- **klein**: die Vorlage „Buchstaben tippen“, 2 Routen ohne Gruppen.

Für jede App gibt es Bilder bei 360 px und 1280 px, jeweils hell und dunkel.

## Die zwei Varianten

### A: Leiste (empfohlen)

Über der App steht eine Leiste mit drei Teilen:

- **Zurück**
- das **Menü**: Es zeigt, wo man ist, zum Beispiel „1 Blöcke · 5 von 49 · Stufe 2: Quadrat mit Wiederholung“.
- **Weiter**

Das Menü klappt alle Aufgaben nach Gruppen auf, auf breiten Bildschirmen in Spalten. Die App behält die volle Breite.

| | hell | dunkel |
|---|---|---|
| 360 px | ![](coding-leiste-360-hell.png) | ![](coding-leiste-360-dunkel.png) |
| 360 px, Menü offen | ![](coding-leiste-menue-360-hell.png) | ![](coding-leiste-menue-360-dunkel.png) |
| 1280 px | ![](coding-leiste-1280-hell.png) | ![](coding-leiste-1280-dunkel.png) |
| 1280 px, Menü offen | ![](coding-leiste-menue-1280-hell.png) | ![](coding-leiste-menue-1280-dunkel.png) |

### B: Seitenleiste

Ab 1024 px steht die Liste aller Aufgaben dauerhaft links neben der App, wie im Explainer. Schmaler ist es dasselbe Menü
wie bei A.

| | hell | dunkel |
|---|---|---|
| 360 px | ![](coding-seitenleiste-360-hell.png) | ![](coding-seitenleiste-360-dunkel.png) |
| 360 px, Menü offen | ![](coding-seitenleiste-menue-360-hell.png) | ![](coding-seitenleiste-menue-360-dunkel.png) |
| 1280 px | ![](coding-seitenleiste-1280-hell.png) | ![](coding-seitenleiste-1280-dunkel.png) |

### Kleine App: Tabs (in beiden Varianten)

Eine App mit höchstens 5 Routen und ohne Gruppen zeigt die Routen als Tabs. Ein Menü braucht sie nicht.

| | hell | dunkel |
|---|---|---|
| 360 px | ![](klein-tabs-360-hell.png) | ![](klein-tabs-360-dunkel.png) |
| 1280 px | ![](klein-tabs-1280-hell.png) | ![](klein-tabs-1280-dunkel.png) |
| Skip-Link nach dem ersten Tab | ![](klein-skip-link-360-hell.png) | ![](klein-skip-link-360-dunkel.png) |

**Empfehlung: A.** Gründe:

- Eine interactive App ist ein Werkzeug oder ein Spiel und braucht die Breite. Der Editor von coding verliert mit der
  Seitenleiste etwa 300 px.
- Zurück und Weiter führen in der Reihenfolge durch die Aufgaben, ohne das Menü zu öffnen.
- Auf allen Breiten gibt es nur ein Muster.

## Was für beide Varianten gilt

- **Kopf:** Der Titel der App (h1), der Platz für die eigenen Knöpfe der App, „So geht's“ und der Sprachwechsel
  stehen in einer Zeile. Bei 360 px brechen sie in zwei Zeilen um. Der Sprachwechsel zieht dafür vom Seitenkopf in diese
  Zeile.
- **Navigation, nach Gruppen:** In `app.yaml` kommt neu `groups: [{ id, title }]` dazu, und jede Route bekommt
  `group: <id>`. Routen ohne Gruppe stehen oben, bei coding zum Beispiel „Lernweg“ und „Eigene Aufgabe bauen“.
  - Die vorhandenen `sections` sind Textabschnitte der Startseite, keine Gruppen von Routen. Darum gibt es ein eigenes
    Feld.
- **Abschaltbar:** `navigation: bar | sidebar | none`.
  - Mit `none` zeigt die Hülle keine Liste. Das passt für eine App mit eigener Übersicht, wie den Lernweg von coding.
  - Bei A und B schließt das Menü nach der Wahl einer Aufgabe.
- **Skip-Link:** „Zum Inhalt springen“ ist der erste Halt der Tab-Taste und springt zur App, ohne die Adresse zu ändern
  (er setzt keinen Hash).
- **Tippflächen:** Jeder Link und Knopf der Hülle ist mindestens 44 × 44 px groß: Routen, Zurück, Weiter, „So geht's“
  und die Sprachen.
- **Keine Silbentrennung in Titeln:** Titel bekommen `hyphens: manual`. Die h1 wird bei 360 px kleiner, so dass ein
  langes Wort wie „Programmierwerkstatt“ ganz passt. Notfalls bricht sie zwischen Buchstaben, aber ohne Bindestrich.
- **Abschnitte trotz Hash-Routing:** Die Adresse ist `#<route>` oder `#<route>/<anker>`.
  - `app/#html-3/aufgabe` öffnet die Route `html-3` und scrollt zum Element `id="aufgabe"`, sobald die App es zeigt.
  - Ein Hash, der keine Route ist (`#aufgabe`), springt innerhalb der Seite und lässt die Route, wie sie ist. So
    funktionieren Links auf Abschnitte, etwa in einer Kapitelleiste.
  - Die Anker der Routen für den Katalog (`app/#<id>`) sind leere Marken ganz oben auf der Seite. Der Browser scrollt
    darum weder in das Menü noch am Titel vorbei, und der Skip-Link bleibt der erste Halt der Tab-Taste.

## Offen bis zum Bau

- **Beide Varianten:** Startseite und App-Seite sollen dieselben 44-px-Flächen bekommen; der Entwurf zeigt nur die
  App-Seite.
- **e2e:** Tippflächen, Skip-Link, `#route/anker` und das Menü mit Tastatur sowie mit und ohne JavaScript.
- **Doku:** README und Schema.
- **Nur Variante B:** Sie öffnet die Seitenleiste mit JavaScript, denn ein `<details>` lässt sich nicht allein mit CSS
  offen halten. Ohne JavaScript funktioniert die App-Seite ohnehin nicht.
