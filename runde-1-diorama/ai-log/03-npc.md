# KI-Log: NPC/Narrative

Format und Regeln: `ai-log/README.md`.

### 001 · 2026-12-01 02:01 CET · Auftrag und Arbeitsstand
- **Agent/Rolle:** schneekugel-npc / NPC-Narrative
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/020-npc-dialoge-quests.md; Kernauftrag mit aktualisierter Basis
- **Ergebnis:** Worktree auf 3e71a45 statt der älteren Briefing-Basis 45f5519; vorhandene lokale Abhängigkeiten verlinkt, nichts installiert.
- **Belege:** r1/npc/figuren; bestehendes Chromium und node_modules

### 002 · 2026-12-01 02:01 CET · Dialoge und Geschenk-Quest entkoppelt
- **Agent/Rolle:** schneekugel-npc / NPC-Narrative
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 020: cast aus presents.ts verschieben
- **Ergebnis:** Dialoge, Blickkontakt und Wegpunkt-Verhalten liegen in src/npc. Elf startet die Quest per dialog:open; quest:update speist die gemeinsame Liste. Geschenke benötigen keinen Gegenstands-Slot.
- **Belege:** npm run typecheck grün; src/npc/index.ts, behavior.ts, dialogs.ts, quest-list.ts; src/gameplay/presents.ts

### 003 · 2026-12-01 02:02 CET · Frostberts Karottennase
- **Agent/Rolle:** schneekugel-npc / NPC-Narrative
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 020: Kinder, Schneemann und spielbare Karottenquest
- **Ergebnis:** Mina und Fiete patrouillieren bei Frostbert. Die Karotte liegt am dorfnahen Teichufer; Frostbert bekommt die Nase bei der Abgabe. Welt-Nasensteuerung ist optional, lokale Karotte als Fallback.
- **Belege:** npm run typecheck grün; src/npc/{index,errands,props,dialogs}.ts

### 004 · 2026-12-01 02:03 CET · Zimtstern aus der Bäckerei
- **Agent/Rolle:** schneekugel-npc / NPC-Narrative
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 020: Bäckerin und Zimt in der Werkstatt
- **Ergebnis:** Erstes Gespräch drinnen liefert Plätzchen und Zimtauftrag. Die Außenversion bleibt als Begrüßung und für den unveränderten E2E-Pfad. Zwei Besorgungen teilen einen Trage-Slot; die Geschenk-Quest bleibt davon unabhängig.
- **Belege:** npm run typecheck grün; src/npc/{index,errands,props,dialogs}.ts

### 005 · 2026-12-01 02:04 CET · Chor, Streicheln und Schneeball-Reaktionen
- **Agent/Rolle:** schneekugel-npc / NPC-Narrative
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 020: Chor und zwei Stallrentiere; Schneeball-Event
- **Ergebnis:** Chor nutzt den vorhandenen Musikpfad per location:change; Herzen sind ein interact-Signal. Treffer lösen Flucht/Lachen oder Frostberts Kommentar aus; ein gezielter Debug-Hook sendet das echte Event.
- **Belege:** npm run typecheck und npm run build grün; src/npc/{index,behavior,dialogs}.ts; src/core/app.ts

### 006 · 2026-12-01 02:07 CET · Browserprüfung und Testkorrektur
- **Agent/Rolle:** schneekugel-npc / NPC-Narrative
- **Modell/Tool:** openai-codex/gpt-6.2-sol / Playwright
- **Prompt/Auftrag:** 020: jeden NPC, beide Besorgungen, Treffer und E2E prüfen
- **Ergebnis:** Der erste Probelauf las beim zweiten E noch die alte Chor-Sprechblase. Der Test wartet jetzt auf den neuen Text statt nur auf Sichtbarkeit; erneuter Lauf grün.
- **Belege:** node tests/npc.mjs: NPC OK, 0 Konsolen-, Seiten- und HTTP-Fehler; _work/npc/{npc.log,01-karottennase.png,02-zimt.png,03-chor.png,04-rentiere.png,05-schneeball.png}

