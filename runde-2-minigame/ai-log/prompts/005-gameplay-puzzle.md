# 005 · Gameplay · Schiebepuzzle 3×3 (M1) – 07.12.2026 11:49 CET
Empfänger: schneekugel-engine · Worktree `_wt/r2-gameplay-puzzle`, Branch `r2/gameplay/puzzle` · Log `02-gameplay.md`
Abnahme: G1, T7 (G6/G8 Teil)

## Ziel
`src/games/puzzle/**` ist ein schönes, touch-taugliches 3×3-Schiebepuzzle als DOM/CSS (kein three.js):
- Bild wechselt je Runde aus `public/puzzle/bilder.json` (`[{file,title}]`, Bilder liefert der Lead; bis dahin Platzhalterbild per Canvas
  erzeugen, gleiches Format, keine Datei committen). Reihenfolge rotiert und wird in localStorage gemerkt.
- Nur lösbare Mischungen (Paritätsprüfung), mind. 20 Zufallszüge vom Ziel aus. Tippen auf Teil neben Lücke **und** Wischen schiebt; Teile gleiten (CSS-Transition 120 ms).
- Zugzähler, Zeit, Bestzeit/Bestzüge aus `api.best()`; beim Lösen `api.win({moves, ms})`.
- **Niedliche Lösungs-Animation:** letztes Teil fliegt ein, Bild wird komplett, kleiner Nikolaus (CSS/SVG-Figur, Mütze + Bart) hüpft herein, winkt, Herzen/Sterne steigen auf, Glöckchen `api.audio.sfx('bell')`; danach „Nochmal (neues Bild)“.
- Vorschau-Knopf (Auge): Originalbild kurz einblenden. Ein Satz Anleitung (`hint`).
- `window.__R2_DEBUG__ = { solve() }` solange offen (setzt auf 1 Zug vor Lösung und löst), bei `destroy` entfernen.
- Fortschritt `src/games/common/progress.ts` darf verbessert werden (Bestwertlogik moves/ms getrennt).

## Besitz
`src/games/puzzle/**`, `src/games/common/**`. NICHT: `games/registry.ts` (Puzzle ist schon eingetragen), `transition/**`.
Panel-Rahmen/✕ kommt von UI/FX; das Spiel füllt nur sein `el` (responsive, quadratisch, 360×640 bis 1280×720 ohne Scrollen).

## Lieferung
Branch + Hashes, e2e grün (Debug-solve), zusätzlicher Test `tests/puzzle.mjs` (Touch: 3 echte Züge per tap, Lösbarkeit von 200 Mischungen), GPU-Bild Panel offen + Lösungs-Animation (Handy + Desktop).

## Pflicht (alle M1-Aufträge)
- Zuerst Skill `bereich-schneekugel` und `shipit-testlauf` laden. Lesen: `runde-2-minigame/docs/ARCHITEKTUR.md` (Vertrag), `ZIEL.md` (IDs), `src/core/types.ts`.
- Arbeitsort: Worktree `_wt/r2-gameplay-puzzle` (existiert schon, Branch angelegt, `node_modules`-Symlink liegt), dort `cd runde-2-minigame`. Nicht mergen, nicht pushen.
- Nur die Dateien aus „Besitz“ ändern. `src/core/**`, `src/config/**` und `types.ts` gehören dem Lead – Änderungsbedarf melden.
- ≤ 20 min Umsetzung. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commits mit Hook-Format (`feat(r2): …`, `Abnahme:`, `Log:`, `Agent:`, `Modell:`); Log via `scripts/ailog.sh entry runde-2-minigame <log> …` (aus Repo-Wurzel des Worktrees).
- Prüfen: `npm run build` (enthält tsc) und `bash tests/tools/mit-sperre.sh node tests/e2e.mjs` müssen grün bleiben.
- Sichtbares nur mit **GPU**-Bild belegen: `bash tests/tools/mit-sperre.sh node tests/tools/kaltstart.mjs ../_work/qa/<thema> [spiel-id]` (eigener Port per `SHIPIT_PORT=182xx`, nie 18104).
- Bericht: Branch + Hashes, je Abnahme-ID ✅/❌ mit Beleg, GPU-Bildpfade, offene Punkte.
