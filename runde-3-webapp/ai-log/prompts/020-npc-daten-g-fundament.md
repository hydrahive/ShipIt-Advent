# 020 · Phase G Daten: Fundament (Herkunft, Alkohol, Struktur) + Plätzchen 17–28 – 14.12.2026 01:50 CET
Empfänger: schneekugel-npc · Worktree `_wt/r3-npc-g1` (neu, von main), Branch `r3/npc/g1` · Log `03-npc.md`
Abnahme: W1 (Teil), W3, R2, T1

## Wunsch (wörtlich, N64)
> für jede sparte bitte zwichen 20-39 rezepte aus aller welt am besten mit markierung des herkunftslandes.

## Ziel
Verbindliche Liste: `docs/REZEPTLISTE.md` (118 Rezepte, 5 Sparten, Land je Rezept). Vertrag: `src/core/types.ts` (neu `Rezept.herkunft`, `Zutat.alkohol`, `RezeptInfo.alkohol`, `Filter.ohneAlkohol/land/kontinent`, `Kontinent`) und `docs/ARCHITEKTUR.md`, Abschnitt Phase G.
1. **Struktur für parallele Datenpakete** (zuerst, eigener Commit, damit andere darauf aufbauen):
   - `src/data/zutaten.ts` → `src/data/zutaten/basis.ts` (dein Bestand) + `src/data/zutaten/index.ts`, der `ZUTATEN` aus allen Dateien `zutaten/*.ts` zusammensetzt. Eine doppelte ID wirft beim Laden einen klaren Fehler. Die Helfer (`fach(...)`) werden exportiert, damit weitere Dateien sie nutzen (`zutaten/welt-1.ts`, `welt-2.ts` …). Alle Importe mit `.ts`-Endung.
   - Rezepte: Neue Rezepte stehen in eigenen Dateien `src/data/rezepte/<sparte>-welt.ts` (z. B. `plaetzchen-welt.ts`). `rezepte/index.ts` fügt sie in der Reihenfolge der REZEPTLISTE zusammen (Sortierung über eine Ordnungsliste aus `REZEPTLISTE.md`, die der Test einliest, oder eine `ORDNUNG`-Konstante in `index.ts`, die der Test gegen `REZEPTLISTE.md` prüft).
   - `kategorie(...)` in `hilfe.ts` bekommt `herkunft` (Pflicht) als Parameter bzw. Optionsobjekt. Die 27 vorhandenen Rezepte bekommen ihr Land laut Liste.
2. **Alkohol (W3):** `alkohol: true` an Wein, Rum, Weinbrand, Likör, Sherry, Bier usw., `info(r).alkohol` berechnet, Filter `ohneAlkohol`, `ALKOHOL_NAME` für die Oberfläche. Mache danach `herkunft` und `alkohol` in `types.ts` zur Pflicht (`?` entfernen; das darfst du hier ausnahmsweise, eigener Commit).
3. **Land/Kontinent:** `src/data/laender.ts`: ISO → `{ name: 'Mexiko', kontinent: 'nordamerika' }` für alle Länder der Liste. `passt()` versteht `land` und `kontinent`. Die Suche findet „mexiko“, „italien“, „skandinavien“ (Schlagwort-Gruppe) und „asien“.
4. **Neue Rezepte Plätzchen 17–28** (12 Stück, `plaetzchen-welt.ts`): echte, landestypische Rezepte, in eigenen Worten, Mengen und Zeiten fachlich korrekt, mit Herkunft, Geschichte (sachlich, keine erfundenen Jahreszahlen; im Zweifel allgemein formulieren) und Elfentipp. Neue Zutaten in `zutaten/welt-1.ts`, Allergene, vegan und Unverträglichkeiten **sorgfältig nach LMIV** (Marzipan → Nüsse; Oblaten → Gluten; Schokolade → Milch, Soja prüfen; Orangeat/Zitronat → Sulfite falls geschwefelt; Honig → nicht vegan).
5. **Test** `tests/daten.mjs` auf die neue Liste umstellen: Er liest `docs/REZEPTLISTE.md`. Alle Rezepte, die es **schon gibt**, müssen in Reihenfolge und Sparte stimmen, `herkunft.land` muss zur Liste passen, die Flagge muss existieren (`node_modules/flag-icons/flags/4x3/<land>.svg`). Noch fehlende IDs werden gemeldet (Warnung, kein Fehler), solange die Umgebungsvariable `DATEN_VOLLSTAENDIG=1` nicht gesetzt ist. Dazu die bisherigen Prüfungen (Nährwerte, unbekannte Zutaten, Schritte) und neu: kein doppeltes `id`, Alkohol-Stichproben.

## Hinweise
- Parallel arbeitet bald eine zweite Datenrolle an `rezepte/kuchen-welt.ts`/`suesses-welt.ts` und `zutaten/welt-2.ts`. Deshalb muss Schritt 1 zuerst committet werden. Der Lead merged ihn sofort nach deinem Teilbericht. **Melde dich nach Schritt 1+2 mit einem kurzen Zwischenstand im Log** (Commit-Hash), arbeite dann weiter.
- Unabhängige Prüfung 018 (endabnahme) läuft parallel auf den 27 alten Rezepten. Ihre Korrekturen kommen als eigener Auftrag.

## Besitz
`src/data/**`, `tests/daten.mjs`, `src/core/types.ts` (nur `?` bei herkunft/alkohol entfernen).

## Lieferung
Branch und Hashes; `npm run test:daten` mit Ausgabe (Zahl je Sparte, fehlende IDs); `npm run build` grün; Tabelle der 12 neuen Rezepte (Land, vegan, GF, Diabetes, Alkohol, Allergene); je Abnahme-ID W1, W3, R2, T1 ✅/❌.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `npc-g1`. Reine Node-Tests brauchen keine Testsperre.
