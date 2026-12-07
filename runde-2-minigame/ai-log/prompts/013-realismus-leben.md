# 013 · Realismus · Kerzen anpusten + Kugeln anstupsen (M2) – 07.12.2026 12:55 CET
Empfänger: schneekugel-realismus · Worktree `_wt/r2-realismus-leben`, Branch `r2/realismus/leben` (main b7e29ba) · Log `01b-realismus.md` · Port 18255
Abnahme: L1 (2 von 6), L2, L4, L5

## Ziel
Der Baum wird anfassbar (ARCHITEKTUR „Raum-IDs“, `ctx.picker.register`, priority 0, `enabled: () => ctx.state.current === 'room'`):
1. **Kerzen anpusten/anzünden:** Antippen einer Baumkerze → Flamme erlischt mit kurzem aufsteigendem Rauchfaden (2 s, Partikel/Shader, sparsam), emit `room:tap {id:'candle:out'}`; nochmal → zündet mit kurzem Aufflackern wieder an, `candle:on`. Kleine Kerzen brauchen eine **größere unsichtbare Trefferhülle** (z. B. eine gemeinsame InstancedMesh-Kapsel, `visible` ok, Raycaster prüft Sichtbarkeit nicht – prüfen!). Nach 20 s zündet eine ausgepustete Kerze von selbst wieder an (Szene bleibt gemütlich).
2. **Christbaumkugeln anstupsen:** Antippen nahe einer Kugel (Treffer auf `balls`-InstancedMesh, `instanceId` oder nächste Kugel zum Punkt) → Kugel (+Kappe/Öse) schwingt gedämpft als Pendel um die Aufhängung (≈2,5 s), Nachbarkugeln wippen minimal; emit `room:tap {id:'ornament:<0..1>'}` (Detail = Tonhöhe, z. B. nach Kugelgröße).
3. **L4 Hover:** Maus-Hover bzw. Touch-Druck lässt die getroffene Kerze/Kugel dezent aufglühen (Emissive/Instanzfarbe), Cursor kommt vom Picker.
- **L5:** Päckchen (priority 10) behalten Vorrang – nicht ändern. Draw Calls: höchstens +4 (T5 < 200, Stand 161).
- Simon nutzt `candle.flash(ms)` der Kerzen 0–3 – Verhalten nicht brechen; eine ausgepustete Kerze darf beim Flash kurz aufleuchten.

## Besitz
`src/world/tree.ts`, `src/world/tree-candles.ts`, `src/world/tree-decor.ts`, `src/world/tree-fir.ts` (neue `src/world/tree-*.ts` frei). NICHT `world/index.ts`, `fireplace.ts`, `window.ts` (World parallel), `life/**`.
`createTree(ctx)` hat `ctx` – Registrierung dort.

## Beleg
SwiftShader-Logik (eigenes `tests/baum-leben.mjs`): Kerze tap (projizierte Bildschirmposition, `page.touchscreen.tap`) → `world.candles[k].lit === false` + Event `candle:out`; nochmal → an; Kugel tap → Event `ornament:*`; Tap auf Päckchen vor Baum öffnet weiterhin das Päckchen (L5); 0 Fehler.
GPU-Bildfolge (Echtzeit, Desktop): Kerze aus mit Rauch, Kugel ausgelenkt (2 Bilder 150 ms Abstand, Kachel-Maximum im Ausschnitt > 0). Draw Calls vorher/nachher.

## Pflicht (alle M2-Aufträge)
- Skills `bereich-schneekugel` + `shipit-testlauf` laden. Lesen: `runde-2-minigame/docs/ARCHITEKTUR.md` (Vertrag, neu: „Raum-IDs“, `World.candles`, `GameApi.candle`), `ZIEL.md`, `src/core/types.ts`.
- Worktree existiert schon (Branch angelegt, `node_modules`-Symlink liegt): dort `cd runde-2-minigame`, `git config core.hooksPath .githooks`. Nicht mergen, nicht pushen.
- **Autonomie (Auftraggeber):** nichts herunterladen, nichts anfordern – alles selbst erzeugen (Code/SVG/Canvas/Synthese/generate_*).
- Nur Dateien aus „Besitz“ ändern; Lead-Dateien (`src/core/**`, `src/config/**`, `types.ts`, `registry.ts`) nicht – Bedarf melden.
- ≤ 20 min. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commit-Hook-Format; Trailer `Agent: <name> / <Rolle>`, `Modell: <exaktes Modell>`. Log per `scripts/ailog.sh entry runde-2-minigame <log> …` (Repo-Wurzel des Worktrees).
- `npm run build`, `bash $S node tests/e2e.mjs` und `… node tests/puzzle.mjs` bleiben grün (0 Konsolenfehler). `S=/var/lib/hydrahive2/workspaces/projects/01a22ec0-a762-770c-9966-c6837da0ad0a/shipitgithub/runde-2-minigame/tests/tools/mit-sperre.sh`. Eigener Port `SHIPIT_PORT` aus deinem Briefing, nie 18104; Server nur per PID beenden.
- Sichtbares nur mit GPU-Bild (`tests/tools/kaltstart.mjs <ordner> [spiel-id]` oder eigenes Skript mit `tests/tools/browser.mjs` gpu:true + `gpu-page.mjs`), Echtzeit. Bilder nach `../_work/qa/<thema>/`.
- Bericht: Branch + Hashes, je ID ✅/❌ mit Beleg (Datei:Zeile, Befehl+Ausgabe, GPU-Bildpfad), offene Punkte.
