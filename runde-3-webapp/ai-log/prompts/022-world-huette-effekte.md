# 022 · Phase G: Hütten-Bühne und Echtzeit-Animationen (Kamin, Ofen, Baum, Staub) – 14.12.2026 02:00 CET
Empfänger: schneekugel-world · Worktree `_wt/r3-world-huette` (neu, von main `83f07cb`), Branch `r3/world/huette` · Log `01-world.md`
Abnahme: H1 (Bühne), H2, T2, T4

## Wunsch (wörtlich, N64)
> lass uns im hintergrund eine altmodische berghütten flayr gemütlicher kamin in der ecke, einen alten holzbackofen … viele kleine animationen im kamin und ofen. und einen schönen weihnachtsbaum …

## Ziel
`src/huette/**` (`init()`) baut die Ebene `#huette` (z -1, `pointer-events:none`) laut `docs/ARCHITEKTUR.md`, Abschnitt Phase G.
1. **Bühne:** Bild `public/bilder/huette/<quer|hoch>/szene.webp` (kommt parallel von realismus in 019; bis dahin ein Platzhalterbild, das du **lokal** aus einem vorhandenen Rezeptfoto bzw. Verlauf erzeugst und **nicht** committest; Ladefehler ohne Konsolenfehler abfangen), `object-fit: cover`, Formatwahl nach Seitenverhältnis (quer ab Breite/Höhe ≥ 1). Anker aus `anker.json` (Format siehe 019-Briefing; Fallback-Anker im Code für die Platzhalterphase) auf Bildschirmkoordinaten umrechnen (cover-Ausschnitt beachten), Ergebnis als `window.__R3__.huette.anker()` und CSS-Variablen `--buch-x/--buch-y/--buch-b/--flucht-y` auf `:root` (engine legt das Buch danach).
2. **Animationen (H2, mindestens 10), Echtzeit, ein gemeinsamer Canvas bzw. WebGL-Layer:**
   - Kamin: Flammen (Shader: Rauschen + Farbverlauf, additive Mischung über dem gemalten Feuer), Glut pulsiert, **Funken** steigen, gelegentliches Knacken (Ereignis → `spiele('knistern')` gibt es nicht; nur optisch, Ton macht audio), Rauch bzw. Hitzeflimmern über dem Feuer
   - **Lichtflackern:** Ein warmer Lichtschein vom Kamin moduliert die Helligkeit von Wand, Tisch und Buch (Overlay `mix-blend-mode: soft-light` bzw. `overlay` mit flackernder Deckkraft, auch auf `#app` als dezentes Overlay)
   - Holzbackofen: Glut hinter der Tür glimmt, Hitzeflimmern über der Tür, gelegentlich Dampf bzw. Rauch am Abzug
   - Baum: Kerzen bzw. Lichter an `baumlichter` funkeln (Glanzpunkte mit Lichthof), Lametta glitzert (wandernde Glanzlichter), Schmuck pendelt minimal (nur angedeutet per Glanz)
   - Fenster: leichtes Schneetreiben hinter der Scheibe (eigene kleine Partikelschicht im Fensterrechteck)
   - Tisch: Mehlstaub tanzt im Lichtkegel (`mehl_licht`), langsam, wenige Partikel
   - Ganz leichte Parallaxe der Szene zu Maus bzw. Gyroskop (≤ 8 px)
   - Three.js 0.187 ist installiert und darf für Feuer und Partikel genutzt werden. Ein Canvas-2D ist auch ok, wenn die Leistung reicht. Keine geteilten Materialien mit anderen Modulen (R-Kein-Teilen).
3. **Leistung:** Desktop 60 FPS, Handy ≥ 30 FPS (Qualitätsstufe automatisch: Partikelzahl, Auflösung des Effekt-Canvas 0,5–1×). Verborgener Tab → Pause. `prefers-reduced-motion` bzw. `html[data-ruhe]` (Schalter von fx) → Standbild mit leichtem Glühen, keine Bewegung. Messung `renderer.info` bzw. Frame-Zeit im Test.
4. `window.__R3__.huette = { anker(), stufe, fps() }`.

## Abnahme
GPU-Bilder bzw. ein kurzes Video (5 s, `page.video` bzw. 10 Einzelbilder) auf Desktop und Handy, Bildprüfung: „Sind Kaminfeuer, Funken, Ofenglut, Baumlichter, Mehlstaub und Lichtflackern sichtbar und wirken sie natürlich, nicht kitschig?“. Wörtlich berichten. `tests/huette.mjs`: Anker auf Bildschirm plausibel (innerhalb Viewport), FPS-Messung über 3 s (GPU), Pause bei `visibilitychange`, reduced-motion → keine rAF-Schleife, 0 Konsolenfehler.

## Besitz
`src/huette/**`, `src/styles/huette.css`, `tests/huette.mjs`. NICHT `public/bilder/huette/**` (realismus 019), `src/book` (engine 021).

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `world-huette`. Skill `shipit-testlauf`: FPS-Messung exklusiv unter der Sperre.
