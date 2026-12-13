# 007 · Suche-Seite mit Filtern und Profil (M1) – 14.12.2026 00:35 CET
Empfänger: schneekugel-npc · Worktree `_wt/r3-npc-suche` (neu, von main `8777262`), Branch `r3/npc/suche` · Log `03-npc.md`
Abnahme: R2, R3, R4, R5, R6, T4 (Touch)

## Wunsch des Auftraggebers (wörtlich)
> eine suche für rezepte
> rezept suche mit filtern für
> diabetes
> veganer
> und alle möglichen allergien und intolleranzen

## Ziel
`src/suche/**` (`init()` registriert `'suche'`) baut die Kochbuch-Seite `#/suche`. Dein Datenmodul (`src/data`, gemergt) liefert Logik, du baust die Oberfläche. Nutze Klassen und Variablen aus `docs/STIL.md` / `src/styles/basis.css` (gemergt: Chips, Schalter, Eingabe, Zettel, Stempel …).
1. **Suchfeld** oben („Was backen wir heute?“). Treffer erscheinen sofort beim Tippen (entprellt 120 ms). Leeres Feld zeigt alle Rezepte.
2. **Filter** als Chips bzw. Schalter, gruppiert und auf dem Handy einklappbar („Filter (3)“):
   - **Ernährung:** Vegan, Vegetarisch, **Diabetes** (≤ 5 g zugesetzter Zucker je Stück)
   - **Ohne … (14 Allergene):** mit `ALLERGEN_NAMEN` (Symbol + Name)
   - **Unverträglichkeiten:** Laktose, Fruktose, Sorbit, Histamin, mit kleinem Hinweis „grobe Einstufung“
   - **Kategorie:** Plätzchen, Kuchen & Stollen, Süßes, Festessen, Getränke
   - Aktive Filter als **entfernbare Chips** oben, „Alle zurücksetzen“, **Trefferzahl** („12 Rezepte passen“)
   - `HINWEIS` (Gesundheit) sichtbar, sobald Diabetes, Allergen oder Unverträglichkeit aktiv ist, als Klebezettel `.zettel`
3. **Trefferliste:** Karte je Rezept mit Bild `./bilder/rezepte/<id>-klein.webp` (Fallback, wenn es fehlt: farbige Fläche mit Emoji, kein kaputtes Bild, keine Konsolenfehler bei 404 – erst `img.onerror` → Fallback), Titel, Untertitel, Symbole (🌱 vegan, BE je Stück bei Diabetes-Filter, Allergen-Kürzel), Zeit und Schwierigkeit. Antippen → `gehe({seite:'rezept', id, teil:'zutaten'})`. Bei 0 Treffern: lustiger Elfenspruch und Vorschlag „Filter X entfernen gibt N Treffer“.
4. **Profil (R6):** Filter ohne Text werden mit `KEYS.profil` gespeichert und beim Start geladen. Jede Änderung sendet `emit('filter')`. Exportiere `aktuellerFilter(): Filter` und `passtProfil(id): boolean` aus `src/suche/index.ts`, damit Inhaltsverzeichnis und Rezeptseiten nicht passende Rezepte markieren können.
5. **Rezeptfolge:** Nach jeder Änderung `setzeRezeptFolge(trefferIds)`, damit Weiter/Zurück im Buch nur durch die Treffer blättert. Ohne Treffer bleibt die volle Folge.
6. **Suche verbessern** (in `src/data/filter.ts`, gehört weiter dir): „lebkuhen“ soll auch `elisenlebkuchen` finden (Tippfehler-Vergleich auch gegen **Wortteile/Teilwörter** langer Komposita, z. B. Suffix- oder Infix-Vergleich bei Wörtern ≥ 8 Zeichen). Test in `tests/daten.mjs` ergänzen.
7. `window.__R3__.suche = { setze(filter), treffer() }` für Tests.

Die Seite ist eine Kochbuch-Seite. Das Kochbuch (src/book, parallel bei schneekugel-engine) liefert Papier und Rahmen, du füllst nur `el`. Auf dem Handy muss der Inhalt in die Seite passen und scrollen (`overflow:auto` im eigenen Container). Zum Testen darfst du in deinem Worktree `main.ts` lokal um `init()` ergänzen (nicht committen).

## Besitz
`src/suche/**`, `src/styles/suche.css`, `src/data/**`, `tests/suche.mjs`, `tests/daten.mjs`.

## Lieferung
Branch und Hashes. `tests/suche.mjs` (SwiftShader, hasTouch 390×844 und 1440×900): tippe „zimt“ → zimtsterne oben; Filter Vegan + ohne Nüsse → nur passende (gegen `passt` geprüft), Trefferzahl stimmt; Neuladen → Profil noch aktiv; Chip entfernen; Karte antippen → Adresse `#/rezept/<id>/zutaten`; 0 Konsolenfehler. **GPU-Bilder** Handy (Filter offen und Trefferliste) und Desktop.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `npc-suche`.
