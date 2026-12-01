# 06 · QA, Playwright, Testseite

## Testseite (HydraHive)
- Port: `$HH_PREVIEW_PORT` (Projekt: **18104**), Adresse `127.0.0.1`. Der Auftraggeber öffnet sie über „Testseite öffnen“.
- Entwicklung: `npm run dev -- --host 127.0.0.1 --port $HH_PREVIEW_PORT`
- Meilenstein-Vorschau (Build): `npm run build && npm run preview -- --host 127.0.0.1 --port $HH_PREVIEW_PORT`
- Server läuft im Hintergrund, das Log liegt in `_work/preview/server.log`.
  Der alte Server wird über seine PID beendet (`kill <pid>`), **nicht** mit `pkill -f`: das trifft die eigene Shell.
- Erreichbarkeit wird per Python geprüft (`curl -o` ist gesperrt):
  ```bash
  python3 -c "import urllib.request,os;print(urllib.request.urlopen('http://127.0.0.1:'+os.environ['HH_PREVIEW_PORT']).status)"
  ```

## Headless-Browser (Playwright)
- `playwright-core` als devDependency im Projekt. Chromium ist vorhanden:
  `~/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome`.
- Starten **nur über Playwright**. Ein direkter Aufruf der Binary ist gesperrt.
- WebGL über SwiftShader: `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.
  Die FPS sind dort **nicht** aussagekräftig. Für Leistung zählen Draw Calls und Dreiecke aus `renderer.info`.
- npm braucht den Cache unter /tmp: `export npm_config_cache=/tmp/npmcache-shipit`.

## Standard-Prüfungen vor jedem Meilenstein
| Prüfung | Werkzeug | Grenze |
|---|---|---|
| Typen | `npm run typecheck` | 0 Fehler |
| Build | `npm run build` | grün, `dist/` < 40 MB |
| Ladezeit | Playwright, `load` bis erster Frame | < 10 s |
| Konsole | Playwright `page.on('console'/'pageerror')` | 0 Fehler |
| Draw Calls | `renderer.info.render.calls` pro Szene | < 300 |
| Durchlauf | Playwright-Skript `tests/e2e-durchlauf` (Start → Schütteln → Einflug → Haus → NPC → Schlitten → Quest) | grün |
| Optik | Screenshots je Szene, Prüfung mit `analyze_image` | keine schwarzen/leeren Frames |

Ergebnisse kommen als Messtabelle ins QA-Log `06-qa.md`. Screenshots liegen in `_work/qa/<datum>/`, die Pfade stehen im Log.

## Bugliste
`runde-N/docs/BUGS.md`. Eine Zeile pro Bug mit ID `B-NNN`, Schwere, Schritten, Status und Fix-Commit.
Nach dem Freeze dürfen nur Bugs aus dieser Liste gefixt werden.

## Manuelle Gegenprüfung (Auftraggeber)
Echte Hardware, Firefox und Safari können wir hier nicht testen. Vor der Abgabe bittet der Lead den Auftraggeber
um einen kurzen Test. Das Ergebnis kommt nach `GESPRAECH.md` und ins QA-Log.
