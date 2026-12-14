# 036 · Kaminfeuer wie in der Schneekugel-Stube (R1) – nicht stilisiert (H1, H2) – 14.12.2026 04:35 CET
Empfänger: schneekugel-world · Worktree `_wt/r3-world-feuer` (neu, von main `215857a`), Branch `r3/world/feuer` · Log `01-world.md`
Abnahme: H1, H2, T4

## Auftraggeber (N66, wörtlich)
> das mit dem feuer ist nicht schln das sieht man das es overlay ist, da war die technik des zimmer der shcneekugel viel schöner

## Befund (Lead-Rundgang 5 nach 030b, GPU, wörtlich)
„Kaminfeuer: Wirkt wie ein stilisiertes Overlay bzw. einfacher Partikeleffekt, beleuchtet aber zumindest den Kaminrand und den vorderen Tischbereich sichtbar.“ Desktop gesamt 6/10, „übergroße Eier, flache Ofenfront“.

## Ziel
1. **Direkter Vergleich R1 ↔ R3:** Nimm zuerst ein GPU-Bild der R1-Kaminstube auf (`runde-1-diorama`, `npm run build` bzw. vorhandenes `dist`, eigener Port, Start im Hüttenzustand; Kamin nah) und ein gleich großes Bild deines Kamins. Lass beide mit `analyze_image` vergleichen: „Was macht das Feuer links glaubwürdiger als rechts? Konkret: Form, Farbe, Bewegung, Licht, Glut, Rauch“. Antwort wörtlich ins Log.
2. **Angleichen an R1:** genau das übernehmen, was der Vergleich nennt. Typisch sind Flammen-Shader mit mehreren Zungen (R1 `fire.ts` 1:1, Skalierung an deinen Kamin anpassen), additive bzw. Normal-Mischung wie in R1, Tonemapping wie in R1, Glut-Leuchten unten, **flackerndes Licht mit Schatten** auf Kaminwand und Boden, leichter Rauch nach oben in den Abzug. Kein Partikel-Look.
3. Nebenbefunde: **Eier** auf dem Tisch auf realistische Größe (≈ 5,5–6 cm), **Ofenfront** mit Tiefe (Bogen, Tür mit Rahmen, Glut sichtbar durch den Spalt).
4. Leistung bleibt Desktop 60 und Handy ≥ 30 FPS; Calls ≤ 80.

## Abnahme (R019)
Verblindeter A/B Kaminausschnitt **3D-vorher (`215857a`) vs. nachher**, Desktop und Handy, Frage: „Wo brennt das Feuer echter und beleuchtet den Raum glaubwürdiger?“, 2/2. Dazu das R1↔R3-Vergleichsbild vorher und nachher. `tests/huette.mjs` grün.

## Besitz
`src/huette/**`, `src/styles/huette.css`, `public/textures/huette/**`, `tests/huette.mjs`.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `world-feuer`.
