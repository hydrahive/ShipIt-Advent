# Werkzeuge Runde 2 (geprüft 07.12.2026, M0)

Quelle der Kopien: Runde 1 bei Commit `a0bd9ac` (kopiert, nicht verlinkt; Lead-Log R2 #001).

| Werkzeug | Herkunft | Prüfung |
|---|---|---|
| Vite 8 + TS 5.9 + three 0.187 + playwright-core (`package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`) | R1 | `npm run build` grün, `dist/` 572 KB |
| `node_modules` | Symlink auf `runde-1-diorama/node_modules` (identische Lockfile-Versionen) | Build grün; für GitHub Pages ohne Bedeutung |
| Audio-Engine `src/audio/*` (ohne Demo) | R1 | Typprüfung grün |
| `tests/tools/gpu-page.mjs` | R1 | Kaltstart auf GPU: Kontext `lost → restored` abgefangen, 0 Fehler |
| `tests/tools/mit-sperre.sh`, `port-guard.mjs`, `gpu-kaltstart.mjs`, `glsl-reserved.mjs` | R1 | Sperre exklusiv nach 0 s; GLSL-Lint im `prebuild` |
| `tests/tools/kachel.py` | **neu**, verallgemeinert aus R1 `start-texture-pixels.py` | Kachel-Maximum + Heatmap, Exit-Code |
| `tests/tools/browser.mjs` | **neu** | Start GPU/SwiftShader + `vite preview --bypass-lock` als Prozessgruppe, Ende per PID |
| `tests/tools/kaltstart.mjs` | **neu** (R-Kaltstart) | Desktop + Handy: Start, offen, Rückkehr, Kachelvergleich; Lauf M0 = 0,0/255, RTX 5060 Ti Vulkan |
| `tests/e2e.mjs` | **neu** | Touch-Tap auf Päckchen → Spiel → lösen → schließen → Stern; M0: ok, 269 ms, 0 Fehler |
| `scripts/ailog.sh`, `scripts/credits.py`, `scripts/testseite.sh` | Repo-Wurzel | unverändert nutzbar (`scripts/testseite.sh runde-2-minigame`) |

## Befehle
```bash
cd runde-2-minigame && export npm_config_cache=/tmp/npmcache-shipit
npm run typecheck && npm run build
bash tests/tools/mit-sperre.sh node tests/e2e.mjs
bash tests/tools/mit-sperre.sh node tests/tools/kaltstart.mjs ../_work/qa/<name> [spiel-id]
python3 tests/tools/kachel.py vorher.png nachher.png --max 20 --heatmap diff.png
```
In Worktrees: `ln -s $W/shipitgithub/runde-1-diorama/node_modules node_modules`.

## Nicht vorhanden (Blocker, gemeldet)
- Downloads (`curl -o`/`wget`) für Agenten gesperrt → CC0-Dateien legt der Auftraggeber nach `_work/assets/<thema>/`.
- `gltf-transform` nicht installiert (kein `npm -g`); Reduktion großer GLBs nur mit three.js-Bordmitteln bzw. lokal per `npx` aus Projekt-devDependency nach Freigabe.
- Echte Geräte/Safari/Firefox: nur durch den Auftraggeber.
