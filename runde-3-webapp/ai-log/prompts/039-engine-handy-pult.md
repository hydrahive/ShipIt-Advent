# 039 · Handy: Buch steht auf der Pultleiste (B1) – 14.12.2026 07:00 CET
Empfänger: schneekugel-engine · Worktree `_wt/r3-engine-pult` (neu, von main `cd1cbce`), Branch `r3/engine/pult` · Log `02-gameplay.md`
Abnahme: B1, T6

## Stand
037 ist teilweise gemergt (danke!). Lead-A/B ohne Auflagebrett 2/2: Stempel, Randflecken, Laschen, Suche bleiben. world hat in 038 ein **3D-Lesepult** gebaut (`src/huette/stube/pult.ts`, setzt `--pult-unten` in px = Unterkante der Auflageleiste). Auf dem Desktop steht das Buch jetzt laut Einzelprüfung „JA … auf einem hölzernen Buchständer“. Auf dem Handy ist vom Pult nur eine Leiste zu sehen.

## Befund Handy (Lead-Einzelprüfung, 390×844, Zubereitung, wörtlich)
„NEIN. Das Buch bzw. die Rezeptkarte wirkt wie ein flaches 2D-Overlay, das frontal vor dem Raum schwebt, anstatt … glaubwürdig auf der unteren Holzleiste zu stehen.“ · „das flache Buch [schneidet] abrupt Gegenstände auf dem Tisch (z. B. das Nudelholz links …)“.
Desktop-Rest: „es fehlt ein klarer Kontaktschatten“.

## Ziel (nur CSS bzw. `src/book`, klein halten)
1. **Handy und Tablet hoch:** Die Buch-Unterkante sitzt sichtbar **in** der Pultleiste (`--pult-unten`), also 4–8 px hinter deren Vorderkante, sodass die Leiste die Unterkante überdeckt bzw. trägt. Dazu ein kurzer dunkler Kontaktschatten direkt über der Leiste und eine leichte Neigung (ca. 4–6°) mit perspektivischer Verjüngung nach oben. Lesbarkeit: ≥ 15 px, Kontrast ≥ 4,5.
2. **Desktop:** weicher Kontaktschatten des Buchs auf der Pultfläche (dunkler Streifen am unteren Buchrand bzw. Bund). **Kein** Brett, keine breiten Schatten auf dem Tisch; das war der Fehler aus 037, A/B 0/2.
3. Fehlt `--pult-unten` (Bildfassung oder bevor die Hütte geladen ist), bleibt die bisherige Lage.

## Abnahme (R019, Bildanfragen strikt einzeln)
Einzelprüfung Handy „Steht das Buch glaubwürdig auf der Holzleiste? JA/NEIN“, wörtlich. A/B **main vs. nachher**, Handy Zubereitung und Desktop Inhalt, 2/2. Aufnahmen auf GPU nach ≥ 5,5 s mit `tests/tools/lead-rundgang.mjs`. Vorher `npm run build`. `buch`, `rezept`, `deko` grün.

## Besitz
`src/book/**`, `src/styles/buch.css`, `src/styles/rezept.css`, `tests/buch.mjs`, `tests/rezept.mjs`. NICHT `src/huette`.

## Pflicht
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `engine-pult`. Frist 25 Minuten: Teilstand committen statt überziehen.
