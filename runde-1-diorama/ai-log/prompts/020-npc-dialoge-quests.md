# Auftrag 020 → schneekugel-npc · NPCs, Dialoge, Neben-Quests

Abnahme: W5 H1

**goal:** Auf Branch `r1/npc/figuren` lebt das Dorf: mindestens 6 NPCs mit Idle-Verhalten, Wegpunkten und charmanten deutschen
Dialogen (2–4 Zeilen, familientauglich, mehrere Gesprächsstufen). Dazu die Neben-Quests „Karottennase“ und „Zimt für die Bäckerin“.
Alles ist per Playwright belegt, Build grün, `tests/e2e.mjs` bleibt grün.

**task:**
1. Skill `bereich-schneekugel` laden (exakte Trailer: `Agent: schneekugel-npc / NPC-Narrative`, `Modell: openai-codex/gpt-6.2-sol`).
   Worktree `_wt/r1-npc-figuren`, Branch `r1/npc/figuren` von **main @ 45f5519**. Log: `ai-log/03-npc.md`.
2. **Umbau:** Die NPC-Besetzung und Dialoge stecken heute in `src/gameplay/presents.ts` (Zeilen ca. 60–100: `cast`, `lines`, Sprechblase).
   Zieh sie nach `src/npc/` um:
   - `src/npc/index.ts` mit `createNpcs(ctx, anchors): System`
   - `src/npc/dialogs.ts`: **alle Texte an einem Ort**
   - `src/npc/behavior.ts`: Idle, Wegpunkte, Hinschauen zum Spieler, Reaktionen
   `presents.ts` behält nur die Geschenk-Quest und bekommt den Elf-Dialog als Funktion aus `src/npc/`. Die Verdrahtung in `src/core/app.ts` darfst du minimal anpassen (Aufruf `createNpcs`).
3. **Besetzung** (Figuren über `buildCharacter(kind)` aus `src/world`, die World-Rolle liefert parallel schönere Figuren mit gleicher Signatur):
   - **Kinder (2)** am Schneemann bei `SNOWMAN`: bauen und lachen.
     Quest „Karottennase“: Die Karotte liegt versteckt (z. B. hinter dem Stall oder am Teich). Aufheben mit E (`state.data.carrying = 'carrot'`), zurückbringen, Schneemann bekommt die Nase (`controls.setNose(true)`, falls vorhanden, sonst eigene kleine Karotte).
   - **Schneemann** (sprechend): Rätsel und Witze im Wechsel, bei jedem Gespräch ein neuer (mindestens 6). Reagiert auf das Event `snowball:hit` mit eigenem Spruch.
   - **Bäckerin**: in der Bäckerei (Anker `npc:baker`, sonst Fallback im Innenraum). Gibt Plätzchen (Toast + `audio.sfx('present')`).
     Quest „Zimt“: Zimt in der Werkstatt holen (Anker `cinnamon:workshop`, Fallback im Werkstatt-Innenraum), zurückbringen, sie bedankt sich.
   - **Elf-Vorarbeiter**: vor der Werkstatt, vergibt die Geschenk-Quest (die Logik bleibt in `presents.ts`), neue charmante Texte vorher, während und nachher.
   - **Chor (3 Sänger)** vor der Kapelle: mit E „zuhören“ → `audio.music('chapel')`, Sänger wippen (`animate('sing')`), nochmal E → zurück zur Dorfmusik.
   - **Rentiere im Stall (2 freie, nicht die vom Schlitten)**: E = streicheln, Event für Herzpartikel (`events.emit('interact', { id: 'pet:reindeer' })`, die FX-Rolle hängt Herzen daran), Toast.
   - Optional 1–2 Dorfbewohner auf Wegpunkten um den Platz.
4. **Reaktionen auf Schneebälle:** Höre auf `snowball:hit` mit `targetId = 'npc:<id>'`. Kinder rennen kurz weg und lachen, Erwachsene lachen, Schneemann kommentiert.
   Die Schneebälle selbst gibt es noch nicht (Gameplay, später). Teste die Reaktion per `events.emit` aus dem Debug-Hook.
5. **Quest-Liste:** Neben-Quests über `hud.setQuests` zusätzlich zur Geschenk-Quest anzeigen (die bestehende Anzeige nicht kaputtmachen).
6. **Ton der Texte:** warm, witzig, kurz, keine Marken, keine Popkultur-Zitate, kein Sarkasmus gegen Kinder. Der Nikolaus wird freundlich geduzt.
7. Playwright: `tests/npc.mjs`. Jeden NPC ansprechen, beide Neben-Quests komplett durchspielen, Schneeball-Reaktion per Event,
   Screenshots nach `$W/shipitgithub/_work/npc/`, 0 Konsolenfehler. Danach `node tests/e2e.mjs` erneut grün (ggf. Erwartungen an Elf-Texte im Test anpassen und das loggen).

**Nicht tun:** `src/world`, `src/audio`, `src/config`, `src/core/types.ts`, `src/fx`, `src/ui/hud.css` nicht ändern. Neue Events oder Typen brauchst du? Dann lokal in `src/npc/` typisieren und im Bericht melden.
Nicht mergen, nicht pushen. Unklarheiten selbst entscheiden und loggen.

**known:**
- main @ 45f5519 ist durchspielbar, `tests/e2e.mjs` und `tests/audio-ingame.mjs` sind grün.
- Debug-Hooks: `window.__SHIPIT__` (`state`, `go`, `teleport`, `interactNearest`, `snapshot` inkl. `ground`, `anchors()`) in `src/core/debug.ts`.
- World-Auftrag 017 läuft parallel auf `r1/world/figuren`: neue Figuren, Anker `npc:baker`, `npc:foreman`, `npc:choir`, `cinnamon:workshop`, eventuell `controls.setNose`.
  Bis dahin Fallback-Positionen verwenden, wenn ein Anker fehlt.
- Die FX-Rolle arbeitet parallel in `src/fx` und `src/ui` (Herzen, Schneewirbel). Kommunikation nur über Events.
- Musik-Tracks: `desk`, `village`, `bakery`, `livingroom`, `workshop`, `chapel`, `sleigh`, `finale`, `gramophone`.

**deliverable:**
- Branch und Commit-Hashes
- je Abnahme-ID ✅/❌ mit Beleg
- vollständige Dialogliste (Datei:Zeile)
- `tests/npc.mjs`-Ausgabe und Screenshot-Pfade
- e2e weiterhin grün (Ausgabe)
- Log-Einträge in `03-npc.md`
- gewünschte Vertragsänderungen (Events/Typen)
