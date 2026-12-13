# Architektur Runde 3 „Die Weihnachtsbäckerei“ (verbindlicher Vertrag)

Stand: M0, 14.12.2026 (Lead). Änderungen am Vertrag macht nur der Lead. Spezialisten melden Änderungsbedarf im Bericht.

## Technik
- Vite 8 + TypeScript (strict), **kein UI-Framework**, reines DOM/CSS. Animationen mit CSS und Web Animations API, das Umblättern mit CSS-3D bzw. Canvas. Kein Three.js nötig.
- Statischer Build `dist/` mit `base: './'`. Bilder liegen in `public/bilder/…` und werden **relativ** angesprochen (`./bilder/…`). Nie eine relative `url()` in CSS-Variablen, das war Fehler N46 in R2. Für CSS-Bilder `new URL('./bilder/x.webp', document.baseURI).href` verwenden.
- Zustand in `localStorage` nur über `src/core/store.ts` (Präfix `wb3:`, Schlüssel nur dort).
- Kommunikation zwischen Modulen nur über `src/core/events.ts` (Ereignisnamen nur dort) und das Seiten-Register `src/core/seiten.ts`.

## Seiten und Adressen (`src/core/router.ts`)
| Adresse | Seite | Besitzer |
|---|---|---|
| `#/` | Einband | book |
| `#/inhalt` | Inhaltsverzeichnis mit Reitern | book |
| `#/suche` | Suche + Filter + Trefferliste | suche |
| `#/rezept/<id>/zutaten` | Zutaten, Portionsregler, Allergen-Symbole | rezept |
| `#/rezept/<id>/zubereitung` | Schritte, Timer-Knöpfe | rezept |
| `#/rezept/<id>/timer` | Eieruhren des Rezepts | timer |
| `#/rezept/<id>/geschichte` | Foto, Geschichte, Elfentipp | rezept |
| `#/backkorb`, `#/einkauf`, `#/backplan` | Planer | planer |
| `#/timer` | alle laufenden Timer | timer |
| `#/impressum` | Impressum, KI-Nachweis-Link, Rätselzettel | book |

- Doppelseiten (Desktop und Tablet quer, Breite ≥ 900 px oder quer ≥ 700 px): `doppelseiten()` in `seiten.ts`. Handy: `seitenfolge()`, eine Seite.
- Ein Modul meldet seine Seite mit `registriere('<seite>', (route, el) => { …; return aufraeumen })` an. Das Kochbuch ruft den Renderer für jede sichtbare Seite auf. `el` ist die Papierfläche der Seite (Innenabstand, Papier und Rand liefert das Kochbuch). Die Seite ist nur für ihren Inhalt zuständig.
- Ein Renderer darf seine Seite neu zeichnen, wenn ein Ereignis eintrifft (z. B. `'filter'`). Er räumt seine Listener im zurückgegebenen Aufräumer ab.
- Die Rezeptfolge (für Weiter/Zurück) setzt die Suche mit `setzeRezeptFolge(ids)`. Beim Start setzt `main.ts` alle Rezepte.

## Ebenen (z-index), DOM
```
body
├── #app                 z 0    Kochbuch (book) – Einband, Doppelseite, Blätter-Animation
├── #deko                z 10   Schnee, Lichterkette, Staub (deko) – pointer-events: none
├── #leiste              z 20   Timer-Leiste (timer), Ton-Knopf (audio), Backkorb-Zähler (planer)
├── #elf                 z 30   Maskottchen mit Sprechblase (deko)
└── #egg                 z 100  Nikolaus + Plätzchen-Klicker (egg)
```
Jedes Modul legt seinen Container selbst an, wenn er fehlt (`document.getElementById(x) ?? anlegen`).

## Daten (`src/data/**`, Besitz: Daten-Rolle)
- `zutaten.ts`: `export const ZUTATEN: Record<string, Zutat>`, Nährwerte je 100 g/ml (Quelle in `CREDITS.md`, z. B. Bundeslebensmittelschlüssel bzw. USDA FoodData Central, gerundet).
- `rezepte/*.ts`: `export const REZEPTE: Rezept[]` je Kategorie. `rezepte/index.ts` fügt sie zusammen.
- `ableitung.ts`: `info(rezept): RezeptInfo` und `skaliere(rezept, faktor)`, rein und ohne DOM, getestet in `tests/daten.mjs`.
- `filter.ts`: `passt(rezept, filter): boolean`, `suche(text): Rezept[]` (Normalisierung ä→a, ß→ss, Kleinschreibung, Tippfehler-Toleranz).
- **Regel:** Allergene, vegan, Zucker und Abteilung stehen nur an der Zutat, nie am Rezept.
- Diabetes: `diabetesGeeignet = jeStueck.zuckerZugesetzt <= 5`, BE = KH / 12.

