# Phase 4 – Filmlook (Konzept, kein Code)

Stand 01.12.2026, schneekugel-endabnahme. Zeilen = Stand `main` vor 058. Alle ms sind **Schätzungen**, nichts gemessen.

## 1. Was heute schon da ist
- **Bloom** `post.ts:21–26`: Stärke 0,18, Radius 0,28, HDR-Schwelle 1,02, warme Kerne bevorzugt. Auf Hoch doppelte Auflösung (`post.ts:63–65`).
- **Farbsaum am Rand** `finish.ts:25–28`: höchstens 0,21 Texel Versatz in den Ecken, also praktisch unsichtbar.
- **Kontrast** `finish.ts:30–33`: S-Kurve nach Luminanz, drückt Schatten um bis zu 11 %, Lichter bleiben.
- **Split-Toning und Wärme** `finish.ts:34–36` und `49–55`: kühle Schatten, warme Lichter, gewichtet über `warmth` je Spielzustand und Kameraabstand.
- **Korn** `finish.ts:39–40` und `57`: einfarbig, 24 Bilder/s, multiplikativ, Ausschlag ±1,2 % in Schatten und ±0,35 % in Lichtern.
- **Vignette** `finish.ts:41`: Stärke 0,22 auf Mittel, 0,27 auf Hoch (`post.ts:73`).

**Vier Lücken, aus dem Code gelesen**
- Das Grading ist rein multiplikativ. Schwarz bleibt schwarz, die kühle Schattenfarbe kommt in dunklen Flächen kaum an.
- `warmth` ist am Schreibtisch fest 1 (`finish.ts:51`), auch wenn in der Hütte das Feuer aus ist. Das passt zur Kritik „Weißabgleich zu warm“ (bild-4).
- Das Korn liegt rechnerisch unter einer 8-Bit-Stufe und sitzt auf Gerätepixeln. Bei Pixelverhältnis 1,5 ist es praktisch nicht zu sehen.
- Auf Niedrig läuft kein Composer (`post.ts:53`): kein Grading, kein Korn, keine Vignette.

## 2. Effekte im Vergleich (Mittel, geschätzt)
| Effekt | Wirkung | Technik | ms | Urteil |
|---|---|---|---|---|
| Grading (Lift/Gamma/Gain, Split-Toning) | Kühle Schatten kommen auch im Dunkeln an, Feuer aus wirkt sichtbar kälter, Spitzlichter dürfen funkeln | `finish.ts:33–36`: getönter Lift (additiv) und Gain; `warmth` am Schreibtisch aus der Feuerstärke statt fest 1 | < 0,05 | **Ja** |
| Halation | Rötlicher Hof um Kerze, Fenster, Laternen, nimmt den Lichtern das Digitale | Kein zusätzlicher Texturzugriff: äußere Bloom-Stufen über `bloomTintColors` rötlich färben (`post.ts:21–26`) | 0 | **Ja** |
| Anamorphe Streaks | Waagerechte Lichtstreifen | Breiter Horizontal-Blur der Lichter: 12–16 Zugriffe im Finish (Perlenketten-Muster) oder eigener Pass | 0,4–0,6 | **Nein**: Science-Fiction-Signal, passt nicht zum Weihnachtsfilm, sauber nur mit neuem Pass |
| Letterbox in Zwischensequenzen | Signal „jetzt Film“ im Ein- und Rückflug | Uniform `bars` im Finish, Balken aus dem Seitenverhältnis (2,39:1), weich ein- und ausfahren | 0 | **Ja** |
| Auto-Exposure | Auge gewöhnt sich an Hell und Dunkel | Braucht die mittlere Bildhelligkeit: Mip-Kette des Szenen-Targets je Frame oder Rücklesen | 0,3–0,6 | **Nein**: kann pumpen, und der Wechsel innen/außen läuft schon über `warmth` und die Lichtblende |
| Filmkorn verfeinern | Das Bild bekommt eine Oberfläche, wirkt gegen Farbstufen in dunklen Verläufen | `finish.ts:39–40`: Korngröße in CSS-Pixeln, Stärke als eigenes Uniform, in den Mitteltönen am stärksten | < 0,05 | **Ja** |
| Chromatische Aberration am Rand | Objektivcharakter | Ist da (`finish.ts:25–28`), 058 verstärkt sie am Glas | 0 | **Nein** (so lassen): dauerhaft stärker entwertet den Glasmoment |
| Lens Dirt | Schmutz im Gegenlicht | Braucht eine Textur (neues Asset) und das Bloom-Signal getrennt, das im Finish nicht vorliegt | 0,1–0,2 | **Nein**: wirkt beim minutenlangen Spielen wie ein schmutziger Bildschirm |

