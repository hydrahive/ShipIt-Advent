# 023 · Phase G: Ablauf-Timer in der Zubereitung + Klassik-Playlist mit Streichern – 14.12.2026 02:00 CET
Empfänger: schneekugel-audio · Worktree `_wt/r3-audio-ablauf` (neu, von main `83f07cb`), Branch `r3/audio/ablauf` · Log `04-audio.md`
Abnahme: Z4, Z2, Z3, M1, T4

## Wunsch (wörtlich, N64)
> die timer eventuell doch in zubereitung, und alle etwas kleiner und logischer eventuell den ersten starten das sie der reihe nach ablaufen und die zubereitungsstufe nochmal anzeigen wo wir sind.
> die musik alte weichnachtsmusik, gemafrei, klassik mit streichern.

## Ziel A – Ablauf (Z4)
1. `export function ablaufAnzeige(rezept: Rezept, el: HTMLElement): () => void` in `src/timer/ablauf.ts`. engine (021) ruft sie in `<section class="rz-ablauf">` oben auf der Zubereitungsseite auf. Bis dahin dockst du sie selbst an: Auf `'route'` prüfst du, ob `.rz-ablauf` existiert, sonst setzt du dich vor die Schrittliste. Melde, wie du es gelöst hast.
2. **Ablauf-Modell** (`src/timer/ablauf.ts`, gespeichert unter neuem Schlüssel; `KEYS` in `src/core/store.ts` darfst du um `ablauf` ergänzen, ausnahmsweise, eigener Commit): `starteAblauf(rezeptId)`, `weiter()`, `zurueck()`, `pause()`, `fortsetzen()`, `abbrechen()`, `zustand(): { rezeptId, schritt, von, art, restMs, laeuft }`. Schritte mit `minuten` laufen als Timer (Endzeit-basiert wie bisher) und gehen am Ende **automatisch** zum nächsten Schritt (Glocke, Vibration, Benachrichtigung). Schritte ohne Zeit warten auf „Erledigt ✓“. Kühlen bzw. Ruhen läuft als Timer. Übersteht Neuladen und Hintergrund (Z2): verpasste Übergänge im Hintergrund werden beim Zurückkommen nachgeholt, mit korrekter Restzeit des aktuellen Schritts.
3. **Darstellung klein und logisch:** oben eine kompakte Zeile „▶ Ablauf starten“ bzw. bei laufendem Ablauf „Schritt 3 von 6 · Teig kühlen · noch 12:30“ mit kleiner Sanduhr, ⏸, ⏭, ⏮, ✕. Die Schrittliste darunter (engine) markiert den aktuellen Schritt. Du setzt dafür `data-aktiv` auf das n-te `.rz-schritt`-Element bzw. sendest ein Ereignis (`emit('ablauf', …)`; Ereignis darfst du in `src/core/events.ts` ergänzen, eigener Commit). Die einzelnen Eieruhr-Knöpfe pro Schritt werden **klein** (Symbol + Minuten, ≤ 32 px hoch) und bleiben für Einzelstarts.
4. **Timer-Leiste (Z3):** Läuft ein Ablauf, zeigt die Leiste ihn als ersten Chip: „Vanillekipferl · 3/6 Teig kühlen 12:30“. Antippen führt zur Zubereitungsseite des Rezepts.
5. `#/timer` (freie Eieruhren) bleibt. Die Rezept-Timer-Seite `teil=timer` entfällt (engine leitet um). `rezeptTimerSeite` bleibt exportiert, aber unbenutzt; entferne sie, wenn nichts mehr importiert.

## Ziel B – Musik (M1)
- 4–5 Stücke mit `generate_music` (`google/lyria-3-pro-preview`), **Klassik mit Streichern**, alt und gemütlich, nach gemeinfreien Werken, Komponist und Jahr im Prompt, z. B.: Corelli „Concerto grosso op. 6 Nr. 8, Pastorale“ (1714); Händel „Pifa“ aus dem Messias (1741); Bach „Sinfonia“ aus dem Weihnachtsoratorium Teil II (1734); Praetorius „Es ist ein Ros entsprungen“ (1609) für Streichquartett; Tschaikowsky „Nussknacker – Tanz der Zuckerfee“ bzw. „Pas de deux“ (1892) für Streicher und Celesta. Prompt: Streichorchester bzw. -quartett, Barock bzw. romantisch, warm, ruhig, Kaminzimmer, keine Drums, keine modernen Synths.
- `public/audio/klassik-1..5.mp3` (je ≤ 1,4 MB, 96–128 kbit). Prüfe jedes Stück: Dauer, Lautheit (EBU R128, auf −18 LUFS normalisieren), **Klang** per `transcribe_audio` geht nicht für Musik. Prüfe mit ffmpeg-Spektrum und Pegel, dass nichts abbricht oder clippt. Die bisherige `musik.mp3` bleibt als Stück 6 oder entfällt (deine Entscheidung, begründen).
- **Playlist** in `src/audio`: zufällige Reihenfolge ohne Wiederholung, 3 s Überblendung, Titel und Komponist kurz als Toast bzw. im Ton-Menü („♪ Corelli · Pastorale (1714) – KI-Arrangement“). Standardmäßig aus. Wird erst beim Einschalten geladen (Speicher bzw. Mobilfunk), PWA-Laufzeit-Cache wie bisher.
- Jedes Stück registrieren (Prompt wörtlich, Vorlage mit Jahr, „KI-Arrangement, Vorlage gemeinfrei“).

## Besitz
`src/timer/**`, `src/audio/**`, `public/audio/klassik-*.mp3`, `public/audio/musik.mp3`, `tests/timer.mjs`, `tests/ablauf.mjs`; je ein Commit für `KEYS.ablauf` und das Ereignis `'ablauf'` in `src/core`.

## Lieferung
Branch und Hashes. `tests/ablauf.mjs` (hasTouch 390×844, 1440×900): Ablauf starten → Zeitsprung über Schritt 1 → automatisch Schritt 2 → „Erledigt“ bei Arbeitsschritt → Neuladen mitten im Kühlen → richtige Restzeit → Hintergrund-Sprung über zwei Schritte → nachgeholt → Leiste zeigt „x/y“, 0 Konsolenfehler. GPU-Bilder Zubereitung mit laufendem Ablauf (Handy und Desktop). Musik: Tabelle Stück, Vorlage, Dauer, Größe, LUFS.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `audio-ablauf`.
