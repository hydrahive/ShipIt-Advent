# Elfenwerkstatt
Tannengrüner Grund, warmes Papier, rote Nähte und kleine handschriftliche Randnotizen. Schmuck an den Rand, Zutaten und Zeiten auf ruhigen Grund.

## Bildstil
Warmes seitliches Kerzenlicht von links, handwerkliche Details auf mattem Papier und dunklem Holz, wenige tannengrüne und kirschrote Requisiten mit winzigen Messingakzenten, sanfte Schatten, Blick aus 45° oder von oben für Speisen, freigestellte Figuren wie handbemalte Gouache-Ausschnitte desselben Weihnachtskochbuchs, ohne Schrift oder Marken.

## Palette und WCAG-Kontrast (auch umgekehrt)
Text auf `--weiss` #fffaf2 (Felder, Knopfschrift) und `--papier` #f6eedd (Seiten), sRGB relative Leuchtdichte, AA ab 4,5:1.

| Variable | Wert | Einsatz | Weiß | Papier |
|---|---|---|---:|---:|
| `--schwarz` | #141414 | Text |17,73|15,96|
| `--rot` | #b3122e | Titel, Aktion |6,64|5,98|
| `--gruen` | #1f6b3a | Auswahl |6,27|5,65|
| `--rot-dunkel` | #7a0c1f | Naht, Tiefe |10,64|9,58|
| `--gruen-dunkel` | #0f3d22 | Grund |11,81|10,63|

`--gold` #c9a227 nur Schmuck, nie Text. Nicht Rot auf Grün. Auf dunklem Grund Weiß explizit setzen.

## Baukasten in src/styles/basis.css
Lokal aus @fontsource (Latin; Caveat und Lora SIL OFL 1.1, Mountains of Christmas Apache-2.0 laut Paket-LICENSE, nicht OFL): `--titel` Mountains of Christmas 700 für h1/h2 und `.seite-titel`, `--hand` Caveat 700 nur für Notizen, `--text` Lora 400/700 ab 16px für Fließtext. Raster 4/8/16/24/32px, `--abstand` 1rem, `--radius` .8rem, `--schatten` weicher Versatz nach unten.

- `<button class="knopf" aria-label="Weiter">Weiter ›</button>` Lebkuchen mit heller Ziernaht, optional zusätzlich `.gruen`. `.chip` mit `aria-pressed="true"` zeigt Haken. Touchhöhe mindestens 44px. Symbole als einfache gerundete Striche, immer Text oder aria-label, Schmuck aria-hidden. Fokus zweifarbig freihalten (7px).
- `<label class="schalter"><input type="checkbox">Schnee aus</label>`; Text-, Such-, Zahlenfelder, select und textarea nativ mit grünem Rand. Sichtbares Label vorsehen.
- Auf Papier: `.zuckerguss` auf Überschrift, `.zuckerstange` am Rahmen, `.zettel` um kurze Tipps, `.kritzel` an Randnotiz, `<span class="stempel">Elfen-geprüft</span>` und `.siegel` mit kurzem Zeichen ★.
- Bewegungen bei prefers-reduced-motion oder `html[data-ruhe]` auch in JS überspringen, insbesondere beim Blättern.

## Elfenwerkstatt – öffentliche Helfer (`src/deko/index.ts`)
`--rot: #b3122e`, `--gruen: #1f6b3a`, `--weiss: #fffaf2`, `--schwarz: #141414`; `--gold: #c9a227` nur als Zierkante. Auf dem dunkelgrünen Filz liegen SVG-Werkzeuge hinter dem Buch. Papierfelder tragen rote Naht und doppelte grüne Grundlinie; Caveat nur für Platzhalter.

- `symbol(name)` liefert ein dekoratives, einfarbiges 20×20-SVG (`currentColor`, `aria-hidden`). Immer mit zugänglicher Textalternative einsetzen. Schlüssel: `Allergen | Unvertraeglichkeit | 'vegan' | 'vegetarisch' | 'diabetes'` (Typ `Zeichen` in `deko/symbole.ts`).
- `plakette(name, text)` liefert ein `span.plakette` mit Symbol und sichtbarem Text. Beispiel: `liste.append(plakette(a, ALLERGEN_NAMEN[a]))`. Auch die unveränderten Datenlabels mit Emoji oder `[L]` sind möglich: nur das Präfix wird weggelassen. Ernährung ausschließlich aus den Daten ableiten, kein medizinisches Gütesiegel.
- `elfRand(el, pose)` hängt ein dekoratives Bild (`winkt`, `backt`, `zeigt`) in die untere linke Ecke eines positionierten Containers. 46 px Fußzeile freihalten. Buchpapier wird automatisch ausgestattet, dort nicht erneut aufrufen.
- Für dekorative `i` mit `aria-hidden="true"`: `.kritzel-stern`, `.kritzel-herz`, `.kritzel-pfeil`, `.kritzel-flocke`, `.kritzel-mehl`, `.kritzel-kakao`. Auf Buchseiten werden ein bis zwei Motive selbständig gesetzt.
