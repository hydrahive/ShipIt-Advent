# Auftrag 056 → schneekugel-endabnahme · Konzept Phase 2–4 (ohne Code)

Abnahme: K13

**goal:** Für R2-LOOK Phase 2 (Übergang Schreibtisch/Hütte → in die Kugel → Dorf) und Phase 4 (Filmlook über alles) liegt ein umsetzbares Konzept als Datei vor. Es nennt konkrete Techniken, betroffene Dateien, Aufwand und Risiko im Draw-Call- und FPS-Budget und ist in Arbeitspakete für die Spezialisten zerlegt.

**Auftrag:** Neu im Team, Rolle Endabnahme, Kreativtechniken, Erweiterungen. Reiner Konzeptlauf ohne Codeänderung.

**Lesen:**
- `AUFTRAG-R2-LOOK.md`, `ZIEL.md`
- Recherche-Dossiers Phase 0
- Kritik Runde 2
- Ist-Stand auf der Testseite 18104 (`?ff=cabin:1`, Server nicht beenden), Code für Übergang und Postprocessing

**Ergebnis** in `_work/kreativ/konzept-phase2-4.md` (Stücke ≤ 120 Zeilen):
1. Übergang: höchstens 3 Varianten, eine empfohlen
2. Filmlook-Effekte mit ms auf Mittel und Ja/Nein
3. Dorf: die 5 Maßnahmen mit der größten Wirkung pro Aufwand
4. Arbeitspakete (Spezialist, Dateien, Kriterium, Stunden), stabil bis Mi 02.12. 18:00
5. Plan für Endabnahme, Trailer (20–30 s) und 3 Screenshots

**Regeln:** keine Änderung an `src/`, fremde Server nicht beenden, nicht mergen, keine Downloads, tatsächliches Modell nennen.

**known:**
- Hütte läuft parallel (054 → 055a/b), Kritik 2–4 von 10
- Budget Mittel: ca. 110 FPS, Draw Calls ≤ 200–240, Build ≤ 12 MB, Ladezeit < 10 s, +2 ms pro Phase
- Assets nur selbst erzeugt oder CC0
- GPU-Tests bei loadavg < 8