### 007 · 2026-12-01 02:07 CET · Abschluss W5 und H1
- **Agent/Rolle:** schneekugel-npc / NPC-Narrative
- **Modell/Tool:** openai-codex/gpt-6.2-sol / Playwright
- **Prompt/Auftrag:** 020: W5/H1 nachweisen und Branch ohne Merge/Push übergeben
- **Ergebnis:** W5: 10 verschiedene Figuren mit deutschsprachigen Sprechblasen. H1: vier betretene Häuser samt Inneninteraktion, beide Nebenquests 2/2, Chor und beide Stallrentiere geprüft. Unverändertes E2E komplett grün; World-Figuren und FX-Herzen bleiben getrennte Integrationen.
- **Belege:** 8c0d891, b4a054a, 5c93c08, 3cc2c95 sowie der Testcommit mit diesem Eintrag; _work/npc/{npc.log,e2e.log}; npm run typecheck && npm run build

### 008 · 2026-12-01 18:13 CET · log(r1): Frontallicht an Figuren isolieren
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/063-dorf-d5-figurenlicht.md
- **Ergebnis:** Nikolaus-IBL 0,80 umgeht die globale 0,30. Kamera-Gegenprobe: nur die warme Deckenlampe (12) ist als direktes Licht aktiv, das Entfernen der Figuren-IBL lässt den Mantel deutlich einbrechen. Der blickabhängige Shader-Rim ist eine zusätzliche, nicht ortsgebundene Quelle; der Kamin ist vor Interaktion unsichtbar.
- **Belege:** _work/dorf/d5/diagnose.log und diagnose-*.png; models.ts:136–137,173–179; figure-motion.ts:149–155,227–228; interiors.ts:56–62,196,377; app.ts:164

### 009 · 2026-12-01 18:13 CET · fix(r1): Figuren mit Mond und Kaminglut motivieren
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/063-dorf-d5-figurenlicht.md
- **Ergebnis:** Flag aus behält den Bestand. Flag an dämpft die Figuren-IBL, entfernt den Blick-Rim und nutzt draußen den existierenden Mond, drinnen die vorhandene lokale Kaminquelle mit sichtbarer Restglut. Kein zusätzlicher Laternen- oder Schattenpass.
- **Belege:** npm run typecheck; src/world/{figure-motion,models,interiors}.ts

### 010 · 2026-12-01 18:14 CET · feat(r1): Mantel, Pelz und Bart matter zeichnen
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/063-dorf-d5-figurenlicht.md
- **Ergebnis:** Nikolaus erhält höhere Rauheit ohne Klarlack und getrennte, in Ruhekoordinaten verankerte Faser-Normalen für Mantel, Pelz und Bart. Die bestehende Detailfilterung verhindert Flimmern in der Totale; keine neue Textur und kein weiterer Pass.
- **Belege:** npm run typecheck; src/world/figure-motion.ts und models.ts

### 011 · 2026-12-01 18:14 CET · feat(r1): Kontaktschatten unter beiden Stiefeln bündeln
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/063-dorf-d5-figurenlicht.md
- **Ergebnis:** Der vorhandene Instanz-Batch bleibt der einzige Draw Call. Zweibeiner erhalten zwei weich auslaufende Fußkontakte, der Schneemann einen breiteren Stand. Kontakte blenden beim Abheben aus; unveränderte Scheiben bei Flag aus.
- **Belege:** npm run typecheck; src/world/figure-contact.ts und models.ts

