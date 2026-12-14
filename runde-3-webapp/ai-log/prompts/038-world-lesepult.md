# 038 · Buch steht auf einem 3D-Lesepult auf dem Tisch (B1, H3) – 14.12.2026 06:30 CET
Empfänger: schneekugel-world · Worktree `_wt/r3-world-pult` (neu, von main), Branch `r3/world/pult` · Log `01-world.md`
Abnahme: B1, H3, T4

## Stand
Danke für 036/036b – sauber dokumentiert, die Empfehlung war richtig. Die **Ofentür** (`ced6480`) ist nach Lead-A/B gemergt („feiner ausgearbeitete Ofentür … plastischer“). Die **Eier** (58 mm) hat der Lead zurückgenommen, weil der Lead-A/B den alten Stand wählte („Schüssel samt Eiern … wie eine Miniatur neben Butter und Zimtstangen“). Das **Feuer bleibt main**, weil 036b in zwei Läufen 0/2 erreichte. Branch `r3/world/feuer` bleibt als Nachweis.

## Problem (Lead-Einzelprüfung nach 037, wörtlich)
„Liegt das Buch auf dem Tisch? **NEIN.** Das Buch schwebt frontal als flaches Overlay vor der Szene, statt perspektivisch auf der Tischplatte zu liegen.“
Das CSS-Buch (engine) kann nicht flach in die Tischflucht kippen, ohne unlesbar zu werden (037: 13,7° → A/B 0/2).

## Ziel: Das Buch **steht** sichtbar auf einem Lesepult
1. Ein **hölzernes Lesepult bzw. Kochbuchständer** (Stil passend zum Tisch: Bohlen, Zapfen, abgegriffene Kanten, Mehlstaub) auf der Tischplatte an `tisch_buch`.
   - Neigung so, dass seine Auflagefläche in der Projektion **genau unter bzw. hinter** dem CSS-Buch liegt: Unterkante = Buch-Unterkante; der Rand der Auflageleiste ist unter dem Buch sichtbar (5–15 px), seitlich darf das Pult 1–3 % überstehen.
   - Die Anker `--buch-x/-y/-b` entstehen in `stube/raum.ts:96`. Gib zusätzlich `--pult-unten` (px, Unterkante Auflageleiste) aus, falls engine es braucht.
2. **Schatten:** Das Pult wirft einen Schatten auf den Tisch. Das Buch selbst ist DOM; sein Kontaktschatten auf dem Pult kommt als weicher Schattenstreifen oben auf der Auflagefläche aus der Szene.
3. Alle Formate: Desktop 1440×900, 1280×720, Handy 390×844 (dort Pult bzw. Leiste kleiner und nur unten sichtbar), Tablet hoch und quer; **„Näher“** (`.buch.nah`) ebenfalls.
   - Lässt sich das Pult bei „Näher“ nicht passend halten, ausblenden und begründen.
4. Bildfassung (`?huette=bild`): nichts tun (Rückfall).
5. Leistung: Desktop 60, Handy ≥ 30, Calls ≤ 80.

## Abnahme (R019)
- Einzelprüfung „Steht oder liegt das Buch glaubwürdig auf einem Gegenstand im Raum? JA/NEIN“, Desktop und Handy, wörtlich.
- Verblindeter A/B **main vs. nachher**, Desktop Inhalt und Handy Zubereitung, Frage „Wo wirkt das Buch als Teil des Raumes statt als Overlay?“, 2/2.
- `tests/huette.mjs` grün, ebenso `buch` und `rezept`. Prüfe vorher `npm run build`, denn `preview` nutzt `dist`.
- **Bildanfragen strikt einzeln nacheinander** (OpenRouter 402 bei parallelen Anfragen).
- Gelingt 2/2 nicht: bestes Teilergebnis committen, Restmangel melden.

## Besitz
`src/huette/**`, `public/textures/huette/**`, `tests/huette.mjs`. NICHT `src/styles/buch.css` (engine). Brauchst du CSS-Änderungen am Buch, liefere sie als Vorschlag im Bericht.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `world-pult`.
