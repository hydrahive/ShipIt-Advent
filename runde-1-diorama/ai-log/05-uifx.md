# KI-Log: UI/FX

Format und Regeln: `ai-log/README.md`.

### 001 · 2026-12-01 02:00 CET · Auftrag 021 begonnen
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Partikel, Post-Processing, Finale und Startscreen/HUD auf r1/fx/effekte.
- **Ergebnis:** Basis gemäß Auftrag 3e71a45; Briefing nennt älteren Stand. Vorhandene node_modules verlinkt, keine Installation.
- **Belege:** git worktree list; Architekturvertrag und Briefing 021

### 002 · 2026-12-01 02:00 CET · Schneewirbel und Q-Beben
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Schüttelwolke für Schreibtisch und Dorf.
- **Ergebnis:** Ein GPU-Points-Batch im Kugel-Pivot; 7,4 s, profilspezifische Dichte. Q nutzt vorhandene Glas- und Glocken-SFX; die Schreibtisch-Feder bleibt unverändert.
- **Belege:** src/fx/snow.ts; npm run typecheck grün

### 003 · 2026-12-01 02:01 CET · Qualitätsabhängige Renderpipeline
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Bloom/Vignette und Draw-Call-Zählung.
- **Ergebnis:** Low rendert direkt; Medium/High mit halber/voller erster Bloom-Mip. Schatten-Map wird mit dem Profil gewechselt; renderer.info umfasst nun den gesamten Frame.
- **Belege:** src/fx/post.ts; npm run typecheck grün

### 004 · 2026-12-01 02:03 CET · Spuren und kleine Partikeleffekte
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Schlitten, Kakao, Backstube, Herzen, Schneeballtreffer und Fußspuren.
- **Ergebnis:** Begrenzte VFX-Pools und ein Instancing-Batch für Fußspuren. Schlitten baut seine lokalen Anker intern auf; ohne sichtbare trail-Knoten emittieren die Fallbacks an Kufen und Rentiergespann.
- **Belege:** src/fx/{ambient,motes,footprints}.ts; npm run typecheck grün

### 005 · 2026-12-01 02:04 CET · Finale als Spiel-Effekt
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Baum, Feuerwerk, Nordlicht, Glückwunsch, Musik und Debug-Hook nach Questabschluss.
- **Ergebnis:** Ein Instancing-Batch für die Lichterkette, additive Burst-Points und ein Shader-Band. Figur bleibt steuerbar im Dorf; auf den Finaletrack folgt der bereits synthetisierte Kapellenchor.
- **Belege:** src/fx/finale.ts; src/core/debug.ts; npm run typecheck grün

### 006 · 2026-12-01 02:05 CET · Papieranhänger und winterliches HUD
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Startscreen, HUD, Toasts und Sprechblasen thematisch gestalten.
- **Ergebnis:** Systemserif, CSS-Papier, rote Anhänger und barrierearm dekorierte Zähler; keine Mediendateien.
- **Belege:** src/ui/hud.{ts,css}; npm run build

### 007 · 2026-12-01 02:12 CET · Abnahme im Chromium und Übergabe
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright/Chromium; analyze_image
- **Prompt/Auftrag:** FX-Screenshots und Profilmatrix messen; vollständigen E2E-Durchlauf prüfen.
- **Ergebnis:** Chromium/SwiftShader: FX- und E2E-Durchlauf grün, keine Konsolen-, Seiten- oder HTTP-Fehler, maximal 128 Draw Calls; 684 KiB dist. Sichtcheck bestätigt Schneewirbel, Papier-HUD und Finalebild; Schlitten-Pool in der Egoansicht aktiv, goldene Spur im Standbild nicht eindeutig bestätigt. Keine neuen Assets. Parallel-NPC/World nicht integriert.
- **Belege:** tests/fx.mjs; tests/e2e.mjs; _work/fx/fx.log, _work/fx/e2e-final.log, _work/fx/01–07*.png; Commit für Tests und Feinschliff (dieser Eintrag)

### 008 · 2026-12-01 05:17 CET · 042: Auftrag und frischer Vorher-Lauf
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright; Gemini 2.5 Flash; GPT-4o
- **Prompt/Auftrag:** AA, fotografischer Finish-Pass und Bloom gegen ccdd167 prüfen.
- **Ergebnis:** Vorhandenen Branch fast-forward auf ccdd167 gebracht. Frische Baseline Gemini/GPT-4o: 4/6, 3/6, 3/4, 4/3; historische Noten von 039 weichen ab.
- **Belege:** _work/r9/042-vorher/{capture.log,bewertung.md}

### 009 · 2026-12-01 05:17 CET · AA für das HDR-Szenenziel
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** MSAA in Mittel/Hoch ohne zusätzlichen Draw Call.
- **Ergebnis:** Zwei/vier Samples nach RGBA16F-Capability; nur das Render-/Bloom-Ziel multisampled. Finish-Ziel ohne Depth. Niedrig unverändert.
- **Belege:** src/fx/post.ts; _work/r9/042-aa/

### 010 · 2026-12-01 05:18 CET · Ein Finish-Pass für Kamera und Farbe
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Ränder, Korn, Split-Toning und S-Kurve ohne weiteren Draw Call.
- **Ergebnis:** Linear-HDR-Finish ersetzt Vignette, bestehender OutputPass unverändert im Tonemapping. Die Wärme folgt der Lichtüberblendung; Korn multipliziert statt Schwarz anzuheben. AA-Lauf: Draw Calls 174/178/104/19 unverändert.
- **Belege:** src/fx/finish.ts; _work/r9/042-{aa,finish}/

### 011 · 2026-12-01 05:19 CET · 042: Finish-Intensität halbiert
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Gemini 2.5 Flash; GPT-4o
- **Prompt/Auftrag:** Sicht-Screening der Zwischenstände, bei sinkender Note korrigieren.
- **Ergebnis:** Kontaktbogen-Screening AA 4/6, 5/7, 3/5, 3/5; Finish 5/6, 6/6, 4/5, 3/4. Screening nicht mit Einzelbildnoten gleichsetzen. Finish-Stärke 1 → 0,5; Vanilla-Vignette bleibt.
- **Belege:** _work/r9/042-{aa,finish}/kontakt.png; _work/r9/042-finish-halb/

