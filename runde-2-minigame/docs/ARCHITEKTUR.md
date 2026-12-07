# Architektur Runde 2 „Nikolausabend“ (verbindlicher Vertrag, Lead)

Typen: `src/core/types.ts` (nur der Lead ändert sie; Änderungsbedarf melden).

## Ordner und Besitz (R-Besitz)
| Pfad | Besitz | Inhalt |
|---|---|---|
| `src/core/**`, `src/main.ts`, `src/config/**`, `index.html`, `package*.json`, `vite.config.ts`, `src/games/registry.ts` | Lead | Renderer, Loop, Zustand, Picker, Kamera-Rig, Qualität, Layout, Flags |
| `src/world/**` außer `tree.ts`, `public/textures/**`, `public/models/**` | World | Stube, Baum, Kerzen, Fenster/Landschaft, Kamin, Päckchen (`world/presents.ts`) |
| `src/transition/**`, `src/fx/**`, `src/ui/**` | UI/FX | Päckchen-Übergang, Panel, Blur/Bloom (Post-FX über `ctx.setRenderPass`), HUD, Stumm-Knopf, Titelkarte |
| `src/games/<id>/**`, `src/games/common/**` | Gameplay | Spiele, Fortschritt (localStorage) |
| `src/world/tree.ts`, `public/textures/tree/**` | Realismus | Baum, Kerzen (Vertrag `TreeHandle`), Schmuck, Lametta |
| `public/puzzle/**` | Lead (M1) | Puzzlebilder (≥ 4, quadratisch, WebP ≤ 200 KB) + `bilder.json` `[{file,title}]` |
| `src/life/**` | NPC/Leben | `createLife(ctx, world)`: Klickziele im Raum, Katze, Schlitten-Vorbeiflug |
| `src/audio/**`, `public/audio/**`, `src/ui/sound-toggle.ts` | Audio | Engine (aus R1 kopiert), `bindAudio(ctx)` (hört nur auf Ereignisse), Ambiente, SFX, Musik, Stumm-Knopf |
| `tests/tools/**` | Lead | GPU-Helfer, Kachel, Kaltstart, Sperre |
| `tests/*.mjs` | QA | Suiten |

## Zustände (`ctx.state`)
`intro → room → opening → game → closing → room`. Nur `room` erlaubt Päckchen-Klicks. Esc/✕/Wisch nach unten im Panel → `close()`.

## Ereignisse (`ctx.events`)
`present:hover|open|opened|close|closed`, `game:win`, `room:tap {id}`, `quality:change`, `music:toggle`, `finale:start`, `state:change`.

## Klickziele (`ctx.picker.register(Pickable)`)
Raycast auf `object` (inkl. Kinder). `priority`: Päckchen 10, Raum 0 (L5). `hover(on)` wird bei Maus-Hover **und** Touch-Druck gerufen (T7).
Ein Tap ist eine Bewegung ≤ 12 px zwischen pointerdown und pointerup.

## Päckchen (`World.presents: PresentHandle[]`)
Genau 5, IDs `puzzle, memory, simon, catch, boots`, Startpositionen in `config/layout.ts PRESENTS`.
`lid` hat den Pivot an der Hinterkante (Rotation x < 0 öffnet), `bow` ist Kind von `lid`. `setGlow(0..1)`, `setStar(bool)`, `topCenter()`.

## Finale (G7, SHOULD)
`app.ts` sendet `finale:start` genau dann, wenn ein Sieg das letzte aktive Päckchen erledigt, nach dem Schließen (Zustand `room`). Test-Hook `__R2__.finale()`.
Reaktionen: Baum leuchtet auf (Realismus, `tree-*.ts`), besonderer Schneefall + Nikolaus winkt (World/NPC), Finale-Musik (Audio, `finale` = Jingle Bells, Pierpont 1857).

## Raum-IDs (`room:tap`, M2)
Format `<ziel>[:<detail>]`. Audio (A2) wählt den Ton nach dem Teil vor dem Doppelpunkt, die Leben-Rollen emittieren:
| id | Besitz | Reaktion |
|---|---|---|
| `window` | NPC (`src/life/sleigh*`) | Schlitten kommt, Nikolaus winkt |
| `candle:out` / `candle:on` | Realismus (`src/world/tree-*.ts`) | Kerze aus (Rauchfaden) / an (Streichholz) |
| `ornament:<0..1>` | Realismus (`src/world/tree-*.ts`) | Kugel schwingt; Detail = Tonhöhe 0 tief … 1 hoch |
| `fireplace` | World (`src/world/fireplace.ts`) | Scheit nachlegen, Funken, Licht kurz heller |
| `boot` | World (`src/world/window.ts`) | Stiefel wackelt, Nuss/Mandarine hüpft |
| `cat` / `cat:look` | NPC (`src/life/cat*`) | streckt sich, schnurrt / schaut zum Fenster |
| `musicbox` | NPC (`src/life/music-box.ts`) | Spieluhr: Deckel auf, Figur dreht sich, Melodie (Polishing) |
| `lights:<modus>` | NPC (`src/life/fairy-lights.ts`) | Lichterkette wechselt Modus warm/funkeln/lauf/aus (Polishing) |
| `breath` | Realismus (`src/life/breath.ts`) | Wischen auf beschlagener Scheibe zeichnet, verblasst (Polishing) |
Jedes Raumziel registriert sich selbst bei `ctx.picker` (priority 0, `enabled: () => ctx.state.current === 'room'`) mit `hover` (Glühen, L4).

## UI über der Szene (`src/ui/index.ts mountUi(ctx)`, Polishing)
Titelkarte „Nikolausabend“ beim Start (N4), Schlusskarte auf `finale:start`, Qualitätsregler (T4, `ctx.quality.set`). DOM-Overlays dürfen keine Tests blockieren: Titelkarte verschwindet beim ersten Tippen; `?titel=0` blendet sie für Tests aus.

## Kamera (`ctx.rig`)
Fester Standpunkt `CAMERA_HOME`, Parallax ±0,18 m (Maus/Kippen). `focus(pose, ms)` blendet Parallax aus, `release(ms)` zurück.

## Spiele (`GameDef`)
`mount(el, api)` in ein DOM-Element (2D-Panel, scharf). `api.win(result)` einmal je Lösung, `api.best()`, `api.close()`.
Jedes Spiel stellt für Tests `window.__R2_DEBUG__.solve()` bereit, solange es offen ist (wird bei `destroy` entfernt).
Titel (`def.title`) und Hinweis (`def.hint`) zeigt das Panel – das Spiel zeigt sie nicht noch einmal. Das Spiel-Element ist `--board` breit und `--board + --game-extra` hoch (Standard 104 px für Werte- und Knopfleiste); ein Spiel mit mehr Leiste setzt `--game-extra` auf `.r2-panel` über `el.closest`.
Kein Spiel greift auf `three` oder die Szene zu; Simon lässt die echten Baumkerzen 0–3 über `api.candle?.(i, ms)` aufblitzen. Größe: muss in 360×640 und 1280×720 ohne Scrollen passen (P4).

## Render-Budget
< 200 Draw Calls (T5), max. 3 echte Punktlichter für Kerzen + 1 Schatten werfendes Licht. Post-FX nur über `ctx.setRenderPass`.
Materialien werden nicht zwischen Raum und Fensterlandschaft geteilt, wenn eine Seite sie verändert (R-Kein-Teilen).

## Tests und Hooks
`window.__SHIPIT_TUNE__ = { renderer, scene, camera }`, `window.__R2__ = { ctx, world, open(id), close(), progress }`.
`?q=low|medium|high` erzwingt die Qualitätsstufe.
