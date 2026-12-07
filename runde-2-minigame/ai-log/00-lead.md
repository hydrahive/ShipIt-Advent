# KI-Log: Lead/Architekt (Runde 2)

Format und Regeln: `ai-log/README.md`. Noch keine Einträge.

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
