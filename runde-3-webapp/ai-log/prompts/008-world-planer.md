# 008 · Planer: Backkorb, Einkaufsliste, Backplan (M1/M2) – 14.12.2026 00:45 CET
Empfänger: schneekugel-world · Worktree `_wt/r3-world-planer` (neu, von main `a6f49c5`), Branch `r3/world/planer` · Log `01-world.md`
Abnahme: P1 (Oberfläche), P2, P3, T4 (Touch)

## Schritt 0 (≤ 3 min, eigener Commit): Klicker-Feinschliff aus der Lead-Bildprüfung
- Gesperrte Helfer im Plätzchen-Klicker sind **komplett durchgestrichen**. Das wirkt wie ein Fehler. Stattdessen gedimmt (Deckkraft ca. 0,55) und den Preis in Rot, ohne `line-through`.
- Backelf-Icon vor dunkelgrüner Kachel: heller Rand oder helle Kachel, damit es sich abhebt.
- Sprechblase des Nikolaus bekommt einen Zipfel Richtung Mund.

## Ziel
`src/planer/**` (`init()` registriert `'backkorb'`, `'einkauf'`, `'backplan'`). Das ist der „Grund“ der App aus dem freigegebenen Vorschlag: mehrere Rezepte sammeln → **eine** Einkaufsliste → Backplan mit Uhrzeiten.
Datenlogik aus `src/data` (gemergt): `REZEPTE`, `ZUTATEN`, `skaliere(r, faktor)`, `format(menge, einheit, z?)`, `info(r)`. Stil-Klassen aus `docs/STIL.md` (`.zettel`, Lebkuchen-Knöpfe, Chips, `.stempel` …).
1. **Backkorb-API** (`src/planer/korb.ts`, exportiert für andere Module): `inKorb(id, faktor=1)`, `ausKorb(id)`, `setzeFaktor(id, f)`, `korb(): BackkorbEintrag[]`, gespeichert mit `KEYS.backkorb`, jede Änderung → `emit('backkorb')`. Rezeptseiten (andere Rolle) nutzen diese API für den Knopf „In den Backkorb“.
   - Ein kleiner **Korb-Zähler** in `#leiste` (Körbchen-Symbol mit Zahl, antippen → `#/backkorb`), nur sichtbar, wenn der Korb nicht leer ist. Die Leiste teilt sich mit Timer und Ton: eigenes Kind-Element `#leiste-korb` anlegen, nichts anderes anfassen.
2. **Seite `#/backkorb`:** Liste der Rezepte im Korb mit Mini-Bild (`./bilder/rezepte/<id>-klein.webp`, Fallback per `onerror`), Mengenregler (− / + in sinnvollen Schritten, Anzeige „40 Stück“ bzw. „2 Bleche“), Entfernen. Darunter „Einkaufsliste erstellen“ und „Backplan erstellen“. Ist der Korb leer: Elfenspruch und ein Knopf zur Suche.
3. **Seite `#/einkauf` (P2):** alle Zutaten aller Korb-Rezepte skaliert und **zusammengefasst** (gleiche Zutat-ID: Mengen addiert, Einheiten über `gramm` umgerechnet, wenn sie verschieden sind), **nach `abteilung` gruppiert** in Supermarkt-Reihenfolge, mit deutschen Überschriften und Symbolen. Jede Zeile zum **Abhaken** (`KEYS.abgehakt`, durchgestrichen + Plopp über `spiele('plopp')`, falls `src/audio` existiert, sonst still) und mit **„hab ich“** (`KEYS.vorrat`, Zeile wandert in einen eingeklappten Bereich „Schon im Vorrat“). Unter jeder Zeile klein, wofür die Zutat gebraucht wird („Vanillekipferl, Zimtsterne“). Knöpfe: **Teilen** (`navigator.share` mit Text, sonst in die Zwischenablage + Toast) und **Drucken** (Druck-CSS: nur Liste, schwarz auf weiß, Häkchen-Kästchen).
4. **Seite `#/backplan` (P3):** Eingaben: Startzeit (Standard: nächste volle halbe Stunde), Anzahl Öfen (1–2), Bleche gleichzeitig je Ofen (1 bei Ober-/Unterhitze, 2 bei Umluft). Daraus entsteht ein **Zeitplan** aus den Schritten (`art`, `minuten`, `ofen`, `bleche` × Faktor):
   - Arbeit nacheinander (eine Person). Ruhen/Kühlen läuft parallel und blockiert niemanden. Backen belegt den Ofen, Blech für Blech. Ein Temperaturwechsel kostet 10 min Aufheizen. Kühl-Teige zuerst anfangen (einfache Heuristik reicht: längste Wartezeit zuerst).
   - Darstellung als **Zeitleiste** im Kochbuch-Stil: Uhrzeit links, farbige Balken je Rezept, Ofen-Spur mit Temperatur. Am Ende: „Fertig um 17:40 – dann Plätzchen-Party!“.
   - Jeder Eintrag mit Zeit hat einen Knopf **„Timer stellen“** → `starte(name, minuten, rezeptId)` aus `src/timer`, falls vorhanden (`import` dynamisch bzw. über `window.__R3__.timer`, damit der Build ohne Timer-Modul nicht bricht; sonst Knopf ausblenden).
5. `window.__R3__.planer = { korb, plan() }` für Tests.

Zum Testen darfst du `main.ts` in deinem Worktree lokal um `init()` ergänzen (nicht committen). Die Seiten sind Kochbuch-Seiten: Inhalt in `el`, eigener Scroll-Container auf dem Handy.

## Besitz
`src/planer/**`, `src/styles/planer.css`, `tests/planer.mjs`; für Schritt 0 `src/egg/**`.

## Lieferung
Branch und Hashes. `tests/planer.mjs` (SwiftShader, hasTouch 390×844 und 1440×900): 3 Rezepte in den Korb (über die API), Faktor ändern → Einkaufsliste fasst Butter zusammen (Summe gegen `skaliere` geprüft), Gruppen in richtiger Reihenfolge, Abhaken + Neuladen bleibt, „hab ich“ verschiebt; Backplan: Startzeit 14:00, 1 Ofen → keine Überlappung im Ofen (geprüft), Kühlzeit vor dem Backen eingehalten, Endzeit plausibel; 0 Konsolenfehler. **GPU-Bilder** Einkaufsliste und Backplan Handy und Desktop, Druckansicht (`page.emulateMedia({media:'print'})`).

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `world-planer`.
