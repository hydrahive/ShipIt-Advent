# 013 · Planer-Feinschliff: echte Zeitleiste, eine Abhak-Logik (M2) – 14.12.2026 00:55 CET
Empfänger: schneekugel-world · Worktree `_wt/r3-world-planer2` (neu, von main `225b78a`), Branch `r3/world/planer2` · Log `01-world.md`
Abnahme: P2, P3, T4

## Befunde (Lead-Bildprüfung deiner GPU-Bilder, analyze_image, wörtlich gekürzt; `_work/qa/r3-world-planer/` im Hauptcheckout)
- Einkauf: „Jede Zeile hat links eine Checkbox **und** rechts einen großen *Hab ich*-Button für denselben Zweck. Bei *Zitronensaft* ist die Checkbox abgehakt …, der *Hab ich*-Button sieht aber unverändert aktiv aus.“ Dazu: Zeilenumbruch bei „615 g Weizenmehl Type 405“, und „Teilen“ steht doppelt (auch in der Buch-Fußleiste).
- Druck: Abgehakte Zeilen werden durchgestrichen mitgedruckt.
- Backplan: „Keine echte Zeitleiste / fehlende Ofen-Spur … reine vertikale Liste“; „nur 3,5 von 20 Schritten“ sichtbar, weil „Timer stellen“ eine eigene Zeile belegt; das Feld „Bleche je Ofen“ mit „1 · Ober-/Unterhitze“ ist unklar; der −-Knopf an der Startzeit ist anders gestaltet als +; „Zwei Karten starten … um 14:13 … Rücksprung in der Endzeit verwirrend“.

## Ziel
1. **Einkauf, eine Logik:** Abhaken heißt „im Korb bzw. besorgt“. „Hab ich schon“ wird zu einem kleinen Symbol-Knopf (🏠) mit `aria-label` statt eines großen Knopfs. Beide Zustände sind optisch eindeutig verschieden (besorgt: durchgestrichen + grüner Haken; Vorrat: wandert in „Schon im Vorrat“). Zeilen einzeilig, wo möglich (Menge fett, Name, kleiner Rezeptvermerk darunter). Das „Teilen“ in der Seite heißt „Liste teilen“, damit es sich vom Seitenlink-Teilen unterscheidet.
2. **Druck:** Gedruckt werden nur offene Zeilen (weder besorgt noch Vorrat), mit leeren Kästchen. Kopfzeile „Einkaufsliste – Die Weihnachtsbäckerei“ mit Datum.
3. **Backplan als echte Zeitleiste:** oben eine kompakte **Gantt-Ansicht**. Zeitachse horizontal (Handy: scrollbar), je Rezept eine Spur mit Balken in Arbeit (voll), Kühlen/Ruhen (schraffiert bzw. blass) und Backen (rot mit 🔥). Darunter eine eigene **Ofen-Spur** mit Temperatur-Beschriftung. Darunter die Schrittliste **kompakt**: eine Zeile je Schritt (Uhrzeit von–bis | Rezept-Farbpunkt | Schritt | ⏲-Symbolknopf rechts). Parallele Wartezeiten bekommen den Hinweis „läuft nebenbei“. „Nächster Schritt“ ist hervorgehoben, wenn der Plan heute läuft.
4. **Eingaben:** Startzeit als `<input type="time">` (oder einheitliche −/+ Knöpfe), „Öfen: 1/2“ und „Heizart: Ober-/Unterhitze (1 Blech) | Umluft (2 Bleche)“ als zwei getrennte, klar beschriftete Felder.
5. Prüfe die Plan-Logik selbst: kein Backen vor dem Ende von Kühlen bzw. Ruhen desselben Rezepts, keine zwei Bleche zugleich, wenn die Heizart nur 1 erlaubt, Aufheizen bei Temperaturwechsel. Bestehende Asserts behalten bzw. erweitern.

## Besitz
`src/planer/**`, `src/styles/planer.css`, `tests/planer.mjs`. NICHT `src/book` (Reiter und Scroll-Container macht engine in 009 parallel).

## Lieferung
Branch und Hashes. `tests/planer.mjs` grün (zusätzlich: Druck enthält keine abgehakten Zeilen; Gantt-Balken für Backen überlappen in der Ofen-Spur nicht; Backen beginnt nach Kühlende). **GPU-Bilder** Einkauf und Backplan auf Handy und Desktop, Druckansicht.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `world-planer2`.
