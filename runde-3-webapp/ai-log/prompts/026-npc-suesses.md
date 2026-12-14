# 026 · Phase G Daten: Desserts & Süßes Nr. 2–22 – 14.12.2026 02:30 CET
Empfänger: schneekugel-npc · Worktree `_wt/r3-npc-suesses` (neu, von main), Branch `r3/npc/suesses` · Log `03-npc.md`
Abnahme: W1 (Teil), W3, R1, R7

## Ziel
Die Rezepte **Nr. 2–22 der Sparte „Desserts & Süßes“** aus `docs/REZEPTLISTE.md` (risalamande … bratbirne-ohne-zucker) in `src/data/rezepte/suesses-welt.ts`, neue Zutaten **nur** in `src/data/zutaten/welt-3.ts`.
- **Vorlage und Muster:** `src/data/rezepte/plaetzchen-welt.ts` (gleiche Helfer `kategorie(...)`, `zeit`, `ofen`, `z` aus `hilfe.ts`; Herkunft als zweites Argument `{land:'it', region:'Mailand'}`), Zutaten-Helfer `fach(ZUTATEN, abteilung)` aus `zutaten/hilfe.ts` (Beispiel `zutaten/welt-1.ts`). Bestehende Zutaten-IDs **wiederverwenden** (`grep` in `src/data/zutaten/*.ts`), keine Dubletten. Der Ladevorgang wirft bei doppelter ID.
- **Fachlich korrekt:** echte, landestypische Rezepte, in eigenen Worten (nicht abschreiben), Mengen backbar, Gehzeiten bei Hefeteig realistisch (Panettone braucht lange; eine vereinfachte Hausvariante ist ok und wird im Untertitel ehrlich benannt), Temperaturen und Zeiten plausibel, Schritte mit `minuten`, `art` (`arbeit|ruhen|kuehlen|backen|kochen`) und `timerName`. Bei Hefe-Gehzeiten `art:'ruhen'`. Recherche mit `web_search` ist erlaubt, um Zutaten und Abläufe zu prüfen.
- **Allergene nach LMIV sorgfältig** (Turrón/Torrone: Nüsse, oft Oblate → Gluten, Honig → nicht vegan; Marzipan → Nüsse; Dominosteine: Gluten, Milch, Soja, Nüsse; Brigadeiros: gezuckerte Kondensmilch → Milch und Laktose; Baklava: Gluten, Nüsse, Butter; Gulab Jamun: Milchpulver; Mince Pies: Sulfite bei Trockenfrüchten bzw. Brandy → Alkohol; Kutia: Mohn, Honig, Nüsse; Pavlova: Ei, glutenfrei; Chia-Pudding: Pflanzendrink beachten). Zuckerarme Rezepte (Z) sind wirklich ≤ 5 g zugesetzter Zucker je Portion (berechnet).
- **Mischung:** Die Sparte soll am Ende vegane, glutenfreie und zuckerarme Rezepte haben (Liste markiert, was vorgesehen ist). Wenn ein vorgesehenes Kennzeichen fachlich nicht stimmt, gilt die Fachlichkeit; im Bericht melden.
- `geschichte`: 2–4 Sätze Brauch bzw. Herkunft, sachlich und ohne erfundene Jahreszahlen. `elfentipp`: frech und nützlich.
- Reihenfolge wie in der Liste (die Ordnung in `rezepte/index.ts` gibt es schon).
- **Zutaten-IDs:** Bevor du eine neue Zutat anlegst, `grep -rn "'<id>'" src/data/zutaten/` auf main **und** prüfen, ob sie zum Allgemeingut gehört (Sahne, Zimt, Reis …). Parallel arbeiten andere Pakete in anderen `welt-*.ts`. Bei Allerwelts-Zutaten, die es noch nicht gibt, ein **paketspezifisches Präfix** vermeiden; stattdessen im Bericht melden, der Lead führt Dubletten beim Merge zusammen.

## Zuschnitt
Das sind viele Rezepte. **Commit nach je 3–4 Rezepten** (mit Zutaten), Test nach jedem Commit (`npm run test:daten`, Node, keine Sperre). Bei Zeitnot Teilstand committen und die fehlenden IDs melden; der Rest kommt als Folgeauftrag an dich.

## Besitz
`src/data/rezepte/suesses-welt.ts`, `src/data/zutaten/welt-3.ts`, `ai-log/03-npc.md`. NICHT andere Zutaten- bzw. Rezeptdateien, `tests/daten.mjs` (Fehler im Test melden).

## Lieferung
Branch und Hashes, `npm run test:daten`-Ausgabe (Sparte suesses vollständig), Tabelle der neuen Rezepte (Land, vegan, GF, Diabetes, Alkohol, Allergene, KH je Portion bzw. Stück), fehlende IDs.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `npc-suesses`. Skill `bereich-schneekugel` zuerst laden.
