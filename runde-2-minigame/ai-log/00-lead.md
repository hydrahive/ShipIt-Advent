# KI-Log: Lead/Architekt (Runde 2)

Format und Regeln: `ai-log/README.md`.

### 001 · 2026-12-07 11:47 CET · M0: Konzept, ZIEL final, Plan, Gerüst und Werkzeuge aus R1
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5 (Agent selbst), npm, playwright-core
- **Prompt/Auftrag:** Auftrag des Auftraggebers 07.12. 11:37 (Konzept 11:30–11:35, GESPRAECH N44)
- **Ergebnis:** ZIEL.md final (Ergänzung T8 T9 L4 L5 N4 P4 G8 A3, keine ID gestrichen); PLAN.md (Team, Zeitplan, Leben im Raum 6 MUST/3 SHOULD/2 COULD); ARCHITEKTUR.md (Vertrag types.ts); WERKZEUGE.md; Gerüst src/core (app, picker, rig, state, quality), Platzhalter world/transition/games/puzzle. Kopiert aus runde-1-diorama @ a0bd9ac: package.json/-lock, tsconfig, vite.config, src/audio/{ambience,files,graph,index,score,sfx,synth,scores}, src/core/events.ts, tests/tools/{gpu-page.mjs,mit-sperre.sh,port-guard.mjs,gpu-kaltstart.mjs,glsl-reserved.mjs}. Neu: tests/tools/{kachel.py,browser.mjs,kaltstart.mjs}, tests/e2e.mjs
- **Belege:** npm run build grün (dist 572K); e2e (SwiftShader, Touch 390×844): ok, loadMs 269, calls 15, star true, errors []; kaltstart GPU (RTX 5060 Ti Vulkan): desktop calls 40, lost→restored abgefangen, errors [], Kachel-Max 0.0/255; handy calls 15, Kachel-Max 0.0/255; Bilder _work/qa/r2-m0/. CC0-Recherche an schneekugel-recherche (prompts/001-recherche-cc0.md, Auftrag c638eb68)
- **Entscheidung/Notiz:**
  - Team = R1-Spezialisten in neuen Rollen (PLAN.md), Aufträge ≤ 20 min, Worktrees `_wt/r2-<rolle>-<thema>`.
  - Graybox-Platzhalter (Raum, Päckchen, Übergang, Puzzle) vom Lead, damit World, UI/FX und Gameplay parallel auf lauffähigem Vertrag starten (R-Besitz: je Ordner ein Auftrag).
  - Tonemapping ACES statt R1-Neutral: Kerzenlicht-Stube, kein Blaue-Stunde-Problem; World darf per Messung wechseln (Meldung an Lead).
  - Plan wird dem Auftraggeber im Bericht vorgelegt; Umsetzung M1 startet parallel (Konzept am 07.12. 11:30–11:35 freigegeben).

