# 027 · Phase G Daten: Festessen Nr. 6–24 – 14.12.2026 02:30 CET
Empfänger: schneekugel-rezepte · Worktree `_wt/r3-rezepte-festessen` (neu, von main), Branch `r3/rezepte/festessen` · Log `03b-rezepte.md`
Abnahme: W1 (Teil), W3, R1, R7

## Ziel
Die Rezepte **Nr. 6–24 der Sparte „Festessen“** aus `docs/REZEPTLISTE.md` (weihnachtsgans … veganer-wellington) in `src/data/rezepte/festessen-welt.ts`, neue Zutaten **nur** in `src/data/zutaten/welt-4.ts (neu anlegen, in `zutaten/index.ts` eintragen)`.
- **Vorlage und Muster:** `src/data/rezepte/plaetzchen-welt.ts` (gleiche Helfer `kategorie(...)`, `zeit`, `ofen`, `z` aus `hilfe.ts`; Herkunft als zweites Argument `{land:'it', region:'Mailand'}`), Zutaten-Helfer `fach(ZUTATEN, abteilung)` aus `zutaten/hilfe.ts` (Beispiel `zutaten/welt-1.ts`). Bestehende Zutaten-IDs **wiederverwenden** (`grep` in `src/data/zutaten/*.ts`), keine Dubletten. Der Ladevorgang wirft bei doppelter ID.
- **Fachlich korrekt:** echte, landestypische Rezepte, in eigenen Worten (nicht abschreiben), Mengen backbar, Gehzeiten bei Hefeteig realistisch (Panettone braucht lange; eine vereinfachte Hausvariante ist ok und wird im Untertitel ehrlich benannt), Temperaturen und Zeiten plausibel, Schritte mit `minuten`, `art` (`arbeit|ruhen|kuehlen|backen|kochen`) und `timerName`. Bei Hefe-Gehzeiten `art:'ruhen'`. Recherche mit `web_search` ist erlaubt, um Zutaten und Abläufe zu prüfen.
- **Allergene nach LMIV sorgfältig** (Karpfen, Bacalhau, Lachs → Fisch; Brühe → Sellerie prüfen; Senf; Sahne → Milch; Pierogi: Gluten, Ei, Milch (Quark); Barszcz-Uszka: Gluten; Beef Wellington: Blätterteig (Gluten, Butter), Ei, Senf, oft Sellerie; Coq au vin: Wein → Alkohol und Sulfite, Speck; Tamales: Maismehl glutenfrei, Schmalz → Fleisch; Biryani: Joghurt, Ghee → Milch, Nüsse; Pernil glutenfrei; Jollof Rice vegan möglich). Mengen als Portionen (meist 4–6), Garzeiten von Fleisch fachlich korrekt (Gans je kg ca. 1 h, Kerntemperaturen nennen). `art:'kochen'` bzw. `backen` mit `ofen` beim Braten im Ofen.
- **Mischung:** Die Sparte soll am Ende vegane, glutenfreie und zuckerarme Rezepte haben (Liste markiert, was vorgesehen ist). Wenn ein vorgesehenes Kennzeichen fachlich nicht stimmt, gilt die Fachlichkeit; im Bericht melden.
- `geschichte`: 2–4 Sätze Brauch bzw. Herkunft, sachlich und ohne erfundene Jahreszahlen. `elfentipp`: frech und nützlich.
- Reihenfolge wie in der Liste (die Ordnung in `rezepte/index.ts` gibt es schon).
- **Zutaten-IDs:** Bevor du eine neue Zutat anlegst, `grep -rn "'<id>'" src/data/zutaten/` auf main **und** prüfen, ob sie zum Allgemeingut gehört (Sahne, Zimt, Reis …). Parallel arbeiten andere Pakete in anderen `welt-*.ts`. Bei Allerwelts-Zutaten, die es noch nicht gibt, ein **paketspezifisches Präfix** vermeiden; stattdessen im Bericht melden, der Lead führt Dubletten beim Merge zusammen.

## Zuschnitt
Das sind viele Rezepte. **Commit nach je 3–4 Rezepten** (mit Zutaten), Test nach jedem Commit (`npm run test:daten`, Node, keine Sperre). Bei Zeitnot Teilstand committen und die fehlenden IDs melden; der Rest kommt als Folgeauftrag an dich.

## Besitz
`src/data/rezepte/festessen-welt.ts`, `src/data/zutaten/welt-4.ts (neu anlegen, in `zutaten/index.ts` eintragen)`, `ai-log/03b-rezepte.md`. NICHT andere Zutaten- bzw. Rezeptdateien, `tests/daten.mjs` (Fehler im Test melden).

## Lieferung
Branch und Hashes, `npm run test:daten`-Ausgabe (Sparte festessen vollständig), Tabelle der neuen Rezepte (Land, vegan, GF, Diabetes, Alkohol, Allergene, KH je Portion bzw. Stück), fehlende IDs.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `rezepte-festessen`. Skill `bereich-schneekugel` zuerst laden.