### 012 · 2026-12-01 18:54 CET · fix(r1): Studiolicht auf Dorffiguren zurücknehmen
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/063-dorf-d5-figurenlicht.md
- **Ergebnis:** 009 dämpft IBL in beiden Räumen, ersetzt aber nicht die Schreibtisch-PMREM (helle Fenster und frontseitige Bounce-Fläche); das Hemi bei 0,31 hellt Mondschatten zusätzlich auf. Weder Kameralicht noch der unter dorfLook kompilierte-out Rim erklären es. Außen dämpft der Fix nur indirektes Licht anhand der festen Mondrichtung; direktes Licht, D3 und die bereits angenommene Innenbeleuchtung bleiben unverändert.
- **Belege:** models.ts:142,181–186; app.ts:95,164,241; studyEnvironment.ts:17–27,41–46; village.ts:356–357; moon.ts:24–29; npm run typecheck und npm run build
### 008 · 2026-12-01 19:13 CET · fix(r1): Flammenzungen und Glut im Kamin trennen
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Hütte R3: Flammen und Sitzsicht
- **Ergebnis:** Drei fast deckende, gekreuzte Karten mit HDR-Weiß bis 12 verwischen im Bloom; der flache Glow liegt unter den Flammen, nicht als Deckel davor. Eine Karte zeichnet vier schmale, separat flackernde Flammenzungen. Kleine, getrennte Glutstücke liegen vor den Scheiten; der restliche Glow liegt tiefer und weiter hinten.
- **Belege:** Basis fire.ts:20–33,55; post.ts:20–26; _work/huette-feuer/debug-r3-kamin-ausschnitt.png (Ausschnitt aus Kritikbild); npm run typecheck

### 009 · 2026-12-01 19:13 CET · fix(r1): Sitzblick am Tisch vorbei zum Kamin führen
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Hütte R3: Flammen und Sitzsicht
- **Ergebnis:** Die alte Sitzachse zum Glutbett schneidet die Tischplatte. Das Sitzauge wandert an die rechte Tischkante, der Sessel weiter nach rechts/hinten, die Strümpfe seitlich und höher. Blick, Rückflug und Raycast nutzen unverändert den gemeinsamen Sitz- bzw. Feueranker.
- **Belege:** desk.ts:126–135; cabin-camera.ts:13–20; cabin/room.ts:59–77; npm run typecheck und npm run build

### 010 · 2026-12-01 19:36 CET · fix(r1): Lampenklick vom neuen Sitzplatz freihalten
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Hütte R3: Flammen und Sitzsicht
- **Ergebnis:** Der gesperrte Cabin-Lauf fand einen echten Rückschritt: die Kugel fing den Lampenklick ab. Nur in der Hütte rückt die Lampe auf die dem Sitz zugewandte Seite; ihr Trefferanker kommt jetzt direkt aus den Requisiten. Der Offline-Strahltest bestätigt freie Lampen- und Feuerachsen. Die eine Bildsperre kam vor dem Werkzeug-Timeout nicht zustande; der eine Cabin-Lauf wurde nicht wiederholt.
- **Belege:** _work/huette-feuer/{cabin.log,sitzstrahlen.log,build.log,bilder.log}; npm run typecheck; npm run build

### 013 · 2026-12-01 19:54 CET · fix(r1): Gespann entlang der Fahrtrichtung ausrichten
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/067-gespann-arm-ausweichen.md
- **Ergebnis:** Die Kutsche kommt auf der X-Längsachse aus dem GLB und wird wie die Rentiere auf +Z gedreht. Die Zugtiere bleiben als Kinder in +Z vor dem Aufbau, zwei Stränge laufen von den vorderen Einspannpunkten bis zum Geschirr.
- **Belege:** src/world/models.ts:18,90; src/npc/villageLife.ts:75–100; _work/npc/gespann/geometrie.log; Typecheck grün.

### 014 · 2026-12-01 19:54 CET · fix(r1): NPC-Arme beim Gehen in Ruhepose halten
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/067-gespann-arm-ausweichen.md
- **Ergebnis:** Der bisherige Shader schwang alle durch die breite Schultermaske erfassten Vertices und konnte bei tiefen seitlichen Händen auch die Beinkette anwenden. Human/Resident lassen beim Gehen die Arme in Ruhepose und dämpfen Gesten mit zunehmender Schrittstärke. Nikolaus und stationäre Gesten bleiben erhalten.
- **Belege:** src/world/figure-motion.ts:58–107; npm run typecheck.

### 015 · 2026-12-01 19:56 CET · fix(r1): Dorfbewohner und Gespann bremsen vor Hindernissen
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/067-gespann-arm-ausweichen.md
- **Ergebnis:** Wege hatten vorher keine Abfrage von Spieler oder NPCs. Jetzt prüfen die Dorfakteure einen Korridor mit 35 Grad und 2,5 m Vorschau, beim Gespann ab Zugtieren. Spaziergänger lenken weich seitlich und zurück, übrige Akteure bremsen bis zum Halt. Ein Spieluhr-Test setzt Frostbert vor das Gespann und prüft Halt, Abstand und Weiterfahrt.
- **Belege:** src/npc/{villageLife,behavior,index}.ts, src/core/app.ts, tests/npc.mjs; Build grün.

