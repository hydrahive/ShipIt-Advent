# 010 · QA · Kaltstart-Rundgang M1 auf GPU + Bildbewertung – 07.12.2026 12:19 CET
Empfänger: schneekugel-endabnahme (claude-opus-5-5) · nur lesen/prüfen, **kein Code ändern**, Ergebnis nach `_work/qa/r2-m1-kaltstart/` und als Eintrag in `runde-2-minigame/ai-log/06-qa.md` (Lead committet).
Abnahme: S1, S2, S4, P1, P2, T7, G1, T1

## Ablauf (main, Stand b8e2919, Repo `shipitgithub/runde-2-minigame`)
1. `npm run build` (+tsc) – Ausgabe festhalten; `du -sh dist`.
2. `bash tests/tools/mit-sperre.sh node tests/tools/kaltstart.mjs ../_work/qa/r2-m1-kaltstart puzzle` (GPU Vulkan; Port via `SHIPIT_PORT=18250`).
3. `bash tests/tools/mit-sperre.sh node tests/e2e.mjs`, `… node tests/puzzle.mjs`, `… node tests/tools/ausschnitt.mjs`.
4. Zusätzlich GPU-Bilder (eigenes kurzes Skript in `_work/qa/r2-m1-kaltstart/`, mit `tests/tools/browser.mjs` `launch({gpu:true})` + `gpu-page.mjs`): Desktop 1280×720 `?q=high` Hover auf Puzzle-Päckchen (Glühen), Übergang nach 300/700/1100 ms, Puzzle gelöst (`__R2_DEBUG__.solve()`, 1,5 s warten), Handy 390×844 Start.
5. Jedes Bild **einzeln** mit `analyze_image` (Modell `openai/gpt-5`) bewerten, Fragen wörtlich:
   - Start: „Beschreibe die Szene in 3 Sätzen. Wirkt sie wie eine realistische, gemütliche Wohnstube an Heiligabend? Sind Weihnachtsbaum mit brennenden Kerzen, Fenster mit Winterlandschaft und Geschenke erkennbar? Sichtbare Fehler (schwarze/weiße Flächen, Spalten, schwebende Objekte)? Note 1–10 mit Begründung.“
   - Übergang/Puzzle: „Was passiert auf dem Bild? Sichtbare Fehler? Note 1–10 mit Begründung.“
   Begründungen wörtlich übernehmen. Keine Paarvergleiche.
6. Kachelvergleich Start ↔ Rückkehr aus kaltstart.mjs nennen (Grenze 20/255).

## Lieferung
Tabelle Prüfung | Ergebnis | Beleg (Pfad/Zahl); je Bild Note + wörtliche Begründung; Liste sichtbarer Fehler mit Priorität (hoch/mittel/niedrig) und vermuteter Datei; ✅/❌ je Abnahme-ID. ≤ 20 min.
