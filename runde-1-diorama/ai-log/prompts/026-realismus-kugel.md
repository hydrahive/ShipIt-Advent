# Auftrag 026 → schneekugel-realismus · Etappe 1: Die Schneekugel fotorealistisch (Hauptmotiv)

Abnahme: R1 R2 R5 R9

**goal:** Auf Branch `r1/realismus/kugel` ist die Schneekugel auf dem Schreibtisch physisch korrekt und fotorealistisch:
- Das Glas sitzt im gedrechselten Holzsockel-Kragen.
- Die untere Kugel ist lückenlos durch ein Fundament gefüllt (Schnee, Fels, Erdschichten bis an die Glaswand), nichts schwebt.
- Die Füllung ist eine klare Flüssigkeit.
- Glas mit Brechung, Fresnel-Reflexionen einer HDRI-Umgebung und Glanzlichtern von Kerze, Lampe und Fenster.
- Sockel mit Holzmaserung (PBR-Texturen) und Messingplakette „Die Schneekugel“.
- AgX/ACES-Tonemapping, Kontaktschatten.

Ein Bildanalyse-Urteil „Kugel nah“ ≥ 7/10 Realismus, Build grün, Spiel weiter durchspielbar (`tests/e2e.mjs` grün).

**task:**
1. Skill `bereich-schneekugel` laden. **Neu und vorrangig: `docs/STIL.md` lesen**, die Stil-Bibel Fotorealismus ersetzt die Bastel-Optik.
   Trailer: `Agent: schneekugel-realismus / World-Realismus`, `Modell: openai-codex/gpt-6.2-sol`. Worktree `_wt/r1-realismus-kugel`, Branch `r1/realismus/kugel` von **main @ c11e9d9**. Log: `ai-log/01-world.md` (Eintrag-Titel mit Präfix „Realismus:“).
2. Befund (Lead, Bildanalyse von `_work/world/017/Kugel.png`): Glas wirkt wie eine Folie ohne Brechung und Fresnel, die untere Hälfte ist leer,
   das Dorf schwebt als flache Scheibe, der Sockel ist ein einfarbiger Zylinder, das Licht flach. Diese Punkte beheben.
3. **Fundament (`src/world/globe.ts`, ggf. `village.ts`):**
   - Unterhalb der Dorfscheibe (y < 0) bis zur Kugelwand ein Körper, der das Kugelsegment exakt füllt: Kugelkappe vom Dorfboden abwärts.
   - Oberfläche an der Glaswand mit Schnee-, Fels- und Erdschichten (Texturen oder Shader-Bänder), Schneewehen am Rand nach oben gezogen (Anschluss an `groundHeight`-Drift bei r ≈ 47–58).
   - Das Dorf liegt **darauf**, sichtbar ohne Spalt. Geometrie im Dorf-Maß (Kugel r = 60, Mitte (0, −15, 0), Boden y = 0).
4. **Sockel:**
   - gedrechseltes Profil (`LatheGeometry`) mit Kragen, der das untere Glas umschließt (Glas taucht ca. 10–15 % in den Kragen ein)
   - Holz-PBR-Texturen per `generate_image` (Nussbaum, lackiert: Albedo; Normal/Roughness aus Albedo ableiten oder separat generieren)
   - Messingplakette mit Gravur „Die Schneekugel“ (CanvasTexture plus Normal)
5. **Glas und Flüssigkeit:**
   - `MeshPhysicalMaterial` mit `transmission` 1, `ior` 1,5, `thickness`, leichtem `attenuationColor`, `roughness` ≈ 0,02–0,05, `specularIntensity`/`clearcoat`
   - Flüssigkeit als zweite, leicht kleinere Kugel oder im Glas-Material zusammengefasst. Bekannte Einschränkung beachten: Transmission sieht keine anderen transmissiven Objekte. Wähle die robuste Variante und logge die Entscheidung.
   - Optional: kleiner Luftspalt/Meniskus oben
   - Qualität `low`: günstiger Fallback (Env-Map-Reflexion + Opazität)
