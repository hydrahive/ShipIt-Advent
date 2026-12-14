# 035 · Schnee gehört nach draußen – nicht in die Hütte (S1) – 14.12.2026 04:35 CET
Empfänger: schneekugel-fx · Worktree `_wt/r3-fx-draussen` (neu, von main `215857a`), Branch `r3/fx/draussen` · Log `05-uifx.md`
Abnahme: S1, H1, T6

## Befund (Lead-Rundgang 5, GPU, 3D-Hütte geladen, wörtlich)
„Es schneit sichtbar *in* der Hütte.“ (Desktop, `_work/qa/r3-rundgang-5/desktop-inhalt.png` im Hauptcheckout)

## Ziel
Seit 030b ist die Bühne eine **echte 3D-Hütte** (Innenraum). Dein Vollbild-Schnee aus 024 fällt jetzt vor Kamin und Baum, also im Zimmer. Das ist unlogisch.
1. **Schnee nur draußen:** Der Partikelschnee des Vollbilds wird auf die **Fensterfläche** begrenzt (`window.__R3__.huette.anker().fenster` = Bildschirm-Rechteck des Fensters, wird nach Resize bzw. Szenenwechsel aktualisiert). Dort mit Böen und Tiefe. Die Liegenbleiben-Hauben auf Buch, Zetteln und Kabel **entfallen im Raum**. Auf der Fensterbank (Unterkante des Fenster-Rechtecks) darf Schnee außen liegen bleiben.
2. **Ersatz im Raum:** feiner, warmer **Mehl- bzw. Staubschimmer** im Lichtkegel des Kamins (wenige, langsam treibende Partikel, kaum sichtbar). Kein Doppel mit dem Mehlstaub der 3D-Szene: Prüfe, ob world in `src/huette/stube` schon Mehlstaub rendert. Wenn ja, nichts ergänzen.
3. **Rückfall:** Wenn `#huette` nicht existiert oder die Bildfassung (`?huette=bild`) aktiv ist, gilt dasselbe (Fenster aus deren `anker()`).
4. **Einband bzw. Titel**, bevor das Buch aufgeschlagen ist: Ein dezentes Schneegestöber vor dem ganzen Bild ist dort erlaubt, als „Draußen-Moment“. Entscheide und begründe. Standard: auch dort nur im Fenster.
5. Schalter „Schnee aus“ wirkt weiter, reduced-motion schaltet ab. Frame-Zeit ≤ 1 ms.

## Abnahme
GPU-Bilder Desktop und Handy (Hütte geladen, nach 5 s): kein Schnee vor Kamin, Baum, Tisch oder Buch, Schnee im Fenster sichtbar. Bildprüfung „Schneit es im Raum? JA/NEIN“, Antwort wörtlich. `tests/deko.mjs` angepasst (Partikel nur im Fenster-Rechteck) und grün.

## Besitz
`src/deko/**`, `src/styles/deko.css`, `tests/deko.mjs`. NICHT `src/huette` (world).

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `fx-draussen`.