### 012 · 2026-12-01 05:20 CET · 042: Bloom auf Lichtkerne begrenzt
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Bloom-Schwelle anpassen, ohne diffuse Flächen aufzuhellen.
- **Ergebnis:** HDR-Schwelle 1,02 statt 0,91; weichere Kante, kleinere Streuung und Gewicht für warme Lichtkerne. Keine zusätzliche Shader-Stufe. FX-Test prüft 0/2/4 MSAA-Samples.
- **Belege:** src/fx/post.ts; tests/fx.mjs; _work/r9/042-nachher/

### 013 · 2026-12-01 05:46 CET · 043: Medienpaket aufgesetzt
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Drei Spiel-Screenshots und reproduzierbarer 60-s-Trailer.
- **Ergebnis:** Bestehenden Worktree auf ef17369 gebracht. Werkzeuge und Musik liegen lokal vor. Trailer-Ziel zusätzlich auf 15 MiB durch Git-Hook begrenzt.
- **Belege:** _wt/r1-media-v1; Briefing 043

### 014 · 2026-12-01 05:46 CET · Manueller Render-Takt für Capture
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Zeitschritt und Draw genau einmal pro Capture-Aufruf.
- **Ergebnis:** Nur ?debug&manualClock deaktiviert die rAF-Spielschleife. step akzeptiert 0 < dt ≤ 50 ms; normale Spielseite unverändert.
- **Belege:** src/core/{app,debug}.ts; npm run typecheck; npm run build

### 015 · 2026-12-01 05:56 CET · Aufnahme-Backend und Regression geprüft
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright; FFmpeg
- **Prompt/Auftrag:** Medien unter SwiftShader aufnehmen; falls zu langsam lokales Grafik-Backend verwenden.
- **Ergebnis:** Softwarelauf nach zwei zeitversetzten Checks beendet. NVIDIA Vulkan ist lokal verfügbar; native 1920×1080 bei 30 fps. Backbuffer nur im manuellen Debug-Modus erhalten, damit Standbilder nicht leer ausfallen. E2E und FX nach dem manuellen Takt grün.
- **Belege:** _work/media/{slow-720,e2e.log,fx.log}; src/core/app.ts

### 016 · 2026-12-01 05:59 CET · Drei native Wettbewerbs-Standbilder
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright; Gemini 2.5 Flash
- **Prompt/Auftrag:** Schreibtisch, Dorf und Finale mit Qualität Hoch aufnehmen und optisch prüfen.
- **Ergebnis:** 1920×1080, 1,84/2,15/2,04 MB. Vorbesichtigung: Schreibtisch 8/10 (Reflexionskante), Dorf 7/10 (Randbeschnitt und Figuren), Finale 9/10 (kleine Figuren, Partikel eher Glitzer). Warmup rendert nur den letzten Simulationsschritt.
- **Belege:** media/screenshot-{1-schreibtisch,2-dorf,3-finale}.png; _work/media/stand-final/capture.log

### 017 · 2026-12-01 06:00 CET · Sichtprüfung: Vulkan-Finale separat ersetzt
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Gemini 2.5 Flash
- **Prompt/Auftrag:** Finale auf Sichtfehler im kodierten Trailer prüfen.
- **Ergebnis:** Der Kontaktbogen des ersten GPU-Masters zeigte eine Verdeckung im Finale. Die geprüften letzten PNGs erhalten 7/6/9; die ersten beiden Vorbesichtigungen ergaben 8/7. Nur die letzten 11 Sekunden separat über SwiftShader aufgenommen.
- **Belege:** _work/media/{native,repair,stand-final}; media/README.md

### 018 · 2026-12-01 06:02 CET · 60-Sekunden-Trailer kodiert und registriert
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; FFmpeg; Playwright
- **Prompt/Auftrag:** Motivfolge aus Auftrag 043 mit vier eigenen Musikstücken schneiden.
- **Ergebnis:** H.264, 1920×1080, 30 fps, 1800 Frames, AAC Stereo, 14.462.255 Byte. Vulkan für die ersten 49 s, separates SwiftShader-Finale. Mit Titel, Repo-Link und HydraHive-Abspann.
- **Belege:** media/trailer.mp4; media/README.md; _work/media/{native,repair}/capture.log

### 019 · 2026-12-01 06:02 CET · Medienpaket technisch und visuell abgenommen
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; ffprobe; Gemini 2.5 Flash
- **Prompt/Auftrag:** Abmessungen, Länge, Bildrate, Musikspur und Szene-Reihenfolge prüfen.
- **Ergebnis:** L3 erfüllt: drei 1080p-PNGs, 60-s-MP4. Finaler Kontaktbogen zeigt alle Szenenblöcke; Finale vollständig sichtbar. Bildnoten 7/6/9. E2E, FX und Build grün. Eigene Ports wieder frei.
- **Belege:** _work/media/{ffprobe.json,kontakt.png,verify.log,e2e.log,fx.log,audio-pegel.log}

### 020 · 2026-12-01 13:29 CET · 046: Schrift und Logo begonnen
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Freie lokale Schrift und Wettbewerbslogo im Startbildschirm.
- **Ergebnis:** Great Vibes und Pinyon Script im Offline-Cache nicht vorhanden; kein Download. Kopieren einer Systemschrift verlangt Bestätigung. Browser nutzt zunächst lokal vorhandene Schreibschrift.
- **Belege:** _work/schriftzug/font-offline.log; Basis 85cb3a1

### 021 · 2026-12-01 13:29 CET · Wettbewerbslogo freigestellt
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** Pillow
- **Prompt/Auftrag:** Original-Logo mit transparenter Umgebung.
- **Ergebnis:** Crop x48–885/y77–198; Hintergrundfarbe und lose Dekorschneeflocken entfernt. Eiszapfen sind Seitenrahmen der Infografik.
- **Belege:** public/brand/shipit-adventure.png; CREDITS.md

