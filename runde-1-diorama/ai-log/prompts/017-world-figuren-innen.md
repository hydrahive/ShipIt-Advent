# Auftrag 017 → schneekugel-world · Schlitten, Rentiere, Innenräume, NPC-Figuren, Feinschliff

Abnahme: W3 W4 W5 T5

**goal:** Auf Branch `r1/world/figuren` ersetzen `buildSleigh`, `buildInteriors` und `buildCharacter` die Graybox durch den Bastel-Look
der bisherigen Welt. Signaturen und Pflicht-Anker bleiben, Build grün. Insgesamt unter 300 Draw Calls in jeder Ansicht.

**task:**
1. Skill `bereich-schneekugel` neu laden (die Trailer-Regel wurde präzisiert: `Agent: schneekugel-world / World-Builder`,
   `Modell: openai-codex/gpt-6.2-sol`). Worktree `_wt/r1-world-figuren`, Branch `r1/world/figuren` von **main @ f45ade4** (enthält deine Welt und das Audio).
2. **Schlitten + 4 Rentiere** (`buildSleigh`):
   - roter Holzschlitten mit Kufen und Geschenkesack
   - Rentiere als eigenes Design aus Filz/Pappe mit Geweih und roten Zügeln, Geschirr als Linie/Tube zum Schlitten
   - `setRun(speed, t)` treibt einen prozeduralen Laufzyklus (Beine, Kopf), Anker `seat` für die Ego-Kamera
   - zusätzliche Anker `trail:<0..3>` an den Hufen (Funkenspur der UI/FX-Rolle)
3. **Innenräume** (`buildInteriors`, Positionen aus `INTERIORS`/`INTERIOR_Y`), mit Charakter, warm beleuchtet, max. 1 Punktlicht je Raum:
   - **Bäckerei:** Theke, Ofen, Regale mit Brot und Plätzchen. Anker `oven:bakery`, `npc:baker`.
   - **Wohnstube:** Kamin, Strumpf, kleiner Baum mit Kerzen, Grammophon, Sessel, Teppich.
     Anker `fireplace:livingroom`, `tree:livingroom`, `stocking:livingroom`, `gramophone:livingroom`.
     Exportiere Funktionen oder Handles, damit Gameplay Kaminfeuer und Baumkerzen an- und ausschalten kann,
     z. B. `anchors` plus ein zusätzliches Rückgabefeld `controls: { setFire(on), setTreeLights(on) }`.
     Melde das Feld im Bericht, der Lead ergänzt dann den Vertrag.
   - **Werkstatt:** Werkbänke, Spielzeug, Regale. Anker `npc:foreman`, `cinnamon:workshop` (Zimt für die Bäckerin-Quest).
   - **Kapelle:** Bänke, Fenster in Buntglas-Optik (emissive), Altar mit Kerzen. Anker `npc:choir`.
   - Jeder Raum: Anker `inside:<id>`, `exit:<id>` wie bisher. Wände als Collider, Möbel als Collider, wo man sonst hindurchläuft.
4. **NPC-Figuren** (`buildCharacter(kind)`): eigenes Design im Filz-Look für child, baker, elf, snowman (Karottennase abnehmbar:
   `controls.setNose(on)`), singer, reindeer, villager. Gliedmaßen beweglich, `animate(mode, t)` für idle/walk/talk/laugh/run/sing.
5. **Feinschliff Dorf** (aus der Sichtprüfung des Lead): Hausfenster deutlich heller und wärmer (`emissive`), leichte Textur
   bzw. Unebenheit auf dem Watte-Schnee, Sterne und Mond am Himmel des Zimmerfensters.
6. Prüfen wie zuvor: Screenshots je Innenraum, Schlitten nah, Figurenreihe nach `$W/shipitgithub/_work/world/`,
   Sichtprüfung mit `analyze_image`, Draw Calls messen.

**Nicht tun:** `src/core`, `src/gameplay`, `src/ui`, `src/config`, `src/audio` nicht ändern (die Engine arbeitet parallel auf ihrem Branch).
Anker-Namen der Graybox nicht umbenennen. Nicht mergen, nicht pushen. Unklarheiten selbst entscheiden und loggen.

**known:**
- Deine erste Lieferung (Dorf, Schreibtisch, Kugel, Nikolaus) ist auf main gemergt, Sichtprüfung 8,5/10 bzw. 9/10.
- Die Engine baut gegen die Graybox-Anker: `inside:/exit:<id>`, `sleigh`, `seat`, `fireplace:livingroom`, `tree:livingroom`, `oven:bakery`, `npc:<id>`.
- `HOUSES`-IDs: bakery, livingroom, workshop, chapel (begehbar), house5, house6.
- Maximal 4 dynamische Punktlichter gleichzeitig sichtbar. Innenräume sind nur sichtbar, wenn man drinnen ist.

**deliverable:**
- Branch und Commit-Hashes
- je Abnahme-ID ✅/❌ mit Beleg (Optik-Teil von W3/W4/W5)
- Screenshot-Pfade, Draw Calls
- neue Anker und `controls`-Felder als Liste (für den Vertrag)
- Log-Einträge in `01-world.md`
- offene Punkte
