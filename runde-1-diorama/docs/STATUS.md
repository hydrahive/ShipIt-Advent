# Status „Die Schneekugel“

Stand: 2026-12-01 01:56 CET · Phase: **M1 erreicht** (Tag `r1-m1`), Arbeit an M2 läuft

| Meilenstein | Termin | Status |
|---|---|---|
| M0 Auftrag notiert, Werkzeuge geprüft, Log-System, Repo + Abläufe | Di 01.12. früh | ✅ erledigt |
| M1 Graybox-Durchstich (durchspielbar, mit echter Welt-Optik und Musik) | Di 01.12. abends | ✅ erledigt, früher als geplant |
| M2 MVP + Vorschau | Mi 02.12. 14:00 | ⏳ in Arbeit |
| Feature-Freeze | Mi 02.12. 20:00 | – |
| Abgabe | Mi 02.12. 23:59 | – |

**Spielen:** https://hydrahive.github.io/ShipIt-Advent/runde-1/ · HydraHive-Testseite (Port 18104)

## Abnahme-Stand
| ID | Stand | Beleg |
|---|---|---|
| T1 Build/Typen | ✅ | `npm run build` grün |
| T2 < 40 MB, relativ | ✅ | `dist/` ca. 0,65 MB, läuft unter `/ShipIt-Advent/runde-1/` |
| T3 < 10 s, 0 Fehler | ✅ | e2e: erster Frame 1,5 s, 0 Fehler |
| T4 Qualitätsregler | 🟡 | Regler vorhanden, Wirkung noch nicht gemessen |
| T5 < 300 Draw Calls | ✅ | max. 108 (e2e) bzw. 125 (World-Test) |
| S1 Schreibtisch | ✅ | Sichtprüfung 8,5/10 |
| S2 Kugel | ✅ | Transmission/IOR, Sockel mit Titel |
| S3 Kamera + UI | ✅ | e2e |
| S4 Schütteln | 🟡 | Federwackeln + Klang ja, dichter Schneewirbel fehlt |
| U1 Einflug | ✅ | 3,5 s, Glasblitz |
| U2 Landung + Audio | ✅ | e2e + `audio-ingame.mjs` |
| W1 Dorf | ✅ | Sichtprüfung 9/10, Grenze 53 m |
| W2 Nikolaus | ✅ | WASD/Shift/Space/V/Maus, Kollision |
| W3 Häuser | ✅ Graybox | Bäckerei + Wohnstube begehbar, Innenräume in Arbeit (Auftrag 017) |
| W4 Schlitten | ✅ Graybox | fliegen, Umlenkung, landen; echtes Modell in Arbeit (017) |
| W5 NPCs mit Charme | 🟡 | 3 Dialoge (Platzhaltertexte), Figuren in Arbeit (017) |
| W6 Quest | ✅ | 5/5, `finale:start` |
| W7 HUD/Pause | ✅ | e2e |
| A1 Musik nach Klick, Stumm | ✅ | `audio-ingame.mjs` |
| A2 SFX/Lowpass | ✅ | `audio-ingame.mjs`, 18 SFX |
| L2 Deploy-Link | ✅ | GitHub Pages |

## Offene Blocker
- keine. Bitte vor der Abgabe: kurzer Test auf echter Hardware/Firefox/Safari durch den Auftraggeber (60-FPS-Kriterium).

## Offene Fragen an den Auftraggeber
- Screenshots aus `Screenshots/` veröffentlichen? (teilmaskierte Admin-IP und fremde Projekt-Task sichtbar)
- Kurze Hörprüfung der Melodien (aus dem Gedächtnis gesetzt)

## Feedback Auftraggeber N8 (01.12. ~03:14) – Abarbeitung über Nacht
| ID | Befund | Zuständig | Stand |
|---|---|---|---|
| F1 | Rentiere nur einseitig texturiert (Bild→3D projiziert Textur nur auf die Front) | schneekugel-world | ⏳ |
| F2 | Schlittenflug: Maussteuerung auch für hoch/runter (Pitch) und Landen | schneekugel-engine | ⏳ |
| F3 | „Extrem nebelig“ – Fog/Dunst/Bloom-Überblendung prüfen und reduzieren | Lead | ✅ Ursache: doppeltes Hemisphärenlicht + AgX-Entsättigung (nicht der Dunst). Fix Neutral-Tonemapping, Licht je Zustand. Nebel 8 → 2/10 (Lead-Log #033) |
| F4 | Beinbewegungen Rentiere und NPCs verbessern | schneekugel-world (+ Recherche B) | ⏳ |
| F5 | Nikolaus: Arme starr seitlich ausgestreckt (A-Pose) – müssen hängen und mitschwingen | schneekugel-world | ⏳ |
| F6 | Allgemein: weiter recherchieren und fixen | Lead | ⏳ |