### 022 · 2026-12-01 13:30 CET · Goldgruß und Signatur im Schreibtisch-HUD
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Grüße oben/unten, Logo als eigenes Siegel und freie Mitte.
- **Ergebnis:** Papiermenü auf Titel und Steuerung reduziert, unveränderte Selektoren. Metallverlauf, langsamer Glanz, reduced-motion und Zustandsübergänge rein per DOM/CSS.
- **Belege:** src/ui/hud.ts; src/ui/hud.css; npm run build

### 023 · 2026-12-01 13:33 CET · Aufnahmepfad und kompakte Auflösung angepasst
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright; GPT-4o
- **Prompt/Auftrag:** PNG-Aufnahme und alle drei Qualitätsstufen prüfen.
- **Ergebnis:** Schreibtisch-PNG blendet die Karte ein, Canvas-Trailer bleibt absichtlich unverändert (dokumentiert). Die Signatur rückt bis 1000 px etwas vom Bedienmenü ab.
- **Belege:** tests/tools/{schriftzug,media-capture}.mjs; media/README.md; _work/schriftzug/bildanalyse-gpt-4o.md

### 024 · 2026-12-01 13:37 CET · Kompaktes Kartenlayout nach Messung korrigiert
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright; GPT-4o
- **Prompt/Auftrag:** Gruß und Siegel in 1920×1080, 1280×720 und 900×600 prüfen.
- **Ergebnis:** Gemessene Überlappung mit dem Menü durch kompaktere Position und höheren Fußtext auf kleiner Ansicht korrigiert. Medien-PNG-Probe erfolgreich. Schrift-Bündel bleibt ohne Offline-Paket/Freigabe offen.
- **Belege:** _work/schriftzug/{final,bildanalyse-gpt-4o.md,media-probe.log}; G6/G7

#### GPT-4o-Bildanalyse (1920×1080, wörtlich)

> Diese Weihnachtskarte hat ein ansprechendes Design. Hier ist eine Bewertung:
>
> 1. **Edler Eindruck**: Die Karte hat ein festliches und gemütliches Ambiente durch das Schneekugel-Motiv und die warmen Farben. Der Gesamteindruck ist elegant und weihnachtlich.
>
> 2. **Lesbarkeit der Schrift**: Die Schrift ist gut lesbar. Die Farbe hebt sich gut vom Hintergrund ab, obwohl sie in einigen Bereichen wie über dem Schnee etwas verlorengehen könnte.
>
> 3. **Goldene Schrift**: Der goldene Effekt der Schrift ist dezent und passend, könnte aber noch glänzender oder reflektierender wirken, um sich stärker abzuheben.
>
> 4. **Verbesserungspunkte**:
>    - Eventuell könnte der goldene Text durch einen leichten Schatten oder Glanz verstärkt werden, um den edlen Look zu unterstreichen.
>    - Der Text "Till und Hydra" wirkt etwas weniger elegant, eventuell durch die Positionierung oder Schriftwahl.
>
> Insgesamt: Note **8/10**. Das Design ist stimmig, es gibt jedoch noch kleine Anpassungen, um es noch edler wirken zu lassen.

### 025 · 2026-12-01 17:43 CET · 058: Fahrkurve an die Glaswand gebunden
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Linse: langsam anfahren, am Glas verzögern, in beide Richtungen.
- **Ergebnis:** Schnittpunkt der Kamerabahn mit der Kugel; zwei Hermite-Segmente mit gleicher reduzierter Geschwindigkeit am Glas. Flag aus erhält Altverhalten; auf Niedrig bleibt ein kurzer gedämpfter Blitz. Audio-API nutzt bestehenden whoosh; Tiefpass der Fahrt öffnet am Ziel.
- **Belege:** src/gameplay/desk.ts; src/config/features.ts; Tests erst unter Lastgrenze

### 026 · 2026-12-01 17:44 CET · Schärfezug und Farbsaum im Finish-Pass
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Projizierter Kugelradius, Unschärfe außen und Brechung am Glas.
- **Ergebnis:** Acht Taps nur in der unscharfen Zone, Wölbung/Farbsaum innerhalb derselben Passkette. Projektion und Audio bleiben maßstabsunabhängig. Keine zusätzlichen Targets/Assets.
- **Belege:** src/fx/finish.ts

### 027 · 2026-12-01 17:45 CET · Zeitbasierte Flugbilder und GPU-Messpfad
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Vergleich am gleichen geometrischen Punkt, Hin-/Rückflug und p95 erfassen.
- **Ergebnis:** Zeitbasierter manueller Takt bis zum normierten Radius; Debug liefert Shader-Aktivierung. GPU-Modus misst drei gewärmte Fahrten. E2E akzeptiert beide konfigurierten Dauern; Niedrig prüft weiterhin den DOM-Blitz.
- **Belege:** tests/tools/{r9-shots,fps-gpu}.mjs; tests/e2e.mjs; Syntax geprüft

### 028 · 2026-12-01 17:47 CET · Vorschau-URL der vorhandenen OFL-Schrift korrigiert
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Geerbte Build-Warnung beim Flugtest beseitigen.
- **Ergebnis:** Keine neue Schrift: relativer Vite-Quellpfad zeigte nicht auf die vorhandene Datei in public/fonts. Public-URL wird mit Vite-base aufgelöst.
- **Belege:** src/ui/hud.css; voriger Build in _work/uebergang/first.log

### 029 · 2026-12-01 17:49 CET · 058: Schreibtischfahrt geprüft, übrige Abnahme ausstehend
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright; GPT-4o
- **Prompt/Auftrag:** Fahrt und Bildwirkung verifizieren; GPU und Suiten nur unter Lastgrenze.
- **Ergebnis:** Bei Last 11,21 Build und Schreibtisch mit Linse geprüft: 249/195/194 Draw Calls, je ein whoosh pro Richtung, 0,00 % Weiß am Glas (RGB >235). Last danach über 12; Vergleichsbilder, Suiten und GPU-Nachweis nicht vollständig. Letzte Last 15.46. Flag bleibt aus.
- **Belege:** _work/uebergang/{first.log,desk-on/messung.json,abnahme.sh}

