# Status „Die Schneekugel“

Stand: 2026-12-02 00:15 CET · Phase: **R2-LOOK online** (Freigabe Auftraggeber N32; alle Phasen-Flags an, Touch automatisch)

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
| C3 Mobile-Touch | ✅ | automatisch bei Touch-Geräten (`features.ts:43`): Stick, Wischen, Kontextknöpfe; `tests/touch.mjs` (iPhone hoch/quer, iPad) |
| C1, C2, C4 | ⛔ abgeschaltet | Flags `sledding`, `sleighRings`, `outro` = false |
| L1 README, CREDITS | ✅ | `README.md`, `CREDITS.md` (54 Assets) |
| L2 Deploy-Link | ✅ | GitHub Pages |
| L3 Screenshots und Trailer | ✅ v1 | `media/`: 3 Screenshots 1920×1080, `trailer.mp4` 60 s 1080p/30 fps mit Musik (14,5 MB); Neuaufnahme nach dem Freeze mit `tests/tools/media-capture.mjs` |
| L4 KI-Nachweis | ✅ | `ai-log/*.md`, `AI_PROCESS.md`, Discord-Post-Entwurf `media/POST.md` |
| L5 End-to-End | ✅ | `tests/e2e.mjs` + Protokolle |

## Wettbewerbsmedien (Stand 02.12. ~08:00)
- `media/trailer.mp4` 25 s, 1080p30, Musik; drei Standbilder 1920×1080, alle auf GPU vom fertigen Stand (`31f6dbc`)
- media-verify ✅: 0 Schwarzframes; Build + Medien 23,45 MB (< 40 MB)
- Einzelbewertung gpt-5: Hütte 8, Dorf 7 (Lead-Gegenprobe 6: bronzene Figuren, Himmelsnaht), Finale 8; Trailer-Frames 6–8 (Fensterblick 6: überstrahlter Lichtball)
- Feinschliff Fensterblick und Dorf-Material: Auftrag 079 (fx); danach Neurender durch den Lead

## N33-Punkte (Stand 02.12. 01:10)
| Punkt | Inhalt | Rolle | Stand |
|---|---|---|---|
| F1 | Fensterlandschaft und Christbaum beim Start unvollständig, nach Kugelbesuch in Ordnung | engine (071, 071b) | ✅ online `132b35f` (Hüttenbäume ohne Dorfdunst, Maps vorab; GPU-Kachelabweichung 114,8 → 4,7/255) |
| F2 | Spalten zwischen den Wandbalken | realismus (072, 072b) | ✅ online `0053943` (dunkle Fugenhülle; GPU-Totale 6 → 8/10, keine Lichtlecks) |
| X1 | Ship-It-Papierschiff auf dem Bach | world (073) | ✅ online `0222081` (Ausschnitt 9/10, Dorf 6/10); zwei Feinschliff-Varianten geprüft und verworfen (Dorf 6 bzw. 5) |
| X2 | Kakao: Marshmallow anstupsen, geht unter | npc (074, 074b) | ✅ online `812e2af` (GPU-Bildfolge 7/10) |
| X3 | Wunschzettel → Schriftrolle mit Gruß „Der goldene Stern“ | fx (075) | ✅ online `143a1ae` (Desktop und Handy 9/10) |
| X4 | Kerzenflamme schöner | fx (076) | ✅ online `45ae0da` (Tropfenflamme mit Docht, Lichthof gedämpft; Schönheit 7/10, Realismus 3 → 4) |

## R2-LOOK (Auftrag N15) – Stand 02.12. 00:15
Alle Pakete sind auf `main` **und online** (`7ca9743`: Flags an). Rückfall je Paket über `src/config/features.ts`.

