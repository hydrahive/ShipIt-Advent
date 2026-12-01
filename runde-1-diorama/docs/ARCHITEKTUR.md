# Architektur „Die Schneekugel“ (verbindlich für alle Agenten)

Festgelegt vom Lead am 01.12.2026 (Log `00-lead.md#012`). Änderungen nur durch den Lead. Wer eine Änderung braucht,
meldet das im Bericht, statt den Vertrag still zu ändern.

## 1. Der Kerntrick: ein Koordinatensystem, der Schreibtisch ist ein Riese
Es gibt **keinen** Maßstabswechsel und keinen Szenenwechsel. Alles liegt in **einer** `THREE.Scene` in **Dorf-Metern**:
- Das Dorf ist im Maßstab 1:1 gebaut (Nikolaus 1,8 m, Häuser 6–9 m).
- Der Schreibtisch und das Zimmer sind in echten Metern modelliert und hängen in der Gruppe `deskRoot` mit
  `scale = DESK_SCALE = 400`. Ein 1,6 m breiter Tisch ist damit 640 Einheiten breit. Die Glaskugel (echter Radius 0,15 m)
  hat im Dorf-Maß genau den Radius `GLOBE_RADIUS = 60`.
- Startscreen: Die Kamera steht „im Zimmer“ (≈ 200–300 Einheiten von der Kugel). Das Dorf wirkt winzig.
- Einflug: Die Kamera fliegt **wirklich** hinein. Der Abstand wird logarithmisch interpoliert (gleichmäßiges Gefühl
  über drei Größenordnungen), `near`/`far` werden mitgeführt. Ergebnis: nahtlos, ohne Ladebildschirm, ohne Schnitt.
- Kuppel-Gimmick (H5) gibt es geschenkt: Wer im Dorf nach oben schaut, sieht durch das Glas den echten Riesen-Schreibtisch.

| Konstante (`src/config/layout.ts`) | Wert | Bedeutung |
|---|---|---|
| `DESK_SCALE` | 400 | Faktor echte Meter → Dorf-Meter für `deskRoot` |
| `GLOBE_CENTER` | (0, −15, 0) | Kugelmittelpunkt (liegt unter dem Dorfboden) |
| `GLOBE_RADIUS` | 60 | Innenradius des Glases |
| `GROUND_RADIUS` | 58 | Rand der Bodenscheibe bei y = 0 |
| `WALK_RADIUS` | 53 | weiche Grenze für Fußgänger (sanftes Zurückschieben) |
| `FLY_RADIUS` | 55 | weiche Grenze für den Schlitten (Abstand zu `GLOBE_CENTER`, sanfte Umlenkung) |

## 2. Dorf-Layout (Dorf-Meter, y oben, Ursprung = Mitte Dorfplatz)
Alle Positionen stehen in `src/config/layout.ts`. World, Gameplay und NPC lesen **nur** von dort.

| Ort | Position (x, z) | Notiz |
|---|---|---|
| Dorfplatz, großer Baum | (0, 0) | Platz-Radius 10, Baum 14 m hoch, Glocke bei (5, −3) |
| Spieler-Start | (0, 12), Blick −z | nach Einflug |
| H1 Bäckerei (begehbar, MUST) | (−18, −8) | Tür zeigt zum Platz |
| H2 Wohnstube (begehbar, MUST) | (18, −8) | Kamin, Strumpf, Baum |
| H3 Elfenwerkstatt (begehbar, SHOULD) | (−14, 18) | Elf-Vorarbeiter an der Tür |
| H4 Kapelle (begehbar, SHOULD) | (0, −28) | Chor davor |
| H5 Wohnhaus | (16, 18) | Geschenk-Ziel |
| H6 Wohnhaus | (−32, 4) | Geschenk-Ziel |
| Stall + Schlitten | (34, 12) | 4 Rentiere |
| Teich (zugefroren) | (−28, 30), r = 8 | |
| Tannenwald | um (30, −30), r = 14 | instanziert |
| Rodelhügel | um (−34, −24), r = 16, h = 8 | |
| Schneemann + Kinder | (8, 9) | |