> GPT-4o, einzelne Sichtprüfung von `desk-on/einflug-2.png` (kein Paarvergleich): Ja, der Glasdurchtritt in diesem Bild wirkt filmisch, da er dem Bild eine bemerkenswerte Tiefe und eine atmosphärische Wirkung verleiht. Eine Wölbung und leichte Farbsaumeffekte sind erkennbar, aber sie stören nicht, sondern tragen zur surrealen Darstellung bei.

### 030 · 2026-12-01 17:55 CET · 058: Farbsaum auf den Rand beschränkt
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Lead-Sichtprüfung: Regenbogenstreifen im Schnee und Banding reduzieren.
- **Ergebnis:** Farbversatz von .005 auf .00135 reduziert, schmaler peripherer Ring mit Ausblendung in weißen Lichtern. Neutrales Dither nur im Blur-Zweig; Brechung unverändert.
- **Belege:** src/fx/finish.ts

### 031 · 2026-12-01 18:01 CET · Optik und Sichtfeld wieder an den Flugort gebunden
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Hütten-Anflug überschritt im ersten Vergleich den 300er-Grenzwert.
- **Ergebnis:** Near/Far/FOV und Zielblende folgen derselben Ortskurve wie im Altflug. In der Hütte keine zusätzliche Zielverschiebung für die Sitzkamera. Diagnose gibt auch bei fehlgeschlagenem Draw-Budget den konkreten Messwert aus.
- **Belege:** _work/uebergang/nach-feedback/cabin-1-transition-1.log; desk.ts

### 032 · 2026-12-01 18:11 CET · 058: A/B-Abnahme mit Lastvorbehalt
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright; GPT-4o
- **Prompt/Auftrag:** Flugvergleich, Hüttentotale, Gegenprobe und Vulkan-A/B messen.
- **Ergebnis:** Hütten-Totale 231; im Anflug Schreibtisch 249/249 und Hütte 294/294. Vulkan p95 11,4→12,1 ms (+0,7) bei Startlast 16,22/15,72; max. 356/356 Draw Calls, keine Linkfehler. Hütte: Besser B bzw. Gleich nach Wechsel. Flag bleibt aus.
- **Belege:** _work/uebergang/nach-feedback/{abnahme.log,final,bewertung.md,gpu-0.log,gpu-1.log}

### 033 · 2026-12-01 18:14 CET · 058: Suiten-Nachlauf unter Last dokumentiert
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright
- **Prompt/Auftrag:** Regressionssuiten bei Startlast unter 16 nachholen.
- **Ergebnis:** Sleigh Exit 0 bei Startlast 13,74 (Ende 33,40); E2E Exit 1 bei Startlast 13,82 (Ende 20,88), Blitz vorhanden aber rAF-Flugdauer 4533 ms bei Flag aus. Rest nicht gestartet, Last über 16. Kein Freigabebeleg.
- **Belege:** _work/uebergang/nach-feedback/final/{suiten.log,suiten-retry.log,e2e.log,retry-sleigh.log}

### 034 · 2026-12-01 18:20 CET · Miniatur im Linsen-Anflug scharf halten
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Schärfezug nur außerhalb der projizierten Kugel.
- **Ergebnis:** Blur weich erst jenseits der konservativ gepolsterten Silhouette, einschließlich seitlich versetzter Kameras.
- **Belege:** src/fx/finish.ts

### 035 · 2026-12-01 18:34 CET · Linse: sechs Suiten und GPU-Paar unter Sperre
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright; GPT-5
- **Prompt/Auftrag:** Technikabnahme nach Main-Merge und Einzelbild des neuen Anflugs.
- **Ergebnis:** Sechs Suiten Exit 0; E2E Flag aus 3550 ms. Der Flug erhält realDt, nicht den gekappten dt. RTX 5060 Ti: 10,5→9,3 ms p95, Startlast 16,94→10,26, 0 LINKFAIL. Hüttenflug hat Überlappung von Zimmer, Dorf, Schatten und Glastranmission; 356→357 ist ein Szenenmaximum, kein zusätzlicher Finish-Pass. GPT-5: „6/10. Die Miniatur trennt sich dank starkem Bokeh gut vom Hintergrund, aber ihre eigenen Details wirken weich und leicht verwaschen statt knackscharf.“
- **Belege:** _work/uebergang/sperre/{run.log,e2e.log,gpu-0.log,gpu-1.log,anflug/einflug-1.png}
### 032 · 2026-12-01 18:03 CET · P4: Lift/Gain und Kamin-Weißabgleich
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Dezentes Grading hinter filmlook, Standard aus.
- **Ergebnis:** Getönter Lift unter .001 linear, Gain nur auf Lichtern. Hütte wärmer bei höherer lokaler Feuerintensität, ohne Hütte bleibt der bisherige Warmwert. Keine Änderung an der Hütte.
- **Belege:** src/fx/finish.ts; src/config/features.ts

### 033 · 2026-12-01 18:03 CET · P4: Mittenkorn und Flugbalken ergänzt
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Sichtbares CSS-skaliertes Korn, 2,39:1 nur während der Fahrt.
- **Ergebnis:** Korn nach dem Grading; Balken ganz zuletzt, ohne Körnung. Rampen auf Ein-/Rückflug beschränkt und nach Zustandswechsel zurückgesetzt; Debug liefert Stärken.
- **Belege:** src/fx/{finish,post}.ts

### 034 · 2026-12-01 18:03 CET · P4: Halation in äußeren Bloom-Mips
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Sparsamen warmen Lichthof ergänzen.
- **Ergebnis:** Die äußeren Bloom-Mips werden abgestuft rotwarm, ohne neue Texturzugriffe/Renderpasses; Filmlook aus lässt alle Tints unberührt.
- **Belege:** src/fx/post.ts

