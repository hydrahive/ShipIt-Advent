# 003 · Realismus · Weihnachtsbaum mit Kerzen (M1) – 07.12.2026 11:49 CET
Empfänger: schneekugel-realismus · Worktree `_wt/r2-realismus-baum`, Branch `r2/realismus/baum` · Log `01-world.md`
Abnahme: S2

## Ziel
`src/world/tree.ts` liefert eine glaubwürdige Nordmanntanne (~2,2 m, gestufte Zweig-Ebenen bzw. Instancing, kein Kegel),
mit 12–16 echten Wachskerzen (Kerzenhalter, Flamme als Billboard/Shader mit Flackern, Glimmen), Christbaumkugeln (rot/gold, spiegelnd),
Lametta (feine glitzernde Streifen) und Stern an der Spitze. Max. 2 echte Punktlichter für den Kerzenschein (flackernd), Rest emissiv.
`candles` füllen (Reihenfolge fest, `setLit` blendet Flamme + Lichtanteil aus/ein, `flash(ms)` hellt kurz auf → für Simon/Leben später).

## Besitz
nur `src/world/tree.ts` (+ ggf. `src/world/tree-*.ts` neue Dateien), `public/textures/tree/**`.
`world/index.ts` NICHT ändern (bindet `createTree` schon ein). Vertrag `TreeHandle`/`Candle` beibehalten.

## Grenzen
Baum < 40 Draw Calls (Instancing/Merge), < 150k Dreiecke, Texturen ≤ 1024². Partikel/Lichter gemäß `ctx.quality.level` (low: 1 Licht).

## Lieferung
Branch + Hashes, GPU-Bilder (Desktop, Handy), Draw Calls/Dreiecke des Baums, registrierte Assets.

## Pflicht (alle M1-Aufträge)
- Zuerst Skill `bereich-schneekugel` und `shipit-testlauf` laden. Lesen: `runde-2-minigame/docs/ARCHITEKTUR.md` (Vertrag), `ZIEL.md` (IDs), `src/core/types.ts`.
- Arbeitsort: Worktree `_wt/r2-realismus-baum` (existiert schon, Branch angelegt, `node_modules`-Symlink liegt), dort `cd runde-2-minigame`. Nicht mergen, nicht pushen.
- Nur die Dateien aus „Besitz“ ändern. `src/core/**`, `src/config/**` und `types.ts` gehören dem Lead – Änderungsbedarf melden.
- ≤ 20 min Umsetzung. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commits mit Hook-Format (`feat(r2): …`, `Abnahme:`, `Log:`, `Agent:`, `Modell:`); Log via `scripts/ailog.sh entry runde-2-minigame <log> …` (aus Repo-Wurzel des Worktrees).
- Prüfen: `npm run build` (enthält tsc) und `bash tests/tools/mit-sperre.sh node tests/e2e.mjs` müssen grün bleiben.
- Sichtbares nur mit **GPU**-Bild belegen: `bash tests/tools/mit-sperre.sh node tests/tools/kaltstart.mjs ../_work/qa/<thema> [spiel-id]` (eigener Port per `SHIPIT_PORT=182xx`, nie 18104).
- Bericht: Branch + Hashes, je Abnahme-ID ✅/❌ mit Beleg, GPU-Bildpfade, offene Punkte.
