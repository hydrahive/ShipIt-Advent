# 004 · UI/FX · Päckchen-Übergang + Post-FX (M1) – 07.12.2026 11:49 CET
Empfänger: schneekugel-fx · Worktree `_wt/r2-uifx-uebergang`, Branch `r2/uifx/uebergang` · Log `05-uifx.md`
Abnahme: P1, P2 (P3/P4 Teil), S1 (Bloom/Tonemapping-Teil), T7

## Ziel
Der Lead-Platzhalter `src/transition/index.ts` wird zum Wow-Moment „Auspacken“ (≤ 1,5 s gesamt, kein Schnitt):
1) Kamera fährt zum Päckchen (`ctx.rig.focus`), 2) Schleife springt auf (bow skaliert/kippt weg mit Überschwinger), 3) Deckel hebt sich
(`lid.rotation.x` < 0, Ease-out-Back), 4) warmes Licht strömt heraus (additiver Lichtkegel/God-Ray-Sprite + Funken), 5) das DOM-Panel
wächst aus der Bildschirmposition der Päckchenöffnung (`topCenter()` projiziert, CSS-Transform scale/translate, Papier-/Karten-Look,
Titel des Spiels + Hinweis `def.hint`), 6) Szene dahinter weich unscharf (Post-FX-Blur über `ctx.setRenderPass`, Szene läuft weiter).
Schließen (✕, Esc, Wisch nach unten im Panel, Tippen neben das Panel) = alles rückwärts, Panel schrumpft ins Päckchen, Deckel zu.
Zusätzlich `src/fx/post.ts`: EffectComposer mit UnrealBloom (dezent, Kerzen/Kamin glühen) + Blur-Stufe 0..1 für den Übergang;
Qualität low = kein Bloom/kein Blur (Ersatz: abgedunkeltes Overlay).

## Besitz
`src/transition/**`, `src/fx/**`, `src/ui/**` (neu: Panel-CSS). Vertrag: `createTransition(ctx, world)` mit `open(present, def, api)`/`close()` wie im Platzhalter,
Zustände `opening → game` und `closing → room` behalten (e2e prüft das). Ereignisse `present:opened`/`present:closed` emittieren.
Kein Zugriff auf `world/**` außer über `PresentHandle`.

## Grenzen
Panel passt in 360×640 und 1280×720 ohne Scrollen, Spielfläche quadratisch maximal. Kein Zucken der Panel-Größe (P3). ≥ 30 FPS (GPU, Handy-Format).

## Lieferung
Branch + Hashes, GPU-Bildfolge des Übergangs (≥ 6 Bilder Desktop + 3 Handy, Echtzeit, nicht manualClock), gemessene Dauer open/close in ms, FPS.

## Pflicht (alle M1-Aufträge)
- Zuerst Skill `bereich-schneekugel` und `shipit-testlauf` laden. Lesen: `runde-2-minigame/docs/ARCHITEKTUR.md` (Vertrag), `ZIEL.md` (IDs), `src/core/types.ts`.
- Arbeitsort: Worktree `_wt/r2-uifx-uebergang` (existiert schon, Branch angelegt, `node_modules`-Symlink liegt), dort `cd runde-2-minigame`. Nicht mergen, nicht pushen.
- Nur die Dateien aus „Besitz“ ändern. `src/core/**`, `src/config/**` und `types.ts` gehören dem Lead – Änderungsbedarf melden.
- ≤ 20 min Umsetzung. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commits mit Hook-Format (`feat(r2): …`, `Abnahme:`, `Log:`, `Agent:`, `Modell:`); Log via `scripts/ailog.sh entry runde-2-minigame <log> …` (aus Repo-Wurzel des Worktrees).
- Prüfen: `npm run build` (enthält tsc) und `bash tests/tools/mit-sperre.sh node tests/e2e.mjs` müssen grün bleiben.
- Sichtbares nur mit **GPU**-Bild belegen: `bash tests/tools/mit-sperre.sh node tests/tools/kaltstart.mjs ../_work/qa/<thema> [spiel-id]` (eigener Port per `SHIPIT_PORT=182xx`, nie 18104).
- Bericht: Branch + Hashes, je Abnahme-ID ✅/❌ mit Beleg, GPU-Bildpfade, offene Punkte.