### 035 · 2026-12-01 18:04 CET · P4: Aufnahmepunkte und Uhr abgesichert
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Dorf, Kuppelblick und Finale für A/B aufnehmen; Letterbox im manuellen Takt korrekt fortschreiben.
- **Ergebnis:** Shader-Zeit folgt jetzt auch Schritten ohne GPU-Draw; kein zusätzlicher Pass. R9-Option --film liefert drei Vergleichsansichten und prüft das Verschwinden der Balken.
- **Belege:** tests/tools/r9-shots.mjs; src/fx/{index,post,finish}.ts

### 036 · 2026-12-01 18:06 CET · P4: Korn nach 200-%-Sichtprüfung moderat verstärkt
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; GPT-4o
- **Prompt/Auftrag:** Das initiale Korn im vergrößerten Ausschnitt beurteilen.
- **Ergebnis:** GPT-4o: „In beiden Bildern sind keine klaren Anzeichen für ein feines Filmkorn oder eine Punktstruktur zu erkennen, die über die Textur der Spielwelt hinausgeht.“ Danach 2,15 CSS-Pixel und linear .036/.042 statt .021/.027; Schwarz weiterhin ausgenommen.
- **Belege:** _work/fx/p4/korn-200prozent.png; src/fx/finish.ts

### 037 · 2026-12-01 18:11 CET · P4: Bilder und p95 mit Gegenprobe
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright; GPT-4o
- **Prompt/Auftrag:** Filmlook an/aus gegenüberstellen, angehobenes Schwarz und Kosten messen.
- **Ergebnis:** Dorf/Kuppel/Finale: p2 unverändert 16/20/21; 152/139/153 Draw Calls unverändert. A/B und BA jeweils Gleich; Korn auch verstärkt im 200-%-Bild nicht sicher erkennbar. p95 Schreibtisch 11,1→15,3, Dorf 9,7→10,0, Finale 10,1→10,4 ms; Startlast 13,53/14,79, 0 Linkfehler. Filmlook bleibt aus.
- **Belege:** _work/fx/p4/{bewertung.md,korn-final-200prozent.png,film-0,film-final,gpu-ab.log}

### 038 · 2026-12-01 18:22 CET · P4: Nicht nachweisbares Zusatzkorn entfernt
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Schreibtischkosten isolieren und nicht sichtbares Korn streichen.
- **Ergebnis:** Zweiter Hash pro Pixel entfernt; Basiskorn und Linsen-Dither unverändert. Halation ändert nur Uniform-Tints. FPS_DIST und FPS_STATION erlauben A/B mit instrumentierten Builds.
- **Belege:** _work/fx/p4/sperre; src/fx/{finish,post}.ts

### 039 · 2026-12-01 18:22 CET · P4: Funktionsprüfung für Letterbox und Kamin
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Balkenhöhe 2,39:1 bei Hin- und Rückflug, Wärme bei Kamin an/aus messen.
- **Ergebnis:** Prüfung im manuellen Takt; Kamerazustände und Shader-Werte werden als JSON ausgegeben.
- **Belege:** tests/tools/r9-shots.mjs --film-check

### 040 · 2026-12-01 18:42 CET · P4: Leistungsfix und Funktionen unter Sperre belegt
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright
- **Prompt/Auftrag:** Schreibtisch-A/B, Tint-Ablation, Flugbalken und Kaminwärme.
- **Ergebnis:** RTX 5060 Ti p95 7,2→7,6 ms (+0,4); Dorf 8,8→7,7, Finale 7,0→7,0. Alter Filmlook 7,2 und ohne Tints 7,5: historischer +4,2-Ausreißer nicht reproduzierbar, kein Halation-Nachweis. Zusatzkorn entfernt. Balken beidseitig je 0,12808, außerhalb 0; warmth 0,9801→0,2203 bei Feuer aus. Sechs Suiten Exit 0.
- **Belege:** _work/fx/p4/sperre/{run.log,gpu-0.log,gpu-1.log,diag-original.log,diag-neutral.log,funktion.log}
### 025 · 2026-12-01 19:16 CET · D1 vom Dorflook getrennt
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Nach unveränderter Bildnote nur Laternen und Bodendunst mit dorfLook ausliefern.
- **Ergebnis:** Ein eigener opt-in Zweig schaltet Terrainfarben, Pulver-Shader sowie Spur-, Rauheits- und Glitzeränderungen gemeinsam. Unveränderte Basis-Snippets bleiben aktiv; typecheck und build grün.
- **Belege:** src/config/features.ts; src/world/village.ts; _work/dorf/d1-glsl/build-d1.log

### 026 · 2026-12-01 19:18 CET · Reservierte GLSL-Deklarationsnamen im Build erkennen
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Node; TypeScript
- **Prompt/Auftrag:** Reservierte Bezeichner in eingebetteten Shadern mit Dateiposition melden.
- **Ergebnis:** Der Check findet auf 4f84880^ zweimal patch (42:11 und 51:11; Exit 1); auf dem Kopf 98 Dateien ohne Treffer. Fixture deckt Funktionen, Parameter, Mehrfachdeklarationen, Kommentare und verschachtelte Templates ab. Prebuild und Build grün; kein Browserlauf.
- **Belege:** _work/dorf/d1-glsl/{check-alt.log,check-neu.log,check-fixtures.log,build.log,terrain-vergleich.log}

### 045 · 2026-12-01 18:45 CET · 065 A1: Schneewolke bis zur lokalen Kuppel heben
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** N26: kräftiges Schütteln soll Schnee von ganz oben fallen lassen.
- **Ergebnis:** Ein Teil der bestehenden Instanzen steigt in einem kurzen weichen Hub; Zielhöhe folgt lokal der Kuppel. Danach sinken gerade die hoch gewirbelten Flocken etwas schneller, damit kein lang stehender Schleier entsteht.
- **Belege:** src/fx/snow.ts