**Innenräume** liegen in derselben Szene bei `y = −100` (`INTERIORS` in `layout.ts`). Betreten = kurzer Fade (0,35 s),
Spieler wird versetzt. Während man drinnen ist, ist das Außen-Dorf unsichtbar und umgekehrt (spart Draw Calls und verhindert,
dass Innenräume vom Schreibtisch aus zu sehen sind).

## 3. Zustände (`src/core/state.ts`)
```
boot → desk ⇄ (shake ist ein Effekt, kein Zustand)
desk → flyin → village ⇄ interior
                village ⇄ sleigh
                village/interior/sleigh → pause → (zurück) | desk (über flyout)
                village → finale → (optional flyout → desk)
dialog ist ein Overlay-Flag (state.dialog != null), kein eigener Zustand.
```
Nur `state.go(next)` wechselt den Zustand. Es prüft erlaubte Übergänge und sendet das Event `state:change`.

## 4. Modul-Vertrag
Jedes Teilsystem ist eine Fabrikfunktion `createX(ctx: Ctx): System` (Typen in `src/core/types.ts`):
```ts
interface System { update(dt: number, t: number): void; dispose?(): void }
```
`ctx` enthält: `renderer, scene, camera, deskRoot, villageRoot, interiorsRoot, state, events, input, quality, features,
collision, interact, audio, hud, layout`. Systeme reden **nur** über `ctx.events` (typisierte Events) und die Registries
miteinander und importieren sich nicht gegenseitig.

### Registries
- `ctx.collision`: `addBox(min, max)`, `addCylinder(x, z, r, yMin, yMax)`, `groundHeight(x, z)`, `resolve(pos, radius)`. Einfach, ohne Physik-Engine.
- `ctx.interact`: `register({ id, position, radius, label, enabled(), onInteract() })` gibt `unregister()` zurück. Den nächstgelegenen
  aktiven Punkt zeigt das HUD als „E – <label>“.
- `ctx.audio`: `sfx(name, opts?)`, `music(track)`, `setMuted(b)`, `setLowpass(0..1)`, `ambience(name, gain)`. Die Namen stehen in `types.ts`.
- `ctx.hud`: `setPrompt(text|null)`, `toast(text)`, `setCounters({presents, stars})`, `setQuests(list)`, `bubble(npcId, worldPos, lines)`.

### Wichtige Events (vollständig in `types.ts`)
`state:change`, `shake`, `quality:change`, `interact`, `dialog:open`, `dialog:close`, `quest:update`, `present:delivered`,
`star:collected`, `snowball:hit`, `sleigh:enter`, `sleigh:exit`, `door:enter`, `door:exit`, `finale:start`, `music:toggle`.

## 5. Ordner und Zuständigkeit (eine Rolle besitzt einen Ordner)
| Ordner | Besitzer | Inhalt |
|---|---|---|
| `src/core/` | Lead/Engine | Renderer, Loop, Zustände, Events, Input, Qualität, Kollision, Interaktion, Debug-Hooks |
| `src/config/` | Lead | `layout.ts`, `features.ts`, `controls.ts` |
| `src/world/` | World-Builder | Schreibtisch, Kugel, Dorf, Häuser, Innenräume, Terrain, Bäume, Stall, Materialien |
| `src/gameplay/` | Gameplay | Spieler, Kamera, Einflug, Schlitten, Schneebälle, Teich, Quests, Finale |
| `src/npc/` | NPC/Narrative | Figuren, Verhalten, `dialogs.ts` (alle Texte), Quest-Daten |
| `src/audio/` | Audio | Engine, Sequencer, Partituren (gemeinfrei), SFX-Synthese |
| `src/ui/` | UI/FX | Startscreen-UI, HUD, Menüs, Sprechblasen, CSS |
| `src/fx/` | UI/FX | Partikel, Post-Processing, Feuerwerk, Nordlicht, Glas-Effekte |
| `tests/` | QA | Playwright-Durchlauf, Messskripte |
| `public/` | jeweiliger Ersteller | Assets, **nur** mit Eintrag im Asset-Register |

