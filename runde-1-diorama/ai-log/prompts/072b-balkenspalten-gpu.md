# Auftrag 072b → schneekugel-realismus · F2 erneut: Spalten auf echter GPU (N33, N34)
Abnahme: K2 W1

**Nutzermeldungen (wörtlich):**
- N33: „wir haben auch überall in den wänden kleine spalten zwichen den balken in denen man nach aussen schauen kann ich denke das sind so 5 pixel spalten also minimal.“
- N34 nach Merge deiner Lehmhülle `460093b`: „nun sind die spalten  noch grösser“

**Stand:** `460093b` ist mit `be739d5` zurückgenommen (main = Stand vor F2). Dein Branch-Inhalt liegt in der Historie (`4d86933`).

**Befund Lead:**
- Deine Messung (`_work/balkenspalten/shots.mjs:5`) lief mit `--use-angle=swiftshader`. Der Nutzer spielt auf echter GPU (NVIDIA, Vulkan, Testseite bzw. GitHub Pages).
- Auf SwiftShader fehlen ggf. Effekte, die auf GPU die Spalten erzeugen.
- Vermutungen, bitte prüfen, nicht übernehmen:
  1. Licht- bzw. Schattenlecks: helle Linien durch Shadow-Map-Bias bzw. peter-panning an Balkenkontakten
  2. Post-Effekte (Bloom, SSAO bzw. GTAO, Filmlook-Schärfe) machen Fugen auf GPU hell bzw. größer
  3. Z-Fighting oder Tiefenpräzision zwischen Bohlen und Hülle (near/far)
  4. Die Lehmfarbe 0x554435 im Licht der Hütte wirkt heller als die Bohlenschatten, sodass die Fugen „größer“ aussehen
  5. Fensterwelt bzw. Himmel durch echte Lücken, die bei SwiftShader-Auflösung nicht auffielen
  6. MSAA bzw. Pixelratio-Unterschiede

**Ziel:**
1. Auf **echter GPU** (Vulkan, wie Lead #123: `_work/lead-tests/123-maus/flug.mjs` zeigt den GPU-Start) Bilder vom main-Stand (= ohne Hülle) und mit `4d86933` an denselben 6 Wandstellen plus Sitzplatz-Totale in 1920×1080, devicePixelRatio 1 und 2.
2. Die „Spalten“ sichtbar machen (Ausschnitt-Vergrößerung) und Ursache mit Datei:Zeile benennen: Was genau ist in der Fuge zu sehen (Himmel, Fensterwelt, Licht, Lehm)?
3. Fix an der Quelle; Gegenprobe auf GPU vorher/nachher mit Ausschnitt-Vergrößerung und PIL-Messung (helle Pixel in den Fugen), plus Einzelbewertung gpt-5 der Vergrößerung („are there visible gaps between logs?“).
4. cabin und e2e grün, Hütte ≤ 240 Draw Calls.

**Gemeinsame Regeln:** Neuer Branch `r1/realismus/balkenspalten2` von main (be739d5 oder neuer). Tests über `bash tests/tools/mit-sperre.sh` (GPU-Läufe exklusiv), Vordergrund. Port 18104 nicht anfassen. Commit-Format laut `.gitmessage`, nicht mergen, nicht pushen. Eigenes Log ergänzen. Keine Paarvergleiche.