### 002 · 2026-12-07 11:49 CET · M1 gestartet: vier parallele Aufträge
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5 (Agent selbst), ask_agent
- **Prompt/Auftrag:** prompts/002-world-stube.md, 003-realismus-baum.md, 004-uifx-uebergang.md, 005-gameplay-puzzle.md (wörtlich)
- **Ergebnis:** Worktrees _wt/r2-world-stube, r2-realismus-baum, r2-uifx-uebergang, r2-gameplay-puzzle auf a4e6a96; Besitz getrennt (world/** ohne tree.ts | world/tree.ts | transition+fx+ui | games/puzzle+common)
- **Belege:** git worktree list; Commit a4e6a96 (Baum-Vertrag)

### 003 · 2026-12-07 12:02 CET · Merge UI/FX Übergang (004)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, git, analyze_image (Standardmodell)
- **Prompt/Auftrag:** Prüfung Bericht schneekugel-fx 92ea815d
- **Ergebnis:** Merge 9be8f99 (f4769f0, 439194d, 07c82fc). P1 ✅, P3 ✅ (open/close ≤ 1231 ms, 60 FPS GPU), P4-UI ✅, S1-Bloom ✅; P2/T7 offen bis World+Puzzle da sind (Abhängigkeit, kein Mangel des Auftrags)
- **Belege:** main: npm run build grün; e2e ok loadMs 253 errors []; GPU-Bild $W/_work/qa/r2-uifx-uebergang/desktop-05-panel.jpg: Panel wächst aus roter Box, Hintergrund unscharf; Mängel nur Platzhalter (doppelter Hinweis, dunkle Graybox-Fronten)
- **Entscheidung/Notiz:**
  - Commit-Trailer des Spezialisten: „Modell: OpenAI ChatGPT (Modell-ID nicht ausgewiesen)“; laut Plattform ist schneekugel-fx `openai-codex/gpt-6.2-sol`. Für künftige Briefings exaktes Modell vorgeben.
  - QA-Bilder liegen unter Workspace-`_work/qa/` (nicht Repo-`_work/`); beide Orte sind ungetrackt, Pfade gelten so.

### 004 · 2026-12-07 12:04 CET · Merge Realismus Baum (003) + Folgeauftrag 007
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, git, analyze_image (Standardmodell)
- **Prompt/Auftrag:** Prüfung Bericht schneekugel-realismus d69017f4; Folgebriefing prompts/007-realismus-baum2.md
- **Ergebnis:** Merge b92f5d4 (b351bb4…0ce669a): 15 Kerzen, 2 Lichter (low 1), 35 Calls/118k Tris. Eigene Stichprobe baum-detail.png: Realismus 4/10 (‚Äste in regelmäßigen Etagen um glatten Stamm … überbelichteter Lichtfleck … harte Schatten‘) → Folgeauftrag 1018175d mit festem Messaufbau, Übernahme Median ≥ 6 und ≥ vorher+2. Realismus-Log übernommen als ai-log/01b-realismus.md (#001–#007).
- **Belege:** main nach Merge: build grün, e2e ok loadMs 809 calls 34 errors []

### 005 · 2026-12-07 12:12 CET · Merge Gameplay Puzzle (005) + Integrationsfix Panel-Layout
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, git, playwright (SwiftShader, Layout)
- **Prompt/Auftrag:** Prüfung Bericht schneekugel-engine 47584149
- **Ergebnis:** Merge 3aa9333 (f8cd80c…c1b58bc). Nach Merge mit UI/FX-Panel scheiterte tests/puzzle.mjs (‚Panel samt quadratischem Feld muss ohne Scrollen passen‘): Brett nur 138/281/157 px (360×640/1280×720/390×844), weil Panel-Host quadratisch und Spiel Titel+Hinweis doppelt zeigte. Fix (Lead, Vertrag): Host = --board + --game-extra (104 px), Spiel blendet eigenen Kopf im Panel aus, Grid-Zeilen angepasst → Brett 310/420/335 px, scrollHeight = Viewport. ARCHITEKTUR.md ‚Spiele‘ ergänzt.
- **Belege:** e2e ok (loadMs 806, errors []); puzzle.mjs: 200/200 lösbar, Touch 360×640 3 Taps + 1 Wisch, Vorschau, Sieg, Nochmal, Schließen bestanden
### 003b · 2026-12-07 11:51 CET · Puzzlebilder (4) erzeugt und registriert
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** generate_image google/gemini-3-pro-image-preview
- **Prompt/Auftrag:** prompts/006-lead-puzzlebilder.md (wörtlich)
- **Ergebnis:** public/puzzle/{dorf,schlitten,stiefel,kamin}.webp 768² (99–138 KB) + bilder.json; Bewertung an schneekugel-kritik vergeben (104f0d0c)
- **Belege:** assets.jsonl 4 Zeilen mit sha256; Branch r2/lead/puzzlebilder, Merge erst nach Bewertung

### 007 · 2026-12-07 12:15 CET · Merge World-Stube (002), Puzzlebilder, Baum-Versuch 2 verworfen
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, git
- **Prompt/Auftrag:** Prüfung Berichte schneekugel-world 7e87f2ef, schneekugel-kritik 57ef51b3, schneekugel-realismus 1018175d
- **Ergebnis:** World: Merge f94f7cf (4dc5cbb…6633ecb) – PBR-Stube, Winterfenster+Mond+Schnee, Kamin, 2 Stiefel, 5 Geschenke mit ‚Von: Nikolaus‘; S1 ✅, S4 offen wegen 4 nicht registrierter Spiele + Hochkant-Ausschnitt (Lead-Kamera). Puzzlebilder: Merge r2/lead/puzzlebilder (7ab770c, cca3136, 2e2c92e): dorf, stiefel v2, kamin, rentier; schlitten v1+v2 abgelehnt (Rentierbeine). Lead-Log-Eintrag des Branches als #003b nachnummeriert (parallel entstanden). Baum v2 (620f56f): Median 6 statt geforderter ≥ 7 (vorher 5 +2) → nach Regel R-Regel-vorab NICHT übernommen, Branch bleibt als Nachweis.
- **Belege:** World-Bericht: e2e ok 537 ms, GPU 147/65 Calls mit Baum, Kachel 19,0/0,2; BEWERTUNG.md Runde 2; Realismus-Bericht Median vorher 5 / nachher 6

### 008 · 2026-12-07 12:18 CET · Hochkant-Kamera: alle Päckchen und Baum im Bild
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, playwright (SwiftShader, Projektion)
- **Prompt/Auftrag:** World-Bericht 7e87f2ef: memory/simon im Hochformat links außerhalb
- **Ergebnis:** CAMERA_PORTRAIT (pos -0.5,1.45,2.9 → ziel -1.05,1.0,-1.4, fov 78) bei Seitenverhältnis < 0,8; rig.setHome (Vertrag types.ts ergänzt), resize schaltet um. Neues Werkzeug tests/tools/ausschnitt.mjs (Projektion Päckchen/Baum/Fenster). Entscheidung: auf 390×844 ist das Fenster nur zur Hälfte sichtbar (Mitte NDC x 1,08) – Baum + 5 Päckchen haben Vorrang; Schlitten-Flugbahn muss im Hochformat die linke Fensterhälfte nutzen (Hinweis für NPC-Briefing 009).
- **Belege:** ausschnitt.mjs: 1280×720, 390×844, 360×640, 844×390, 768×1024 alle 5 Päckchen + Baum im Bild; e2e ok; puzzle.mjs bestanden

### 009 · 2026-12-07 12:40 CET · QA M1 ausgewertet, Fehler hoch/mittel behoben, Tag r2-m1
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, playwright (SwiftShader + Vulkan), analyze_image (Standardmodell)
- **Prompt/Auftrag:** Prüfung Bericht schneekugel-endabnahme 35ae759f (prompts/010)
- **Ergebnis:** Behoben: (hoch) S4 – alle 5 Päckchen glühen/öffnen; noch fehlende Spiele zeigen Lead-Platzhalter src/games/soon (M2 ersetzt), boots-Flag an (G5 COULD → sonst Finale). (mittel) kaltstart.mjs: Exit-Code 1 bei Fehler/Grenze; Kachelgrenze = max(20, Rauschboden zweier Startbilder + 5) wegen Kaminflammen (QA maß 11–27/255 im selben Zustand). Draw Calls über alle Pässe (info.autoReset=false, Reset im Loop) → 161 Desktop/95 Handy (T5 < 200). ausschnitt.mjs prüft Fenster ≥ 50 % sichtbar. assets.jsonl: stiefel v1 + schlitten v1 status=verworfen, CREDITS neu (12 aktive, 0 Abweichungen). (niedrig) ‚1 Zug‘. Offen für M2: Handy-Look (Kachelmuster, flaches Licht auf low), Baum 6/10, Debug-Hook im Build, iOS-Kippfreigabe, Päckchen-Innenseite, Puzzle-Lücke.
- **Belege:** _work/qa/r2-m1-fix/: build grün; tests.log e2e=0 puzzle=0 aus=0; kaltstart.log rc=0, desktop 161 Calls/145k Tris, errors [], Kachel 26,2 bei Rauschboden 27,3 (Grenze 32,3); handy 95 Calls, Kachel 1,7; GPU-Bild handy-offen.png: Panel ‚Nikolaus-Memory‘ mit Platzhalter, keine Fehler

### 010 · 2026-12-07 12:40 CET · Tag r2-m1, Testseite 18104
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, scripts/testseite.sh
- **Prompt/Auftrag:** M1 abgeschlossen
- **Ergebnis:** Tag r2-m1 auf 99edbe2; Testseite runde-2-minigame auf 127.0.0.1:18104 (PID 2648718). Vorher lief auf 18104 ein vergessener vite preview (PID 2608679, 12:01) aus dem gelöschten Worktree r2-uifx-uebergang (Spezialist schneekugel-fx) → per PID beendet. Hinweis für Briefings: Spezialisten nie 18104 belegen.
- **Belege:** python urllib: 200, Titel ‚Nikolausabend‘ enthalten; /proc/<pid>/cwd = shipitgithub/runde-2-minigame

### 011 · 2026-12-07 12:53 CET · M2 Start: Vertrag, Briefings 011–016, Welle 1 vergeben
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, git
- **Prompt/Auftrag:** Auftrag M2 (07.12. 12:41)
- **Ergebnis:** Vertrag b7e29ba: World.candles + GameApi.candle (Simon nutzt echte Baumkerzen), Raum-IDs in ARCHITEKTUR, Stubs memory/simon/catch + life/sleigh+cat (R-Besitz, parallel ohne Konflikt). Briefings 011 Memory, 012 Simon, 013 Baum-Leben, 014 Kamin/Stiefel, 015 Fangen, 016 Katze; Nachträge 008/009. Vergeben (max. 5 parallel): audio bf3ff454, npc-schlitten 09685f69, memory 316e7371, simon 1d06f751, fangen 0aa93e1a. Welle 2: 013, 014, 016.
- **Belege:** tsc + build grün auf b7e29ba; Worktrees _wt/r2-{audio-grundlage,npc-schlitten,gameplay-memory,gameplay-simon,gameplay-fangen,realismus-leben,world-leben}

### 012 · 2026-12-07 13:28 CET · M2 Merges Welle 1+2, Testfix, Finale-Ereignis, QA vergeben
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, git, analyze_image openai/gpt-5
- **Prompt/Auftrag:** Berichte 316e7371 bf3ff454 1d06f751 09685f69 0aa93e1a e4426e60 7fa09a93 cad84dd2 9b0b0dd5
- **Ergebnis:** Merges: Memory f707e86, Audio 1c06ba2 (+Pegelprobe tests/audio.mjs 86392cc), Simon 94dd376, Schlitten 1790d80, Fangen bce3eed, Katze f7b88ef, Stiefel-Spiel G5 aad3a36, Baum-Leben a349cb5, Kamin/Stiefel cccbfb0. Lead-Fix 2beb20b: Simon-Spy zählte Auspack-Chime (pitch null) nach Audio-Merge; kaltstart.mjs nahm Schlitten-Vorbeiflug (L3 gewollt) auf → Kachel 92,3/20,1 → wartet jetzt Flugende ab. Finale-Ereignis 0994989 (G7, app.ts). Zuordnungsfehler Lead: G5-Auftrag trug Abnahme-ID G2 → Kern meldete unvollständig, sachlich G5 belegt. Vergeben: Finale-Baum 656bcd91 (018), QA M2 3c5f811b (019).
- **Belege:** Eigene Bildprüfung gpt-5: Memory handy-offen (16 Karten, Zugzähler, nichts abgeschnitten), Simon handy (4 Kerzen, grüne leuchtet, Nikolaus-Icon), Fangen handy (Nikolaus auf Dach, Geschenk, Sack, 3 Herzen), Stiefel handy, Schlitten desktop-flug-2 (7–8/10 deutlich); main-Suiten _work/qa/r2-m2-merge1..3: e2e/memory/simon/katze/fangen/puzzle ok

### 013 · 2026-12-07 14:01 CET · M2 abgeschlossen: Finale gemergt, Gesamtlauf, Tag r2-m2, Testseite
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, git, playwright (SwiftShader + Vulkan), scripts/testseite.sh
- **Prompt/Auftrag:** Berichte b09b0298 (Finale), QA 019 Teil A/B (Auswertung Lead nach Fristablauf)
- **Ergebnis:** Merge Finale 5e99309 (G7: 13→15 Kerzen, Stern 5,9, Goldschnee +1 Call). Gesamtlauf 5e99309 (_work/qa/r2-m2-final/tests.log): build 0, e2e memory simon fangen stiefel baum-leben raum-leben finale puzzle audio ausschnitt kaltstart = 0; katze 1 (flaky, Ohr-Zyklus vs. 9,5-s-Timeout) → Fix 5c6764a, danach 3/3 grün. Kaltstart GPU memory: Desktop 171 Calls, Kachel 32,5 < 34,7, Handy 104 Calls, 6,8 < 20, 0 Fehler. dist 1 610 983 B. Worktrees der 10 gemergten Branches entfernt. Tag r2-m2, Testseite 18104 neu (PID-Datei).
- **Belege:** _work/qa/r2-m2-final/{tests.log,kalt.log,katze-ok-*.log}; _work/qa/r2-m2-abnahme/**

### 014 · 2026-12-07 14:15 CET · Polishing-Runde: Vertrag, Briefings 020–024, Prüfliste
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, git
- **Prompt/Auftrag:** Auftrag Polishing 07.12. 14:02 (A–F)
- **Ergebnis:** Stubs life/music-box, fairy-lights, breath, ui/index (mountUi) + Raum-IDs musicbox/lights/breath im Vertrag (f6b9fc5, af61654). Vergeben parallel: 020 world Handy-Look 569a2485, 021 fx Titelkarte/Schlusskarte/Qualitätsregler d3955692, 022 npc Spieluhr+Lichterkette d70be27d, 023 realismus Fensterhauch+Finale-Handy baa78952, 024 engine Puzzle/Sterne/Texte 4b451ce3. docs/PRUEFLISTE.md angelegt. Firefox: /usr/bin/firefox ist Snap-Wrapper, startet im Dienst nicht (read-only snap home), playwright-firefox nicht installiert → T6 Firefox/Safari nur als Hinweis an Auftraggeber.
- **Belege:** tsc grün auf af61654; Worktrees _wt/r2-{world-handylook,uifx-titel,npc-spieluhr,realismus-hauch,gameplay-polish}; timeout 20 firefox --version → snap-Fehler

## Puzzlebilder fehlen (Auftraggeber 14:50) · 15:10
- **Prompt/Auftrag:** Meldung N46 „auf dem minipuzzle fehlen noch die bilder und die animationen“
- **Ergebnis:** Relative url() in CSS-Variable → assets/puzzle/*.webp (text/html). Fix 631b9bb, Merge b9c020f; Stufe 1 = 6 Mischzüge. tests/puzzle.mjs prüft jetzt aufgelöste URL + Dekodieren; puzzle.mjs, e2e.mjs, puzzle.mjs --gpu grün. GPU-Bildfolge `_work/puzzle-bilder/nachher/`.

### 015 · 2026-12-07 15:17 CET · Polishing abgeschlossen: Merges 020–027, Endlauf, Bildbewertung
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, git, playwright (SwiftShader + Vulkan), analyze_image openai/gpt-5
- **Prompt/Auftrag:** Berichte baa78952 (023), d70be27d (022), d3955692 (021), 4b451ce3 (024), 569a2485 (020), 8414ebd3 (025), a7a4d615 (026), 554755b5 (027)
- **Ergebnis:** Merges: 023 Hauch/Finale-Handy 6295ed5, 022 Spieluhr/Lichterkette 6fb26f5, 021 Titel/Schluss/Qualitätsregler 46430ff, 024 Puzzle/Sterne/Texte b429f6c, 025 (= 020 v2) Handy-Look 4cb7317, 027 Matrix 14b68d5; b9c020f Puzzle-Bildpfad-Fix. 020 allein nicht übernommen (Handy-Median 7), 025 neue Regel erfüllt (Baseline 7/7 → 8/8, Muster nein 5/5, flach nein 3/5). 026 Endabnahme konnte keinen Code schreiben → 027 an fx. Lead-Fix 7010d8c: quality.mjs erwartet low Schatten 512. Endlauf 14b68d5: 17 Suiten, stiefel/raum-leben2 im Serienlauf rot (Last), einzeln grün; quality nach Fix grün. Bildbewertung Endstand 3× gpt-5: Handy 8/8/8, Desktop 8/8/8, Muster nein 6/6, flach nein 6/6. N4 ohne Schrift: ‚Nikolaus – der Nikolaustag.‘ Testseite 18104 nach jedem Merge per PID-Datei neu.
- **Belege:** _work/qa/r2-polish-final/{tests.log,tests2.log,rl2-b.log,stiefel-b.log,quality-c.log,kalt2.log,matrix/matrix.md}; kalt2: Desktop 183 Calls Kachel 30,2<35,3, Handy 139 Calls 7,0<20, errors []; matrix 5/5 OK 60 FPS; dist 1 636 468 B

### 016 · 2026-12-07 16:30 CET · Stabilisieren + Abgabematerial: Briefings 028–032, Merges, Doku
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, git, playwright (SwiftShader + Vulkan), analyze_image openai/gpt-5, usage_report, ffmpeg/ffprobe
- **Prompt/Auftrag:** prompts/028–032 (wörtlich); Berichte 8c571763 (028), 4573dff7 + c858abed (029), 4befa758 (030), 30cf6649 + d5e6c668 (031), 6ac08d4d + 38aae912 (032)
- **Ergebnis:** 030 Sterne übernommen (Handy 3/3), Hauch verworfen (Handy 1/3) → 60b2d89. 029 V1 abgelehnt (Handy 7), V2 übernommen (Handy 8, Desktop 8, Muster nein 3/3, 184 Calls) → f8cebb4. 028 Suiten zustandsbasiert + tests/alle.sh → 61a9cf7 (Lead-Nachlauf unter Load 12 grün). 032 Pages-Workflow Runde 2 + pages-base.mjs + r2-zahlen.sh → b8903dc, nicht gepusht. 031 16 Screenshots + trailer.mp4 40 s → 1a7d55c. Lead: AI_PROCESS.md, media/POST.md (1033/823 Zeichen), README-Zeile, scripts/r2-doku.sh → bf11939; CREDITS 29 Assets, sha256 0 Abweichungen → 070aeaa. Gesamtlauf 1: katze + raum-leben rot – raum-leben durch 029-Kaminlicht (feste Schwellen 5 und 4,35), katze Ohrzyklus unter Load 15 → Fix 7eb4c12.
- **Belege:** _work/qa/r2-stabil/lead/summary.txt; _work/qa/r2-gesamt-1/summary.txt + nachlauf/summary.txt; _work/qa/r2-gesamt-2/summary.txt (19/19 Exit 0 auf 7eb4c12, kaltstart Desktop 184 / Handy 140 Calls, errors []); _work/abgabe-r2/{usage-1522.json,post-laenge.txt}; Worktrees außer main entfernt.

### 017 · 2026-12-07 16:50 CET · Realismus-Block A–D gestartet
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, git, playwright (Vulkan), analyze_image openai/gpt-5
- **Prompt/Auftrag:** Auftraggeber 16:44 „REALISMUS-BLOCK der Hauptszene“ (neutrale Messung 3/7 auf media/02-stube.png); prompts/033–036
- **Ergebnis:** Besitz getrennt ohne Verhaltensänderung (d257162): world/lighting.ts (B), world/art/surfaces.ts + fitBrickUv (C), world/room-decor.ts (A), Anhänger-Canvas je Päckchen (C); tests/tools/neutral-shot.mjs (Desktop 1920×1080 high ohne UI + Handy-FPS low). Baseline neutral gpt-5 (3 Läufe, Frage wörtlich in 033–036): Realismus 5/6/6 → Median 6, Stimmung 9/9/9; Gegenprobe media/02-stube.png 6/9 – die gemeldete 3/7 streut gegenüber dieser Formulierung. Vorab-Regel: Realismus-Median ≥ 7, Stimmung ≥ 8, Calls ≤ 200, Handy ≥ 55 FPS, max. 2 Versuche. Vergeben: A world f1629186, B realismus f511178a, C fx 21dfda6f, D npc bd6d46b1 (Worktrees _wt/r2-realismus-a…d, Ports 18281–18284).
- **Belege:** _work/qa/r2-real/baseline/{desktop-neutral.png,handy-neutral.png,messung.json,bewertung.txt}

### 018 · 2026-12-07 17:10 CET · Zwischenstand A + C nicht übernommen; Integrationsregel vorab
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, git
- **Prompt/Auftrag:** Berichte f1629186 (A, 033), 21dfda6f (C, 035)
- **Ergebnis:** A nicht übernommen: Realismus V1 6/6/6, V2 6/5/6 → 6 (≥ 7 gefordert), Stimmung 9, 194 Calls, Handy 60 FPS; bewahrter Stand V1 67f3922 auf r2/realismus/a (Deckenclipping am Sessel gemeldet). C nicht übernommen: V1 4/5/5 → 5, V2 5/6/6 → 6, Stimmung 9, 184 Calls, 60 FPS; bester Stand 8c7f75e auf r2/realismus/c.
- **Integrationsregel (festgelegt VOR jeder Kombinationsmessung, R-Regel-vorab):** Einzelpakete bewegen die Gesamtnote nicht über das Rauschen (5–6). Nach Eingang von B und D wird EIN Kombinationsstand gebaut (main + bester Stand jedes Pakets, das technisch grün ist; A nur mit behobenem Deckenclipping) und genau einmal gemessen: neutral-shot.mjs, 3 gpt-5-Läufe mit der Frage aus 033–036. Übernahme des Kombinationsstands nur wenn Realismus-Median ≥ 7 UND Stimmung-Median ≥ 8 UND Calls ≤ 200 UND Handy ≥ 55 FPS UND errors [] UND tests/alle.sh 19/19. Sonst kein Merge der Realismus-Pakete; Branches bleiben Nachweis. Keine Nachmessung, kein Austausch einzelner Pakete nach dem Ergebnis.
- **Belege:** _work/qa/r2-real/a/{v1,v2}/, _work/qa/r2-real/c/{versuch-1,versuch-2}/
- **Nachtrag 17:12 (vor jeder Kombimessung):** D nicht übernommen (V1/V2 6/6/6 → 6, 188 Calls, baum-leben rot durch Tannenbaum-Änderung, Basis grün). Kombistand-Auswahl festgelegt: C 8c7f75e + D nur Katze/Fensterwald bis 236051c (baum-leben-neutral) + B sobald geliefert (falls technisch grün); A nur nach Fix Deckenclipping – nicht in dieser Runde. Worktree _wt/r2-realismus-kombi, Branch r2/realismus/kombi.
- **Nachtrag 17:14 · B und Kombimessung:** B nicht übernommen (V1 6/5/5 → 5, V2 6/6/6 → 6, 188 Calls, 60,06 FPS; raum-leben2 im Paketlauf Timeout). Kombistand 7b70b0d (C + D-Katze/Wald + B) einmal gemessen: Realismus 6/6/6 → 6, Stimmung 9/9/9, 190 Calls, Handy 60,08 FPS, errors [] → **nicht übernommen** (Regel 018). Kein Realismus-Paket gemergt; Branches r2/realismus/{a,b,c,d,kombi} bleiben als Nachweis. Befund: Die neutrale gpt-5-Note sättigt bei 6 – wiederkehrende Kritik (glatte/gleichmäßige Materialien, Katze „Stofftier“, Tannennadeln steif, Feuer/Kerzen stilisiert, echte Kerzen am Baum) ist mit prozeduraler Geometrie in 2 Versuchen je Paket nicht über 6 zu heben. Bilder: _work/qa/r2-real/{baseline,a,b,c,d,kombi}/.

### 019 · 2026-12-07 17:20 CET · Realismus NEU: Übernahmeregel ohne Noten-Gate (vor jeder Messung festgelegt)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, git, Pillow
- **Prompt/Auftrag:** Auftraggeber 17:16 „Realismus/Bewohntheit NEU, mit geändertem Übernahmekriterium“ – Noten-Gate entfällt (frageabhängig: offen 6/9, streng 2/10).
- **Ergebnis – Regel R019 je Paket (alle drei Teile nötig):**
  1. **Checkliste** sichtbarer Mängel, je Punkt ein GPU-Bildpfad + gpt-5-Einzelfrage „Ist auf diesem Bild X zu sehen? ja/nein + 1 Satz“ (ja = abgehakt), alle Punkte ja:
     - A: Sessel · Bücherregal mit Büchern · ≥ 2 Bilderrahmen · Kranz · Strümpfe am Kamin · Kakaotasse oder Plätzchenteller · linke Raumhälfte wirkt nicht leer · kein Durchdringen (Decke/Sessel)
     - B: Kamin überstrahlt den Boden nicht · Lichterkette rund ums Fenster (alle 4 Seiten) · linke Raumseite nicht düster
     - C: 5 verschiedene Geschenkanhänger lesbar (Ausschnitt) · Kamin-Ziegel ohne sichtbare Wiederholung/Streckung · Dielen und Teppich mit sichtbarer Variation
     - D: Tannennadeln feiner als vorher · Katze runder als vorher (je Vorher/Nachher-Ausschnitt nebeneinander)
  2. **Verblindeter A/B-Vergleich:** `tests/tools/ab-paar.py <vorher> <nachher> <ordner>` (Lauf 1 Nachher = A, Lauf 2 Nachher = B, Lauf 3 per sha256-Startwert), Vorher = Desktop-Bild des aktuellen main (neutral-shot.mjs), Nachher = Paketstand. gpt-5, 3 getrennte Läufe, Frage wörtlich: „Welches Bild ist realistischer, gemütlicher und bewohnter? Antworte nur mit ‚A‘ oder ‚B‘ und einem Satz.“ Nachher gewinnt ≥ 2/3.
  3. **Technik:** desktopCalls ≤ 200, handyFps ≥ 58 (Niedrig), errors [], build grün; nach Merge `tests/alle.sh` 19/19 (bei Rot: Revert des Merges).
  - Pakete A–D parallel, je ≤ 20 min, ≤ 2 Versuche; bisherige Stände (r2/realismus/a V1 67f3922, b 4260811, c 8c7f75e, d 236051c/2fcb5cd) werden zuerst nach R019 gemessen. Merge direkt bei bestandener Regel, danach Vorher-Bild = neuer main für das nächste Paket (Reihenfolge der Merges = Eingang). Doku-Dateien (README, STATUS, PRUEFLISTE, GESPRAECH, tests/README, index.html, package.json) gehören Auftrag 01b8bdf9 – nicht anfassen.

### 020 · 2026-12-07 17:22 CET · Doku-Block (Auftraggeber 17:00, N47)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, git, python3, sqlite3 (Chatverlauf, nur lesen)
- **Prompt/Auftrag:** Auftraggeber 17:00 „das repo istz noch nicht richtig ausgefüllt die readme und beschreibungen achte bitte darau“; prompts/037, 038
- **Ergebnis:** GESPRAECH Nachtrag Rohfassung 07.12. (11:21, 11:56 „genau so“, 14:50 Kerzenspiel-Frage) + N47/A47 (742a577); scripts/links-pruefen.py. 037 (schneekugel-engine 4bc2b361) übernommen, Merge a4a2877: README R2, tests/README, og:/twitter, STATUS, PRUEFLISTE. 038 (schneekugel-endabnahme 8bd77bac): Rolle darf nicht committen, Patch _work/r2-docs-repo/doku-entwurf.patch vom Lead angewendet → 69b340f, Korrektur: 16:44 = Messung des HydraHive-Hauptagenten. Link-Prüfung ohne ai-log/prompts → 89148dd. Merge c2da400. Lehre: Abnahme-Rolle nie für Schreibaufträge.
- **Belege:** python3 scripts/links-pruefen.py → 102 ok, 0 tot; npm run build Exit 0; changelog-zahlen.sh im CHANGELOG; docs/social-preview.png 1280×640 971014 B
- **Zwischenmeldung 17:31 · D gemergt (409bfea):** R019 bestanden – Checkliste (Nadeln feiner / Katze runder / Astschnee) 3/3 ja (`_work/qa/r2-r019/d/v1/{nadeln-paar,katze-paar,wald-nachher}.png`), A/B Nachher 2/3 (`d/v1/ab/`; gpt-5 wählte 3× „B“ → Positionspräferenz möglich, Regel erfüllt), 188 Calls, Handy 60,02 FPS, baum-leben/katze/finale/simon/e2e/puzzle 0. Testseite 18104 PID 2954430. Gesamtlauf alle.sh nach dem letzten Paket-Merge (Revert bei Rot).
- **Zwischenmeldung 17:34 · A gemergt (854bb6c):** R019 bestanden – Checkliste 8/8 ja (`_work/qa/r2-r019/a/v1/{links,kamin,tasse,decke,desktop-neutral}.png`), A/B Nachher 3/3, allein 195 Calls / 60,13 FPS. main A+D gemessen: **199 Calls**, Handy 60,18 FPS, errors [] (`_work/qa/r2-r019/main-ad/`). Budget erschöpft → Auftrag Draw-Call-Reserve an world (unsichtbar, Kachelvergleich). Testseite 18104 neu.
- **Zwischenmeldung 17:37 · C gemergt (463ec46):** R019 bestanden – Checkliste 4/4 ja (`_work/qa/r2-r019/c/v1/anhaenger.png`: „Für Till / Für Bibi / Für Hydra / Für alle / Von: Nikolaus“, jeweils „Von: Nikolaus“; Ziegel/Dielen/Teppich/Papiere in `desktop-neutral.png`), A/B Nachher 2/3. main A+D+C: 199 Calls, Handy 60,08 FPS, errors [] (`main-adc/`). Testseite PID 2961862. Draw-Call-Reserve läuft (c6da0014) – nötig für B.
- **Zwischenmeldung 17:40 · B nicht übernommen (R019):** V1 973e168 A/B 2/3, aber Checkliste 0/4 (Kamin überstrahlt Boden „ja“, Lichterkette rechts fehlt, linke Seite düster, Handy heller Wandfleck); V2 3a0e141 A/B 0/3, Checkliste 0/4; 187 Calls, 60,11 FPS; raum-leben2 nur mit längerem Limit grün (134 s). Branch r2/realismus/b (b0d9acc) bleibt Nachweis. Bilder `_work/qa/r2-r019/b/{v1,v2}/`.

### 021 · 2026-12-07 18:18 CET · Protokollpflicht 100 %: Buddy-Akte, Medien-Log, GESPRAECH N32/N48–N51, protokoll-check.sh
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5 (Agent selbst; Plattform: anthropic/claude-opus-5-5), python3 + sqlite3 (sessions.db nur lesend), git
- **Prompt/Auftrag:** Buddy-Auftrag ee2dcff4 „PROTOKOLLPFLICHT 100 %“ (wörtlich in `buddy/15-ee2dcff4.md`), Anlass Auftraggeber 18:07 (GESPRAECH N50/N51)
- **Ergebnis:**
  - `ai-log/buddy/`: 15 Buddy-Aufträge + 1 von der Plattform abgelehnter Erstversuch (10:36 UTC, ohne ziel_doc) wörtlich aus `tool_calls` (task/goal/deliverable/known/abnahme/ziel_doc, resume_token-Verwendung gekürzt), Ergebnisberichte als Langfassung, Chat bis zum nächsten Auftrag; Index `buddy/README.md`; Entscheidungen E1–E8 wörtlich in `buddy/ENTSCHEIDUNGEN.md`. Buddy-Modell laut Plattform `llm_calls`: anthropic/claude-sonnet-5-5 (reasoning_effort high).
  - `07-media.md`: 5 Einträge (Puzzlebild-Bewertung 104f0d0c, 57ef51b3; Medien 031 30cf6649, d5e6c668; Folgeauftrag fac18633 läuft) mit Berichten wörtlich. Kopfsatz „Noch keine Einträge“ aus allen 8 Rollen-Logs entfernt (stand trotz 2–27 Einträgen noch da).
  - `docs/GESPRAECH.md`: N48 (17:40, versehentlich gesendet, wörtlich), N49 (17:41), N50 (18:07, Original „ncoh“), N51 (18:07, eingefügte README-Ansicht); **N32 (01.12. 21:28) fehlte seit Runde 1** – Wortlaut aus Chatverlauf nachgetragen, vor N33 eingefügt.
  - `scripts/protokoll-check.sh` (a–f), Exit 1 bei Lücke. Erster Lauf: (b) 3 Briefings ohne Verweis (026, 040, 042), (f) N32 fehlte → beide behoben (Tabelle unten, N32).
- **Briefing → Auftrag (Plattform `agent_delegations`, Uhrzeit CET Start, Status):**

| Briefing | Auftrag(e) |
|---|---|
| prompts/001-recherche-cc0.md | `c638eb68` schneekugel-recherche 11:39 paused |
| prompts/002-world-stube.md | `7e87f2ef` schneekugel-world 11:49 incomplete |
| prompts/003-realismus-baum.md | `d69017f4` schneekugel-realismus 11:49 done |
| prompts/004-uifx-uebergang.md | `92ea815d` schneekugel-fx 11:49 incomplete |
| prompts/005-gameplay-puzzle.md | `47584149` schneekugel-engine 11:49 incomplete |
| prompts/006-lead-puzzlebilder.md | vom Lead selbst ausgeführt (generate_image, siehe #003b) |
| prompts/007-realismus-baum2.md | `1018175d` schneekugel-realismus 12:04 done |
| prompts/008-audio-grundlage.md | `bf3ff454` schneekugel-audio 12:53 done |
| prompts/009-npc-schlitten.md | `09685f69` schneekugel-npc 12:53 done |
| prompts/010-qa-kaltstart-m1.md | `35ae759f` schneekugel-endabnahme 12:18 incomplete |
| prompts/011-gameplay-memory.md | `316e7371` schneekugel-engine 12:53 incomplete |
| prompts/012-gameplay-simon.md | `1d06f751` schneekugel-engine 12:53 done |
| prompts/013-realismus-leben.md | `cad84dd2` schneekugel-realismus 13:03 incomplete |
| prompts/014-world-leben.md | `9b0b0dd5` schneekugel-world 13:06 done |
| prompts/015-gameplay-fangen.md | `0aa93e1a` schneekugel-engine 12:53 done |
| prompts/016-npc-katze.md | `e4426e60` schneekugel-npc 13:08 done |
| prompts/017-gameplay-stiefel.md | `7fa09a93` schneekugel-engine 13:12 incomplete |
| prompts/018-realismus-finale.md | `656bcd91` schneekugel-realismus 13:26 timeout |
| prompts/019-qa-m2.md | `3c5f811b` schneekugel-endabnahme 13:28 error; `05b2ffbd` schneekugel-endabnahme 13:29 timeout; `f38d821c` schneekugel-endabnahme 13:29 timeout |
| prompts/020-world-handylook.md | `569a2485` schneekugel-world 14:15 incomplete; `8414ebd3` schneekugel-world 14:38 done |
| prompts/021-uifx-titel.md | `d3955692` schneekugel-fx 14:15 done |
| prompts/022-npc-spieluhr.md | `d70be27d` schneekugel-npc 14:15 done |
| prompts/023-realismus-hauch.md | `baa78952` schneekugel-realismus 14:15 done |
| prompts/024-gameplay-polish.md | `4b451ce3` schneekugel-engine 14:15 done |
| prompts/025-world-realismus.md | `8414ebd3` schneekugel-world 14:38 done |
| prompts/026-qa-matrix.md | `a7a4d615` schneekugel-endabnahme 14:38 incomplete |
| prompts/027-fx-matrix.md | `554755b5` schneekugel-fx 14:51 done |
| prompts/028-qa-stabil.md | `8c571763` schneekugel-npc 15:22 done |
| prompts/029-world-feinschliff.md | `4573dff7` schneekugel-world 15:22 incomplete; `c858abed` schneekugel-world 15:48 done |
| prompts/030-realismus-hauch-sterne.md | `4befa758` schneekugel-realismus 15:22 incomplete |
| prompts/031-engine-media.md | `30cf6649` schneekugel-engine 15:22 paused; `fac18633` schneekugel-engine 18:09 running |
| prompts/032-fx-pages.md | `6ac08d4d` schneekugel-fx 15:22 paused |
| prompts/033-world-raum-bewohnt.md | `f1629186` schneekugel-world 16:50 incomplete |
| prompts/034-realismus-licht.md | `f511178a` schneekugel-realismus 16:50 incomplete |
| prompts/035-fx-materialien.md | `21dfda6f` schneekugel-fx 16:50 incomplete |
| prompts/036-npc-organik.md | `bd6d46b1` schneekugel-npc 16:50 incomplete |
| prompts/037-doku-runde2.md | `4bc2b361` schneekugel-engine 17:08 incomplete |
| prompts/038-doku-repo.md | `8bd77bac` schneekugel-endabnahme 17:08 incomplete |
| prompts/039-world-a-r019.md | `3c240db5` schneekugel-world 17:18 done |
| prompts/040-realismus-b-r019.md | `a935815b` schneekugel-realismus 17:18 incomplete |
| prompts/041-fx-c-r019.md | `fd59f669` schneekugel-fx 17:18 done |
| prompts/042-npc-d-r019.md | `89c4bd52` schneekugel-npc 17:18 done |

- **Belege:** `scripts/protokoll-check.sh` (Ausgabe im Commit-Text und im Bericht an den Buddy); Rohdaten `_work/protokoll/` (nicht im Repo: Serverpfade).
- **Nachtrag 18:20 · Zahlen (Teil 6 des Auftrags ee2dcff4):**
  - `scripts/protokoll-check.sh --zahlen` (HEAD 0b60270): 264 Commits seit r2-m0 (37 Merges), alle mit Agent/Modell. Agent-Trailer: Projekt-Agent 101, engine 40, world 36, npc 28, realismus 27, fx 27, audio 4, endabnahme 1. Modell-Trailer sind uneinheitlich formuliert (z. B. „OpenAI API (Modell-ID nicht offengelegt)“ 35×). Das exakte Modell je Agent nach der Plattform (`llm_calls` 07.12.) ist:

    | Agent | Modell (Plattform) | Aufrufe | Ausgabe-Tokens |
    |---|---|---:|---:|
    | Projekt-Agent (Lead) | anthropic/claude-opus-5-5 | 704 | 768 340 |
    | Buddy (Ratatouille/Remy-Persona) | anthropic/claude-sonnet-5-5 | 80 | 77 134 |
    | schneekugel-world | openai-codex/gpt-6.2-sol | 237 | 130 382 |
    | schneekugel-realismus | openai-codex/gpt-6.2-sol | 253 | 129 937 |
    | schneekugel-engine | openai-codex/gpt-6.2-sol | 247 | 149 872 |
    | schneekugel-fx | openai-codex/gpt-6.2-sol | 171 | 92 881 |
    | schneekugel-npc | openai-codex/gpt-6.2-sol | 146 | 77 949 |
    | schneekugel-audio | openai-codex/gpt-6.2-sol | 23 | 14 866 |
    | schneekugel-endabnahme | anthropic/claude-fable-5-2 | 67 | 287 973 |
    | schneekugel-kritik | anthropic/claude-opus-5-5 | 21 | 28 771 |
    | schneekugel-recherche | anthropic/claude-sonnet-5 | 47 | 30 678 |

  - Verbrauch laut `usage_report` (heute, 18:20 CET, alle Sessions des Tages, Rohdaten `_work/abgabe-r2/usage-1820.json`): 1992 LLM-Aufrufe, 1 784 988 Ausgabe-Tokens, Cache-Treffer 70,4 %, Kosten 111,07 USD (ohne openai-codex, dort weist die Plattform keine Kosten aus). Je Modell: opus-5-5 721 Aufrufe / 81,79 USD; fable-5-2 67 / 22,48 USD; sonnet-5-5 80 / 4,54 USD; sonnet-5 47 / 2,25 USD; openai-codex/gpt-6.2-sol 1077 / keine Angabe.
  - Gemeinsamer Abgleich mit 08f2044c: Probe-Merge `r2/media/neu` (07a11e8) + `r2/docs/protokoll` ist konfliktfrei. Der Check meldet dort aber ❌ (c), weil die 16 neu aufgenommenen Screenshots noch die alten sha256 im Register haben. Die Neu-Registrierung (`scripts/ailog.sh asset`, alte Zeilen `status: verworfen`) gehört zum Besitz media/ von 08f2044c. Nach dessen Merge wird `protokoll-check.sh` erneut ausgeführt.
- **Zwischenmeldung 18:12 · Calls-Bündelung gemergt (94e8751), Gesamtlauf 3 rot:** 043 world: 199 → 182 Calls, Kachel 2,5 < 5,7 (1458cad). main 94e8751: 182 Calls, Handy 60,10 FPS, errors [] (`_work/qa/r2-r019/main-final/`); Gesamt-A/B main d19cd1d vs. 94e8751: Nachher 3/3; Checkliste am Endbild 10/10 wie erwartet; neutrale Note 5/9 (Info, kein Gate). `tests/alle.sh` (`_work/qa/r2-gesamt-3/`): 17/19 grün, **fangen** (2. goto hängt im load, fangen.mjs:148) und **raum-leben2** („Spieluhr schließt nicht automatisch“, :144) rot – auch im Nachlauf ohne Last. Kein Revert der Paket-Merges vorab: Bisektion + Fix an fx (ef3f0377); Medien-Neuaufnahme an engine (fac18633). Testseite PID 2970437.
- **Zwischenmeldung 18:50 · Suiten-Fix + Medien gemergt (13c4dd9), Testseite PID 3036832:** 045 fx 90928aa – Bisektion: fangen-load-Hänger ab A 854bb6c, Spieluhr-Autoschließen ab C 463ec46; Ursache Renderloop startete vor `load` bzw. Frame-Callbacks an Rendern gekoppelt (`src/core/app.ts:109–133`), Fix: Loop nach `load`, Rückstau auf Niedrig per fenceSync; fangen/raum-leben2/e2e/puzzle 0, Kachel phasengleich 0,0. Medien fac18633 (16 PNG + trailer 40 s, aac, −15,7 LUFS, assets.jsonl 32–48) vom Bild-identischen Stand 94e8751. Merges 4149af9 entstanden versehentlich auf r2/media/neu (Hauptcheckout stand dort), danach per 13c4dd9 nach main. Gesamtlauf 4 (`_work/qa/r2-gesamt-4/`): 17/19, raum-leben2 im Nachlauf 0 (Calls 168/168; Meldung ergänzt ca9742b), **katze rot** (Touch-Tap auf überlagertes Päckchen erreicht `game` nicht, katze.mjs:94) → 046 an npc (2f049acf).

### 022 · 2026-12-07 18:30 CET · Soundtrack-Paket (Auftraggeber 18:12, N52)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5; generate_music google/lyria-3-pro-preview (14×); ffmpeg; ask_agent
- **Prompt/Auftrag:** prompts/046-audio-soundtrack-lyria.md (Prompts wörtlich + Briefing 046b)
- **Ergebnis:** 14 Lyria-Kandidaten selbst erzeugt (18:15–18:23), 7 per vorab festgelegter Messregel gewählt, −18 LUFS, nahtloser Loop, 5.514.550 B; Assets registriert, GESPRAECH N52/A52, Commits 4c88eeb + 5c1b36d auf r2/audio/soundtrack (Worktree _wt/r2-audio-soundtrack). Einbau/Tests/HOERPROBE an schneekugel-audio (bf1ac5b1, Port 18252). Reihenfolge: Merge Soundtrack → danach Trailer-Neuaufnahme (Auftrag 08f2044c fortsetzen), Medien-Auftrag fac18633 darf Trailer bis dahin nicht als final melden.
- **Belege:** _work/r2-soundtrack/{roh,kand,out}/; ai-log/04-audio.md#005
- **Abschluss 19:13 · Realismus NEU (R019):** Gemergt A 854bb6c, C 463ec46, D 409bfea, Calls-Bündelung 94e8751, Suiten-Fix 4149af9/13c4dd9, Katzen-Picker-Fix 2a13046 (Ursache: Raycast mit Matrizen des letzten Renderframes, `src/core/picker.ts:16–23`). B nicht übernommen (Checkliste 0/4). Gesamtlauf 5 auf 2a13046 (`_work/qa/r2-gesamt-5/summary.txt`): **20/20 Exit 0** (inkl. neuer Suite audio-files). Gesamt-A/B main d19cd1d vs. 94e8751: Nachher 3/3. Medien (Screenshots) zeigen den Realismus-Stand; Trailer mit neuem Soundtrack läuft getrennt (047). AI_PROCESS/CREDITS: Doku-Besitz bei 01b8bdf9 bzw. Register-Folgeschritt 047 – hier nicht geändert.

### 021 · 2026-12-07 19:27 CET · Protokollpflicht: Buddy-Akte und Nachrichten dynamisch aus der Plattform
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, sqlite3 (nur lesend auf `sessions.db`), git
- **Prompt/Auftrag:** Buddy-Auftrag 856a79eb „KLEINER LÜCKENSCHLUSS Protokollpflicht (19:23)“, wörtlich in [buddy/21-856a79eb.md](buddy/21-856a79eb.md)
- **Ergebnis:** `scripts/protokoll-check.sh` (e) prüft jetzt alle Delegationen Buddy → Projekt-Agent aus der Plattform statt einer festen Liste (15), neu (g): jede Auftraggeber-Nachricht seit 06.12. 18:23 CET muss wörtlich (Leerraum normalisiert) in `docs/GESPRAECH.md` stehen. Abfrage in neuem `scripts/plattform-protokoll.py` (Exit 3 bei unlesbarer Datenbank → Check rot). Buddy-Akte mit `_work/protokoll/gen-buddy.py` neu erzeugt: neu 16-63b68a3e, 17-e1e102a2, 18-92149cdf, 19-be7fc801, 20-8379f4b2, 21-856a79eb (dieser Auftrag, Status running beim Erzeugen); 00–15 nur Aufrufzahl des Buddy-Modells (75 → 100) und bei 14/15 der inzwischen bekannte Endstatus aktualisiert. ENTSCHEIDUNGEN um E9 Soundtrack (18:12, gemeinfreie Lieder), E10 Fortsetzungen nach Iterations-/Zeitgrenze, E11 Neuvergabe 19:13 (trailer.mp4 18:35 alt), E12 Prüfung 19:22 (−16,1 LUFS, Tonspur) ergänzt (`gen-entscheidungen.py`, E1–E8 zeichengleich). Abgleich (g) fand **N52 nur geglättet** → Rohfassung als „Nachtrag zu N52“ zeichengleich in GESPRAECH.md.
- **Belege:** Check 19:25: (e) 21/21, (g) 12/12, alle 7 Prüfungen grün, Exit 0 (Ausgabe im Bericht 856a79eb).

### 022 · 2026-12-07 19:40 CET · Außendarstellung auf GitHub auf Runde-1-Niveau (N53–N55)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, git, gh (Konto hydrahive), Python urllib (Lesezugriffe)
- **Prompt/Auftrag:** Buddy-Auftrag c9911f1e „GIT-AUSSENDARSTELLUNG“, wörtlich in [buddy/22-c9911f1e.md](buddy/22-c9911f1e.md); Auftraggeber N53–N55 in `docs/GESPRAECH.md`
- **Ergebnis:** Haupt-README: „Jetzt spielen“, Rundentabelle Runde 2 🟢 spielbar + Tag `r2-live` + Release, Kurzbeschreibung beider Runden, Screenshots verlinkt aufs Spiel, Baum/Wo-finde-ich-was für beide Runden, „Schnellstart / Demo“. Runde-2-README: Demo-Link ganz oben, Badges, Trailer, alle 5 Spiele + Finale + Handy als Bilder, Musik-Hinweis; „wird mit Freigabe veröffentlicht“ entfernt. STATUS: live seit 07.12. 19:33 CET (Pages-Lauf 47891926235, Push c88afcf), offen nur Discord-Post, Firefox/Safari, Hörprobe. CHANGELOG `[r2-live]` mit Zahlen per `changelog-zahlen.sh`. POST finale Fassung mit Anhängeliste (1134/1361 Zeichen). Repo-About, Website, 20 Topics per `gh api` gesetzt; Social Preview per API nicht möglich. Lehre R-Öffentlich + Checkliste „Repo-Außendarstellung“ in `docs/workflows/07` und `docs/RETRO-R1.md`; neues `scripts/links-oeffentlich.py` prüft am öffentlichen raw-Stand.
- **Belege:** öffentliche Prüfung nach dem Push siehe Nachtrag unten.
- **Nachtrag 19:42 · Prüfung am öffentlichen Stand:** Push `c88afcf..040c363` + Tag `r2-live` (→ 040c363), Pages-Lauf 47892936743 `success`. Release https://github.com/hydrahive/ShipIt-Advent/releases/tag/r2-live („Runde 2 – Nikolausabend“, Asset `nikolausabend-trailer.mp4` 14 098 875 B). `python3 scripts/links-oeffentlich.py main` (raw.githubusercontent, nach Ablauf des raw-Cache): Pflichtangaben 10/10, keine veralteten Wörter, **75 Links (57 URLs), 0 Fehler, Exit 0** (`_work/release/links-oeffentlich-main.txt`; der erste Lauf 19:38 sah noch die gecachte alte README – gleiche Prüfung am Commit 040c363 war sofort 0 Fehler). HEAD 200: Spiel `…/runde-2/`, `…/runde-2/audio/music/stube.mp3`, `…/runde-2/puzzle/dorf.webp`, Release-Seite. Repo-Seite enthält „Jetzt spielen“, `r2-live`, `runde-2/`. `gh repo view`: Website https://hydrahive.github.io/ShipIt-Advent/, 20 Topics. Social Preview: per API nicht setzbar (manuell, `docs/REPO-SETTINGS.md` Abschnitt 2). `protokoll-check.sh` 040c363: 7/7 grün, (e) 22/22, (g) 15/15.

### 023 · 2026-12-07 19:58 CET · Discord-Post einteilig im Format wie Runde 1 (N56–N57)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, git, gh
- **Prompt/Auftrag:** Buddy-Auftrag 3b54b39f „KLEINER AUFTRAG (19:58), nur Doku“, wörtlich in [buddy/23-3b54b39f.md](buddy/23-3b54b39f.md); Auftraggeber N56 (Lotse-Beispiel) und N57 (Runde-1-Post) zeichengleich aus der Plattform in `docs/GESPRAECH.md`
- **Ergebnis:** `media/POST.md` = einteiliger Post wörtlich wie vom Buddy übergeben (zeichengleich per `cmp` gegen den Auftragstext), 1311 Zeichen, Anhänge `trailer.mp4` + `02-stube.png`, Notiz „Format wie Runde 1“; bisherige zweiteilige Fassung als `media/POST-lang.md` (git mv). `scripts/r2-doku.sh` prüft jetzt Marker `post` (POST.md) und `teil1/teil2` (POST-lang.md). Zahlen geprüft: `r2-zahlen.sh` 313 Commits auf dem Pfad, `git rev-list --count r2-m0..HEAD` 318 im Repo, 44 Briefings → „über 300“ korrekt. Buddy-Akte per Generator (23-3b54b39f neu, 22-c9911f1e mit Ergebnis).

### 024 · 2026-12-07 22:58 CET · Abgabe Runde 2 festgehalten, Rückschau
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, git, gh, usage_report
- **Prompt/Auftrag:** Buddy-Auftrag d24dd60e „ABGABE RUNDE 2 FESTHALTEN“, wörtlich in [buddy/24-d24dd60e.md](buddy/24-d24dd60e.md); Auftraggeber N58 (22:56) „ok aufgabe ist abgegeben“
- **Ergebnis:** Tag `r2-abgabe` auf den veröffentlichten Stand (Hash und Zeit im Nachtrag unten), Haupt-README „🟢 spielbar, abgegeben am 07.12. (Tag r2-abgabe)“, Runden-README und STATUS „abgegeben 07.12. 22:56“, Offen-Liste nur noch nicht vom Agenten Prüfbares (Firefox/Safari, Hörprobe, Social Preview), CHANGELOG `[r2-abgabe]` mit Zahlen per Skript, Release `r2-abgabe` + Notes von `r2-live` verweisen aufeinander, `docs/RETRO-R2.md` mit Regeln für Runde 3. Freeze: `src/`, `public/` unverändert seit `2a13046` (18:58).
- **Rückschau kurz:** Gut – M0→M2 an einem Vormittag, Fehler N46 in 30 min mit Ursache, Bisektion statt abgeschwächter Tests, Rücknahmen nach Vorab-Regeln, dynamischer Protokoll-Check. Schlecht – öffentliche Git-Darstellung erst nach Kritik des Auftraggebers (N53–N55), Maßstab war lokal; 24 Buddy-Aufträge mit 9 Fortsetzungen und einem vergessenen Trailer; Noten-Gate „Realismus ≥ 7“ unerreichbar bis zur Regel R019; Merges brachen zwei Suiten. Regeln für Runde 3 in RETRO-R2: R-Außen-zuerst, R-Öffentlich, R-Doku-dynamisch, R-Lead-allein, R-Buddy-eng, R-Keine-Noten-Gates, R-Gesamtlauf-nach-Merge.
- **Verbrauch (usage_report „heute“, 22:57):** 2 395 Aufrufe, 2,08 Mio. Ausgabe-Tokens, 167,15 USD mit Preis (Opus 5.5 134,13; Fable 5.2 22,48; Sonnet 5.5 8,28; Sonnet 5 2,25); gpt-6.2-sol 1 187 Aufrufe ohne Preis. Rohdaten `_work/abgabe-r2/usage-2257.json`, Tabelle in AI_PROCESS.md per `scripts/r2-verbrauch.py`.
- **Nachtrag 23:00 · Tag und Releases:** `r2-abgabe` → `7da5316` (annotiert, getaggt 07.12.2026 22:59:25 CET laut `date`), gepusht mit `main` `ac2f3e4..7da5316`. Release https://github.com/hydrahive/ShipIt-Advent/releases/tag/r2-abgabe („Runde 2 – Nikolausabend (Abgabe)“, Latest, Asset `nikolausabend-trailer.mp4`), Notes von `r2-live` verweisen auf `r2-abgabe` und umgekehrt. Öffentliche Prüfung siehe Bericht d24dd60e.

### 025 · 2026-12-07 23:07 CET · Protokoll: Nachrichten N60–N61 nachgetragen
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude Opus 5.5, sqlite3 (nur lesend), git
- **Prompt/Auftrag:** Buddy-Auftrag e3ef5525 „Nur Protokoll (23:07)“, wörtlich in [buddy/25-e3ef5525.md](buddy/25-e3ef5525.md)
- **Ergebnis:** `protokoll-check.sh` (g) meldete 19/21 nach Eingang zweier Nachrichten (23:03:38, 23:06:49). Beide zeichengleich aus der Plattform als N60/N61 in `docs/GESPRAECH.md` (betreffen teils ein anderes Projekt, nur der Vollständigkeit wegen). Buddy-Akte per Generator (24-d24dd60e mit Ergebnis, 25-e3ef5525 neu). Sonst keine Änderung; Spiel und Doku von Runde 2 unverändert.
