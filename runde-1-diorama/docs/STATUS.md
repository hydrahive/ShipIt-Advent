# Status „Die Schneekugel“

Stand: 2026-12-01 06:00 CET · Phase: **M2 inhaltlich erreicht**, Medienpaket v1 liegt vor

| Meilenstein | Termin | Status |
|---|---|---|
| M0 Auftrag notiert, Werkzeuge geprüft, Log-System, Repo + Abläufe | Di 01.12. früh | ✅ erledigt |
| M1 Graybox-Durchstich | Di 01.12. abends | ✅ 01:55 (Tag `r1-m1`) |
| M2 MVP + Vorschau | Mi 02.12. 14:00 | ✅ inhaltlich, alle MUST- und SHOULD-Punkte spielbar |
| Feature-Freeze | Mi 02.12. 20:00 | – |
| Abgabe | Mi 02.12. 23:59 | – |

**Spielen:** https://hydrahive.github.io/ShipIt-Advent/runde-1/ · HydraHive-Testseite (Port 18104)

**Integration auf `main`:** alle 6 Browser-Suiten grün (e2e, gameplay-m2, npc, fx, audio-ingame, sleigh), 0 Konsolenfehler.
Build 10,5 MB, höchstens 178 Draw Calls auf Mittel (Grenze 300). Beleg: `_work/qa/m046/run.log`.

## Abnahme-Stand
| ID | Stand | Beleg |
|---|---|---|
| T1 Build/Typen | ✅ | `npm run build` (inkl. `tsc --noEmit`) |
| T2 < 40 MB, relativ | ✅ | dist 10,5 MB, läuft unter `/ShipIt-Advent/runde-1/` |
| T3 < 10 s, 0 Fehler | ✅ | e2e: erster Frame ca. 3 s (SwiftShader); `fps-gpu.mjs` auf NVIDIA: 0 Konsolenfehler |
| T4 Qualitätsregler | ✅ | fx.mjs misst jede Station auf Niedrig, Mittel und Hoch (Pixelratio, Schatten, Post, MSAA) |
| T2' 60 FPS Mittel | ✅ | ca. 170 FPS (RTX 5060 Ti, `fps-gpu.mjs`) |
| T5 < 300 Draw Calls | ✅ | höchstens 178 (Schneewirbel, Mittel) |
| S1–S4 Schreibtisch, Kugel, UI, Schütteln | ✅ | e2e, fx (Schneewirbel und Absetzen), audio |
| U1/U2 Einflug, Landung | ✅ | e2e, audio-ingame (Lowpass) |
| W1–W7 Dorf, Nikolaus, Häuser, Schlitten, NPCs, Quest, HUD | ✅ | e2e, npc, gameplay-m2, sleigh |
| A1/A2 Musik und SFX | ✅ | audio-ingame (8 Lyria-Stücke, erst nach Klick, M stumm) |
| R1 Kugel physisch | ✅ | Fundament bis zur Glaswand (`a14d6d4`) |
| R2 Glas | ✅ | Transmission, HDR-Umgebung, Kerzenreflex, Holzsockel |
| R3 PBR-Materialien | ✅ | Dorf (`0edba69`, `ae93e00`, `43e4cc9`), Innenräume (`a5bc383`), Figuren (`251b6a3`) |
| R4 Figuren aus Bild→3D | ✅ | Nikolaus, Elf, Kind, Rentier, Bäckerin, Sängerin, Schneemann, Dorfbewohner |
| R5 Licht | ✅ | Mondschatten, Kontakt-AO, Neutral-Tonemapping, Kaminlicht, Kamera-Look |
| R6 Flocken-Physik | ✅ | Sinken und Taumeln (`5a99849`) |
| R7 Audio realistisch | ✅ | Lyria-Arrangements, Kapelle (`2ae65e3`) |
| R8 Recherche | ✅ | Dossiers A und B mit Umsetzungsstand |
| **R9 Bildanalyse ≥ 7** | 🟡 **nicht erreicht** | siehe unten |
| H1–H6 | ✅ | 4 Häuser, Schneemann, Chor, Rentiere, Schneebälle, Teich, Finale, Kuppel-Blick (`2c39bb6`), Fußspuren, Q-Beben |
| C5 12 Sterne | ✅ | gameplay-m2 |
| C1–C4 | ⛔ abgeschaltet | Flags `sledding`, `sleighRings`, `touch`, `outro` = false |
| L1 README, CREDITS | ✅ | `README.md`, `CREDITS.md` (54 Assets) |
| L2 Deploy-Link | ✅ | GitHub Pages |
| L3 Screenshots und Trailer | ✅ v1 | `media/`: 3 Screenshots 1920×1080, `trailer.mp4` 60 s 1080p/30 fps mit Musik (14,5 MB); Neuaufnahme nach dem Freeze mit `tests/tools/media-capture.mjs` |
| L4 KI-Nachweis | ✅ | `ai-log/*.md`, `AI_PROCESS.md`, Discord-Post-Entwurf `media/POST.md` |
| L5 End-to-End | ✅ | `tests/e2e.mjs` + Protokolle |