## 3. Empfehlung: vier Ja-Effekte, zusammen unter 0,1 ms
1. **Grading mit Lift und Gain.** Größter Hebel. Schatten bekommen einen kleinen kühlen Sockel, Lichter etwas Gain, damit Kerze, Glas und Fenster funkeln (Kritik: 0 % Spitzlichter über 250).
2. **`warmth` folgt dem Feuer.** Am Schreibtisch nicht mehr fest 1, sondern aus der Stärke von `cabin-fire-light` (über `ctx.deskRoot.getObjectByName`). Ohne Hütte bleibt es bei 1, also wie heute.
3. **Letterbox nur im Ein- und Rückflug.** 2,39:1, fährt in 0,4 s ein und vor der Landung wieder aus. Im Spiel selbst keine Balken, sonst fehlt Bildhöhe.
4. **Korn sichtbar machen und Halation.** Korngröße an CSS-Pixel binden, Stärke je Qualitätsstufe. Halation über die Bloom-Färbung, das kostet nichts.

**Passt das in den `finish.pass`?** Punkte 1 bis 3 und das Korn ja, ohne zusätzlichen Texturzugriff. Die Halation liegt nicht im Finish, sondern in der Bloom-Einstellung in `post.ts`. Auch das ist kein neuer Pass.

**Budget:** Phase 2 belegt ca. 0,5 ms nur im Flug, Phase 4 unter 0,1 ms dauerhaft. Von den +2 ms bleibt also der größte Teil frei.

**Reihenfolge im Shader nach 058:** Die Linse von 058 arbeitet beim Abtasten (heute Z. 24–28). Danach Grading, dann Korn, dann Vignette, die Balken als Letztes. So liegt das Korn nicht auf den Balken und wird von der Unschärfe nicht verwischt.

**Ehrliche Einordnung:** Diese vier Effekte heben voraussichtlich die Kategorien „Film?“ und „Licht“ um etwa einen Punkt. Die Gesamtnote ist das Minimum der fünf Kategorien und hängt laut Kritik Runde 2 an Material (Kachelmuster, Grundformen). Eine 8 ist mit Phase 4 allein nicht zu erreichen.

## 4. Arbeitspaket „P4-Filmlook“ (schneekugel-fx, 3,5 Std., neues Flag `filmlook`, Standard aus)
Start erst **nach dem Merge von 058**, weil beide Pakete dieselben Zeilen in `finish.ts` anfassen. Ein Spezialist, kein Parallelbau.

| # | Dateien:Zeilen (Stand vor 058) | Inhalt | Std. |
|---|---|---|---|
| 1 | `fx/finish.ts:9–10` (Uniforms), `:33–36` (Shader) | `lift`, `gain`; getönter Schattensockel und Gain auf den Lichtern | 1,0 |
| 2 | `fx/finish.ts:49–55` | `warmth` am Schreibtisch aus `cabin-fire-light`, ohne Hütte 1 | 0,5 |
| 3 | `fx/finish.ts:39–41` und `:49–57` | Korn in CSS-Pixeln mit eigenem Uniform; `bars` für `flyin` und `flyout`, als letzte Shaderzeile | 1,0 |
| 4 | `fx/post.ts:21–26` (Bloom-Färbung), `:73` (Werte je Stufe), `:41–50` (`info()` um die neuen Werte ergänzen), `config/features.ts:23` | Halation, Stufen Mittel/Hoch, Flag | 0,5 |
| 5 | Bilder und Messung | vorher/nachher, Protokoll nach `_work/fx/p4/` | 0,5 |

**Abnahme**
- **Bild:** Totale Dorf (`r9-dorf`), Kuppelblick (`h5-kuppelblick`) und Finale, je vorher/nachher mit Flag aus und an. Ziel laut Auftrag: Kritik ≥ 8. Realistisch prüfbar für dieses Paket: „Film?“ und „Licht“ steigen je Bild um mindestens 1, keine Kategorie fällt.
- **Kein neuer Schleier (N8):** Der Lift hebt Schwarz an. Der Schwarzwert im Dorf (2. Perzentil, Lead #033: 33) darf um höchstens 4 Stufen steigen, sonst Lift senken.
- **Technik:** alle Suiten grün, 0 Konsolenfehler auch auf GPU, Draw Calls unverändert, `fps-gpu.mjs` Mittel p95 höchstens +0,2 ms gegenüber Flag aus.
- **Stufen:** Niedrig unverändert (kein Composer), Mittel und Hoch schalten ohne Fehler um. Mit Flag aus ist das Bild identisch zu heute.
- **Funktion:** Balken nur in `flyin` und `flyout`, im Dorf und am Schreibtisch keine. Feuer aus in der Hütte ergibt ein messbar kälteres Bild (mittleres Rot/Blau sinkt).

**Offen für den Lead:** Niedrig hat gar kein Grading. Ob das für K10 („schalten sauber ab“) reicht, ist eine Entscheidung, kein Baufehler. Ein Aufnahmepunkt für das Finale fehlt in `r9-shots.mjs` und muss in Schritt 5 ergänzt werden.
