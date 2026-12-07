# 040 · Realismus · Paket B „Licht“ nach R019 – 07.12.2026 17:22 CET
Empfänger: schneekugel-realismus · Worktree `_wt/r2-realismus-b`, Branch `r2/realismus/b` (= dein V2 4260811 + main d19cd1d) · Log `01b-realismus.md` · Port 18282
Abnahme: S1, S2, S5, T5

## Ausgangslage
Dein V2 (Kamin/Kerzen weicher, Seitenlicht, Fensterfächer, Lichterkette Fenster + Regal, Mondreflex; 188 Calls). Offen aus deinem Bericht: `tests/raum-leben2.mjs` Timeout (Exit 124) – **muss grün werden** (Paket-Suite), Handy-Bild: Banding + heller Punkt an der Wand prüfen.

## Checkliste B
„Überstrahlt der Kamin den Boden davor (ausgefressene helle Fläche)?“ → **nein** · Lichterkette läuft sichtbar **um alle vier Seiten** des Fensters (Ausschnitt) · „Ist die linke Raumseite düster/kaum beleuchtet?“ → **nein** · Handy-Bild ohne hellen Fleck/Banding.

## Übernahmeregel R019 (wörtlich in `ai-log/00-lead.md` Eintrag 019, VOR der Messung festgelegt) – kein Noten-Gate
1. **Checkliste** (siehe unten): je Punkt GPU-Bildpfad (Gesamtbild aus `tests/tools/neutral-shot.mjs` oder Ausschnitt) + gpt-5-Einzelfrage „Ist auf diesem Bild X zu sehen? ja/nein + 1 Satz“ → alle **ja**.
2. **Verblindeter A/B:** Vorher = `$W/shipitgithub/_work/qa/r2-real/main-d19cd1d/desktop-neutral.png` (Lead misst main), Nachher = dein `desktop-neutral.png`. `python3 tests/tools/ab-paar.py <vorher> <nachher> <ordner>/ab` → `ab-1..3.png` + `schluessel.json`. gpt-5 (`analyze_image`, `openai/gpt-5`), je Paarbild ein getrennter Lauf, Frage wörtlich: „Welches Bild ist realistischer, gemütlicher und bewohnter? Antworte nur mit ‚A‘ oder ‚B‘ und einem Satz.“ Auswertung mit `schluessel.json`: Nachher gewinnt **≥ 2/3**.
3. **Technik:** `neutral-shot.mjs --fps`: `desktopCalls` ≤ 200, `handyFps` ≥ 58, `errors: []`; `npm run build`, `node tests/e2e.mjs` + Paket-Suiten grün. (Gesamtlauf `tests/alle.sh` macht der Lead nach dem Merge.)
Messung: `SHIPIT_PORT=<Port> SHIPIT_LOCK_SHARED=1 SHIPIT_LOCK_WAIT=1200 bash $S node tests/tools/neutral-shot.mjs <ordner> --fps`, Ordner `$W/shipitgithub/_work/qa/r2-r019/<paket>/v<n>/`.
**Erst den vorhandenen Stand messen** (Versuch 1). Nur wenn R019 scheitert: gezielt nachbessern (Versuch 2). Max. 2 Versuche, ≤ 20 min. Ergebnis: Tabelle Checkliste (Punkt, Bild, gpt-5 wörtlich gekürzt), A/B (Lauf, Bild, Antwort, Gewinner laut Schlüssel), Technik, Entscheidung **bestanden/nicht bestanden**. Nicht mergen – das macht der Lead direkt nach deinem Bericht.
**Doku-Dateien nicht anfassen** (README, docs/**, tests/README, index.html, package.json – Auftrag 01b8bdf9).

## Besitz
`src/world/lighting.ts`, `src/world/fireplace.ts` (nur Licht), `src/life/fairy-lights.ts`, `src/world/tree-candles.ts` (nur Licht), `src/fx/post.ts` (Bloom-Parameter), `tests/raum-leben.mjs`/`raum-leben2.mjs` (nur Wartezeiten/Schwellen, Assertions inhaltlich gleich).
## Pflicht (alle Polishing-Aufträge)
- Skills `bereich-schneekugel` + `shipit-testlauf` laden. Lesen: `runde-2-minigame/docs/ARCHITEKTUR.md` (neu: Raum-IDs `musicbox`, `lights:<modus>`, `breath`; Abschnitt „UI über der Szene“), `ZIEL.md`, `src/core/types.ts`.
- Worktree existiert (Branch angelegt, Basis siehe Kopf, `node_modules`-Symlink liegt): dort `cd runde-2-minigame`, `git config core.hooksPath .githooks`. Nicht mergen, nicht pushen.
- **Autonomie:** nichts herunterladen, nichts anfordern – alles selbst erzeugen (Code/SVG/Canvas/Synthese/generate_*).
- Nur Dateien aus „Besitz“ ändern; sonstige Lead-Dateien (`src/core/**`, `src/config/**`, `types.ts`, `registry.ts`) nicht – Bedarf melden.
- ≤ 20 min. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commit-Hook-Format; Trailer `Agent: <name> / <Rolle>`, `Modell: openai-codex/gpt-6.2-sol` (bzw. dein exaktes Plattform-Modell). Log per `scripts/ailog.sh entry runde-2-minigame <log> …` (Repo-Wurzel des Worktrees).
- `npm run build`, `bash $S node tests/e2e.mjs` und `… node tests/puzzle.mjs` bleiben grün (0 Konsolenfehler). `S=/var/lib/hydrahive2/workspaces/projects/01a22ec0-a762-770c-9966-c6837da0ad0a/shipitgithub/runde-2-minigame/tests/tools/mit-sperre.sh`. Eigener Port `SHIPIT_PORT` aus deinem Briefing, nie 18104; Server nur per PID beenden.
- Draw Calls Desktop bleiben < 200 (Stand 184, `renderer.info` über `kaltstart.mjs`). Keine neuen echten Lichter (nur emissiv). Materialien nicht teilen (R-Kein-Teilen).
- Sichtbares nur mit GPU-Bild (`tests/tools/kaltstart.mjs <ordner> [spiel-id]` oder eigenes Skript mit `tests/tools/browser.mjs` gpu:true + `gpu-page.mjs`), Echtzeit. Bilder nach `$W/shipitgithub/_work/qa/<thema>/`. Bewertung `analyze_image` mit `openai/gpt-5`, Einzelbild, Antwort wörtlich.
- Bericht: Branch + Hashes, je Abnahme-ID ✅/❌ mit Beleg (Datei:Zeile, Befehl+Ausgabe, GPU-Bildpfad, gpt-5-Antwort wörtlich), offene Punkte.