## R9 – Realismus ehrlich
Feste Kameras mit `tests/tools/r9-shots.mjs`, zwei Bildmodelle (Gemini mit Foto-Maßstab, GPT-4o mit Echtzeit-Spielgrafik-Maßstab).
Die Einzelnoten schwanken beim selben Bild um bis zu ±3. Die Spannen unten stammen aus mehreren Läufen:

| Ansicht | Gemini (Foto) | GPT-4o (Echtzeit) |
|---|---|---|
| Schreibtisch | 4–7 | 6 |
| Kugel nah | 3–5 | 6 |
| Dorf | 2–3 | 4–6 |
| Nikolaus nah | 3–7 | 4 |

Jede Etappe ist zusätzlich mit einem **Paarvergleich mit vertauschten Seiten** als Verbesserung belegt
(Skill `realismus-bewertung`). Die Marke 7/10 wird damit nicht überall erreicht. Wir weisen das offen aus, statt es schönzurechnen.

## Feedback Auftraggeber N8 (01.12. ~03:14)
| ID | Befund | Stand |
|---|---|---|
| F1 | Rentiere nur einseitig texturiert | ✅ `e9315f4` (Fell auf beide Flanken projiziert) |
| F2 | Schlitten: Maus hoch/runter, Landen | ✅ `d7caefe` (Maus-Pitch ±35°, Landehilfe, E zum Aussteigen) |
| F3 | Extrem neblig | ✅ `2277d0d` (Hemisphärenlicht und Tonemapping; Nebel 8 → 2/10) |
| F4 | Beinbewegungen | ✅ `e9315f4` (Gelenkbeugung bei Trab und Gang) |
| F5 | Nikolaus-Arme starr | ✅ `e9315f4` (hängen, schwingen gegenläufig) |
| F6 | Weiter recherchieren und fixen | ✅ Dossier B, Realismus-Etappen 032a–c, 038–042 |

## Offene Punkte
- **60 FPS auf „Mittel“:** auf der lokalen NVIDIA RTX 5060 Ti (ANGLE/Vulkan, 1920×1080) gemessen mit `tests/tools/fps-gpu.mjs`: Mittel ca. 170 FPS, Hoch ca. 150, Niedrig ca. 208 (`_work/qa/fps-gpu/fps-final.log`). Schwächere Geräte (Laptop mit integrierter Grafik) noch ungetestet. Bitte kurz selbst prüfen.
- ~~GPU-only-Konsolenfehler~~ ✅ behoben (`f476817`): 0 Linkfehler auf RTX 5060 Ti/Vulkan, Glas-Reflexionen unverändert.
- Trailer v1: Das Finale (11 s) ist aus 720p/10 Bildern pro Sekunde hochskaliert (Vulkan-Renderfehler), beim Neuschnitt verbessern.
- Frage an den Auftraggeber: Dürfen die Screenshots aus `Screenshots/` veröffentlicht werden? (teilmaskierte Admin-IP)
