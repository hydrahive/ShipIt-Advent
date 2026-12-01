# Auftrag 070 → schneekugel-engine · Touch-Steuerung für Tablet und Handy (C3, N31)

Abnahme: C3 K2 W1

**Nutzermeldung N31 (wörtlich):** „meine frau schreit gerade das es auf dem tablet und handy nicht geht ....... ^^ sie kann ohne tasten nicht steuern“

**Ist-Stand:**
- `src/config/features.ts:35` `touch: false`, keine Touch-Steuerung gebaut (C3 war COULD)
- Steuerung über Aktionen: `src/config/controls.ts` (`forward`, `back`, `left`, `right`, `run`, `jump`, `descend`, `interact`, `snowball`, `quake`, `view`, `music`, `pause`)
- `src/core/input.ts`: `held`/`fresh`-Sets mit Tastencodes; `down(action)`/`pressed(action)` prüfen `CONTROLS[action]`; `mouseDelta()` nur bei Pointer-Lock (gibt es auf Mobil nicht)
- Benutzt von `player.ts:58–83`, `sleigh.ts:59–65`, `snowball.ts:77`, `village-actions.ts:79`, `app.ts:205–229`
- Hütte bzw. Schreibtisch: `cabin-camera.ts` nutzt schon Pointer-Events (Ziehen, Tippen), `touchAction: none` am Schreibtisch, das sollte auf Touch schon gehen; prüfen
- Start: `app.ts:83` `startDesk` → `input.lock()` (Pointer-Lock gibt es auf iOS nicht, also abfangen)

**Ziel (Flag `touch`, automatisch an, wenn `matchMedia('(pointer: coarse)')` oder `'ontouchstart' in window`; per `?ff=touch:0/1` übersteuerbar):**
1. **Virtueller Stick** links unten (`forward`/`back`/`left`/`right` analog; Stickauslenkung > 85 % = `run`)
2. **Umschauen** durch Wischen auf der rechten Bildhälfte → `look(dx, dy)` (wie Maus bei Pointer-Lock; Empfindlichkeit wie Maus, dabei den laufenden Maus-Auftrag 069 von npc beachten: nur `input.ts` und die neue UI, **nicht** `player.ts`/`cabin-camera.ts`/`sleigh.ts` ändern)
3. **Buttons rechts unten:** `E` (Interagieren; Beschriftung = aktuelle Interaktion, wenn möglich), Springen bzw. Steigen (`jump`), Sinken (`descend`, nur im Schlitten sichtbar), Schneeball (`snowball`), Pause. Groß genug (≥ 56 px), halbtransparent, `touch-action: none`.
4. Pointer-Lock-Aufrufe bei Touch überspringen (kein Fehler, kein Pause-Sprung durch `onLockLost`)
5. Hütte bzw. Schreibtisch: Ziehen zum Umschauen, Tippen auf Kugel, Kamin, Fenster, Kerze, Lampe muss funktionieren (sollte über `cabin-camera.ts` schon gehen, nur prüfen)
6. Kein Zoom bzw. Scroll der Seite (Viewport-Meta prüfen: `user-scalable=no` bzw. `touch-action`)
7. Am Desktop **unverändert** (keine Overlays, wenn kein Touch)

**Umsetzung:** neue Datei `src/ui/touch.ts` (+ CSS in `hud.css`), die über eine kleine API in `input.ts` virtuelle Tasten setzt (z. B. `input.virtual(action, down)`), oder direkt `held`/`fresh` mit den Codes aus `CONTROLS` befüllt. **Kein** neuer Draw Call (DOM-Overlay).

**Nachweis:**
- Playwright mit Gerätemulation (`devices['iPhone 13']` bzw. `'iPad Pro 11'`, `hasTouch: true`, `isMobile: true`): neuer Test `tests/touch.mjs`
  - Start → Schreibtisch tippen → Kugel antippen → Einflug → im Dorf mit Stick laufen (Position ändert sich) → umschauen (Yaw ändert sich) → E an einem Anker → Schlitten → steigen
  - 0 Konsolenfehler
- Screenshots Handy hoch und quer, Tablet quer
- Desktop-Suiten e2e, gameplay-m2, sleigh grün (Desktop unverändert)

**Regeln:**
- Branch `r1/engine/touch` (Worktree `_wt/r1-engine-touch`, von main)
- Skill `shipit-testlauf`
- Commit je Schritt, Trailer `Agent: schneekugel-engine / Gameplay`, Log `ai-log/02-gameplay.md`
- Port 18104 nicht anfassen. Nicht mergen, nicht pushen.