### 046 · 2026-12-01 18:46 CET · 065 A2: Leises Rieseln in der Miniatur
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Ruheschnee auch am Schreibtisch, in der Hütte und beim Flug.
- **Ergebnis:** Auf den vorhandenen Instanzbatches außen 1/16, innen weiterhin 1/7. Versetzte Startphase, danach Neustart unter der lokalen Decke. Rieseln und Rest der Schüttelwolke separat gezählt.
- **Belege:** src/fx/snow.ts

### 047 · 2026-12-01 18:46 CET · 065 A3: Schüttelhöhe und Ruheschnee getrennt messen
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright
- **Prompt/Auftrag:** Höhe und Absetzen belegen, Ruheschnee nicht zur Restwolke zählen.
- **Ergebnis:** FX prüft die Spitze bei ≥90 %; zeitbasierte Bildfolge und 30-s-Ruhe per --snow, optional Hütte und Vergleichsbuild.
- **Belege:** tests/fx.mjs; tests/tools/r9-shots.mjs

### 048 · 2026-12-01 19:12 CET · 065 A: Simulationsprobe und Sperrblocker dokumentiert
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; TypeScript; Three.js
- **Prompt/Auftrag:** Vorher-/Nachher-Höhe, Ruheschnee und Absetzen belegen.
- **Ergebnis:** Build grün. Vereinfachte Node-Probe mit flachem Boden: 25,49→150,28 von 156 Einheiten; nach 30 s 100/1600 Ruheschneeflocken, nach 18 s 10/1600 Restwolke. Browserblock erhielt die gemeinsame Sperre nach 1500 s nicht (Exit 75); keine Browser- oder GPU-Ergebnisse vorgetäuscht.
- **Belege:** _work/kugel-leben/{build.log,physik-probe.log,run.log,run.sh}

### 049 · 2026-12-01 19:23 CET · Kugelschnee mit Hütte R3 integriert
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Main übernehmen und Aufnahme-Konflikt lösen.
- **Ergebnis:** Start-URL der Hütte behält die manuelle Uhr; der Schnee-Modus nutzt sie ebenso. Beide Flag-Variablen unterstützt, R9_FLAGS hat bei Duplikaten Vorrang. Syntax und Build grün.
- **Belege:** tests/tools/r9-shots.mjs; npm run build

### 050 · 2026-12-01 19:23 CET · Kugelschnee mit Notbremse ausgeliefert
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Standard an, Flag aus mit alter Physik und unverändertem Dorf-Rieseln.
- **Ergebnis:** Schüttelhub, Außen-Rieseln und veränderte Wiederanlauf-/Sinkregeln sind gemeinsam geschaltet. Test und Aufnahmeskript unterscheiden beide Modi.
- **Belege:** src/fx/snow.ts; src/config/features.ts; tests/fx.mjs

### 051 · 2026-12-01 19:35 CET · Schüttelspitze auch auf Niedrig stabilisiert
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** FX-Höhenprüfung nach wiederholtem Schütteln auf Niedrig.
- **Ergebnis:** Der erste Browserlauf erreichte die Höhenassertion nicht. Wenige Flocken nahe der Achse nehmen nun den maximalen lokalen Hub unabhängig vom Zufallswert; übrige Verteilung und Aus-Pfad unverändert.
- **Belege:** _work/kugel-leben/abschluss/fx.log; src/fx/snow.ts

### 052 · 2026-12-01 19:44 CET · Schnee-Abnahme: Einzelhub und Wiederholungsfolge getrennt
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright; GPT-5
- **Prompt/Auftrag:** FX-Suite und deterministische Einzelaufnahme auf jeweils passende Aussage prüfen.
- **Ergebnis:** Einzelhub 39,48→149,92 von 156; 30-s-Ruhe 0→100; nach 18 s 9 Restwolke und 91 Ruheschnee. Höhe bleibt im festen Takt verpflichtend, FX prüft wiederholten Impuls und Absetzen statt die Höhe einer schon seitlich verteilten Wolke.
- **Belege:** _work/kugel-leben/abschluss/final/{bild-0.log,bild-1.log,fx.log}; tests/fx.mjs

### 055 · 2026-12-01 20:54 CET · Vulkan-Finale: NaN vor Bloom isoliert
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright
- **Prompt/Auftrag:** Flag-Ablation und Half-Float-Readback nach Szenenpass.
- **Ergebnis:** 981/978/978/978 NaN-RGB-Kanäle bei a/b/c/d, jeweils ohne Inf. Ohne Kuppel weiterhin NaNs. Ohne Composer-MSAA keine NaNs und kein Block; Bloom-Abschaltung lässt NaNs im Szenenpuffer, verhindert aber die Flächenausbreitung.
- **Belege:** _work/trailer-nan/vorher.log und vorher/

### 056 · 2026-12-01 20:54 CET · HDR-Szenenpuffer auf Vulkan stabilisiert
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Nachgewiesenen NVIDIA-Vulkan-MSAA-Pfad umgehen und Filter absichern.
- **Ergebnis:** Nur NVIDIA/Vulkan verwendet den einschichtigen HDR-Puffer; SwiftShader- und übrige MSAA-Profile bleiben. Bloom und Finish begrenzen ungültige und extreme HDR-Werte; Finale-pow erhält gültige Basis.
- **Belege:** src/fx/{post,finish,finale}.ts; npm run build

### 057 · 2026-12-01 21:09 CET · Vulkan-Trailer gegen Kontextverlust abgesichert
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright; FFmpeg; Pillow
- **Prompt/Auftrag:** Wandernde schwarze Trailerframes diagnostizieren und acht Shots erneut prüfen.
- **Ergebnis:** Nach HDR-Fix noch schwarze Shots. Direktprobe meldet CONTEXT_LOST_WEBGL (37442) bereits beim Szenen-Readback; weder persistenter Canvas noch explizites Ausgabetarget beseitigte den Fehler. Aufnahme beginnt erst nach gültigem Vulkan-Farbpuffer und bricht bei Kontextverlust während eines Shots ab. Erneuter 25-s-Lauf: 0/750 schwarze Frames. FX, E2E und Cabin vor der reinen Capture-Änderung grün.
- **Belege:** _work/trailer-nan/{probe/probe.log,warm/schwarzwerte.log,warm/trailer.mp4,nachher/spiel-finale-a.png,lauf.log}