### Rezeptliste (IDs = Bildnamen `public/bilder/rezepte/<id>.webp`)
| Kategorie | IDs |
|---|---|
| plaetzchen (16) | `vanillekipferl`, `zimtsterne`, `butterplaetzchen`, `spitzbuben`, `elisenlebkuchen`, `spekulatius`, `kokosmakronen`, `schwarz-weiss-gebaeck`, `pfeffernuesse`, `engelsaugen`, `nussecken`, `hafer-cranberry-kekse` (vegan), `vegane-lebkuchenmaenner` (vegan), `vegane-vanillekipferl` (vegan), `mandelplaetzchen-ohne-zucker` (Erythrit), `schoko-crinkles-glutenfrei` |
| kuchen-stollen (3) | `christstollen`, `veganer-stollen` (vegan), `lebkuchen-gugelhupf` |
| suesses (1) | `bratapfel` (ohne zugesetzten Zucker) |
| festessen (5) | `ofen-rotkohl` (vegan), `kartoffelkloesse` (vegan), `linsen-nuss-braten` (vegan), `lachs-kraeuterkruste`, `maronensuppe` |
| getraenke (2) | `kinderpunsch` (vegan, alkoholfrei), `heisse-schokolade` |

## Bilder (`public/bilder/**`, Besitz: Bild-Rolle)
- `rezepte/<id>.webp`: 1024×768, Qualität ca. 80, ≤ 120 KB, dazu `rezepte/<id>-klein.webp` 400×300 für Listen.
- `buch/einband.webp`, `buch/papier.webp` (kachelbar), `buch/vorsatz.webp`, `figuren/elf-*.webp` (transparent), `figuren/nikolaus.webp` (transparent), `deko/*.webp|svg`.
- Ein Stil für alle Bilder, festgelegt in `docs/STIL.md` (Abschnitt Bildstil), mit Referenzbild.

## Besitz (R-Besitz), Stand M0
| Bereich | Dateien | Rolle (Spezialist) |
|---|---|---|
| Vertrag | `src/core/**`, `src/main.ts`, `index.html`, `vite.config.ts`, `package.json`, `docs/ZIEL.md`, `docs/ARCHITEKTUR.md` | Lead |
| Kochbuch | `src/book/**`, `src/styles/buch.css` | engine (schneekugel-engine) |
| Daten | `src/data/**`, `tests/daten.mjs` | npc (schneekugel-npc) |
| Stil + Deko | `docs/STIL.md`, `src/styles/basis.css`, `src/styles/deko.css`, `src/deko/**`, `public/fonts/**` | fx (schneekugel-fx) |
| Bilder | `public/bilder/**` | realismus (schneekugel-realismus) |
| Easter Egg | `src/egg/**` | world (schneekugel-world) |
| Timer + Ton | `src/timer/**`, `src/audio/**`, `public/audio/**` | audio (schneekugel-audio) |
| Suche, Rezeptseiten, Planer, PWA | `src/suche/**`, `src/rezept/**`, `src/planer/**`, `public/sw.js`, `public/manifest.webmanifest` | ab M1, vergibt der Lead |

Jedes Modul exportiert `export function init(): void` aus `src/<modul>/index.ts`. Der Lead hängt es beim Merge in `main.ts` ein. Seiten meldet `init()` per `registriere` an.

## Tests
- `tests/tools/browser.mjs` (aus R2 kopiert), `mit-sperre.sh`, `port-guard.mjs`, `kachel.py`, `ab-paar.py`.
- Jede Rolle liefert eine Suite `tests/<modul>.mjs` (Exit 0 = grün, eine JSON-Zeile auf stdout). `tests/alle.sh` führt alle aus.
- Sichtbares wird per **GPU**-Bild belegt (`launch({ gpu: true })`), Logik per SwiftShader/headless.
- Debug-Haken: `window.__R3__ = { gehe, route, … }`. Jedes Modul darf sich unter `window.__R3__.<modul>` eintragen.
