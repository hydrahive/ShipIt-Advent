# 033 · Buch liegt wirklich auf dem Tisch, Ränder alt, Bedienung im Buchstil (G) – 14.12.2026 03:40 CET
Empfänger: schneekugel-engine · Worktree `_wt/r3-engine-liegt` (neu, von main `e80ed91`), Branch `r3/engine/liegt` · Log `02-gameplay.md`
Abnahme: H3, B1, B2, T4, T6

## Auftraggeber (N64, wörtlich)
> auf dem tisch unser buch leichte perspektive aber dennoch gut lesbar und zum blättern. unser buch ist ein altes buch, mit leicht vegilbten seiten und kleksen … die ränder sind leite ausgefranzt und man sieht ihm das alter an.

## Befund Rundgang 4 (GPU, `_work/qa/r3-rundgang-4/` im Hauptcheckout, wörtlich gekürzt)
- Desktop 7/10: „Das Buch ist völlig flach (2D-Draufsicht), während Tisch … starke 3D-Perspektive haben … wirkt eher wie ein darübergelegtes UI-Fenster“; „**nicht ausgefranst** – Ränder, Bindung und Icons wirken sehr glatt und digital“; „knallgrüner ‚Ablauf starten‘-Button, … weißer ‚Näher‘-Button … stören die urige Kochbuch-Atmosphäre“; „auf S. 66 unten ein einsamer Pfeil (`↓` ohne Text)“.
- Handy 6,5/10: „Unter Schritt 1 klafft eine riesige leere Fläche, obwohl ganz unten ‚weiter unten ↓‘ steht“, „Worttrennungen (‚But-terwürfel‘)“, „Zettelstapel- und Näher-Tabs liegen unruhig auf der oberen Kartenkante“.

## Checkliste (je GPU-Bild Desktop, Tablet quer, Handy; Abnahme R019)
1. **Perspektive sichtbar:** Prüfe, ob die CSS-3D-Perspektive aus 021 überhaupt greift (gemessener `rotateX` im Rundgang? Vermutlich wird sie durch 032 oder ein `transform` überschrieben). Ziel Desktop/Tablet: erkennbar geneigt (8–12°), hinterer Buchrand schmaler, Seitenblock und Dicke unten sichtbar, weicher Schlagschatten auf dem Tisch, Bund gewölbt. Lesbarkeit ≥ 15 px effektiv bleibt (Test).
2. **Ränder wirklich alt:** ausgefranste bzw. leicht eingerissene Papierkanten, auf jedem Bildschirm sichtbar (SVG-Maske mit Turbulenz bzw. unregelmäßiger `clip-path`), abgegriffene, dunklere Ecken, 1–2 Eselsohren, sichtbare Kleckse (Fett, Kakao, Mehlfingerabdruck) **neben** dem Text. Der Rundgang muss „ausgefranst“ bestätigen.
3. **Bedienelemente im Buchstil:** „▶ Ablauf starten“ nicht knallgrün, sondern als **Stempel bzw. Etikett auf Papier** (Tinte rot oder grün, leicht schief). „Näher“ und „Zettelstapel“ als Papierzettel bzw. Lesezeichen-Ecke am Buch, nicht als weiße Knöpfe. Den Ablauf-Inhalt (`src/timer/ablauf.ts`) besitzt audio: Ändere nur die **Darstellung** in `src/styles/rezept.css`/`buch.css` über die Klassen. Wenn dafür eine Klasse fehlt, im Bericht melden.
4. **Leerfläche und Scrollen:** keine große Lücke unter Schritt 1 (Handy). Prüfe, warum (vermutlich Höhe von `.rz-ablauf` bzw. Spaltenlayout). „weiter unten ↓“ immer mit Text, nie ein einsamer Pfeil. Silbentrennung: `hyphens: manual` bzw. `auto` nur ab Spaltenbreite ≥ 22 ch; Zutatenliste ohne Trennung.

## Abnahme
Verblindeter A/B gegen `e80ed91` (Desktop Panettone-Doppelseite, Handy Zubereitung), Frage: „Welches Bild zeigt eher ein altes, benutztes Kochbuch, das wirklich auf dem Hüttentisch liegt, und ist dabei gut lesbar?“, 2/2. Zusätzlich die Checkliste 1–4 ✅ mit Bild. `tests/buch.mjs`, `tests/rezept.mjs` grün.

Hinweis: Die Hütte wird parallel zur echten 3D-Szene (world 030b). Die API bleibt gleich. Teste mit dem aktuellen main.

## Besitz
`src/book/**`, `src/styles/buch.css`, `src/rezept/**`, `src/styles/rezept.css`, `tests/buch.mjs`, `tests/rezept.mjs`.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `engine-liegt`.
