# 036b · Feuer: Desktop-Überstrahlung, Kacheln, Glutraster (H1, H2) – 14.12.2026 05:40 CET
Empfänger: schneekugel-world · **weiter auf** `_wt/r3-world-feuer`, Branch `r3/world/feuer` (HEAD `e813731`), vorher `git merge main` (main hat 035 Schnee draußen + Lead-Fix `307619a`: `szene.ts` Schneeflocken `flocken.visible` je nach `html[data-schnee-aus]` – bei Konflikt beide Seiten behalten) · Log `01-world.md`
Abnahme: H1, H2, T4

## Stand (dein Bericht 036, danke – sauber dokumentiert)
A/B 1/2: Handy gewonnen, **Desktop verloren**, wörtlich: „In A [= nachher] ist die Flamme überstrahlt und beleuchtet die Umgebung kaum, wirkt flach.“
R1↔R3 nachher, wörtlich: „rechts kantige, kachelartige Segmente und harte Abrisse“ · „fast nur grellweiß/gelb mit Banding“ · „überbelichteter Kern und ein unmotiviert heller Fleck im Hintergrund“ · „homogenes, musterhaftes Punkteraster ohne Tiefe“ · „Rauch: keiner sichtbar“.
Eier 58 mm, Ofentür und 60 FPS sind gut.

## Ziel
1. **Desktop-Überstrahlung:** Ursache finden (Flammengröße in Pixeln → Bloom-Schwelle/Stärke, Tonemapping-Exposure, additive Überlagerung der 4 Zungen?). Der Kern darf hell sein, aber Farbverlauf weiß → gelb → orange → dunkelrot an den Spitzen muss sichtbar bleiben (wie R1: Normal-Mischung, `toneMapped` wie dort).
2. **Kacheln/Banding:** Flammen-Shader mit weicher Kante (Noise mit mehreren Oktaven, `smoothstep` statt harter Schwelle), Dithering gegen Banding; keine harten Abrisse.
3. **Glut:** kein Punkteraster – unregelmäßige Glutstücke (wenige Meshes oder Textur mit Noise), unterschiedlich hell, pulsierend.
4. **Licht:** Feuerlicht soll die Kaminwand, den Boden davor und die Tischkante sichtbar warm treffen. Den „unmotiviert hellen Fleck im Hintergrund“ finden und entfernen.
5. **Rauch:** dünne, dunkle, langsam steigende Schwaden in den Abzug (2–3 weiche Billboards), kaum sichtbar.
6. 60 FPS Desktop, ≥ 30 Handy, Calls ≤ 80.

## Abnahme (R019)
Verblindeter A/B Kaminausschnitt **`main` (vor 036) vs. nachher**, Desktop **und** Handy, 2/2. Dazu R1↔R3-Bildkritik nachher wörtlich (Ziel: kein „kachelartig“, „grellweiß“, „Punkteraster“). `tests/huette.mjs` grün. Gelingt 2/2 nicht: bestes Teilergebnis committen und den konkreten Restmangel melden – nicht endlos iterieren (Freeze Mi 12:00).

## Besitz
`src/huette/**`, `src/styles/huette.css`, `public/textures/huette/**`, `tests/huette.mjs`.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `world-feuer`.