| Paket | Flag | Stand | Beleg |
|---|---|---|---|
| Phase 1 Almhütte (Licht R3, Material R3, Feuer, Sitzkamera) | `cabin` | ✅ technisch; Kritik R3 5/3/3/3/4 (Ziel 8 **verfehlt**); Feuer danach 1 → 9/10 | Lead #098, #102, #108 |
| Phase 2 Übergang „Linse“ | `transition` | ✅ Glasdurchtritt 3 → 8/10 | Lead #085, #091 |
| Phase 3 Dorf (Laternen, Fenster, Bodenschatten, Figurenlicht) | `dorfLook` | ✅ Figuren 3 → 5, Fenster 7, Erdung 7 | Lead #105, #110 |
| Phase 3 Waldring (N24/N25 „Viereck“) | live | ✅ 4 Eckmassen → geschlossener Ring | Lead #088, #105 |
| Phase 4 Filmlook | `filmlook` | ✅ +0,4 ms, Letterbox 2,39:1 nur beim Flug | Lead #091 |
| Kugelschnee (N26) | `kugelSchnee` (an, live) | ✅ Schüttelhöhe 15 → 96 %, Rieseln 6 → 9/10 | Lead #108 |
| Mühlen und Kahn (N26) | `kugelLeben` | ✅ 6–7/10, ohne Kosten | Lead #103 |
| Tannen gesund (N22) | live | ✅ Grün 32 → 91 % | Lead #084 |
| Dorfton klar | live | ✅ −25 dB → 0 dB bei 4 kHz | Lead #084 |
| Gespann, Arm, Ausweichen (N27) | live | ✅ Gespann 10/9 | Lead #110 |
| Dorfschnee D1 | `dorfSchnee` | ⛔ aus, ohne Verbesserung (4 → 4) | Lead #099 |

**Nachträge nach Nutzertests (N26–N31, alle online):**
| Meldung | Ergebnis | Beleg |
|---|---|---|
| Schnee nur bis zur Mitte, Kugel wirkt tot (N26) | Schütteln bis 96 % der Kuppel, Dauerschnee 6 → 9/10 | Lead #108 |
| Gespann quer, Arm gehoben, keine Kollision (N27) | Gespann 10/9, Arme unten, Ausweichen | Lead #110 |
| Figuren-Rückseiten (N27) | ❌ offen, drei Wege erprobt | Lead #114 |
| Fensterwelt fehlt (N30) | Sichtweite 8 → 34 m, Himmelskuppel; 7/10 | Lead #121 |
| Maus zu empfindlich (N30) | Hütte −49 %, Dorf −28 %, träger | Lead #124/#125 |
| Tablet/Handy (N31) | Touch-Steuerung | Lead #121 |
| Rückflug: Dorfmusik lief weiter | Außenmusik wechselt beim Abflug, gefiltert | Lead #126 |

**Technik mit allen Kandidaten-Flags** (Lead #101/#102, RTX 5060 Ti):
- Mittel 113–162 FPS
- 0 LINKFAIL
- Hütte: erster Frame 5,8 s, Totale 236 von 240 Draw Calls
- Dorf 157 Draw Calls
- Build 11 MB
- alle Suiten grün

**Bekannte Mängel (offen, ehrlich):**
- **Kritiknote ≥ 8 nicht erreicht:** Hütte 3–5, Dorf 4–6. Die Kritik hält das mit prozeduraler Geometrie ohne Fotoscans für nicht erreichbar.
- **Figuren-Rückseiten (N27):** Nikolaus, Dorfbewohner und Rentier sind von hinten bzw. seitlich verwaschen (2–4/10). Drei Wege wurden erprobt (Material, Mehransicht, Projektion), keiner ist abnahmefähig (Lead #114).
- **Armschwung beim Gehen** steif (2/10), dafür kein gehobener Arm mehr
- ~~Schwarzes Rechteck im Finale~~ behoben: NaN im Nordlicht-Shader (NVIDIA/Vulkan), `f167f1d` (Lead #116)
- Christbaum in der Hütte eher dunkel; eine grünere Variante wurde schlechter bewertet (6 → 5) und nicht übernommen (Lead #121)
- Touch nur mit Chromium-Geräteemulation geprüft, nicht auf echtem iOS-Safari
- Fensterkreuz-Schatten des Mondes nicht eindeutig sichtbar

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
- ~~Screenshots veröffentlichen?~~ ✅ freigegeben (N7, N9: „private IP“), liegen in `docs/ki-nachweis/`.
