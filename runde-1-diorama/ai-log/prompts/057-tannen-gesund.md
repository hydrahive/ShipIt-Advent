# Auftrag 057 → schneekugel-world · Tannen im Dorf und Wald sehen abgestorben aus

Abnahme: K11 K1

**Nutzermeldung (wörtlich, N20):** „was mir noch aufgefallen ist die büme sehen abgestorben aus wie nach saurem regen, ausser der weihnachtsbaum ist gut aussehend“

**Lead-Befund (Code, nicht geraten):** Alle Bäume kommen aus `src/world/spruce.ts`. Der Weihnachtsbaum nutzt `hero = true`: 11 Etagen, 13 Zweige pro Etage, breit (Dorfbaum Breite 4,55). Die übrigen Bäume nutzen `hero = false`:
- Wald `village.ts:253`: `spruce(6.2, 1.95)`, 8 Etagen, 10 → 5 Zweige
- Außenhaine `village.ts:234`: `spruce(6.7, 1.98, false, true, true)`, `distant`: **5 Etagen, 7 → 4 Zweige**
- Fensterblick der Hütte `cabin/window.ts:43`: ebenfalls `distant`
- Zweige („spray“) sind schmale, gefaltete Streifen (Breite 19–30 % der Länge). Bei wenigen Etagen sieht man durch die Krone auf den Stamm → **Gerippe**.
- Farben: Nadeln sehr dunkel (`0x184236`, `0x234d41`), die Schneeauflagen auf 4 von 5 Zweigen **grau-blau** (`0xaabdcf`, `0xc3d3df`). Im Schatten liest sich das als **graue, tote Nadeln**. Auf schlanken Kronen (Breite/Höhe ca. 0,3) bleibt kaum Grün übrig.

**goal:** Wald-, Hain- und Fenstertannen wirken auf den festen Kameras **gesund, dicht und grün mit Schnee**. Kein Durchblick auf den Stamm in der oberen Kronenhälfte, Grünanteil der Krone deutlich größer als der Grauanteil. Der Weihnachtsbaum (`hero`) bleibt **unverändert**. Draw Calls auf den r9-Kameras nicht höher, Mittel-FPS höchstens −2 ms.

**Ansätze (selbst wählen, mit Messung belegen):**
1. **Dichte:** Für `hero = false` und `distant` mehr Etagen bzw. Zweige, breitere Sprays (Breite ca. 35–50 % der Länge) und ein zusätzlicher innerer Füllkegel (dunkelgrün, geschlossen) als „Kronenkern“. So wirkt die Krone auch auf Distanz dicht. Die Geometrie ist instanziert (`stamp`), Dreiecke kosten kaum Draw Calls, Dreiecksbudget aber im Auge behalten.
2. **Farbe:** Nadelgrün lebendiger und heller variieren (Fichte bzw. Tanne 0x2f5a3c … 0x4a7650, mit Variation pro Zweig). Schnee **weiß** mit leichtem Blaustich nur auf der Oberseite (0xe8eef5 / 0xdde6f0) und auf **weniger** Zweigen (etwa 40–55 % statt 80 %), damit Grün dominiert.
3. **Silhouette:** Breite/Höhe der Waldtannen auf ca. 0,38–0,45 (`village.ts:234/253`), Spitze klar und durchgehend.
4. Kein Alpha-Cutout und keine neuen Texturen nötig. Wenn doch eine Nadel-Normal, dann selbst erzeugt und eingetragen in `ai-log/assets.jsonl`.

**Nachweis:**
- Vorher/Nachher mit `node tests/tools/r9-shots.mjs` (Dorfkameras, Wald im Bild) nach `_work/tannen/`, dazu eine Nahaufnahme eines Waldbaums
- PIL: Grün- und Grauanteil der Kronenpixel vorher/nachher
- Paarvergleich A|B mit Gegenprobe (Skill `realismus-bewertung`), Frage: „Welche Bäume sehen gesünder bzw. lebendiger aus?“
- Draw Calls und `node tests/tools/fps-gpu.mjs` (ohne Flag, 0 LINKFAIL), Suiten e2e, fx, sleigh, gameplay-m2 grün
- **Lastregel:** Die Maschine ist gerade ausgelastet (loadavg ca. 15). Tests erst bei < 12, FPS-Messung bei < 8 laufen lassen. Bis dahin Code und Screenshots.

**Regeln:**
- Branch `r1/world/tannen-gesund` (Worktree `_wt/r1-world-tannen-gesund`, von main)
- Deine Dateien: `src/world/spruce.ts`, in `village.ts` nur die Baum-Aufrufe
- Kamin, Hütten-Material und Licht nicht anfassen, `window.ts` nur, wenn die Signatur sich ändert
- Commit je Schritt, Trailer `Agent: schneekugel-world / World`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/01-world.md`
- Eigene Server per PID beenden, **Testserver auf Port 18104 nicht anfassen**. Nicht mergen, nicht pushen.

**deliverable:**
- Ursache in eigenen Worten
- Commits
- Vorher/Nachher-Bilder
- Grün- und Grauanteil
- Paarvergleich wörtlich
- Draw Calls und FPS
- Testausgaben
