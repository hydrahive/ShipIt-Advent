# 002 · World · Stube Heiligabend (M1) – 07.12.2026 11:49 CET
Empfänger: schneekugel-world · Worktree `_wt/r2-world-stube`, Branch `r2/world/stube` · Log `01-world.md`
Abnahme: S1, S4 (S3/S5 Teil)

## Ziel
Die Graybox in `src/world/index.ts` wird eine realitätsnahe, warme Heiligabend-Stube: Holzdielen + Wand (PBR mit Texturen,
prozedural/Canvas oder generate_image, registrieren!), Fenster mit Rahmen, Fensterbank und Nikolausstiefel darauf, dahinter
Nachthimmel mit Mond, Schnee-Hügel und Tannen-Silhouetten (einfach, eigene Materialien, R-Kein-Teilen), sanfter Schneefall hinter der Scheibe.
Kamin an der rechten Wand mit warmem Glimmen (einfaches emissives Feuer, 1 Licht). Weiche Schatten, Tonemapping, Wärme.
Die 5 Päckchen in `src/world/presents.ts` sehen wie echte Geschenke aus (Papier mit Muster, Band über Kreuz, Schleife, Anhänger
„Von: Nikolaus“ als Canvas-Textur), unterscheidbar in Farbe/Größe; Glühen bei Hover/Touch (`setGlow`), Stern `setStar`.

## Besitz
`src/world/**` außer `src/world/tree.ts` (gehört Realismus, nur einbinden), `public/textures/**`.
Vertrag `PresentHandle` unverändert lassen (Deckel-Pivot hinten, `bow` Kind von `lid`). Positionen aus `config/layout.ts` (±0,15 m erlaubt).

## Grenzen
< 120 Draw Calls für die Stube allein (Baum hat eigenes Budget), Texturen ≤ 1024², gesamt neu < 3 MB. Max. 1 Schatten werfendes Licht.
Keine Post-FX (macht UI/FX). Keine Figuren/Tiere (kommen später als CC0).

## Lieferung
Branch + Hashes, GPU-Bilder desktop-start/handy-start aus kaltstart.mjs, `renderer.info` calls, Liste registrierter Assets.

## Pflicht (alle M1-Aufträge)
- Zuerst Skill `bereich-schneekugel` und `shipit-testlauf` laden. Lesen: `runde-2-minigame/docs/ARCHITEKTUR.md` (Vertrag), `ZIEL.md` (IDs), `src/core/types.ts`.
- Arbeitsort: Worktree `_wt/r2-world-stube` (existiert schon, Branch angelegt, `node_modules`-Symlink liegt), dort `cd runde-2-minigame`. Nicht mergen, nicht pushen.
- Nur die Dateien aus „Besitz“ ändern. `src/core/**`, `src/config/**` und `types.ts` gehören dem Lead – Änderungsbedarf melden.
- ≤ 20 min Umsetzung. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commits mit Hook-Format (`feat(r2): …`, `Abnahme:`, `Log:`, `Agent:`, `Modell:`); Log via `scripts/ailog.sh entry runde-2-minigame <log> …` (aus Repo-Wurzel des Worktrees).
- Prüfen: `npm run build` (enthält tsc) und `bash tests/tools/mit-sperre.sh node tests/e2e.mjs` müssen grün bleiben.
- Sichtbares nur mit **GPU**-Bild belegen: `bash tests/tools/mit-sperre.sh node tests/tools/kaltstart.mjs ../_work/qa/<thema> [spiel-id]` (eigener Port per `SHIPIT_PORT=182xx`, nie 18104).
- Bericht: Branch + Hashes, je Abnahme-ID ✅/❌ mit Beleg, GPU-Bildpfade, offene Punkte.