### 058 · 2026-12-01 21:11 CET · Nordlicht als eigentliche NaN-Quelle bestätigt
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright
- **Prompt/Auftrag:** Einzeländerung am Nordlicht gegen unveränderten HDR-Pfad isolieren.
- **Ergebnis:** Nur abgesichertes pow in finale.ts:48, unveränderte Post-/Finish-Kette von 6991b1b: alle Flag-Varianten 0 NaNs und 0 Inf bei 4× MSAA. Korrektur zum vorherigen Log: MSAA wird nicht deaktiviert; die MSAA-Ablation war eine Diagnose, nicht Teil des Produktcodes. Die negative Basis kann durch Interpolation am Bandrand auftreten; Bloom verbreitete die NaNs.
- **Belege:** _work/trailer-nan/nur-pow.log; src/fx/finale.ts:48

### 059 · 2026-12-01 22:16 CET · Rückflug wählt Außenmusik explizit
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Audio-Regression auf dem Rückflug beheben.
- **Ergebnis:** Der Wechsel lag implizit an der exakten Filterkante .82. Die Linse setzt den Filter nach Landung auf 0, und beim Altflug ist die exakte Kante nicht verlässlich. Szenenwechsel wählt jetzt den Track beim Rückflug; Filter regelt nur noch Klang.
- **Belege:** src/core/app.ts; src/audio/index.ts; tests/audio-ingame.mjs

### 060 · 2026-12-01 22:17 CET · NPC-Test gibt den ersten Renderer frei
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Traffic-Prüfung mit eigener manueller Uhr zuverlässig starten.
- **Ergebnis:** Erste Seite vor zweiter WebGL-Initialisierung schließen. DOM-Bereitschaft plus vorhandener step-Hook statt vollständigem Laden aller Spielressourcen; Traffic-Fehler weiterhin erfassen.
- **Belege:** tests/npc.mjs

### 061 · 2026-12-01 22:31 CET · NPC und Rückflug-Audio unter Sperre geprüft
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright
- **Prompt/Auftrag:** Beide betroffenen Suiten gegen aktuellen Main-Stand mit Fixes laufen lassen.
- **Ergebnis:** Build und Suiten grün. Exklusive Sperre nach 48 s, Startlast 10,90, Audio Exit 0 und NPC Exit 0. Audio filtert beim Rückflug und öffnet am Schreibtisch; Gespann hält vor NPC, 1,46 m Abstand, und fährt nach Freigabe weiter. Der erste Versuch endete schon beim Warten auf die Sperre.
- **Belege:** _work/suiten-npc-audio/{build,run,audio,npc}.log

### 062 · 2026-12-01 23:42 CET · Rückflug-Filter unabhängig vom Playwright-Abtastfenster prüfen
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright
- **Prompt/Auftrag:** Audio-Rückflug nach Touch und Fensterfix prüfen.
- **Ergebnis:** Der Diagnosebuild startet desk synchron in flyout; gemeinsamer Außenfilter, kein neuer Filter. Ziel 976,7 Hz und effektive 976,7 Hz vor der nächsten Rampe trotz Frame-Lücken bis 0,89 s. Test speichert effektive Min-Frequenz im Browser während flyout statt nur per rAF zu pollen. Kein Spielcode geändert. Audio (980,2 Hz) und NPC grün bei Last 12,03/12,40; nach Ablauf des Aufruflimits e2e/cabin exklusiv grün bei Last 15,13/14,79.
- **Belege:** _work/audio-rueckflug/{diagnose,run,nachlauf,audio-ingame,npc,e2e-nachlauf,cabin-nachlauf}.log

### 063 · 2026-12-02 00:13 CET · 075: Wunschzettel und Pergamentdialog
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** N33: Klick auf den Wunschzettel öffnet eine lesbare alte Schriftrolle.
- **Ergebnis:** Vorhandenes Papier-Mesh als Raycast-Ziel; lokale Target-Erweiterung statt Konflikt an CabinTarget. Nativer Dialog blockiert Hintergrund-Eingaben, nicht die Spieluhr. CSS-Pergament ohne neue Assets; Gruß als N33-Platzhalter.
- **Belege:** src/ui/wish-scroll.ts; src/config/wunschzettel.ts; npm run build

### 064 · 2026-12-02 00:55 CET · Nachtrag 075: Der goldene Stern online
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Lead-Abnahme der Schriftrolle nachtragen.
- **Ergebnis:** Laut Lead: Teständerung a0ee67f übernommen, Gruß des Auftraggebers „Der goldene Stern“ eingesetzt, Cabin/Touch/E2E grün und Einzelnoten Desktop/Handy je 9/10. Auf main und online mit 143a1ae.
- **Belege:** Commits a0ee67f, 143a1ae; Lead-Rückmeldung

### 065 · 2026-12-02 00:56 CET · 076: Tropfenflamme aus einem Shaderstreifen
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** N33: weiche, lebendige Kerzenflamme mit Docht und erhaltenem Fade.
- **Ergebnis:** Kameragewandte Karte mit begrenzten HDR-Farben, blauem Fuß und weißem Kern; bestehender Kern wurde zur glühenden Dochtspitze. Seed-Noise statt Sinus, Fade multipliziert Höhe und Transparenz. Interaktions-ID und Hütten-Hitbox unverändert.
- **Belege:** src/world/{candleFlame,desk}.ts; src/world/cabin/lights.ts

