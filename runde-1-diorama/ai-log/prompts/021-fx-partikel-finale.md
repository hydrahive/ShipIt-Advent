# Auftrag 021 → schneekugel-fx · Partikel, Post-Processing, Startscreen-Gestaltung, Finale

Abnahme: S4 H4 H6 T4

**goal:** Auf Branch `r1/fx/effekte`:
- Schütteln erzeugt einen dichten Schneewirbel, der sich langsam setzt.
- Schlitten-Funkenspur, Herzpartikel und Kakao-Dampf sind sichtbar.
- Das Finale zeigt Baumleuchten, Feuerwerk und Nordlicht.
- Bloom und Vignette laufen abhängig von der Qualitätsstufe.
- Startscreen und HUD wirken verspielt und thematisch.

Build grün, `tests/e2e.mjs` grün, < 300 Draw Calls.

**task:**
1. Skill `bereich-schneekugel` laden (exakte Trailer: `Agent: schneekugel-fx / UI-FX`, `Modell: openai-codex/gpt-6.2-sol`).
   Worktree `_wt/r1-fx-effekte`, Branch `r1/fx/effekte` von **main @ 45f5519**. Log: `ai-log/05-uifx.md`.
2. `src/fx/index.ts` mit `createFx(ctx): System`. Verdrahtung in `src/core/app.ts` minimal ergänzen (ein Aufruf, ggf. Post-Processing-Composer statt `renderer.render`).
3. **Schütteln (S4):** Auf `shake` dichter Schneewirbel in der Kugel (instanziert oder `Points`, Spiralbewegung, langsames Absetzen über ca. 6–8 s).
   Funktioniert am Schreibtisch (Miniatur) und bei Q im Dorf (`source: 'quake'`, Kamerawackeln + Böe). Die normale Schneefall-Dichte stammt vom World-Builder. Ergänze nur den Wirbel.
   Optional (Should): Schütteln per Mausziehen an der Kugel.
4. **Partikel:**
   - Funkenspur hinter dem Schlitten im Zustand `sleigh` (goldene Funken, additiv). Anker `trail:<n>` kommen mit World 017, Fallback: Position hinter dem Schlitten aus `ctx.player`.
   - Herzen bei `interact` mit `id: 'pet:reindeer'`
   - Kakao-Dampf am Schreibtisch (Anker `cocoa`, falls vorhanden)
   - Plätzchen-Duft in der Bäckerei (leichte Partikel, wenn `location:change` → `bakery`)
   - Schneeball-Spritzer bei `snowball:hit` (für später)
5. **Finale (H4)** auf `finale:start`:
   - großer Baum leuchtet komplett auf (emissive hochfahren bzw. Lichterkette einblenden; den Baum findest du über den Anker `tree` bzw. Objektnamen, sonst eigene Lichterkette um den Anker)
   - Feuerwerk über der Kuppel innerhalb der Kugel
   - Nordlicht-Band (Shader-Ribbon) unter der Glaskuppel
   - `audio.music('finale')`, Toast mit Glückwunsch
   - Debug-Hook zum Auslösen: `__SHIPIT__.finale()` ergänzen
6. **Post-Processing (H6/T4):** `EffectComposer` (`three/addons`) mit `UnrealBloomPass` (dezent, für Fenster, Laternen, Kerze, Funken) und Vignette.
   - `low`: aus
   - `medium`: Bloom halbe Auflösung
   - `high`: voll
   Reagiert auf `quality:change`. Draw Calls und Kosten messen und loggen.
7. **Gestaltung UI (`src/ui/hud.css`, `hud.ts` nur optisch):**
   - Startscreen-Titel „Die Schneekugel“ in verspielter Schrift. Nur Systemschriften oder eine selbst erzeugte SVG-Schrift, keine Webfonts aus dem Netz.
   - Buttons wie Papieranhänger oder Plätzchen-Ausstecher, HUD-Zähler mit kleinen Icons (Geschenk, Stern), Toasts und Sprechblasen im Papier-Look
   - optional eine per `generate_image` erzeugte Ladegrafik oder Papiertextur (Prompt wörtlich loggen, registrieren, WebP ≤ 200 KB)
8. Prüfen: `tests/fx.mjs` (Playwright) mit Schütteln (Screenshot während des Wirbels und nach dem Setzen), Schlittenflug mit Funken, Finale per Hook,
   jede Qualitätsstufe einmal. Draw Calls je Station, Screenshots nach `$W/shipitgithub/_work/fx/`, Sichtprüfung mit `analyze_image`.
   `node tests/e2e.mjs` grün.

**Nicht tun:** `src/world`, `src/audio`, `src/npc`, `src/config`, `src/core/types.ts`, `src/gameplay` nicht ändern (Ausnahme: Verdrahtung in `app.ts`).
Keine neuen npm-Pakete. `three/addons` ist in three enthalten. Nicht mergen, nicht pushen. Unklarheiten selbst entscheiden und loggen.

**known:**
- main @ 45f5519 ist durchspielbar. Events: `shake`, `finale:start`, `interact`, `snowball:hit`, `quality:change`, `state:change`, `location:change`.
- Zustand `sleigh` beim Fliegen. Ego-Kamera sitzt im Schlitten, die Funken müssen hinter den Rentieren bzw. dem Schlitten sichtbar sein.
- Debug: `window.__SHIPIT__` in `src/core/debug.ts`.
- Headless läuft SwiftShader: FPS nicht aussagekräftig, Draw Calls zählen. Bloom unter SwiftShader ist langsam, das ist okay.
- Die NPC-Rolle arbeitet parallel in `src/npc` und `gameplay/presents.ts`. World 017 arbeitet parallel in `src/world`.

**deliverable:**
- Branch und Commit-Hashes
- je Abnahme-ID ✅/❌ mit Beleg
- Screenshot-Pfade, Draw Calls je Station und Qualitätsstufe
- registrierte Assets
- Log-Einträge in `05-uifx.md`
- offene Punkte
