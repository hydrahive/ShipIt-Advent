# Auftrag 022 → schneekugel-engine · Gameplay M2: Schneebälle, Teich, Innenraum-Interaktionen, Dorf-Interaktionen

Abnahme: H2 H3 W3 C5

**goal:** Auf Branch `r1/gameplay/m2`:
- Schneebälle (F) fliegen im Bogen und spritzen beim Aufprall. Sie senden `snowball:hit` mit Ziel-ID.
- Auf dem Teich rutscht man.
- Die Innenräume nutzen die echten World-Controls (Kamin, Baumkerzen, Grammophon, Strumpf, Geschenk unter dem Baum).
- Glocke und Laternen im Dorf sind bedienbar. Fußspuren bleiben im Schnee.
- 12 goldene Sterne sind versteckt und sammelbar.

Alles mit Playwright belegt, `tests/e2e.mjs` grün.

**task:**
1. Skill `bereich-schneekugel` neu laden (exakte Trailer: `Agent: schneekugel-engine / Gameplay`, `Modell: openai-codex/gpt-6.2-sol`).
   Worktree `_wt/r1-gameplay-m2`, Branch `r1/gameplay/m2` von **main @ 591e8c1**. Log: `ai-log/02-gameplay.md`.
2. **Innenräume auf echte World-Controls umstellen** (`src/gameplay/houses.ts`): Graybox-Props entfernen und `interiors.controls` verwenden
   (Vertrag: `docs/ARCHITEKTUR.md` §5, Ergänzung #021). Mindestens diese Interaktionen per E:
   - Wohnstube:
     - Kamin an/aus (`setFire`, `audio.ambience('fire')`)
     - Baumkerzen an/aus (`setTreeLights`)
     - Strumpf füllen (Toast, Flag)
     - Geschenk unter den Baum legen (Flag; kleines Geschenk-Mesh am Anker `tree:livingroom` sichtbar)
     - Grammophon (`gramophone:livingroom`) schaltet die Musik um: `audio.music('gramophone')` ↔ Raum-Track
   - Bäckerei: Ofen
   - Werkstatt: Werkbank (`bench:workshop`)
   - Kapelle: Kerze (`candle:chapel`)

   `setActiveRoom(id)` beim Betreten bzw. `null` beim Verlassen, damit nur der aktive Raum rendert.
3. **Schneebälle (H2, `src/gameplay/snowball.ts`):**
   - F wirft (Abklingzeit ca. 0,4 s, Pool mit max. 12, instanziert), ballistischer Bogen, Wurfrichtung = Blickrichtung
   - Aufprall auf Boden, Collider oder NPC → `events.emit('snowball:hit', { targetId, position })`, `audio.sfx('snowball_hit')`
   - NPC-Ziele: Die NPC-Rolle registriert ihre Figuren. Biete dafür `registerSnowballTarget(id, getPos, radius)` an.
     Bis dahin genügt eine Trefferprüfung gegen die Interaktionspunkte, deren `id` mit `npc:` beginnt (`ctx.interact`).
   - Im Schlitten und drinnen gesperrt.
4. **Teich (H3):**
   - Innerhalb von `POND` stark reduzierte Reibung (Trägheit, Abbremsen über ca. 2 s)
   - leichtes Drehen der Figur, eigener Schritt-Klang (`audio.sfx('step', { pitch })`)
   - Feature-Flag `pond`
5. **Dorf-Interaktionen:**
   - Glocke am Dorfplatz (Anker `bell`): E läutet (`audio.sfx('bell')`), Glocke schwingt
   - Laternen: E schaltet die nächste Laterne an bzw. aus. Falls das World-Instancing kein Einzel-Schalten erlaubt, eine einfache Variante: alle Laternen des Platzes gemeinsam. Loggen.
6. **Q = Schütteln von innen:** `events.emit('shake', { strength: 1, source: 'quake' })`, kurze Kamera-Erschütterung (Kamerawackeln ist Engine-Sache; den Schneewirbel macht die FX-Rolle), Abklingzeit 3 s. Feature-Flag `quakeQ`.
7. **Fußspuren:** instanziertes Decal-Paar (dunklere Abdrücke) im Abstand der Schritte, max. ca. 80, ältestes wird recycelt, nur draußen auf Schnee. Feature-Flag `footprints`.
8. **12 goldene Sterne (C5):**
   - verteilt an lohnenden Orten: auf dem Rodelhügel, hinter dem Stall, am Teich, im Wald, auf einem Dach (nur per Schlitten erreichbar), je einer in den Innenräumen …
   - drehen sich, E oder Berührung sammelt, `star:collected`, HUD-Zähler `x/12`
   - `state.data.starsTotal = 12`, Feature-Flag `stars` auf `true` setzen (`src/config/features.ts`, ausnahmsweise erlaubt, im Bericht melden)
9. **Tests:**
   - `tests/gameplay-m2.mjs` (Playwright): Schneeball auf Boden und auf Elf (Event mit `targetId`), Rutschen (Geschwindigkeit nach Loslassen größer als an Land), jede Innenraum-Interaktion, Glocke, Laterne, Q, Fußspur-Anzahl > 0, alle 12 Sterne per Teleport einsammeln
   - Screenshots nach `$W/shipitgithub/_work/gameplay/m2/`, Draw Calls je Station, 0 Konsolenfehler
   - `node tests/e2e.mjs` grün

**Nicht tun:** `src/world`, `src/audio`, `src/npc`, `src/fx`, `src/ui`, `src/core/types.ts`, `src/gameplay/presents.ts` nicht ändern
(NPC und FX arbeiten parallel daran). In `src/core/app.ts` und `debug.ts` nur minimal verdrahten (je eine Zeile), das minimiert Merge-Konflikte.
Nicht mergen, nicht pushen. Unklarheiten selbst entscheiden und loggen.

**known:**
- main @ 591e8c1: echter Schlitten, Innenräume und Figuren gemergt, e2e grün (Draw Calls 10–193).
- Neue World-Schnittstellen (ARCHITEKTUR §5, Ergänzung #021):
  - `buildInteriors().controls` = `setFire(on)`, `setTreeLights(on)`, `setActiveRoom(id | null)`
  - Anker: `stocking:livingroom`, `gramophone:livingroom`, `bench:workshop`, `cinnamon:workshop`, `candle:chapel`, `npc:baker`, `npc:foreman`, `npc:choir`
  - `buildSleigh` Anker `trail:0-3`
- Deine eigenen Graybox-Props in `houses.ts` (Aktivitäten mit Farbwürfeln) sind damit überholt.
- `groundHeight` ist seit #018 an die Kollision angebunden. Die Landung in e2e prüft relativ zum Boden.
- Parallel laufen: NPC 020 (`src/npc`, `presents.ts`, hört auf `snowball:hit`) und FX 021 (`src/fx`, `src/ui`, Schneewirbel auf `shake`).
- Musik-Tracks: `desk`, `village`, `bakery`, `livingroom`, `workshop`, `chapel`, `sleigh`, `finale`, `gramophone`.

**deliverable:**
- Branch und Commit-Hashes
- je Abnahme-ID ✅/❌ mit Beleg
- `tests/gameplay-m2.mjs`-Ausgabe, Screenshot-Pfade, Draw Calls
- e2e-Ausgabe
- Log-Einträge in `02-gameplay.md`
- angebotene Schnittstellen (z. B. `registerSnowballTarget`) für NPC und FX
