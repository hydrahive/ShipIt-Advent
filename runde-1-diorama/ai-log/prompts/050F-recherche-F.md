# Auftrag 050F → schneekugel-recherche · Dossier F: Physik (R2-LOOK, Phase 0)

Abnahme: K0

**Auftrag des Auftraggebers (wörtlich, Auszug aus `docs/AUFTRAG-R2-LOOK.md`):** „Jedes Dossier: Quellen, 3–5 Referenzbilder beschrieben, konkrete Technik für unsere Three.js-Version, geschätzte Kosten (ms, Draw Calls, MB), Empfehlung.“
Das Ziel ist ein spielbarer Weihnachtsfilm. Der Stil „Modellbau-Optik“ ist abgelöst.

**Thema F:** Kollision und Starrkörper: @dimforge/rapier3d-compat 0.12 ist bereits in node_modules (prüfen, ob es in package.json steht/genutzt wird) vs. three-mesh-bvh (nicht installiert, kein Download erlaubt); Stoff und Äste im Wind (Vertex-Shader-Wind), Partikel in Flüssigkeit für die Kugel (auf docs/recherche/A-kugel-physik.md aufbauen, dort schon umgesetzt markiert), Schnee fällt von angestoßenen Ästen, Schlitten mit Trägheit

**Rahmen:**
- three **0.187** (`node_modules/three`, Beispiele unter `examples/jsm/` prüfen, was wirklich da ist), TypeScript, Vite, statischer Build
- Mittel: **60 FPS auf einem Mittelklasse-Laptop**, < 300 Draw Calls, Build < 40 MB
- Assets nur selbst erzeugt oder CC0. **Kein Download, keine Installation** (kein npm i, kein curl). Nur prüfen, was schon da ist.
- Stand des Projekts kurz ansehen, nur lesend: `runde-1-diorama/src/fx/post.ts`, `src/fx/finish.ts`, `src/core/app.ts`, `docs/recherche/A-*.md`, `B-*.md`

**Ergebnis:** `runde-1-diorama/docs/recherche/F-*.md` im Worktree `_wt/r1-recherche-r2b` (Branch `r1/recherche/r2b`, gemeinsam für E und F)
1. Kurzfazit (5 Zeilen)
2. Empfehlungstabelle: Technik | Wirkung | Kosten (ms Mittel, Draw Calls, MB) | Empfehlung (bauen / Hoch-only / nicht) | three-Klasse bzw. Datei
3. Je Technik ein Abschnitt mit TS-Skizze (≤ 12 Zeilen) und Quellen
4. 3–5 Referenzbilder **beschrieben** (Titel, Quelle bzw. URL, was daran wichtig ist), keine Bilddateien
5. Quellenliste

**Regeln:**
- **Pro Werkzeugaufruf höchstens 120 Zeilen** schreiben (`cat >>`). Das Dossier wird in mehreren Blöcken angehängt.
- Zeitbox ca. 30 min. Lieber kürzer und belastbar.
- Nach dem Schreiben committen: Trailer `Agent: schneekugel-recherche-2 / Recherche`, `Modell: claude-sonnet-5`. Log `ai-log/08-recherche.md`.
- Spielcode nicht ändern. Nicht mergen, nicht pushen.

**deliverable:**
- Commit-Hash
- Pfad und Zeilenzahl
- die Empfehlungstabelle (in den Bericht kopieren)
