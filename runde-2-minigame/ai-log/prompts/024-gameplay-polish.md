# 024 · Gameplay · Puzzle-Bildwechsel, Lösungsanimation, Sterne am Päckchen, Texte – 07.12.2026 14:15 CET
Empfänger: schneekugel-engine · Worktree `_wt/r2-gameplay-polish`, Branch `r2/gameplay/polish` · Log `02-gameplay.md` · Port 18264
Abnahme: G1

## Ziel
1. **Bildwechsel sichtbar (G1):** Der Auftraggeber soll merken, dass das Puzzle wechselnde Bilder hat. Z. B. Bild-Titel + „Bild 2 von 5“ und kleine Vorschau-Punkte/Thumbnails; nach dem Lösen Knopf „Nächstes Bild“ (statt nur „Nochmal (neues Bild)“), kurzer Überblend-Effekt beim Wechsel; optional Vorschau-Knopf „Vorlage ansehen“. Bilder in `public/puzzle/bilder.json` (≥ 4, nicht ändern).
2. **Niedliche Lösungsanimation prüfen/verbessern:** `celebration.ts` – fehlendes Teil fliegt ein, Bild glänzt einmal, Nikolaus-Figur hüpft/winkt, Sterne/Herzen sprühen; ≤ 2,5 s, danach Ergebnis (Züge, Zeit, Bestzeit) + „Nächstes Bild“. Muss in 360×640 und 1280×720 ohne Scrollen passen.
3. **Sterne am Päckchen größer/besser erkennbar (G6, QA: gpt-5 übersieht sie):** `src/world/presents.ts` `setStar` – Stern ca. 1,6–2× größer, stehend über dem Deckel, warm-golden emissiv (Bloom), leichtes Drehen/Glitzern, gut sichtbar auch auf Handy. Nicht in Deckel/Schleife stecken. Draw Calls +0 (eine Mesh je Päckchen bleibt).
4. **Texte:** `src/games/catch/index.ts` hint „weich der Kohle aus“ → „weiche der Kohle aus“. Memory: Bestwert-Einheit – „1 Zug“/„N Züge“ korrekt im Ergebnis **und** Bestwert (Singular/Plural), überall gleiche Einheit (`src/games/memory/index.ts`). Kurz alle Spiel-Hints/Ergebnistexte auf Tippfehler/Konsistenz querlesen (nur Texte).

## Beleg
`tests/puzzle.mjs` erweitert: Bildzähler wechselt nach „Nächstes Bild“ (Titel anders), Animation-Element sichtbar nach `__R2_DEBUG__.solve()`, 0 Fehler. GPU: Handy 390×844 Bildfolge Lösung (0 / 0,8 / 2 s) + Ergebnis; Desktop Raum mit 3 Sternen (`__R2__.progress` per localStorage setzen, Reload). gpt-5 Einzelbild: „Wie viele goldene Sterne siehst du über den Päckchen?“ (Desktop **und** Handy) und für das Puzzle „Was passiert hier, wirkt es niedlich? Note 1–10“ wörtlich.

## Besitz
`src/games/puzzle/**`, `src/games/catch/index.ts` (nur Text), `src/games/memory/index.ts` (nur Texte/Einheit), `src/world/presents.ts` (nur Stern), `tests/puzzle.mjs`. NICHT `world/index.ts`, andere world-Dateien, `games/common/**`, registry.

## Pflicht (alle Polishing-Aufträge)
- Skills `bereich-schneekugel` + `shipit-testlauf` laden. Lesen: `runde-2-minigame/docs/ARCHITEKTUR.md` (neu: Raum-IDs `musicbox`, `lights:<modus>`, `breath`; Abschnitt „UI über der Szene“), `ZIEL.md`, `src/core/types.ts`.
- Worktree existiert (Branch angelegt, Basis main af61654, `node_modules`-Symlink liegt): dort `cd runde-2-minigame`, `git config core.hooksPath .githooks`. Nicht mergen, nicht pushen.
- **Autonomie:** nichts herunterladen, nichts anfordern – alles selbst erzeugen (Code/SVG/Canvas/Synthese/generate_*).
- Nur Dateien aus „Besitz“ ändern; sonstige Lead-Dateien (`src/core/**`, `src/config/**`, `types.ts`, `registry.ts`) nicht – Bedarf melden.
- ≤ 20 min. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commit-Hook-Format; Trailer `Agent: <name> / <Rolle>`, `Modell: openai-codex/gpt-6.2-sol` (bzw. dein exaktes Plattform-Modell). Log per `scripts/ailog.sh entry runde-2-minigame <log> …` (Repo-Wurzel des Worktrees).
- `npm run build`, `bash $S node tests/e2e.mjs` und `… node tests/puzzle.mjs` bleiben grün (0 Konsolenfehler). `S=/var/lib/hydrahive2/workspaces/projects/01a22ec0-a762-770c-9966-c6837da0ad0a/shipitgithub/runde-2-minigame/tests/tools/mit-sperre.sh`. Eigener Port `SHIPIT_PORT` aus deinem Briefing, nie 18104; Server nur per PID beenden.
- Draw Calls Desktop bleiben < 200 (Stand 171, `renderer.info` über `kaltstart.mjs`). Keine neuen echten Lichter (nur emissiv). Materialien nicht teilen (R-Kein-Teilen).
- Sichtbares nur mit GPU-Bild (`tests/tools/kaltstart.mjs <ordner> [spiel-id]` oder eigenes Skript mit `tests/tools/browser.mjs` gpu:true + `gpu-page.mjs`), Echtzeit. Bilder nach `$W/shipitgithub/_work/qa/<thema>/`. Bewertung `analyze_image` mit `openai/gpt-5`, Einzelbild, Antwort wörtlich.
- Bericht: Branch + Hashes, je Abnahme-ID ✅/❌ mit Beleg (Datei:Zeile, Befehl+Ausgabe, GPU-Bildpfad, gpt-5-Antwort wörtlich), offene Punkte.
