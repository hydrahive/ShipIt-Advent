# KI-Log: Lead/Architekt (Runde 3)

Format und Regeln: `ai-log/README.md`. Agent: SHIP-IT Projekt-Agent, Modell: Claude Opus 5.5 (Anthropic).

## 001 · 2026-12-13 23:47 – 2026-12-14 00:15 CET · M0
- Runde angelegt (`scripts/neue-runde.sh 3 webapp`), Auftrag wörtlich (N62), Vorschlag „Weihnachtsbäckerei“ (A62), Freigabe und Wünsche (N63).
- `ZIEL.md`, `ARCHITEKTUR.md` (Vertrag, Besitz, Rezept-IDs), Gerüst: `src/core/{types,events,store,router,seiten}.ts`, `main.ts`, `index.html`, `vite.config.ts`.
- Testwerkzeuge kopiert aus `runde-2-minigame/tests/tools/` (Quell-Commit `3e44343`): `browser.mjs`, `mit-sperre.sh`, `port-guard.mjs`, `kachel.py`, `ab-paar.py`.
- Cookie Clicker: `curl -sI https://orteil.dashnet.org/cookieclicker/` → `HTTP/2 403`, `x-frame-options: SAMEORIGIN` ⇒ nicht einbettbar, eigene Hommage (E3).
- Pages: `pages.yml` und `pages-assemble.sh` bauen `runde-3-webapp` mit und legen es unter `/runde-3/` ab (R-Außen-zuerst).

## 002 · 2026-12-14 00:20–00:40 CET · M1-Aufträge 001–006 (parallel)
- Worktrees `_wt/r3-{engine-kochbuch,npc-daten,fx-stil,realismus-bilder,world-egg,audio-timer}`, Branches `r3/<rolle>/<thema>` von `ee32ba7`.
- Briefings wörtlich in `ai-log/prompts/001–006` und `_pflicht.md`. Bilder nach Besitz getrennt: Buch und Rezepte → realismus, Elf → fx, Nikolaus und Klicker → world.
- „Ho ho ho“: `generate_speech` (Standard-TTS) → `_work/assets/r3-hohoho/hohoho-tts-standard.wav`, 2,64 s; `transcribe_audio` (de): „Hororo, hororo, frohe Weihnachten!“. MiniMax-Sprache ist nicht nutzbar (API-Schlüssel fehlt). Die Nachbearbeitung macht world (005).
- `tsconfig`: `allowImportingTsExtensions` für Node-Datentests (`ee32ba7`).

## 003 · 2026-12-14 00:18–00:25 CET · Prüfung und Merge 002 (Daten)
- Bericht d2302742: 27 Rezepte, 90 Zutaten, `test:daten` grün (vegan 9, glutenfrei 11, Diabetes ≤ 5 g 16, nussfrei 16).
- Eigene Stichprobe (`/tmp/r3-stich.ts`): Zimtsterne ei+nuesse, Kinderpunsch vegan ohne Allergene, Christstollen gluten/milch/nuesse; `skaliere(vanillekipferl, 0.5)` → „1 Stück ei“, „¼ TL vanille“; Suche „lebkuhen“ → lebkuchen-gugelhupf; Filter ohne Gluten+Nüsse → 7 Rezepte; Tauschtipp Butter → vegane Backmargarine. ✓
- Auffällig, nicht blockierend: Zimtsterne 5,6 g zugesetzter Zucker/Stück → nicht „Diabetes“ (korrekt nach Regel). Elisenlebkuchen nicht in Suche „lebkuhen“ (nur Gugelhupf) → Folgeauftrag Suche.
- Merge `9d3b9fa`. Vertrag: `RezeptInfo.jeStueck.ke` ergänzt (Wunsch npc), toter Kommentar entfernt; `'diabetes'` in `tausch.loest` abgelehnt (Berechnung über Zuckerwerte reicht).
- 006 audio-timer verschickt (5581f92c), da Platz frei.

## 004 · 2026-12-14 00:20–00:35 CET · Prüfung und Merge 003 (Stil/Deko)
- Bericht 26cee22e: STIL.md, basis.css, 12 Schnickschnack-Elemente, 3 Elf-Posen (je ≈ 23 KB), Kontrast AA für alle Textpaare, `tests/deko.mjs` auf GPU grün. G4 als ❌ gemeldet, nur wegen der Lizenz.
- Lead-Entscheidung G4: Mountains of Christmas steht unter Apache-2.0, nicht OFL. Beide Lizenzen sind frei und erlauben Selbst-Hosting, daher wird ZIEL G4 auf „OFL oder Apache-2.0“ präzisiert. → G4 ✅.
- Eigene Bildprüfung `desktop.png` (analyze_image): verspielt-weihnachtlich ✓. Kleinkram für den Feinschliff: Elf-Stiefel am unteren Rand angeschnitten, Sprechblase ohne Zipfel, Elf-Kleidung säuft vor Dunkelgrün ab, Rahmenecken der Zuckerstange.
- Merge `14ef3f5`. Vertrag: `KEYS.deko` ergänzt, Übergangs-Cast in `src/deko/index.ts` entfernt. `main.ts` hängt `deko()` ein und setzt die Rezeptfolge aus `REZEPTE`.
