# Auftrag 052 → schneekugel-engine · Hütte: sitzende Kamera und Blick-und-Klick-Interaktion (R2-LOOK Phase 1, K2 K3)

Abnahme: K2 K3

**Auftrag des Auftraggebers (wörtlich, Auszug aus `docs/AUFTRAG-R2-LOOK.md`):**
> Umschauen: Spieler sitzt am Schreibtisch und dreht den Blick frei (Maus ziehen / Touch, 360° horizontal, begrenzt vertikal, sanfte Dämpfung, leichtes Atmen der Kamera). Kein Laufen nötig. Interaktion per Blick + Klick, mit dezentem Hinweis beim Anvisieren: Kamin an/aus […] Fenster: Kamera lehnt sich hin, man sieht hinaus. Kerze auspusten/anzünden, Lampe schalten, Kugel schütteln. „Start“ oder Klick auf die Kugel löst den Einflug aus.

**Lage (main `05aef74`):**
- `src/gameplay/desk.ts` (77 Zeilen) steuert die Schreibtisch-Kamera: Orbit mit Maus-Parallax um die Kugel, Schütteln, Einflug (`FLIGHT_SECONDS 3.5`), `flyin` und `flyout`
- Startmenü und Buttons in `src/ui/hud.ts` (`#start`, `#shake`, `#quality`, Weihnachtskarten-Overlay `#christmas-card`)
- Maßstab: Schreibtisch-Meter × `DESK_SCALE` (800), Kamera im Präsentationsrahmen (`layout.DESK_CAMERA`, `DESK_FRAME_OFFSET_Y`)
- Parallel baut schneekugel-realismus die Hütte (Auftrag 051, Modul `src/world/cabin/`) mit dieser **Schnittstelle**, die du verwenden sollst:
  - `buildCabin(q)` → `{ root, anchors: { globeCenter, fireplace, window, candle, lamp, globe, … }, interactables: Object3D[] (userData.interact = 'fire'|'window'|'candle'|'lamp'|'globe'), controls: { setFire(on), setCandle(on), setLamp(on), fireLevel() } }`
  - Bis 051 gemergt ist, existiert das Modul noch nicht. Baue gegen ein **Interface** (`CabinApi` in `src/core/types.ts` ergänzen) und teste mit einem kleinen Stub (Platzhalter-Objekte im heutigen `desk.ts`-Raum mit denselben `userData.interact`-Markierungen: Kugel, Kerze, Lampe und Fenster gibt es schon, Kamin als unsichtbarer Platzhalter).

**goal:** Auf Branch `r1/engine/huette-kamera` (Worktree `_wt/r1-engine-huette-kamera`, vom Lead angelegt):
1. **K2 Sitzende Kamera** (ersetzt den Orbit hinter Flag `cabin`, ohne Flag bleibt der alte Orbit):
   - Augenpunkt sitzend am Schreibtisch, ca. 1,15 m über dem Boden, ca. 0,55 m vor der Kugel (echte Meter × DESK_SCALE)
   - Maus **ziehen** bzw. Touch-Drag drehen den Blick: Yaw 360° frei, Pitch −55° bis +35°, gedämpft (`MathUtils.damp`), Trägheit
   - Atmen: ±3 mm Höhe, ~0,25 Hz, plus minimales Schwanken
   - Startblick auf die Kugel, damit das Bild beim Laden unverändert schön ist (Weihnachtskarten-Overlay bleibt)
   - Kein Pointer-Lock am Schreibtisch. Klick bleibt Klick.
2. **K3 Blick und Klick:**
   - Raycast aus der Bildmitte bzw. Mausposition auf `interactables`
   - dezenter Hinweis beim Anvisieren: kleine Beschriftung unten Mitte („Kamin anzünden“ / „Kamin löschen“, „Aus dem Fenster schauen“, „Kerze auspusten“ / „anzünden“, „Lampe an/aus“, „Kugel schütteln“ / „Hineinfliegen“), zusätzlich ein leichtes Glimmen bzw. Fresnel am Ziel
   - Klick: Kamin → `controls.setFire(!on)` plus SFX (Knistern loop bzw. aus, vorhandene Audio-Engine; fehlt ein Klang, eine kleine Ankündigung `audio.sfx('fire')` vorsehen und schneekugel-audio später liefern lassen)
   - Fenster → Kamera lehnt sich weich ans Fenster (Kamerafahrt ~1,2 s, Blick hinaus), nächster Klick bzw. Esc zurück
   - Kerze und Lampe → schalten
   - Kugel: einfacher Klick schüttelt, **Doppelklick oder zweiter Klick nach dem Schütteln** bzw. der Start-Button löst den Einflug aus. Die Regel muss im Hinweis klar sein.
3. **Einflug** startet aus der Sitzposition (`flyin` nimmt die aktuelle Kamera als Start, so ist es heute schon). „Zurück zum Schreibtisch“ (flyout) endet wieder in der Sitzposition mit Blick auf die Kugel.
4. **Tests:** `tests/e2e.mjs` und `tests/fx.mjs` nutzen heute `#start` und `#shake`. Diese müssen weiter funktionieren. Neuer Test `tests/cabin.mjs`: umschauen (Yaw ändert sich per Drag), Hinweis erscheint beim Anvisieren, Kamin-Klick ruft `setFire` (über die Debug-API prüfbar), Fenster-Lehnen und zurück, Kugel-Klick schüttelt, Einflug per Kugel.

**Regeln:**
- Commit je Schritt.
- Nicht anfassen: `src/world/desk.ts` außer den Stub-Markierungen (`userData.interact`), `src/world/cabin/*` (051), Dorf-Dateien
- `app.ts`: nur die Kamera- und Interaktions-Verdrahtung
- Trailer `Agent: schneekugel-engine / Gameplay`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/02-gameplay.md`.
- Eigene Server per PID beenden. Nicht mergen, nicht pushen. Keine Abfrageschleifen.

**deliverable:**
- Commits
- Beschreibung der Steuerung
- `tests/cabin.mjs`-Ausgabe
- Screenshots (Hinweis sichtbar, Fenster-Lehnen)
- Testausgaben aller 6 Suiten
- K2 und K3 ✅/❌
