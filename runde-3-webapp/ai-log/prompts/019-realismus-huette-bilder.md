# 019 · Phase G: Berghütten-Szene als Bild (quer und hoch) + Anker (G/M1) – 14.12.2026 01:40 CET
Empfänger: schneekugel-realismus · Worktree `_wt/r3-realismus-huette` (neu, von main `ee3e161`), Branch `r3/realismus/huette` · Log `01-world.md`
Abnahme: H1, H3 (Teil), G3

## Wunsch des Auftraggebers (wörtlich, N64)
> lass uns im hintergrund eine altmodische berghütten flayr gemütlicher kamin in der ecke, einen alten holzbackofen, vor uns ein grosser holzitsch als würden wir davor stehen, mehlverstaubte obderfläche, und alle möglichen kleingkeiten zum backen darauf verteilt, ni9cht zu voll.
> viele kleine animationen im kamin und ofen. und einen schönen weihnachtsbaum mit zuckerstanken lamette und handgemachtem christbaumschmuck.
> auf dem tisch unser buch leichte perspektive aber dennoch gut lesbar und zum blättern.

## Ziel
Die Bühne der App: ein **fotorealistisches, gemaltes Bild** der Hütte je Format. Die Animationen (Feuer, Glut, Lichter, Rauch, Staub) baut eine andere Rolle als Echtzeit-Effekte darüber. Dafür brauchst du saubere **Anker**. Das Buch legt das Kochbuch-Modul per CSS auf den Tisch, es ist **nicht** im Bild.

1. **Bilder** mit `generate_image` (Modell `google/gemini-3-pro-image-preview`; Vergleichsversuch `openai/gpt-5-image`, das bessere nehmen), `transparent: false`:
   - `public/bilder/huette/quer/szene.webp`: 16:9, erzeugen so groß wie möglich (mindestens 1920×1080, Ziel 2560×1440), Datei ≤ 450 KB.
   - `public/bilder/huette/hoch/szene.webp`: 9:19,5 bzw. 1080×2340, ≤ 350 KB. Gleicher Raum, gleiches Licht, enger geschnitten (Kamin und Baum oben, Tisch unten). Nimm das Querbild als `reference_image_path`.
   - **Bildinhalt:** Blick aus Stehhöhe auf einen großen, alten Holztisch im Vordergrund. Die untere Bildhälfte (hoch: untere 55 %) ist Tischplatte mit Mehlstaub. **Die Mitte der Tischplatte bleibt frei**, dort liegt später das aufgeschlagene Buch, etwa 60 % der Bildbreite (hoch: 90 %). Kleinigkeiten verteilt an den **Rändern** des Tisches, nicht zu voll (Nudelholz, Ausstechformen, 2–3 Eier, Keramikschüssel, Holzlöffel, Zimtstangen, Sternanis, Butter auf Papier, ein Tannenzweig, ein paar Plätzchen auf einem Gitter). Dahinter, leicht unscharf (Schärfentiefe): Berghütte aus altem Holz. **Kamin in der Ecke** (Stein, brennendes Feuer, Holzscheite), **alter Holzbackofen** bzw. gemauerter Ofen mit Gusstür, **Weihnachtsbaum** mit Zuckerstangen, Lametta und handgemachtem Schmuck (Strohsterne, Filz, Holz, Salzteig, rote Äpfel), keine Elektrolichter-Ketten, sondern kleine Kerzen bzw. warme Lichter. Ein kleines Fenster mit Schneetreiben und Nacht. Warmes Feuer- und Kerzenlicht, gemütlich, abends. **Keine Menschen, keine Schrift, keine Marken.**
   - Feuer im Kamin und Glut im Ofen sind im Bild zu sehen. Die Effekte verstärken das später. Achte darauf, dass Feuer, Ofentür, Baum und Fenster klar abgegrenzt sind (nicht vom Tisch verdeckt).
2. **Prüfung** je Bild mit `analyze_image`: Sind alle Elemente vorhanden (Kamin in der Ecke, Holzbackofen, Baum mit Zuckerstangen/Lametta/Handgemachtem, Tisch mit Mehl und Kleinigkeiten, freie Tischmitte)? Gibt es KI-Fehler (verbogene Perspektive, schwebende Dinge, Schrift)? Wirkt es fotorealistisch und gemütlich? **Höchstens 3 Versuche je Format**, dann das beste. Urteile wörtlich im Log.
3. **Anker** `public/bilder/huette/<format>/anker.json` (normiert 0–1 auf das Bild):
   ```json
   { "feuer": [x,y,w,h], "kamin_licht": [x,y], "ofen_glut": [x,y,w,h], "ofen_abzug": [x,y], "fenster": [x,y,w,h],
     "baum": [x,y,w,h], "baumlichter": [[x,y], …], "tisch_buch": { "mitte": [x,y], "breite": w, "flucht_y": y },
     "mehl_licht": [x,y,w,h] }
   ```
   Ermitteln mit `analyze_image` (Koordinaten erfragen) **und belegen**: Zeichne die Anker als farbige Rahmen bzw. Punkte auf eine Kopie (PIL) → `_work/qa/r3-huette/anker-<format>.png`. Prüfe sie mit `analyze_image` („Liegen die Rahmen genau auf Feuer, Ofenglut, Fenster, Baum?“) und korrigiere. `baumlichter`: 8–20 Punkte auf echten Lichtern bzw. Kerzen im Bild. `tisch_buch.flucht_y`: geschätzte Horizonthöhe für die CSS-Perspektive.
4. **Optional, wenn Zeit bleibt:** eine Ebene `quer/vorne.webp` (nur Tischkante bzw. Vordergrund-Dinge, transparent) für Parallaxe. Kein Muss.
5. Rohbilder aus `generated/` sofort nach `<worktree>/_work/assets/r3-huette/`. Jedes Bild registrieren (Prompt wörtlich, Modell). Reihenfolge: zuerst quer fertig mit Ankern committen, dann hoch.

## Besitz
`public/bilder/huette/**`, `ai-log/assets.jsonl` (über das Skript), `01-world.md`.

## Lieferung
Branch und Hashes; Bilder und Anker-Prüfbilder (Pfade); Urteile wörtlich; Dateigrößen; je Abnahme-ID H1, H3, G3 ✅/❌ mit Beleg.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `realismus-huette`.
