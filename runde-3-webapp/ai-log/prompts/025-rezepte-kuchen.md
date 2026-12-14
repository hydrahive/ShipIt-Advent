# 025 · Phase G Daten: Kuchen, Stollen & Festbrote 4–24 (21 Rezepte) – 14.12.2026 02:20 CET
Empfänger: schneekugel-rezepte (neu) · Worktree `_wt/r3-rezepte-kuchen` (neu, von main `60f46e6`), Branch `r3/rezepte/kuchen` · Log `03b-rezepte.md` (neu anlegen, Format wie `03-npc.md`)
Abnahme: W1 (Teil), W3, R1, R7

## Ziel
Die Rezepte **Nr. 4–24 der Sparte „Kuchen, Stollen & Festbrote“** aus `docs/REZEPTLISTE.md` (panettone … glutenfreier-schoko-nusskuchen) in `src/data/rezepte/kuchen-welt.ts`, neue Zutaten **nur** in `src/data/zutaten/welt-2.ts`.
- **Vorlage und Muster:** `src/data/rezepte/plaetzchen-welt.ts` (gleiche Helfer `kategorie(...)`, `zeit`, `ofen`, `z` aus `hilfe.ts`; Herkunft als zweites Argument `{land:'it', region:'Mailand'}`), Zutaten-Helfer `fach(ZUTATEN, abteilung)` aus `zutaten/hilfe.ts` (Beispiel `zutaten/welt-1.ts`). Bestehende Zutaten-IDs **wiederverwenden** (`grep` in `src/data/zutaten/*.ts`), keine Dubletten. Der Ladevorgang wirft bei doppelter ID.
- **Fachlich korrekt:** echte, landestypische Rezepte, in eigenen Worten (nicht abschreiben), Mengen backbar, Gehzeiten bei Hefeteig realistisch (Panettone braucht lange; eine vereinfachte Hausvariante ist ok und wird im Untertitel ehrlich benannt), Temperaturen und Zeiten plausibel, Schritte mit `minuten`, `art` (`arbeit|ruhen|kuehlen|backen|kochen`) und `timerName`. Bei Hefe-Gehzeiten `art:'ruhen'`. Recherche mit `web_search` ist erlaubt, um Zutaten und Abläufe zu prüfen.
- **Allergene nach LMIV sorgfältig** an den neuen Zutaten (Mohn: keins der 14, aber Hinweis; Marzipan → Nüsse; kandierte Früchte bzw. Orangeat/Zitronat → Sulfite, wenn geschwefelt; Rum, Brandy, Sherry → `alkohol:true` und Sulfite bei Wein; Sahne/Mascarpone → Milch + Laktose; Schokolade → Milch, Soja prüfen; Honig → `tierisch:'vegetarisch'`; Gelatine → `'fleisch'`). Nährwerte je 100 g als gerundete Richtwerte (USDA/BLS), zugesetzter Zucker richtig.
- **Mischung:** Die Sparte soll am Ende vegane, glutenfreie und zuckerarme Rezepte haben (Liste markiert, was vorgesehen ist). Wenn ein vorgesehenes Kennzeichen fachlich nicht stimmt, gilt die Fachlichkeit; im Bericht melden.
- `geschichte`: 2–4 Sätze Brauch bzw. Herkunft, sachlich und ohne erfundene Jahreszahlen. `elfentipp`: frech und nützlich.
- Reihenfolge wie in der Liste (die Ordnung in `rezepte/index.ts` gibt es schon).

## Zuschnitt
21 Rezepte sind viel. **Commit nach je 3–4 Rezepten** (mit Zutaten), Test nach jedem Commit (`npm run test:daten`, Node, keine Sperre). Bei Zeitnot Teilstand committen und die fehlenden IDs melden; der Rest kommt als Folgeauftrag an dich.

## Besitz
`src/data/rezepte/kuchen-welt.ts`, `src/data/zutaten/welt-2.ts`, `ai-log/03b-rezepte.md`. NICHT `basis.ts`, `welt-1.ts`, `welt-3.ts`, andere Rezeptdateien, `tests/daten.mjs` (Fehler im Test melden).

## Lieferung
Branch und Hashes, `npm run test:daten`-Ausgabe (Sparte kuchen-stollen = 24), Tabelle der neuen Rezepte (Land, vegan, GF, Diabetes, Alkohol, Allergene, KH je Stück bzw. Stück Kuchen), fehlende IDs.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `rezepte-kuchen`. Skill `bereich-schneekugel` zuerst laden.
