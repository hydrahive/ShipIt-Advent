# 010 · Elf und Deko: Feinschliff aus der Bildkritik (M2) – 14.12.2026 00:55 CET
Empfänger: schneekugel-fx · Worktree `_wt/r3-fx-elf` (neu, von main `f41bcd7`), Branch `r3/fx/elf` · Log `05-uifx.md`
Abnahme: G2, T4, T6

## Befunde (Lead-Rundgang GPU `_work/qa/r3-rundgang-1/`, Bildkritik analyze_image, wörtlich gekürzt)
- „Die Sprechblase des Elfen verdeckt die Seitenzahl … verdeckt die dritte Rezeptkarte … dauerhaft eingeblendete Sprechblase … die wichtige Inhalte und Seitenzahlen überlagert“ (Handy). Auf dem Desktop „ragt rechts über den roten Buchrand in die Seite“.
- Der Spruch passt nicht zum Ort: „Ich siebe die Rezepte für dich!“ steht schon auf dem Einband.
- Aus deiner Musterseite: Stiefel des Elfen am unteren Rand angeschnitten, Sprechblase ohne Zipfel, dunkle Kleidung säuft vor Dunkelgrün ab.

## Ziel
1. **Sprechblase nie über Inhalt:** Sie erscheint nur kurz (≤ 5 s), nach dem Antippen des Elfen, bei Ereignissen (`timer:fertig`, `backkorb`, `filter`) und höchstens alle 90 s von selbst, **nicht** in den ersten 8 s nach einem Seitenwechsel. Sie hat einen Zipfel zum Mund und ein ✕, ein Tipp daneben schließt sie. Auf dem Handy (Breite < 600) liegt sie **über dem Elfen** und ist höchstens 70 % breit. Der Elf selbst ist auf dem Handy kleiner (ca. 64 px) und hält Abstand zu den Weiter/Zurück-Knöpfen und zur Seitenzahl. Vorschlag: am rechten Rand über der Fußleiste oder als „Gucki“, der nur halb hereinschaut. Prüfe die Lage gegen `.buch-fuss` und Seitenzahl mit `getBoundingClientRect` im Test (keine Überlappung).
2. **Sprüche je Ort:** Sprüche nach Route gruppieren (Einband: „Schlag mich auf!“; Suche: „Ich siebe die Rezepte für dich!“; Rezept; Einkauf; Timer; Backplan), dazu allgemeine. Auf `'route'` wählt der Elf passend aus (ohne sofort zu sprechen).
3. Elf vollständig sichtbar (keine abgeschnittenen Stiefel), heller Schein bzw. Kontur hinter ihm, damit er sich vom dunkelgrünen Grund abhebt (CSS `filter: drop-shadow` in Weiß oder Creme).
4. Lichterkette darf die Kopfleiste des Buchs (Knopf „☰ Lesezeichen“) nicht verdecken (Handy prüfen).

## Besitz
`src/deko/**`, `src/styles/deko.css`, `tests/deko.mjs`. NICHT `src/book`, `src/rezept` (engine arbeitet parallel).

## Lieferung
Branch und Hashes. `tests/deko.mjs` erweitert: Blase verdeckt auf 390×844 und 1440×900 weder `.buch-fuss` noch die Seitenzahl (Rechtecke prüfen) auf `#/`, `#/inhalt`, `#/suche`; Blase schließt per ✕; Spruch auf `#/` ≠ Such-Spruch; 0 Konsolenfehler. **GPU-Bilder** Handy und Desktop: Einband, Suche mit offener Blase.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `fx-elf`.
