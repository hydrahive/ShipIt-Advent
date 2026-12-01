# Auftrag 065 · Schneekugel lebendig: Schütteln von ganz oben, leiser Dauerschnee, Bewegung (Mühlrad, Windmühle, Schiffchen)

Abnahme: K7 K8 G2 H5

**Nutzermeldung (wörtlich, N26):**
> „noch eine kleinigkeit für auf die liste, bei schütteln fällt der schnee ab der mitte der schneekugel nicht von ganz oben, und villeicht sollche man es auch ein wenig schneien lassen auch wnn nciht geschüttelt wird, das es nciht so tot ausschaut in der kugel, villeicht einiges kleinigkeiten die aktionen haben wie eine windmühle uder eine mühle am fluss. und auf dem fluss villeicht ein shipt ist schiffchen das da entlang fährt.“

## Teil A · fx (`src/fx/snow.ts`)

**A1, Schütteln reicht nicht bis oben (Lead-Befund im Code):**
- Shake-Impuls `snow.ts:64–75`: `lift = (5 + random()*(16 + 1.5*sink/scaleDesk)) * impulse` bei `impulse` ≤ 1,5. Die Strömung klingt exponentiell ab (`drag` = ln2/1,65 s, `snow.ts:7`). Die Steighöhe ist begrenzt auf etwa `vy·τ` ≈ 36 · 2,4 ≈ 85 Einheiten minus Sinken, aber `f.vy` wird bei 36 gekappt, und fast alle Flocken liegen am Boden (`settled`, y ≈ Boden) mit `lift` meist 5–21.
- Der Weg von y ≈ 0 bis zur Kuppel ist 36 + 120 = **156**. Die Wolke kommt also nur bis etwa zur Mitte.
- **Ziel:** Ein kräftiger Schüttler wirbelt die Wolke bis unter die Kuppel (ca. 85–95 % der lokalen Deckenhöhe). Danach rieselt sie sichtbar von oben herab.
- **Vorschlag:** `lift` an die lokale Deckenhöhe koppeln, also eine Zielhöhe je Flocke ziehen (`floor + (ceiling-floor)*(.55..0.97)`) und die nötige Anfangsgeschwindigkeit aus `drag` und `sink` errechnen. Oder bei starkem Impuls einen Anteil der Flocken direkt in die obere Hälfte „wirbeln“, mit sichtbarem Aufwärtsweg über 0,3–0,5 s.
- Das Absetzen nach ca. 18 s (Test `fx.mjs:128`) muss erhalten bleiben bzw. der Test angepasst werden, mit Begründung.

**A2, leiser Dauerschnee ohne Schütteln:**
- Heute rieseln nur `circulating`-Flocken (i % 7, `snow.ts:92–100`), und nur `inside` (Dorf, Schlitten, Finale) nach 6 s. **Am Schreibtisch und in der Hütte ist die Kugel ohne Schütteln tot.**
- **Ziel:** Auch am Schreibtisch, in der Hütte und beim Flug rieseln dauerhaft wenige Flocken (ca. 4–8 % der Partikel) langsam von der Kuppel. Beim Schütteln zusätzlich die volle Wolke. Im Dorf bleibt der bestehende Dauerschnee.
- Keine neuen Draw Calls (gleiche InstancedMesh). CPU-Kosten im Blick: Die Partikel-Schleife läuft schon über alle 2 100.

**A3, Nachweis:**
- Video bzw. Bildfolge vom Schreibtisch: Schütteln, dann 0,5 s, 2 s, 6 s, 18 s nach `_work/kugel-leben/`; `highest` aus `fxInfo` (≥ 90 % von `originY + radius`)
- Ruhezustand nach 30 s: `airborne` > 0 am Schreibtisch
- `fx.mjs`, e2e unter Testsperre; GPU A/B Schreibtisch p95 höchstens +0,3 ms

## Teil B · world (Bewegung in der Kugel)

**B1, Mühlrad an der Bachmühle:** Weiler `muehle` (`layout.ts:71`, x −63 z −13, `style: 'mill'`, gebaut in `outerHouses.ts`) bekommt ein Wasserrad am Bach, das sich langsam dreht (ca. 0,25 U/s), mit Wassertropfen bzw. Schaum unten, wenn billig.

**B2, Windmühle:** auf einem Randhügel (Waldring aus 064: Lichtung freihalten), Flügel drehen langsam (0,1–0,2 U/s). Auch vom Schreibtisch aus sichtbar und lesbar.

**B3, Schiffchen auf dem Bach:**
- Bach `brook.ts` bzw. `outerTerrain.ts:25–28` (`brookX(z)`, `brookY(z)`, `BROOK.fromZ` −63 … `toZ` 79, Breite 3,3, Brücke bei z 8)
- Ein kleines Boot (Stocherkahn bzw. Spielzeug-Segelboot, mit Laterne am Bug) fährt den Bach entlang, wendet am Ende bzw. verschwindet und taucht wieder auf, schaukelt leicht und **unterquert die Brücke** (Höhe prüfen)
- Laterne über `addGlow`, falls verfügbar

**Allgemein:**
- Alles als **ein** gemeinsamer Update-Hook (z. B. `world/ambientMotion.ts`), Bewegung über Matrizen bzw. Rotation, **ohne neue Lichter**
- Höchstens +3 Draw Calls Dorf, Hütten-Totale ≤ 240: in der Miniatur am Schreibtisch sichtbar lassen, das ist der Sinn, aber in bestehende Batches mergen, wo möglich
- Mit Flag **`kugelLeben`** (Standard aus) in `features.ts`

**B4, Nachweis:**
- Bildfolge (Mühlrad, Windmühle, Schiff an 3 Punkten inklusive Brücke)
- Einzelbewertung gpt-5 je Bild vom Schreibtisch: „Does the miniature world inside the globe feel alive? 1–10“, Flag 0 und 1
- Suiten unter Testsperre, GPU A/B, Draw Calls

## Regeln
- Skill `shipit-testlauf` (Testsperre)
- Commit je Schritt, Log der Rolle
- Port 18104 nicht anfassen. Nicht mergen, nicht pushen.
