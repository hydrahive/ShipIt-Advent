# 029 · Phase G: Rezeptfotos der 91 neuen Weltrezepte (4 Pakete) – 14.12.2026 02:35 CET
Empfänger: schneekugel-realismus · je Paket ein Auftrag, Worktree `_wt/r3-realismus-fotos` (Branch `r3/realismus/fotos`, für alle Pakete **derselbe** Branch, nacheinander) · Log `01-world.md`
Abnahme: W2, G3, T2

## Wunsch (wörtlich, N64)
> für jede sparte bitte zwichen 20-39 rezepte aus aller welt am besten mit markierung des herkunftslandes.

## Ziel
Für jede **neue** ID aus `docs/REZEPTLISTE.md` (alle ohne ✱) ein Foto `public/bilder/rezepte/<id>.webp` (1024×768, ≤ 120 KB) und `<id>-klein.webp` (400×300, ≤ 30 KB), **im Stil deiner 27 Fotos aus 004** (eins davon als `reference_image_path`, z. B. `public/bilder/rezepte/vanillekipferl.webp` für Gebäck, `ofen-rotkohl.webp` für Festessen, `kinderpunsch.webp` für Getränke). Rustikaler Hüttentisch, warmes Kerzen- bzw. Kaminlicht, passend zur neuen Berghütte.
- **Landestypisch richtig erkennbar** ist das Wichtigste: Panettone hoch und kuppelförmig mit Rosinen, Bûche de Noël als Baumstamm-Rolle, Bolo Rei als Kranz mit kandierten Früchten, Tamales in Maisblättern, Pierogi als Halbmond-Teigtaschen, Glögg mit Mandeln und Rosinen im Glas usw. Pro Bild auch das Geschirr bzw. Umfeld landestypisch andeuten (dezent).
- **Keine Flaggen, keine Schrift, keine Marken, keine Menschen bzw. Hände** (Lehre 019: jede Prüfung mit der Frage „Ist ein Mensch oder Körperteil zu sehen? JA/NEIN“).
- **Prüfung je Bild** mit `analyze_image`: „Ist das eindeutig <Gericht> aus <Land>? Was stimmt nicht?“ plus Mensch-Frage. Höchstens 2 Versuche, dann das bessere; schwache Fälle in der Tabelle markieren.
- Rohbilder aus `generated/` sofort nach `<worktree>/_work/assets/r3-fotos/`. Jedes Bild registrieren (Prompt wörtlich).

## Pakete (je ein Auftrag, ≈ 23 Bilder, Commit nach je 5)
- **A:** Plätzchen 17–28 (12) + Kuchen 4–14 (11)
- **B:** Kuchen 15–24 (10) + Süßes 2–14 (13)
- **C:** Süßes 15–22 (8) + Festessen 6–20 (15)
- **D:** Festessen 21–24 (4) + Getränke 3–20 (18)

## Besitz
`public/bilder/rezepte/<neue-id>*.webp`, `ai-log/assets.jsonl` (über das Skript), `01-world.md`.

## Lieferung je Paket
Branch und Hashes, Kontaktbogen `_work/qa/r3-fotos/kontakt-<paket>.webp`, Tabelle ID/KB/Urteil (kurz, wörtlich)/Versuche/Mensch-Frage, fehlende IDs.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `realismus-fotos`.
