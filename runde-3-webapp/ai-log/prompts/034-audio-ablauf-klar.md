# 034 · Ablauf in der Zubereitung: eine klare Bedienung (Z4) – 14.12.2026 03:40 CET
Empfänger: schneekugel-audio · Worktree `_wt/r3-audio-klar` (neu, von main), Branch `r3/audio/klar` · Log `04-audio.md`
Abnahme: Z4, T4, T6

## Auftraggeber (N64, wörtlich)
> die timer eventuell doch in zubereitung, und alle etwas kleiner und logischer eventuell den ersten starten das sie der reihe nach ablaufen und die zubereitungsstufe nochmal anzeigen wo wir sind.

## Befund (Lead-Rundgang 4, Handy-Zubereitung, wörtlich gekürzt)
„Die Logik dahinter bleibt aber unklar: Wie hängen ‚Ablauf starten‘, das manuelle Abhaken per Tipp und der ‚10 min‘-Button genau zusammen? Unten sorgt zudem eine isolierte ‚— 4 —‘ (Seitenzahl oder Schrittanzahl?) für Verwirrung.“ – „Der große, helle runde Fleck links beim ‚10 min‘-Button … wirken wie Darstellungsfehler.“

## Ziel – eine Bedienidee, sofort verständlich
1. **Vor dem Start:** oben in der Zubereitung **ein** Satz plus Knopf: „▶ Backen mit Ablauf: Ich führe dich Schritt für Schritt und stelle die Uhren selbst.“ Die Schrittliste zeigt bei Zeit-Schritten nur eine **kleine Zeitangabe** („⏲ 45 min“) als Text, **ohne** eigenen Startknopf. Einzel-Timer gibt es nur noch über langes Drücken bzw. ein kleines „…“-Menü am Schritt („Nur diese Uhr stellen“). Das Abhaken per Tipp entfällt vor dem Start.
2. **Während des Ablaufs:** Der aktuelle Schritt ist groß hervorgehoben (Rahmen und Hintergrund), erledigte sind abgehakt und blass, kommende normal. Oben bleibt kompakt stehen: „Schritt 3 von 6 · Teig kühlen · noch 12:30“ mit ⏸ ⏮ ⏭ ✕. Bei Arbeitsschritten erscheint im **aktuellen** Schritt der Knopf „Erledigt ✓ – weiter“. Bei Zeitschritten läuft die Uhr in diesem Schritt sichtbar mit (kleine Sanduhr) und es geht automatisch weiter. Der Schritt scrollt jeweils sanft in Sicht.
3. **Nach dem Ende:** „Fertig! 🎄 Guten Appetit“ mit Knopf „Nochmal“ bzw. „Zum Backkorb“.
4. **Optik:** Die Knöpfe stellt engine parallel auf Stempel- bzw. Papierstil um (033, CSS in `rezept.css`/`buch.css`). Gib allen Elementen **sprechende Klassen** (`.ablauf-start`, `.ablauf-kopf`, `.ablauf-erledigt`, `.ablauf-aktiv`, `.ablauf-fertig`) und keine eigenen knalligen Farben. Den **hellen runden Fleck** am „10 min“-Knopf finden und entfernen (vermutlich der Lichthof der Sanduhr `.rz-uhr` bzw. `scale` mit Glow).
5. Die einsame Zahl „— 4 —“ ist die Seitenzahl des Buchs (engine) und gehört nicht dir. Ignorieren.

## Abnahme
`tests/ablauf.mjs` erweitert und grün: vor dem Start kein Startknopf je Schritt, Ablauf starten → Schritt 1 aktiv und sichtbar, Erledigt → Schritt 2, Zeitschritt läuft automatisch weiter, Fertig-Ansicht. GPU-Bilder Handy vor dem Start, mitten im Ablauf und fertig. Kurzer Verständnistest per `analyze_image` am Bild „vor dem Start“, Frage: „Was passiert, wenn ich hier tippe? Ist klar, wie man das Rezept Schritt für Schritt backt?“, Antwort wörtlich.

## Besitz
`src/timer/**` (inkl. `ablauf.ts`, `ablauf.css`), `tests/ablauf.mjs`, `tests/timer.mjs`. Die Schrittliste rendert engine in `src/rezept`; du markierst sie über Klassen und Attribute (wie bisher `data-aktiv`). Brauchst du dort eine Änderung, melde sie mit Datei:Zeile.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `audio-klar`.
