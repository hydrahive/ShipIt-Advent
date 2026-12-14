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

## Phase G (ab 14.12. 01:30, Auftraggeber N64) – Ergänzungen zum Vertrag
### Ebenen (neu)
```
body
├── #huette      z -1   Berghütten-Szene (src/huette): Bildebenen + Effekt-Canvas (Feuer, Glut, Lichter, Staub), pointer-events: none
├── #app         z 0    Kochbuch – liegt auf dem Tisch (Perspektive per CSS, src/book)
├── #deko        z 10   Schnee mit Böen und Liegenbleiben, Lichterkette fotorealistisch (src/deko)
├── #leiste      z 20   Timer-/Ablauf-Leiste, Ton, Backkorb
├── #elf         z 30   2,5D-Elf (src/deko/elf)
└── #egg         z 100
```
### Hütte (`src/huette/**`, `public/bilder/huette/**`)
- Bildebenen je Format: `quer/` (16:9, Desktop, Tablet quer) und `hoch/` (9:19,5, Handy). Dateien: `raum.webp` (Raum mit Kamin, Ofen, Baum, Fenster, ohne Tisch), `tisch.webp` (Vordergrund, Tischplatte, Bildoberkante transparent), optional `baum.webp`/`kamin-vorne.webp` als eigene Ebenen für Parallaxe.
- `public/bilder/huette/<format>/anker.json`: normierte Rechtecke und Punkte (0–1 bezogen auf das Bild) für Effekte: `feuer`, `glut_ofen`, `ofen_abzug`, `fenster`, `baumlichter: [[x,y],…]`, `tisch_buch` (wo das Buch liegt, Fluchtpunkt), `kamin_licht` (Lichtquelle für Flackern). Die Effekte lesen nur `anker.json`, keine Zahlen im Code.
- Das Bild deckt den Viewport (`object-fit: cover`). `src/huette` rechnet die Anker auf Bildschirmkoordinaten um und meldet sie als CSS-Variablen bzw. `window.__R3__.huette.anker()`.

### Altes Buch und Doppelseite
- Ein Rezept besteht aus `zutaten` (links) und `zubereitung` (rechts). `teil: 'timer' | 'geschichte'` bleiben als Adressen gültig und leiten auf `zutaten` bzw. `zubereitung` um (alte Links brechen nicht).
- Reiter: eingeklebte Zettel (`src/book/reiter.ts`).

### Rezeptdaten
- Zutaten verteilt auf `src/data/zutaten/*.ts` (eine Datei je Auftrag bzw. Sparte), zusammengeführt in `src/data/zutaten/index.ts`. Der Test prüft doppelte IDs dateiübergreifend.
- `Rezept.herkunft.land` (ISO klein) ist ab Auftrag 020 Pflicht. Flaggen kommen aus `flag-icons` (MIT, `node_modules/flag-icons/flags/4x3/<land>.svg`, per `import.meta.glob` nur die benutzten).
- Verbindliche ID-Liste: `docs/REZEPTLISTE.md`.
