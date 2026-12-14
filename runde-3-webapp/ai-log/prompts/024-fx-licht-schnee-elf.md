# 024 · Phase G: Fotorealistische Lichterkette, Schnee mit Böen und Liegenbleiben, lebendiger Elf – 14.12.2026 02:00 CET
Empfänger: schneekugel-fx · Worktree `_wt/r3-fx-licht` (neu, von main `83f07cb`), Branch `r3/fx/licht` · Log `05-uifx.md`
Abnahme: L1, S1, E4, T6, T4

## Wunsch (wörtlich, N64)
> die obere beleuchtung bitte leicht grösser und vor allem effektvolller und fotorealistischer, genauso wie den schnee der geht viel schöner und effektvoller, villeicht mit böehen und wehen auch ein liegenbleiben wäre schön.
> der niedliche elf unten rechts könnte schönder animiert sein eventuell 3d ?

## Ziel
1. **Lichterkette (L1):** größer (Birnen ca. 1,4×), **fotorealistisch**: Glaskolben mit Verlauf, Glanzlicht, sichtbarem Glühfaden, Sockel aus Messing, durchhängendes, gedrehtes Kabel. **Lichthof bzw. Bloom** um jede Birne (mehrlagiger radialer Verlauf, additive Mischung), farbiger Lichtschein, der nach unten auf Szene und Buch fällt (große, weiche Lichtflecken mit `mix-blend-mode: screen` bzw. `soft-light` und niedriger Deckkraft). Sanftes Schwingen im Luftzug (Pendel, phasenverschoben), gelegentliches Flackern einzelner Birnen, Farbwechsel-Muster langsam. Canvas bzw. WebGL erlaubt (eigener Canvas in `#deko`, kein geteiltes Material). Kopfleisten-Test (keine Überlappung mit Leiste bzw. Lesezeichen) muss grün bleiben.
2. **Schnee (S1):** Partikel in 3 Tiefenschichten (klein und unscharf hinten, groß und scharf vorne, Bokeh-Flocken ganz vorne selten), **Böen** (Windfeld mit Rauschen, Böen alle 6–15 s: Richtungswechsel, Wirbel bzw. Verwehungen, Flocken taumeln). **Liegenbleiben:** Schnee sammelt sich auf Oberkanten: Buch (oberer Rand von `.buch` bzw. `.buch-papier` und Einband), Zettel-Reiter, Lichterkabel und, wenn vorhanden, Fensterbank (`window.__R3__.huette.anker().fenster`). Als wachsende weiße Schneehaube mit weicher Kante (Höhenprofil je Oberkante, Canvas). **Taut** langsam (Wärme des Kamins: rechts bzw. links, je nach Anker, schneller), Haube max. ca. 10 px. Bei Böen wird etwas Schnee abgeweht (Partikel lösen sich). Abschaltbar (bestehender Schalter), ≤ 2 ms je Frame (Messung im Test), Handy reduzierte Stufe.
3. **Elf (E4), 2,5D-Gliederpuppe:** Aus den bestehenden Elf-Bildern bzw. neu erzeugten Einzelteilen (`generate_image`, transparent: Körper, Kopf, linker Arm, rechter Arm mit Teigrolle, Mütze mit Glöckchen; gleiche Figur, gleicher Stil) eine animierte Figur: **atmet** (Körper skaliert minimal), **blinzelt** (Augenlid-Ebene oder kurze Bildwechsel), **Kopf folgt Finger bzw. Maus** (Drehung ±8°, Parallaxe der Ebenen), **Mütze mit Glöckchen schwingt** mit Federphysik bei Bewegung, **winkt** beim Antippen, **freut sich** (Hüpfer) bei `backkorb`/`timer:fertig`, **backt** (Arm mit Teigrolle) gelegentlich. Licht vom Kamin (warmer Rand rechts bzw. links nach Anker, flackert mit) und weicher Schatten unter ihm. **3D-Versuch optional:** Nur wenn danach noch Zeit ist, ein `image_to_3d`-Versuch; übernommen wird nur, wenn er den verblindeten A/B gegen die 2,5D-Fassung gewinnt. Keine Status-Abfrageschleifen mit `image_to_3d_status` (Lehre #037: höchstens 5 Abfragen, dann Ergebnisordner prüfen).
4. Werkbank-Hintergrund aus 016: Wenn `#huette` existiert, ausblenden (die Hütte ersetzt ihn), sonst als Fallback behalten.

## Abnahme
GPU-Bilder bzw. 10-Bilder-Sequenz (Böe, liegender Schnee nach 60 s Zeitraffer, Lichterkette nah). Verblindeter A/B gegen `83f07cb` für Lichterkette, Schnee und Elf, Frage: „Welches wirkt fotorealistischer bzw. lebendiger und hochwertiger?“, ≥ 2 von 3 „nachher“. `tests/deko.mjs` erweitert (Frame-Zeit Schnee ≤ 2 ms, Haube wächst und taut, Elf reagiert auf Ereignis, reduced-motion → keine Bewegung) und grün.

## Besitz
`src/deko/**`, `src/styles/deko.css`, `src/styles/basis.css`, `public/bilder/figuren/elf-*.webp` (neue Teile), `tests/deko.mjs`. NICHT `src/huette` (world 022), `src/book` (engine 021).

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `fx-licht`.
