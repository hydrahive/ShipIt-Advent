# Auftrag 014 → schneekugel-engine · M1 Graybox-Durchstich (Core + Gameplay)

Abnahme: T1 T3 S3 U1 U2 W2 W3 W4 W6 W7

**goal:** Spielbarer Graybox-Durchstich auf Branch `r1/gameplay/durchstich`. Der komplette Ablauf Schreibtisch → Start → Einflug → Dorf (Nikolaus 3rd/1st) → Haus betreten/verlassen → Schlitten fliegen/landen → Geschenk-Quest (5 Ziele) abschließen funktioniert mit den Platzhaltern aus `src/world/index.ts`, und ein Playwright-Skript beweist ihn.

**task:**
1. Skill `bereich-schneekugel` laden und befolgen (Worktree `_wt/r1-gameplay-durchstich`, Branch `r1/gameplay/durchstich`, Log `ai-log/02-gameplay.md`).
2. `docs/ARCHITEKTUR.md` und `src/core/types.ts` lesen. Den Vertrag umsetzen, nicht ändern.
3. Bauen in `src/core/`:
   - `app.ts` (Renderer, Szene, Kamera, Loop, Resize, Ctx-Aufbau, `deskRoot.scale = DESK_SCALE`, `deskRoot` so positionieren, dass Anker `globeCenter` × 400 auf `GLOBE_CENTER` liegt)
   - `state.ts`, `events.ts`, `input.ts` (Pointer Lock), `quality.ts`, `collision.ts`, `interact.ts`, `debug.ts` (`window.__SHIPIT__` laut §7)
   - `main.ts` ersetzen
4. Bauen in `src/gameplay/`:
   - Startscreen-Kamera (langsamer Orbit + Maus-Parallax)
   - Einflug: ca. 3,5 s, logarithmischer Abstand, `near`/`far` mitführen, `hud.flash()` beim Glas-Durchgang, `audio.setLowpass` und Ambience
   - Spieler: WASD, Shift, Space, Maus, V 3rd/1st, Kollision, weiche Kugelgrenze `WALK_RADIUS`
   - Türen: E, Fade, Innenraum über die Anker `inside:`/`exit:`, Außenwelt beim Betreten ausblenden
   - Schlitten: E am Anker `sleigh`, Ego-Flug W/S/Maus/Space/Strg bzw. C, Kurven-Neigung, Umlenkung bei `FLY_RADIUS`, Landen + E
   - Geschenk-Quest: Elf-Platzhalter bei der Werkstatt gibt die Quest. Ziele sind die Anker `door:<id>` aller `presentTarget`-Häuser (5 Stück), markiert und per E abzugeben. HUD-Zähler, Abschluss → Event `finale:start` + Toast.
5. Bauen in `src/ui/` (Graybox):
   - Startscreen-Buttons Start / Schütteln / Musik / Qualität (Schütteln = Event `shake` + einfaches Federwackeln der Kugel)
   - HUD (Zähler, Prompt „E – …“, Quest-Liste, Toast, Fade, Flash, Sprechblase)
   - Pausemenü (Esc/P) mit Tastenhilfe aus `CONTROLS_HELP` und „Zurück zum Schreibtisch“
6. NPC-Graybox: mindestens 3 Figuren aus `buildCharacter` mit Sprechblasen-Dialog (je 2–3 Zeilen, Deutsch, Platzhaltertexte), per E ansprechbar.
7. `tests/e2e.mjs`: Playwright-Durchlauf über die Debug-Hooks. Die Seite lädt ohne Konsolenfehler, alle Zustände werden durchlaufen, Screenshots je Station nach `$W/shipitgithub/_work/gameplay/`, `renderer.info.render.calls` je Station protokollieren.

**Nicht tun:** `src/world/`, `src/audio/`, `src/config/`, `src/core/types.ts` nicht ändern. Änderungswünsche gehören in den Bericht. Nicht mergen, nicht pushen.
Unklarheiten selbst entscheiden und im Log festhalten.

**known:**
- three 0.187, Vite 8.4 (rolldown: `manualChunks` muss eine Funktion sein, ist erledigt), TS 5.9 strict, `npm run build` ist auf main grün.
- Die Platzhalter in `src/world/index.ts` liefern alle Pflicht-Anker. `src/audio/index.ts` ist stumm (Audio-Spezialist arbeitet parallel).
- Headless-Chromium läuft nur mit SwiftShader (`--use-angle=swiftshader`), die FPS dort sind nicht aussagekräftig.
- Pointer Lock geht headless nicht. Die Hooks müssen ohne Lock funktionieren (z. B. `__SHIPIT__.look(dx, dy)`).
- Strg+W schließt im Browser den Tab, daher C als Ausweichtaste für „sinken“ (steht in `controls.ts`).

**deliverable:**
- Branch und Commit-Hashes
- je Abnahme-ID ✅/❌ mit Beleg
- Ausgabe von `npm run build` (Größe)
- Ausgabe von `node tests/e2e.mjs`, Screenshot-Pfade, Draw Calls je Station
- Log-Einträge in `02-gameplay.md`
- Liste offener Punkte und Vertragswünsche