### 066 · 2026-12-02 01:13 CET · 076: GPU-Aufnahme und Cabin-Test protokolliert
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright
- **Prompt/Auftrag:** Nahaufnahme vor/nach der Shaderflamme, identische Kamera und GPU.
- **Ergebnis:** Cabin grün und GLSL-Check grün. Erster Vulkan-Lauf vor/nach ohne ersten Frame; Aufnahme versucht jetzt Kontext-Wiederanlauf. Nachläufe warteten noch auf die exklusive Testsperre. Keine Bildnote oder Draw-Call-Zahl ohne Messung.
- **Belege:** _work/kerze/{run,cabin,vorher,nachher,bilder}.log

### 067 · 2026-12-02 01:20 CET · 076: Kontur und Docht nach GPU-Sichtprobe verfeinert
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; GPT-5
- **Prompt/Auftrag:** Zu starker Bloom und überstrahlter Docht bei der ersten Einzelbewertung.
- **Ergebnis:** HDR-Spitzen moderater, längerer blauer Fuß, weichere Kontur und transparente dunkle Dochtzone.
- **Belege:** _work/kerze; src/world/candleFlame.ts

### 068 · 2026-12-02 01:37 CET · 076: Main für Kerzen-Nachschärfung übernommen
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Aktuellen Main in den Kerzenbranch übernehmen.
- **Ergebnis:** Beide Importe im Konflikt erhalten; Marshmallow unverändert.
- **Belege:** src/world/desk.ts

### 069 · 2026-12-02 01:38 CET · 076: Gelbband und blauer Fuß
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 076: Kerze nach Lead-Sichtprüfung nachschärfen.
- **Ergebnis:** Kern maximal 1,52 linear; Gelbband zwischen warmem Kern und orangen Rand, Blau nur im unteren Bereich.
- **Belege:** runde-1-diorama/src/world/candleFlame.ts

### 070 · 2026-12-02 01:38 CET · 076: Gebogener Docht verbindet Wachs und Flamme
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Flamme direkt auf den dunklen Docht setzen.
- **Ergebnis:** 4,8-mm-Zylinder mit gebogener Achse im vorhandenen Geometriebatch; Glut und schmaler Flammenfuß teilen exakt dieselbe Position.
- **Belege:** src/world/{desk,candleFlame}.ts

### 071 · 2026-12-02 01:38 CET · 076: Kerzenhalo gezielt verkleinert
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 076: Kerze nach Lead-Sichtprüfung nachschärfen.
- **Ergebnis:** Lichtintensität der Hüttenkerze halbiert und Dochtglut gedämpft; kein globaler Bloom-Eingriff, Fade unverändert.
- **Belege:** runde-1-diorama/src/world/cabin/lights.ts

### 072 · 2026-12-02 01:41 CET · 076: Einzelbild-Nachschliff der Silhouette
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 076: Kerze nach Lead-Sichtprüfung nachschärfen.
- **Ergebnis:** Bewertung der ersten Nachschärfung 4/7; die Spitze wird sichtbar geneigt, der blaue Mantel am Docht stärker getrennt und die Blendung der oberen Flamme reduziert.
- **Belege:** runde-1-diorama/src/world/candleFlame.ts

### 073 · 2026-12-02 01:46 CET · 076: GPU-Bild und Grenzen der Kerzenabnahme
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; openai/gpt-5; Playwright
- **Prompt/Auftrag:** Endstand auf Vulkan, Draw-Call-Budget und Cabin prüfen.
- **Ergebnis:** 236 Draw Calls im ursprünglichen Hüttenbild, 235 vor dem Nachschliff, aktuell 237; 131 in der Nahaufnahme. Cabin Exit 0, GLSL und Build grün. Vulkan-Bilder vorhanden, Aufnahme-Suite Exit 1 wegen WebGL-Validierungsfehlern in mehreren Materialtypen. GPT-5: Realismus 3/10, Schönheit 7/10, Realismusziel nicht belegt.
- **Belege:** _work/kerze/{vorher,final,nachschliff-final}; nachschliff-final/{gpu,cabin,run}.log

> - Realism: 3/10. The flame is very stylized—symmetrical and static, with heavy uniform bloom, no visible wick or blue/white core, little gradient detail, and no flicker, smoke, or heat distortion.
> - Beauty: 7/10. Warm color and glow create a cozy, pleasing look.
>
> If you want more realism: add a blue/white core at the base around a visible wick, animate flicker with noise-driven distortion, use a gradient from white→yellow→orange, soften and localize the bloom, add subtle smoke/heat shimmer, and let the light affect nearby surfaces with proper falloff.

### 074 · 2026-12-02 02:46 CET · 079: Falschen Lichtball am Fenster isoliert
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Vulkan; GPT-5
- **Prompt/Auftrag:** Fensterlichtball auf derselben Kamera mit und ohne Reflexionsmesh vergleichen.
- **Ergebnis:** Nur cabin-window-reflection ausgeblendet: Zweitball verschwindet, echter Mond bleibt. Glänzende Raum-PMREM-Reflexion entfernt, Frost und Außenwelt unverändert.
- **Belege:** _work/feinschliff/vorher/{fenster,fenster-ohne-reflexion}.png; src/world/cabin/window.ts

### 075 · 2026-12-02 02:57 CET · 079: Vulkan-Sichtprobe und technische Abnahme
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol; Playwright; GPT-5
- **Prompt/Auftrag:** Fensterlichtball und Dorfstandbild prüfen.
- **Ergebnis:** RTX 5060 Ti: Fenster 43→42 Draw Calls, Dorf 179→179. GPT-5 erkennt nach Entfernung keinen zweiten Lichtball, bewertet den stilisierten Fensterblick aber 4/10. Beide GPU-Läufe protokollieren Kaltstart-Kontextverlust mit Wiederherstellung und Validierungsmeldungen. Cabin, E2E, FX und Build grün. Dorf unverändert: matte Laufzeitmaterialien und GLB-MetallicFactor 0, Himmelsnaht nicht reproduziert.
- **Belege:** _work/feinschliff/{vorher,nachher}/{fenster,dorf}.png; run.log; build.log
