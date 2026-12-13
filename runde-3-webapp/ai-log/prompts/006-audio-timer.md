# 006 · Timer und Ton (M1) – 14.12.2026 00:30 CET
Empfänger: schneekugel-audio · Worktree `_wt/r3-audio-timer`, Branch `r3/audio/timer` · Log `04-audio.md`
Abnahme: Z1, Z2, Z3, K3 (Seite Timer), G5

## Ziel
1. **`src/timer/**`** (`init()`):
   - Timer-Verwaltung: `starte(name, minuten, rezeptId?)`, `pause(id)`, `weiter(id)`, `plus(id, minuten)`, `stopp(id)`, `alle()`. Typ `Timer` aus `src/core/types.ts`, gespeichert mit `KEYS.timer`. Es zählt die **Endzeit**, kein Intervall-Zähler. Darum stimmt der Timer auch im Hintergrund und nach dem Neuladen. Solange ein Timer läuft, kommt `'timer:tick'` 4×/s, beim Ablauf `'timer:fertig'`.
   - **Seiten:** `registriere('timer', …)` (alle Timer). Die Rezept-Timer-Seite `#/rezept/<id>/timer` gehört inhaltlich dir. Da `registriere` je Seitentyp nur einen Renderer kennt, gilt: `export function rezeptTimerSeite(rezept: Rezept, el: HTMLElement)`. Die Rezept-Seiten rufen sie für `teil === 'timer'` auf. Rezept-Daten kommen später aus `src/data/rezepte/index.ts` (parallel in Arbeit: `REZEPTE`, Typ `Rezept`). Im Test verwendest du Beispieldaten.
   - Darstellung als **Eieruhren** bzw. Ringe im Elfen-Stil (Rot/Grün/Weiß/Schwarz, Sanduhr oder tickende Küchenuhr als SVG). Jede zeigt Name, Restzeit groß (mm:ss), Fortschritt, Knöpfe ▶︎/⏸, +1 min und ✕. Auf der Rezept-Timer-Seite steht für jeden Schritt mit `minuten` eine Uhr mit „Start“.
   - **Timer-Leiste** `#leiste` (z 20) auf jeder Seite, solange ein Timer läuft: kompakte Chips mit Restzeit. Antippen springt zu `#/timer`. Ist ein Timer fertig, blinkt die Leiste rot.
   - Bei Ablauf: Glocke (siehe Ton), `navigator.vibrate([300,100,300])` und `Notification` (wenn erlaubt; um Erlaubnis wird erst beim ersten Timer-Start gebeten). Die Glocke wiederholt sich alle 10 s, bis „Aus“ gedrückt wird. **Wake Lock** (`navigator.wakeLock`), solange ein Timer läuft, mit Rückfall ohne Fehler.
   - `window.__R3__.timer` für Tests (inkl. Zeitraffer bzw. Uhr-Haken).
2. **`src/audio/**`** (`init()`): Ein Lautsprecher-Knopf in `#leiste` schaltet Musik und Klänge getrennt, gespeichert mit `KEYS.ton`, sendet `'ton'`. **Klänge** per Web Audio synthetisch (keine Dateien): Umblättern (Papier-Rascheln aus gefiltertem Rauschen, auf `'route'` hören), Abhaken (Plopp), Glocke (Timer fertig, mehrere Teiltöne), Schlittenglöckchen für Erfolge. Export `spiele(klang: 'blaettern'|'plopp'|'glocke'|'gloeckchen')` für andere Module.
   - **Musik:** eine ruhige Hintergrundschleife mit `generate_music` (Modell `google/lyria-3-pro-preview`) nach gemeinfreier Melodie, z. B. „O Tannenbaum“ (Volksweise, Text Ernst Anschütz 1824) oder „Leise rieselt der Schnee“ (Eduard Ebel 1895), Komponist und Jahr im Prompt. Instrumentierung: Celesta, Spieluhr, Pizzicato-Streicher, warm, leise, gemütliche Küche. Als `public/audio/musik.mp3` (≤ 1,5 MB, Schleife mit Überblendung). **Standardmäßig AUS**, startet erst nach Klick auf den Knopf. Prompt wörtlich ins Asset-Register.

## Besitz
`src/timer/**`, `src/audio/**`, `public/audio/musik.mp3`, `tests/timer.mjs`. NICHT `public/audio/hohoho.mp3` (Egg-Rolle).

## Lieferung
Branch und Hashes. `tests/timer.mjs`: 3 Timer gleichzeitig starten, einen pausieren, +1 min, Neuladen → Restzeiten plausibel (±1 s), Ablauf im Zeitraffer → `'timer:fertig'` und Leiste rot, 0 Konsolenfehler. **GPU-Bilder:** Timer-Seite mit 3 Uhren (Handy und Desktop), Leiste. Musik: Dauer, Größe, Prompt; Prüfung, dass die Schleife ohne Knacken läuft (ffmpeg-Analyse der Übergangsstelle).

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md` (wörtlich mitgeschickt), `<thema>` = `audio-timer`.
