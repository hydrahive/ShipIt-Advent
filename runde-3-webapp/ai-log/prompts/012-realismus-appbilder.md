# 012 · App-Icons, Vorschaubild, Inhalts-Illustrationen (M2) – 14.12.2026 00:55 CET
Empfänger: schneekugel-realismus · Worktree `_wt/r3-realismus-app` (neu, von main `f41bcd7`), Branch `r3/realismus/app` · Log `01-world.md`
Abnahme: G3, T5 (Icons), A3 (Vorschaubild)

## Ziel
Alle Bilder per `generate_image`, Stil wie deine Rezeptfotos bzw. `docs/STIL.md` (Abschnitt „Bildstil“, jetzt auf main). Prüfung mit `analyze_image`, höchstens 2 Versuche je Bild, jedes Bild registrieren (Prompt wörtlich).
1. **App-Icon** (PWA, Auftrag 011 trägt die Pfade ein): Motiv ein rotes Kochbuch mit grüner Schleife und einem Plätzchen-Stern, flach und gut erkennbar auf 48 px, **ohne Text**. Dateien `public/bilder/app/icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (Motiv in der inneren 80-%-Sicherheitszone, Hintergrund vollflächig Dunkelgrün `#0f3d22`), dazu `public/favicon.svg` oder `favicon.png` 64 px. Prüfen: auf 48 px herunterskaliert noch erkennbar?
2. **Vorschaubild für Teilen** `public/bilder/app/vorschau.jpg` 1200×630 (≤ 200 KB): aufgeschlagenes Weihnachtskochbuch auf Holztisch mit Plätzchen, Lichterkette, ohne Schrift. Der Lead setzt die Meta-Tags.
3. **Kapitel-Illustrationen** für das Inhaltsverzeichnis und leere Seiten (transparent, Aquarell-/Gouache-Stil passend zum Elf, je ≤ 40 KB, 400 px): `public/bilder/deko/kapitel-plaetzchen.webp`, `kapitel-kuchen.webp`, `kapitel-festessen.webp`, `kapitel-getraenke.webp`, `leer-korb.webp` (leerer Weidenkorb mit Tannenzweig), `leer-eieruhr.webp` (Sanduhr bzw. Küchenuhr). Andere Rollen binden sie später ein. Im Bericht die Pfade nennen.

## Besitz
`public/bilder/app/**`, `public/favicon.*`, `public/bilder/deko/kapitel-*.webp`, `public/bilder/deko/leer-*.webp`, `ai-log/assets.jsonl` (nur über das Skript), `01-world.md`.

## Lieferung
Branch und Hashes, Kontaktbogen `_work/qa/r3-app/kontakt.webp`, Icon auf 48 px als Prüfbild, Tabelle Datei/KB/Prüfurteil/Versuche.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `realismus-app`.
