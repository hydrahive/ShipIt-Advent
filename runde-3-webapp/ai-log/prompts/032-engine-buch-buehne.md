# 032 · Buch und Bühne: Hütte sichtbar lassen, Elf nur einmal, Bedienung ins Buch (G) – 14.12.2026 03:10 CET
Empfänger: schneekugel-engine · Worktree `_wt/r3-engine-buehne` (neu, von main `b40cb9b`), Branch `r3/engine/buehne` · Log `02-gameplay.md`
Abnahme: H3, B2, K2, T4, T6

## Befund (Lead-Rundgang 3, GPU, `_work/qa/r3-rundgang-3/desktop-inhalt.png`, analyze_image wörtlich gekürzt; Stand vor 021 – mit 021 neu prüfen)
- „Das Buch füllt rund 75–80 % der Fläche aus. Von der Hütte sieht man nur einen schmalen Streifen am oberen Rand“
- „Der Wichtel taucht dreimal auf (klein auf Seite 1, klein auf Seite 2, groß unten rechts)“
- „‚Zurück‘, ‚Teilen‘, ‚Weiter‘, der Lautsprecher (oben) und das Zahnrad (unten rechts) schweben direkt auf der Tisch-/Hüttenebene statt im Buch-Interface“
- „Auf beiden Seiten steht unten ‚weiter unten ↓‘ … gleichzeitig Seitenzahlen, ‚Zurück/Weiter‘-Buttons“

## Ziel (Checkliste, je GPU-Bild Desktop 1440×900, Tablet quer 1180×820, Handy 390×844 nach deinen Änderungen aus 021)
1. **Hütte sichtbar (Desktop/Tablet quer):** Das Buch nimmt höchstens ca. 58 % der Bildschirmbreite und 70 % der Höhe ein und liegt im unteren Teil auf dem Tisch. Oben bleiben Kamin, Ofen und Baum sichtbar (mindestens das obere Drittel). Lesbarkeit weiter ≥ 15 px effektiv (`tests/rezept.mjs`-Messung). Wenn beides kollidiert: Schrift in den Seiten minimal kleiner geht nicht unter 15 px, dafür lieber eine **Leseansicht**: Doppelklick bzw. Knopf „🔍 näher“ zoomt das Buch weich heran (Kamerafahrt-Gefühl), zweiter Klick zurück. Handy: Lesbarkeit geht vor, die Hütte ist dort Kopfbild (oberes Viertel).
2. **Elf nur einmal sichtbar:** Die Randfiguren `elfRand()` auf den Buchseiten **entfallen**, weil der große Elf von fx genügt. Kritzeleien bleiben. Die Aufrufe von `elfRand` stehen in deinem Code (`src/book`/`src/rezept`). `src/deko` nicht anfassen; wenn der Aufruf von dort kommt, im Bericht melden.
3. **Bedienung gehört zum Buch:** „‹ Zurück | Teilen | Weiter ›“ als Lesebändchen- bzw. Papierschild **am Buchrand** (unten am Buchblock), nicht frei auf dem Tisch. „weiter unten ↓“ nur auf der Seite mit Überlauf, nicht auf beiden.
4. Die Zettel-Reiter dürfen nicht über Baum bzw. Kamin „schweben“, sie stecken sichtbar im Buchblock (Schatten, Ansatz im Papier).

## Abnahme
Verblindeter A/B Desktop und Handy gegen `b40cb9b`, Frage: „In welchem Bild liegt das Kochbuch glaubwürdiger auf dem Hüttentisch, und man sieht dennoch genug von der gemütlichen Hütte?“, 2/2. `tests/buch.mjs`, `tests/rezept.mjs` grün.

**Hinweis:** world baut parallel die Hütte als echte 3D-Szene (030). `--buch-*`-Variablen und `huette.anker()` bleiben gleich. Teste mit der Hütte auf main.

## Besitz
`src/book/**`, `src/styles/buch.css`, `src/rezept/**`, `src/styles/rezept.css`, `tests/buch.mjs`, `tests/rezept.mjs`.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `engine-buehne`.
