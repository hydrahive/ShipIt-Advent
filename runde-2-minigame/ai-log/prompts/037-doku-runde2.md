# 037 · Doku · README und Metadaten Runde 2 – 07.12.2026 17:10 CET
Empfänger: schneekugel-engine · Worktree `_wt/r2-docs-runde2`, Branch `r2/docs/runde2` (Basis: Lead-Commit mit diesem Briefing) · Log `02-gameplay.md` · Port 18285
Abnahme: K1, K2 · Anlass: Auftraggeber 17:00 (GESPRAECH N47) „das repo istz noch nicht richtig ausgefüllt die readme und beschreibungen achte bitte darau“

## Ziel
Wer `runde-2-minigame/` auf GitHub öffnet, versteht in 30 s: was das Spiel ist, wie man es spielt, wie es gebaut und getestet wird, wo der KI-Nachweis liegt. Alle Zahlen kommen aus Skripten (R-Doku-Zahlen), alle Links und Bilder existieren.

## Aufgaben
1. **Neu `runde-2-minigame/README.md`.** Vorlage für Ton und Aufbau: `runde-1-diorama/README.md`. Inhalt in dieser Reihenfolge:
   - Titel `# 🎁 Nikolausabend`, 2–3 Sätze Kurzbeschreibung (Runde 2 „Minigame“, Thema Nikolaus, ruhige Heiligabend-Stube, fünf Päckchen = fünf Minispiele, Spiel wächst aus dem Päckchen).
   - **Spielen:** `https://hydrahive.github.io/ShipIt-Advent/runde-2/` mit dem Hinweis „wird mit Freigabe des Auftraggebers veröffentlicht, bis dahin lokal (siehe Bauen)“. Browser- und Ton-Hinweis wie in R1 (Musik erst nach dem ersten Klick).
   - **Bilder:** 2–4 vorhandene Screenshots aus `media/` einbinden (z. B. `media/02-stube.png`, ein Spiel, `media/h2-stube.png` Handy). Trailer verlinken: `media/trailer.mp4` (Länge per `ffprobe`). Verweis auf `media/README.md` und `media/POST.md`.
   - **Die fünf Spiele** mit 1–2 Sätzen Regel je Spiel, Bedienung und was gespeichert wird (Bestzeit/Highscore, goldener Stern). Quelle ist der Code (`src/games/*/`, `src/games/registry.ts`) und die Anleitungstexte im Panel, nicht das Gedächtnis. Lichter-Simon: Reihenfolge zufällig, die ersten vier Töne enthalten jede Kerze einmal (`src/games/simon/index.ts`, siehe GESPRAECH A46a). Finale (G7) beschreiben.
   - **Im Raum anklickbar:** alle Raum-Ziele aus dem Code (Raum-IDs in `src/core/types.ts`/`docs/ARCHITEKTUR.md`, Auftrag nennt 9). Die Zahl per Befehl ermitteln und den Befehl im Log festhalten. Nennt der Code eine andere Zahl als 9, gilt der Code. Auch was von selbst passiert (Schlitten, Katze …).
   - **Steuerung** Maus/Touch/Tastatur (Esc, Zurück, Wischen), Hinweis-Puls auf Touch.
   - **Qualitätsstufen** Niedrig/Mittel/Hoch: was sich ändert, Automatik auf dem Handy, URL-Parameter `?q=` (aus `src/config/`).
   - **Gerätematrix:** was geprüft ist (Quelle `_work/qa/r2-polish-final/matrix/matrix.md` im Haupt-Repo, `tests/t6-matrix.mjs`) und was nur als Hinweis gilt (Firefox/Safari nicht automatisch geprüft, siehe Lead-Log 014).
   - **Technik:** three.js-Version und Vite-Version aus `package.json`, TypeScript, Audio aus Web-Audio-Synthese plus Musik (gemeinfreie Melodie, Komponist und Jahr aus `CREDITS.md`/`ai-log/04-audio.md`), Draw Calls, `dist/`-Größe. Zahlen aus `scripts/r2-zahlen.sh`.
   - **Bauen, Starten, Testen:** `npm install`, `npm run dev`, `npm run build`, `npm run test:e2e`, `tests/alle.sh`, mit Verweis auf `tests/README.md`.
   - **KI-Nachweis:** [`AI_PROCESS.md`](AI_PROCESS.md), [`ai-log/`](ai-log/), [`CREDITS.md`](CREDITS.md), `ai-log/assets.jsonl`, `docs/` (AUFTRAG, ZIEL, PLAN, STATUS), Gesprächsprotokoll `../docs/GESPRAECH.md`.
   - **Lizenz:** wie Haupt-README („Code vorerst alle Rechte beim Auftraggeber, Assets CC0/gemeinfrei/selbst erzeugt, siehe CREDITS.md“). Nichts Neues erfinden.
