# Auftrag 050C → schneekugel-recherche · Dossier C: Filmlook im Browser (R2-LOOK, Phase 0)

Abnahme: K0

**Auftrag des Auftraggebers (wörtlich, Auszug aus `docs/AUFTRAG-R2-LOOK.md`):** „Jedes Dossier: Quellen, 3–5 Referenzbilder beschrieben, konkrete Technik für unsere Three.js-Version, geschätzte Kosten (ms, Draw Calls, MB), Empfehlung.“
Das Ziel ist ein spielbarer Weihnachtsfilm. Der Stil „Modellbau-Optik“ ist abgelöst.

**Thema C:** Tonemapping (AgX/ACES/Neutral) und Belichtung, Color Grading per LUT (LUTPass, .cube/3D-Textur, wie erzeugen ohne Download), Tiefenschärfe (BokehPass vs. eigene CoC-Lösung, Kosten), Filmkorn, Bloom mit physikalischen Lichtstärken (candela/lux in three r155+ physicallyCorrectLights-Nachfolger), Ambient Occlusion (GTAOPass in three 0.187 vs. N8AO, Kosten pro Qualitätsstufe), Kamerafahrten und Brennweiten aus dem Kino (Dolly, Schärfeverlagerung, 35/50/85 mm, Sensor-Größe → three fov)

**Rahmen:**
- three **0.187** (`node_modules/three`, Beispiele unter `examples/jsm/` prüfen, was wirklich da ist), TypeScript, Vite, statischer Build
- Mittel: **60 FPS auf einem Mittelklasse-Laptop**, < 300 Draw Calls, Build < 40 MB
- Assets nur selbst erzeugt oder CC0. **Kein Download, keine Installation** (kein npm i, kein curl). Nur prüfen, was schon da ist.
- Stand des Projekts kurz ansehen, nur lesend: `runde-1-diorama/src/fx/post.ts`, `src/fx/finish.ts`, `src/core/app.ts`, `docs/recherche/A-*.md`, `B-*.md`

**Ergebnis:** `runde-1-diorama/docs/recherche/C-*.md` im Worktree `_wt/r1-recherche-r2` (Branch `r1/recherche/r2`, gemeinsam für C und D)
1. Kurzfazit (5 Zeilen)
2. Empfehlungstabelle: Technik | Wirkung | Kosten (ms Mittel, Draw Calls, MB) | Empfehlung (bauen / Hoch-only / nicht) | three-Klasse bzw. Datei
3. Je Technik ein Abschnitt mit TS-Skizze (≤ 12 Zeilen) und Quellen
4. 3–5 Referenzbilder **beschrieben** (Titel, Quelle bzw. URL, was daran wichtig ist), keine Bilddateien
5. Quellenliste

**Regeln:**
- **Pro Werkzeugaufruf höchstens 120 Zeilen** schreiben (`cat >>`). Das Dossier wird in mehreren Blöcken angehängt.
- Zeitbox ca. 30 min. Lieber kürzer und belastbar.
- Nach dem Schreiben committen: Trailer `Agent: schneekugel-recherche / Recherche`, `Modell: claude-sonnet-5`. Log `ai-log/08-recherche.md`.
- Spielcode nicht ändern. Nicht mergen, nicht pushen.

**deliverable:**
- Commit-Hash
- Pfad und Zeilenzahl
- die Empfehlungstabelle (in den Bericht kopieren)
