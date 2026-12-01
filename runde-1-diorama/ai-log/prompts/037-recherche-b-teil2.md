# Auftrag 037 → schneekugel-recherche · Dossier B, Teil 2 von 2 (R8)

Abnahme: R8

**goal:**
- `docs/recherche/B-figuren-verhalten.md` auf Branch `r1/recherche/b` enthält die Abschnitte 2–6 vollständig, mit Quellen und kurzen TS-Skizzen.
- Umgesetzte Empfehlungen sind markiert (✅ umgesetzt in Commit X / ⏳ offen).
- Die Platzhalter sind entfernt.

**task:**
1. Worktree `_wt/r1-recherche-b`. Zuerst `git merge main` (main enthält jetzt die gemergten N8-Korrekturen `e9315f4` und den Schlitten `d7caefe`).
   Trailer `Agent: schneekugel-recherche / Recherche`, `Modell: claude-sonnet-5`. Log `ai-log/08-recherche.md`.
2. Abschnitte 2–6 nach den vorhandenen Platzhaltern füllen:
   - 2 Beine/Gang (prozedurale Vierbeiner- und Zweibeiner-Animation ohne Rig)
   - 3 GLB-Optimierung
   - 4 NPC-Verhalten (Look-At, Idle, Ausweichen)
   - 5 Kamera, Eis und Schlitten (Headbob, Eis-Reibung, Flug-Neigung, Landen)
   - 6 Quellenliste
3. **Pro Werkzeugaufruf höchstens 120 Zeilen** anhängen (`cat >>` je Abschnitt einzeln). Der letzte Lauf ist an zu langen Einzelaufrufen gescheitert.
4. In der Top-10-Tabelle und in allen Abschnitten markieren, was schon umgesetzt ist. Belegquelle ist `git log main` und der Code, zum Beispiel:
   - Normalen per finiter Differenz → `src/world/figure-motion.ts`
   - Maus-Pitch und Landehilfe → `src/gameplay/sleigh.ts`
   - Rentier-Beinphasen → `figure-motion.ts`
5. Commit. Spielcode nicht ändern, nicht mergen, nicht pushen.

**deliverable:**
- Commit-Hash
- Zeilenzahl der Datei
- Liste der markierten umgesetzten Empfehlungen mit Datei:Zeile
- R8 ✅/❌ mit Beleg
