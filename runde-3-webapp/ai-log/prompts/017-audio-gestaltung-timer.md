# 017 · Gestaltungsrunde C: Eieruhren-Seite und Timer-Karten (M2) – 14.12.2026 01:30 CET
Empfänger: schneekugel-audio · Worktree `_wt/r3-audio-gestalt` (neu, von main `bf381af`), Branch `r3/audio/gestalt` · Log `04-audio.md`
Abnahme: Z1, K3, G2, T4

## Befund (Lead-Rundgang 2 GPU, `_work/qa/r3-rundgang-2/handy-timer.png`, `desktop-rezept_vanillekipferl_timer`-Doppelseite; analyze_image wörtlich gekürzt)
„Unten unter ‚Bratapfel‘ klafft viel leeres Beige“; „Eingabefelder … wirken wie nüchterne Standard-HTML-Inputs“; „‚Antippen startet die kürzere Zeit.‘ ist sehr klein; die Zahlen in den roten 5–30-Kreisen sitzen eng“; „Der rote Wecker wirkt wie ein Standard-Clipart“; Desktop: „Auf der Timer-Seite (‚Eieruhren‘, S. 5) bleibt die gesamte untere Seitenhälfte leer“.

## Checkliste (Abnahme = jeder Punkt ✅ mit GPU-Bild, R019)
1. **Eieruhren als Illustration:** Jede laufende bzw. bereite Uhr ist eine **gezeichnete Eieruhr bzw. Sanduhr** (SVG, Rot-Grün-Weiß-Schwarz, Tuschekontur wie die Elf-Bilder), deren Sand bzw. Zeiger mit dem Fortschritt läuft. Kein Standard-Wecker. Die Leer-Illustration `public/bilder/deko/leer-eieruhr.webp` (gemergt) ersetzt den Clipart-Wecker in der Leeransicht.
2. **Rezept-Timer-Seite** füllt die Seite sinnvoll: oben eine kleine **Zeitleiste des Rezepts** (Arbeit, Kühlen, Backen als Balken in Minuten, gesamt), darunter die Uhren in 2 Spalten (ab 700 px) bzw. kompakt. Unten ein Elfen-Zettel „Tipp: Stell alle Uhren auf einmal – ich pass auf!“ mit Knopf „Alle starten“, der nacheinander startet.
3. **„Meine Eieruhren“:** Schnellwahl-Kreise größer (≥ 52 px, Zahl mittig, Lebkuchen-Look), Hinweistexte ≥ 14 px, die Liste „Typische Backzeiten“ als Kärtchen mit Mini-Foto (`<id>-klein.webp` eines passenden Rezepts). Leere Fläche gefüllt, auch mit laufenden Uhren.
4. **Formularfelder:** Nutze die globalen Feldstile aus `basis.css` (fx stellt sie parallel in 016 um). Entferne eigene Inline- bzw. Rohstile, die das blockieren würden. Prüfe nach dem Rebase bzw. im Bericht.
5. **Timer-Leiste** (`#leiste`): Chips mit Mini-Sanduhr und Restzeit, gut lesbar. fx darf in 016 nur den Versatz von `#leiste` ändern. Sonst gehört die Leiste dir.

## Abnahme
Vorher/nachher-GPU-Paare (Handy: Meine Eieruhren leer und mit 3 Uhren, Rezept-Timer; Desktop: Doppelseite Timer|Geschichte) verblindet per `tests/tools/ab-paar.py` + `analyze_image`: „Welche Seite wirkt mehr wie eine liebevoll gestaltete Kochbuch-Seite und warum?“ Antworten wörtlich. Übernahme: Checkliste vollständig und ≥ 3 von 4 Paaren „nachher“. `tests/timer.mjs`, `tests/pwa.mjs` grün.

## Besitz
`src/timer/**`, `src/audio/**`, `tests/timer.mjs`. NICHT `basis.css` (fx), `src/book` (engine).

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `audio-gestalt`.
