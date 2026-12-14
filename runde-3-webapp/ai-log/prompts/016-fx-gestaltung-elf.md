# 016 · Gestaltungsrunde B: Elfen-Werkstatt-Schnickschnack, Leisten, Plaketten (M2) – 14.12.2026 01:30 CET
Empfänger: schneekugel-fx · Worktree `_wt/r3-fx-gestalt` (neu, von main `bf381af`), Branch `r3/fx/gestalt` · Log `05-uifx.md`
Abnahme: G1, G2, T4, T6

## Auftraggeber (wörtlich, N63)
> … viel schnick schnak … als hätte ein elf die seite gebaut ;)

## Befund (Lead-Rundgang 2 GPU, `_work/qa/r3-rundgang-2/` im Hauptcheckout; analyze_image wörtlich gekürzt)
„Der ‚Elf‘ ist nur Deko-Beilage: Ein kleines Sticker-Männchen unten rechts … (das zudem mit dem Zahnrad kollidiert) … Es fehlen … gezeichnete Elfen-Helfer bei den Schritten/Timern“; „Technische Elemente wie `[L] Laktose`, Standard-Formularfelder …, System-Emojis statt einheitlicher Illustrationen“; „Lautsprecher-Icon überlagert die Lichterkette“.

## Checkliste (Abnahme = jeder Punkt ✅ mit GPU-Bild, R019)
1. **Elf und Zahnrad** kollidieren nicht. Das Zahnrad (Einstellungen) wird Teil der Elfen-Werkstatt, zum Beispiel ein kleines Werkzeugkästchen bzw. ein Schild neben dem Elfen mit Abstand ≥ 8 px. Kein Rand-Überstand.
2. **Elf lebt mehr:** Er erscheint auch **im Buch** als kleine Randfigur bzw. Stempel, wo es passt. Liefere eine CSS-Klasse bzw. Hilfsfunktion `elfRand(el, pose)` in `src/deko/`, die andere Module nutzen dürfen (Pose `winkt|backt|zeigt`, klein, am Seitenrand, `aria-hidden`). Dazu kleine **Elfen-Kritzeleien** als SVG-Satz (Sternchen, Herz, Pfeil, Schneeflocke, kleiner Mehlfleck, Kaffeering bzw. Kakaofleck als Fleck auf dem Papier), bereitgestellt als Klassen `.kritzel-stern` usw. **und** zufällig auf 1–2 Stellen jeder Buchseite (über `'route'` und `.buch-papier`, `pointer-events:none`, nie über Text: an den Rändern bzw. Ecken).
3. **Allergen- und Ernährungs-Plaketten einheitlich:** Statt Emoji- und `[L]`-Mischung ein **eigener SVG-Symbolsatz** im Stil der Elfen-Kritzeleien für alle 14 Allergene, 4 Unverträglichkeiten, vegan, vegetarisch und Diabetes (`src/deko/symbole.ts`: `symbol(name): SVGElement`, einfarbig `currentColor`, 20 px). Die Texte in `ALLERGEN_NAMEN`/`UNVERTRAEGLICH_NAMEN` (src/data, gehört npc) **nicht ändern**. Liefere eine Funktion `plakette(name, text)` und eine CSS-Klasse `.plakette`. Die Einbindung in Suche und Rezept macht der Lead nach dem Merge (melde die Stellen: `src/suche/karten.ts`, `src/rezept/zutaten.ts`, Funktion und Zeile).
4. **Formularfelder im Elfen-Stil** (in `basis.css` global für `input`, `select`, `textarea` auf Papier): Innenabstand, handgezeichneter Unterstrich bzw. Rahmen, Caveat-Platzhalter, Fokus deutlich. Wirkt auf Timer-, Backplan- und Suchfelder ohne deren Code zu ändern.
5. **Kopfleiste:** Lichterkette, Lautsprecher bzw. Timer-Leiste und „☰ Lesezeichen“ überlappen sich auf Handy und Desktop nicht (Lichterkette hängt höher bzw. die Leiste darunter; Rechteck-Test). `#leiste` gehört audio (`src/timer/timer.css`, `src/audio/ton.css`). Du darfst dort **nur** `top`-Versatz bzw. Abstand ändern und nennst es im Bericht.
6. **Hintergrund außerhalb des Buchs** (Desktop): Statt flachem Dunkelgrün eine Werkbank-Optik (dunkles Holz bzw. grüner Filz mit dezentem Muster aus Sternen und Ausstechformen in Schwarz-Grün) und am Rand verstreute Deko (Zuckerstange, Tannenzweig, Ausstecher) als CSS bzw. SVG. Dezent, Kontrast für Lesbarkeit unverändert.

## Abnahme
Vorher/nachher-GPU-Paare (Handy und Desktop: Suche mit Plaketten, Zutaten, Timer-Seite, Einband-Desktop) per `tests/tools/ab-paar.py` verblindet, `analyze_image`: „Welches Bild wirkt mehr, als hätte ein Weihnachtself die Seite gebaut – verspielt, handgemacht, hochwertig – und warum?“ Antworten wörtlich. Übernahme: Checkliste vollständig und ≥ 3 von 4 Paaren „nachher“. Höchstens 2 Versuche. `tests/deko.mjs` grün (inkl. Rechteck-Test Kopfleiste).

## Besitz
`src/deko/**`, `src/styles/deko.css`, `src/styles/basis.css`, `docs/STIL.md`, `tests/deko.mjs`; minimal `src/timer/timer.css` und `src/audio/ton.css` (nur Lage, siehe 5).

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `fx-gestalt`.
