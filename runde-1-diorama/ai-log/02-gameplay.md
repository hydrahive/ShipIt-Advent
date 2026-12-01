# KI-Log: Gameplay

Format und Regeln: `ai-log/README.md`. Noch keine Einträge.

### 001 · 2026-12-01 01:37 CET · Auftrag 014 begonnen
- **Agent/Rolle:** ChatGPT / Gameplay
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** Engine- und Gameplay-Durchstich gemäß Briefing 014 ab b2289d9.
- **Ergebnis:** Vertrag und Platzhalter gelesen; eigener Worktree; vorhandene Abhängigkeiten lokal verlinkt, keine Installation.
- **Belege:** git worktree list; Briefing 014; ARCHITEKTUR §1–8

### 002 · 2026-12-01 01:40 CET · Core, Schreibtisch und Einflug
- **Agent/Rolle:** ChatGPT / Gameplay
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** Erstes Teilstück: Engine, UI, Einflug und Fußsteuerung.
- **Ergebnis:** Eine gemeinsame Szene, skaliertes deskRoot, Feder am Kugel-Pivot, logarithmischer Einflug, Pointer-Lock und Debug-Look. Favicon-404 aus dem ersten Chromium-Smoke behoben.
- **Belege:** npm run build und npm run typecheck grün; Chromium erreicht village, V=first, W bewegt z=12→10,75, 31 Draw Calls.

### 003 · 2026-12-01 01:42 CET · Begehbare Häuser und Raumaktionen
- **Agent/Rolle:** ChatGPT / Gameplay
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** Zweites Teilstück: Haus rein/raus per E.
- **Ergebnis:** 0,35-s-Fade, separate Sichtbarkeit, Wandkollision und ankergestützte Aktionen. Werkstatt/Kapelle über extraHouses; benutzbare Graybox-Objekte, bis die Weltoptik integriert ist.
- **Belege:** npm run build grün; Chromium-Smoke: bakery und livingroom jeweils Aktion, Außenwelt aus, Rückkehr, 0 Konsolenfehler.