6. **Umgebung und Licht:**
   - Zimmer-HDRI für Reflexionen: entweder `RoomEnvironment` + PMREM als Basis oder ein per `generate_image` erzeugtes equirektangulares Panorama
     (z. B. `tencent/hy-world-2.1-panorama`: „cozy wooden study room at night, candlelight, window with snow“) → PMREM
   - Tonemapping AgX oder ACES, Exposure abgestimmt. Kerzen- und Lampenlicht mit glaubwürdiger Falloff.
   - Kontaktschatten unter dem Sockel (`ContactShadows`-Technik oder Shadow-Map)
7. **Schreibtisch-Materialien** im selben Zug mitziehen, wenn Zeit bleibt: Holzplatte mit Maserung, Teller, Tasse, Papier mit PBR. Die Kugel hat Vorrang.
8. **Assets:** jede generierte Datei zuerst nach `$W/shipitgithub/_work/assets/realismus/`, das fertige Asset als WebP ≤ 1024² (Hero 2048²) nach `public/textures/…`.
   Registrieren mit `scripts/ailog.sh asset …`, Prompt wörtlich. Das Werkzeug `generate_image` legt Dateien unter `<workspace>/generated/` ab. Sofort nach `_work/assets/` verschieben, den Ordner danach löschen.
   Bevorzugte Bildmodelle: `google/gemini-3-pro-image` (Texturen, Referenzen), `black-forest-labs/flux-3-image`, `openai/gpt-image-2`.
   Für WebP-Konvertierung: ffmpeg ist vorhanden (`ffmpeg -i in.png -c:v libwebp -quality 85 out.webp`).
9. **Prüfen:**
   - Screenshots (Schreibtisch-Totale, Kugel nah von vorn und leicht von unten, Einflug-Moment) nach `$W/shipitgithub/_work/realismus/kugel/`
   - `analyze_image` mit der Frage „Realismus 1–10 im Vergleich zu einem Produktfoto einer echten Schneekugel, größte Abweichungen“ → Ergebnis loggen. Ziel ≥ 7.
   - Draw Calls messen (< 300), `node tests/e2e.mjs` grün (der Einflug durch das Glas muss weiter funktionieren)

**Nicht tun:** `src/core/types.ts`, `src/config/layout.ts` (Kugelmaße bleiben!), `src/gameplay`, `src/npc`, `src/fx`, `src/ui`, `src/audio` nicht ändern.
In `src/core/app.ts` nur Renderer-Einstellungen (Tonemapping, Env-Map) minimal. Nicht mergen, nicht pushen. Unklarheiten selbst entscheiden und loggen.

**known:**
- Ein Koordinatensystem: Schreibtisch in `deskRoot` (scale 400), Kugel im Dorf-Maß r = 60, Mitte (0, −15, 0), Dorfboden y = 0 bis r = 58.
  `deskRoot` wird über den Anker `globeCenter` positioniert (`src/core/app.ts`).
- Die bisherigen World-Dateien (`src/world/desk.ts`, `globe.ts`, `village.ts`, `craft.ts` …) stammen von `schneekugel-world` (Bastel-Stil). Du darfst sie umbauen.
- Parallel laufen NPC 020, FX 021 (Partikel, Bloom, eigene Flocken-Wirbel auf `shake`) und Engine 022. Dateigrenzen einhalten.
- Ein Recherche-Dossier zu Glas, Flüssigkeit und Flocken entsteht parallel (`docs/recherche/A-kugel-physik.md`, Branch `r1/recherche/a`). Lies es, falls es schon existiert.
- Machbarkeitsprobe des Lead: `gemini-3-pro-image` liefert brauchbare fotorealistische Texturen (`_work/assets/realismus-probe/schnee-albedo.png`).
- Vite 8 preview nur mit `--bypass-lock`, Testserver als Prozessgruppe, nie `pkill -f`, Port ≥ 18200.

**deliverable:**
- Branch und Commit-Hashes
- je Abnahme-ID ✅/❌ mit Beleg
- Screenshot-Pfade mit Realismus-Note aus der Bildanalyse (vorher/nachher)
- Draw Calls, Build-Größe
- registrierte Assets
- Log-Einträge
- offene Punkte für Etappe 2 (Dorf, Figuren)