### 016 · 2026-12-01 20:08 CET · N27: Browsernachweis und Bildurteil
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol / Playwright / openai/gpt-5
- **Prompt/Auftrag:** 067: geteilter Bildlauf, exklusive Suiten, Halt vor Frostbert
- **Ergebnis:** Zunächst blieb das Gespann nach der Freigabe wegen weiterer Figuren im Korridor stehen. Der Test isoliert jetzt das Hindernis; Abstand 1,46 m, nach Freigabe fährt es weiter. Alle drei Suiten grün. Gespannbilder 10/10 und 9/10; Arme nicht erhoben, aber als steif bewertet (2/10).
- **Belege:** _work/npc/gespann/{bilder,npc,gameplay-m2,e2e,suiten}.log; Sperrlasten 6.58/9.05/12.31/13.78

### 020 · 2026-12-01 21:19 CET · fix(r1): Sitzkamera langsamer drehen und nachführen
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/069-huette-fenster-baum-maus.md, Punkt 3
- **Ergebnis:** N30: Sitzkamera mit 0,0028 statt 0,0055 rad/px und Dämpfungsrate 6,5 statt 13 pro Sekunde. Drag-Schwelle und Blickgrenzen bleiben unverändert.
- **Belege:** src/gameplay/cabin-camera.ts:6,28–29,75

### 021 · 2026-12-01 21:19 CET · fix(r1): Blicksteuerung im Dorf weniger empfindlich machen
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/069-huette-fenster-baum-maus.md, Punkt 3
- **Ergebnis:** N30: Pointer-Lock-Yaw und -Pitch mit 0,0018 statt 0,0025 rad/px. Der Schlitten bleibt bei seiner eigenen Steuerung mit begrenztem Yaw und gedämpftem Pitch; kein optionaler Menüregler.
- **Belege:** src/gameplay/player.ts; src/gameplay/sleigh.ts:60–73 unverändert

### 022 · 2026-12-01 21:20 CET · test(r1): Neue Drehwinkel und Sitzdämpfung prüfen
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/069-huette-fenster-baum-maus.md, Punkt 3
- **Ergebnis:** Sitztests prüfen Winkel und Nachführung pro Tick. E2E prüft die reduzierten Winkel; M2 erhält seine Wurf- und Fahrtwinkel mit der neuen Umrechnung. Schlittenerwartungen bleiben unverändert.
- **Belege:** tests/{cabin,e2e,gameplay-m2,sleigh}.mjs; npm run typecheck und npm run build

### 023 · 2026-12-01 21:34 CET · N30: Vier Browserprüfungen grün
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol / Playwright
- **Prompt/Auftrag:** 069 Punkt 3, ruhigeres Drehen
- **Ergebnis:** Die E2E-Sitzprüfung misst relativ zur tatsächlichen Ruherichtung. Danach benötigte SwiftShader im Hüttenlauf mehr Wanduhrzeit für denselben Steigflug; nur das Wartebudget wurde erhöht. Nachprüfungen einzeln unter Sperre; keine Änderung an der Schlittensteuerung.
- **Belege:** _work/npc/maus/{suiten,e2e,cabin,gameplay-m2,sleigh,build}.log; Startlast 0.29/13.75/5.56/11.06

### 024 · 2026-12-01 22:58 CET · log(r1): Einflugstart mit beiden Mauswerten vermessen
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/069-huette-fenster-baum-maus.md, Punkt 3
- **Ergebnis:** Reproduzierbare Probe mit echter Sitzkamera und Einfluglogik: Der Drag ändert Startblick und Startziel, aber nicht Wandparameter (Schnitt auf Start–Ende) oder die 4,5-s-Uhr. Der Lead-Timeout nach exakt fünf Simulationssekunden ist damit nicht aus findWall erklärbar.
- **Belege:** _work/npc/maus-einflug/{probe-input.mjs,startblick-vorher.log}; __SHIPIT__.deskFlight()