World-Builder liefert Bauteile als reine Funktionen in `src/world/index.ts`: `buildDesk`, `buildGlobe`, `buildVillage`, `buildInteriors`,
`buildSanta`, `buildSleigh`, `buildCharacter`. Die Signaturen und Pflicht-Anker stehen dort als Kommentar (Vertrag).
Der Lead hat Graybox-Platzhalter vorgelegt, damit Engine und World parallel arbeiten. Audio: `createAudio()` in `src/audio/index.ts`.

**Vertragsergänzung (Lead, Log #021):** Bauteile dürfen ein optionales Feld `controls` zurückgeben:
- `buildInteriors().controls`: `setFire(on)`, `setTreeLights(on)`, `setActiveRoom(id | null)`
  - Anker: `npc:baker`, `stocking:livingroom`, `gramophone:livingroom`, `bench:workshop`, `npc:foreman`, `cinnamon:workshop`, `candle:chapel`, `npc:choir`
- `buildCharacter('snowman').controls.setNose(on)`
- `buildSleigh().anchors`: `trail:0`–`trail:3` (lokal, mit `root.localToWorld` umrechnen), `seat`

Ersetzt die Graybox-Props der Engine (`gameplay/houses.ts`), umgesetzt in Auftrag 022.

**Anker-Klärung (Lead #028):** `npc:foreman`, `npc:choir` = **Außen**-Anker (vor Werkstatt bzw. Kapelle); `npc:baker`, `cinnamon:workshop` = **Innen**-Anker.
**Zuständigkeiten (Lead #028):** Fußspuren = `gameplay/footprints.ts`; Taste Q (Eingabe, Sperrzeit, Kamerawackeln, Ton) = `gameplay/village-actions.ts`, FX zeigt nur den Wirbel auf `shake`.
**Budget-Regel:** Am Schreibtisch (Miniatur) sind Figuren (`character:*`) und `sleigh` ausgeblendet; die Einblendung beim Einflug steuert `app.ts`.
`Built = { root: Object3D, colliders: ColliderSpec[], anchors: Record<string, Vector3>, update?(dt, t) }`.
So kann der Graybox-Platzhalter später ohne Änderung am Gameplay ersetzt werden.

## 6. Leistung (T4, T5)
- Ziel: weniger als 300 Draw Calls. Instancing für Schnee, Bäume, Zäune, Laternen und Geschenke. Pro Haus möglichst 1–3 Meshes (Geometrie zusammenführen).
- Höchstens 4 dynamische Punktlichter gleichzeitig. Leuchtende Fenster sind `emissive`, keine Lichter.
- Licht-Sets pro Zustand: Schreibtisch (Kerze, Lampe) oder Dorf (Mond, Laternen, Baum).
- Schatten: nur eine Shadow-Map (Hoch: 2048, Mittel: 1024, Niedrig: aus).
- Qualität (`ctx.quality.level`): `low` / `medium` / `high` → Pixel-Ratio (1 / 1,5 / 2, gedeckelt), Schatten, Partikelzahl, Bloom, Transmission-Auflösung.

## 7. Testbarkeit (Pflicht für alle)
`window.__SHIPIT__` (nur im Debug-Modus `?debug` und im Test) bietet:
- `state()`, `go(state)`, `info()` (`renderer.info`, FPS)
- `teleport(x, z)`, `interactNearest()`, `skipFlyin()`
- `flags`, `events`-Log

Jedes Feature muss über diese Hooks per Playwright erreichbar sein. `?debug` zeigt außerdem ein FPS-/Draw-Call-Panel.

## 8. Feature-Flags (`src/config/features.ts`)
Jedes SHOULD/COULD-Feature hängt an einem Flag. Zum Freeze wird Unfertiges per Flag abgeschaltet, nicht gelöscht.