2. **Neu `runde-2-minigame/tests/README.md`:** Tabelle aller Suiten (Name, was geprüft wird, Abnahme-IDs, SwiftShader/GPU). Zahl und Liste per Befehl aus `tests/*.mjs` und `tests/alle.sh` (der Auftrag nennt 19, es gilt der Befehl). Aufruf mit `mit-sperre.sh`, Ports, Logs.
3. **`runde-2-minigame/package.json`:** `description` prüfen und ggf. schärfen, `"name"` bleibt `nikolausabend`. Nur Metadaten, keine Abhängigkeiten oder Skripte ändern, `package-lock.json` nicht anfassen.
4. **`runde-2-minigame/index.html`:** Nur im `<head>`: `<title>` und `meta description` prüfen, neu `og:title`, `og:description`, `og:type`, `og:image` (relativ, `media/…`-Bild liegt nicht in `dist/`! Entweder ein vorhandenes Bild in `public/` nutzen oder `og:image` mit der absoluten Pages-URL eines Bildes, das der Pages-Build tatsächlich ausliefert. Prüfe das mit `npm run build` + `ls dist/`), `twitter:card`, `theme-color`, `lang="de"`. Nichts im `<body>`, kein Script.
5. **`docs/STATUS.md`** und **`docs/PRUEFLISTE.md`:** auf Stand 17:00 bringen (Realismus-Block A–D läuft, Lead 017, Doku-Block 018; Abgabematerial fertig; Pages nicht veröffentlicht). PRUEFLISTE: prüfen, ob sie alle fünf Spiele und die Raum-Ziele für den Auftraggeber abdeckt, und Fehlendes ergänzen.
6. Link-Prüfung: `python3 scripts/links-pruefen.py runde-2-minigame/README.md runde-2-minigame/tests/README.md runde-2-minigame/docs/STATUS.md runde-2-minigame/docs/PRUEFLISTE.md` (Repo-Wurzel) → 0 tot. Ausgabe wörtlich in den Bericht.

## Besitz (nur diese Dateien)
neu `runde-2-minigame/README.md`, neu `runde-2-minigame/tests/README.md`, `runde-2-minigame/package.json` (nur `description`), `runde-2-minigame/index.html` (nur `<head>`), `runde-2-minigame/docs/STATUS.md`, `runde-2-minigame/docs/PRUEFLISTE.md`, eigener Log-Eintrag in `ai-log/02-gameplay.md`.
**Nicht anfassen:** `src/**`, `tests/*.mjs`, `public/**`, `AI_PROCESS.md`, `CREDITS.md`, `media/**`, alles außerhalb von `runde-2-minigame/` (gehört 038 bzw. dem Realismus-Block 033–036).

## Pflicht
- Skill `bereich-schneekugel` laden. Worktree existiert, `node_modules`-Symlink liegt. Im Worktree `git config core.hooksPath .githooks`. Nicht mergen, nicht pushen.
- Nichts herunterladen oder installieren.
- Sprache: Deutsch, klar, kurze Sätze, keine Werbesprache. Jede Zahl im Text braucht einen Befehl im Log (R-Doku-Zahlen).
- `npm run build` bleibt grün (wegen index.html), `bash $S node tests/e2e.mjs` grün (0 Konsolenfehler). `S=/var/lib/hydrahive2/workspaces/projects/01a22ec0-a762-770c-9966-c6837da0ad0a/shipitgithub/runde-2-minigame/tests/tools/mit-sperre.sh`, `SHIPIT_PORT=18285`, nie 18104.
- ≤ 20 min. Nach jedem Schritt committen (Hook-Format, Betreff ≤ 72 Zeichen, Trailer `Agent: schneekugel-engine / Doku`, `Modell: <dein exaktes Plattform-Modell>`, Zeile `Abnahme: K1, K2`). Log per `scripts/ailog.sh entry runde-2-minigame 02-gameplay.md …`.
- Bericht: Branch und Hashes, Dateiliste, Link-Check-Ausgabe wörtlich, die Befehle hinter allen Zahlen, Zeit aus `date`, je Abnahme-ID ✅/❌ mit Beleg, offene Punkte.