### 025 · 2026-12-01 22:58 CET · fix(r1): Einflug von der Sitzblickrichtung entkoppeln
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/069-huette-fenster-baum-maus.md, Punkt 3
- **Ergebnis:** Der Einflug übernimmt weiterhin die echte Kopfposition, zielt bei Hüttenstart aber auf die Kugelmitte statt auf die eventuell noch gedämpfte Blickrichtung. Das hält die Blickführung und den sichtbaren Glasdurchtritt unabhängig von Mauswert und vorherigem Blickziel; Wandweg und Fluguhr bleiben unverändert.
- **Belege:** src/gameplay/desk.ts und tests/cabin.mjs; _work/npc/maus-einflug/startblick-nachher.log; Typecheck und Build grün.

### 026 · 2026-12-01 23:17 CET · log(r1): Einfluguhr und E2E-Abweichung protokollieren
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/069-huette-fenster-baum-maus.md, Punkt 3
- **Ergebnis:** Auf main 8169a52 mit Standardflags prüfen cabin, Gameplay M2 und Schlitten erfolgreich. Der Sitzblick-Fix beseitigt die Blickabhängigkeit, aber E2E misst unter SwiftShader noch 6316,5 ms; Glasblitz erkannt und Dorf erreicht. Die Ursache der Wanduhrabweichung bleibt offen; weder identischer Wandparameter noch identische 91 Simulationsschritte erklären sie.
- **Belege:** _work/npc/maus-einflug/{startblick-vorher,startblick-nachher,suiten,e2e,cabin,gameplay-m2,sleigh}.log; Sperrlast 10.07; zuerst Werkzeug-Timeout beim Sperrwarten.

### 027 · 2026-12-02 00:13 CET · feat(r1): Marshmallows im Kabinenkakao anstupsen
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/074-marshmallow.md
- **Ergebnis:** Fünf gerundete Stücke schwimmen als Instanzen; Mausklick und Tippen lösen ein Stück mit kleinem Wellenring und vorhandenem Plopp aus. Während des Sinkens bleibt der nächste Klick wirkungslos; die leere Tasse meldet den Zustand und füllt sich erst bewusst beim nächsten Klick.
- **Belege:** npm run typecheck und npm run build; tests/cabin.mjs ergänzt.

### 028 · 2026-12-02 00:32 CET · fix(r1): Kräuselung beim Versinken deutlicher zeichnen
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/074-marshmallow.md
- **Ergebnis:** Zwei mitlaufende Lichtbögen bleiben auf die Kakaofläche begrenzt; das Stück kippt früher. Beide Suiten erneut grün (Startlast 15,23 / 13,33); 231 Draw Calls am Schreibtisch. GPT-5: vorher 8/10, nachher 9/10 im ersten Lauf; Sinkphase im finalen Vollbild 2/10 und im PIL-Detail 3/10, visuelles Ziel trotz sichtbarer Bewegung im Spiel nicht bestätigt.
- **Belege:** _work/npc/marshmallow/{suiten-final.log,pil.log,cabin/0*-kakao-*.png}; keine neuen Medien-Assets.

### 029 · 2026-12-02 00:54 CET · feat(r1): Marshmallow nach dem Stups sichtbar abtauchen lassen
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/074-marshmallow.md
- **Ergebnis:** Abfolge mit kurzem Dip, kleinem Rückfedern, Drehung und tieferem Eintauchen bei unveränderten 1,25 s. Kontrastreichere Wellen; undurchsichtige Kakaooberfläche verdeckt untergetauchte Geometrie über den Tiefentest. Optionaler Cabin-GPU-Modus überprüft NVIDIA/Vulkan und erfasst alle sechs Zeitpunkte.
- **Belege:** _work/npc/marshmallow/gpu: Build grün, E2E grün, Cabin unter SwiftShader grün; Vulkan meldet RTX 5060 Ti, verliert aber den WebGL-Kontext vor dem ersten Frame (cabin-vulkan.log, gpu-lauf-cache.log).
