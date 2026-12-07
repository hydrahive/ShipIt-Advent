# 022 · NPC · Spieluhr und Lichterkette (Leben im Raum, SHOULD 7 + 9) – 07.12.2026 14:15 CET
Empfänger: schneekugel-npc · Worktree `_wt/r2-npc-spieluhr`, Branch `r2/npc/spieluhr` · Log `03-npc.md` · Port 18262
Abnahme: L1

## Ziel
1. **Spieluhr** (`src/life/music-box.ts`, Stub liegt, verdrahtet): kleines Holzkästchen mit Messingkurbel auf einem sichtbaren Platz (z. B. Hocker/Beistelltisch rechts neben dem Baum oder auf der Fensterbank links der Stiefel – muss **in Desktop und möglichst im Handy-Bild** sichtbar sein, darf kein Päckchen verdecken; Positionen: `config/layout.ts`, Werkzeug `tests/tools/ausschnitt.mjs`). Antippen → Deckel klappt auf, kleine Figur (Tänzerin oder Nikolaus mit Mitra) dreht sich, Kurbel dreht, ca. 8 s gemeinfreie Melodie („Süßer die Glocken nie klingen“, Volksweise 19. Jh., oder „Stille Nacht“, Gruber 1818) als Spieluhr-Klang über `ctx.audio.sfx('bell'|'chime'|'glass', { pitch, volume })` getaktet (Stumm-Schalter wird dadurch beachtet); dann Deckel zu. Erneutes Tippen während des Spielens stoppt. `room:tap {id:'musicbox'}` emitten (Ton dafür macht bind.ts nicht, die Melodie kommt von dir). Melodie + Komponist/Jahr ins Log.
2. **Lichterkette am Fensterrahmen** (`src/life/fairy-lights.ts`): ca. 30–40 warme Lämpchen (InstancedMesh, emissiv, Bloom greift; 1–2 Draw Calls) in leichtem Durchhang entlang Oberkante + Seiten des Fensterrahmens (`WINDOW` aus `config/layout.ts`, Rückwand z = −2.5, leicht davor). Läuft ständig (L2: sanftes Funkeln). Antippen → Modus wechselt: warm ruhig → funkeln → Lauflicht → aus → warm …; emit `room:tap {id:'lights:<modus>'}`. Klickziel nicht über die Fensterscheibe legen (Fenster-Tap `window` ruft den Schlitten; Trefferfläche = Kabel/Lämpchen mit kleinem unsichtbaren Schlauch).
3. Beide mit Hover/Touch-Glühen (L4, `hover`) und `priority: 0`, `enabled: () => ctx.state.current === 'room'`.

## Beleg
SwiftShader-Logik `tests/raum-leben2.mjs` (neu): Tap Spieluhr → `musicbox`, Deckelwinkel > 0 nach 0,5 s, `sfx`-Aufrufe ≥ 8 in 4 s (Spy), Tap Lichterkette 4× → Modi in Reihenfolge, Päckchen-Tap öffnet weiterhin (L5), 0 Fehler.
GPU: Desktop-Bild mit offener Spieluhr + Lichterkette an; Kachel-Maximum Lichterkette „warm“ vs. „aus“ (Ausschnitt Fenster); Handy-Bild. gpt-5 je Bild: „Welche Gegenstände reagieren gerade bzw. leuchten?“ wörtlich.

## Besitz
`src/life/music-box.ts`, `src/life/fairy-lights.ts`, neue Dateien `src/life/music-box-*.ts`/`fairy-*.ts`, `tests/raum-leben2.mjs`. NICHT `life/index.ts`, `sleigh*`, `cat*`, `breath.ts`, `world/**`, `audio/**`.

## Pflicht (alle Polishing-Aufträge)
- Skills `bereich-schneekugel` + `shipit-testlauf` laden. Lesen: `runde-2-minigame/docs/ARCHITEKTUR.md` (neu: Raum-IDs `musicbox`, `lights:<modus>`, `breath`; Abschnitt „UI über der Szene“), `ZIEL.md`, `src/core/types.ts`.
- Worktree existiert (Branch angelegt, Basis main af61654, `node_modules`-Symlink liegt): dort `cd runde-2-minigame`, `git config core.hooksPath .githooks`. Nicht mergen, nicht pushen.
- **Autonomie:** nichts herunterladen, nichts anfordern – alles selbst erzeugen (Code/SVG/Canvas/Synthese/generate_*).
- Nur Dateien aus „Besitz“ ändern; sonstige Lead-Dateien (`src/core/**`, `src/config/**`, `types.ts`, `registry.ts`) nicht – Bedarf melden.
- ≤ 20 min. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commit-Hook-Format; Trailer `Agent: <name> / <Rolle>`, `Modell: openai-codex/gpt-6.2-sol` (bzw. dein exaktes Plattform-Modell). Log per `scripts/ailog.sh entry runde-2-minigame <log> …` (Repo-Wurzel des Worktrees).
- `npm run build`, `bash $S node tests/e2e.mjs` und `… node tests/puzzle.mjs` bleiben grün (0 Konsolenfehler). `S=/var/lib/hydrahive2/workspaces/projects/01a22ec0-a762-770c-9966-c6837da0ad0a/shipitgithub/runde-2-minigame/tests/tools/mit-sperre.sh`. Eigener Port `SHIPIT_PORT` aus deinem Briefing, nie 18104; Server nur per PID beenden.
- Draw Calls Desktop bleiben < 200 (Stand 171, `renderer.info` über `kaltstart.mjs`). Keine neuen echten Lichter (nur emissiv). Materialien nicht teilen (R-Kein-Teilen).
- Sichtbares nur mit GPU-Bild (`tests/tools/kaltstart.mjs <ordner> [spiel-id]` oder eigenes Skript mit `tests/tools/browser.mjs` gpu:true + `gpu-page.mjs`), Echtzeit. Bilder nach `$W/shipitgithub/_work/qa/<thema>/`. Bewertung `analyze_image` mit `openai/gpt-5`, Einzelbild, Antwort wörtlich.
- Bericht: Branch + Hashes, je Abnahme-ID ✅/❌ mit Beleg (Datei:Zeile, Befehl+Ausgabe, GPU-Bildpfad, gpt-5-Antwort wörtlich), offene Punkte.
