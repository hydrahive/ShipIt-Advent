# Phase 2 – Übergang Hütte → Glas → Dorf (Konzept, kein Code)

Stand 01.12.2026, schneekugel-endabnahme. Alle ms-Angaben sind **Schätzungen**, nicht gemessen (Maschine ausgelastet).

## 1. Ist-Stand (`src/gameplay/desk.ts:44–60`)
- Fahrt: `lerpVectors` mit Exp-Ease `1-e^(-3.3u)` über 3,5 s (Z. 6, 48–49). Die Kamera ist am Anfang am schnellsten, sie rast also durchs Glas und bremst erst im Dorf.
- Glasdurchtritt: nur `hud.flash()` (weißes DOM-Overlay) und `whoosh` (Z. 56). Der Blitz verdeckt den harten Materialtausch in `globe.ts:56–58`.
- Schärfe: keine. `post.ts:57–58` schaltet Depth im Composer bewusst ab, es gibt keine Tiefentextur.
- Licht: **ist schon da**, anders als im Auftrag vermutet. `finish.ts:51–55` blendet `warmth` nach Kameraabstand, `app.ts` (ca. Z. 206–214) blendet Mond, Hemi und Nebel zwischen 2,5 R und 0,8 R. Es fehlt nur die Dramaturgie.
- Ton: `setLowpass(nearVillage*.82)` liegt auf dem **Master** (`audio/graph.ts:10–11`) und wird nur bei `desk` zurückgesetzt (`desk.ts:42`). Laut Code bleibt damit auch das Dorf bei rund 960 Hz dumpf.

## Ziel (K6)
Eine Fahrt ohne Schnitt: Schärfe zieht vom Raum auf die Kugel, Raumton wird dumpf, Brechung beim Durchtritt, Landung im Dorf.
Vom Dorf aus bleibt die Hütte riesig und unscharf hinter dem Glas, mit Feuerschein, wenn der Kamin an ist.

## 2. Varianten

### A – „Linse“: Schärfezug und Glasdurchtritt im vorhandenen Finish-Pass
- **Wirkung:** Der Raum wird weich, die Kugel bleibt scharf (Schärfezug). Am Glas wölbt sich das Bild kurz, Farbsäume laufen als Ring nach außen, dann öffnet sich das Dorf. Kein weißer Blitz mehr.
- **Technik:** Ohne Tiefenpuffer. `finish.update` projiziert Kugelmitte und Radius in Bildkoordinaten (2 Uniforms). Außerhalb des Kreises 8 Blur-Taps mit Stärke `focus`, innerhalb scharf. Dazu ein Uniform `cross` (0→1→0 um den Durchtritt): tonnenförmige UV-Verzerrung und die vorhandene Aberration (`finish.ts:25–28`) verstärkt.
- **Kosten Mittel:** ca. 0,3–0,5 ms, nur während `flyin`/`flyout` (sonst `focus = 0`, Taps per `if` übersprungen). 0 Draw Calls, 0 MB.
- **Risiko:** niedrig. Ein Shader, kein neuer Pass, kein neues Render-Target. Auf Niedrig gibt es keinen Composer (`post.ts:53`), dort bleibt ein abgeschwächter `hud.flash`.

### B – Echte Tiefenschärfe (Mini-DoF mit Tiefentextur)
- **Wirkung:** Physikalisch richtige Unschärfe, auch im Dorf und in Dialogen nutzbar. Das ist die schönste Lösung.
- **Technik:** `DepthTexture` am Szenen-Target, eigener CoC-Pass vor `finish`, Fokus-Tween Raum → Glas → Dorf.
- **Kosten Mittel:** ca. 0,6–1,0 ms dauerhaft, +1 Pass.
- **Risiko:** hoch. Das Szenen-Target ist ein MSAA-Target mit abgeschaltetem Depth-Resolve (`post.ts:57–58`). Das Glas schreibt keine Tiefe (`globe.ts:13`, `depthWrite: false`), die Kugel würde also als Hintergrund unscharf. Schneepartikel ebenso. Dazu die bekannte Shader-Empfindlichkeit auf NVIDIA/ANGLE. Vor dem Freeze nicht sicher abnahmefähig.

### C – Schneeschleier als Übergangsmaske
- **Wirkung:** Am Glas wirbeln Flocken auf die Kamera zu und verdecken den Materialtausch. Stimmungsvoll, passt zum Thema.
- **Technik:** Der vorhandene Flüssigkeitsschnee (`src/fx/snow.ts`, von mir nicht gelesen) bekommt beim Durchtritt einen Schub zur Kamera.
- **Kosten Mittel:** ca. 0,1–0,3 ms, +0 bis 1 Draw Call.
- **Risiko:** mittel. Ein Schleier liest sich als Wischblende, also als Schnitt, und der Auftrag verlangt „ohne Schnitt“. Die Hütten-Totale liegt nach 054 schon bei 231 Draw Calls (Grenze 240).

## 3. Empfehlung: Variante A, dazu drei kleine Begleitschritte
**Begründung:** A ist die einzige Variante, die Schärfezug und Glasbrechung liefert, ohne die Pass-Kette, die Draw Calls oder den Tiefenpuffer anzufassen. B ist schöner, aber vor Mi 18:00 nicht sicher stabil und gehört hinter ein Flag für später. C löst keinen der drei Punkte aus K6.

Alles wird über den **Kameraabstand zur Kugelmitte** gesteuert, nicht über die Zeit, so wie `warmth` heute schon (`finish.ts:53`). Dann laufen Rückflug und beide Fälle (mit und ohne `cabin`) ohne Sonderweg.

Begleitschritte, ohne die A nicht als Filmmoment wirkt:
1. **Fahrkurve:** langsam anfahren, am Glas kurz verzögern, im Dorf ausrollen, Dauer ca. 4,5 s statt 3,5 s. Heute ist die Kamera am Glas am schnellsten.
2. **Ton:** Tiefpass als Bogen (zu bis zum Glas, danach wieder auf 0), dazu ein kurzer Druck-Moment am Glas. Heute bleibt der Master im Dorf gefiltert.
3. **Hütte hinter dem Glas (zweite Hälfte von K6):** Die Raum-Cubemap wird einmal aufgenommen und nie erneuert (`globeInterior.ts:61–75`), der Kaminzustand ist also eingefroren. Im Kuppelblick erkannte GPT-5 weder Raum noch Feuerschein. Lösung: Uniform `fireGlow` aus `cabin.controls.fireLevel()` als warme Keule in Kaminrichtung.

**Nicht bauen:** zweite Glasschale, Kaustik, `BokehPass` auf Mittel.

## 4. Arbeitspaket „P2-Linse“ (hinter neuem Flag `transition`, Standard aus, `config/features.ts:16`)

| # | Spezialist | Dateien:Zeilen | Inhalt | Std. |
|---|---|---|---|---|
| 1 | fx | `fx/finish.ts:8–11` (Uniforms), `:23–28` (Shader), `:48–58` (update); `fx/post.ts:73–76` nur falls Uniforms von der Größe abhängen | `focus`, `cross`, Kugelmitte und Radius im Bild; Blur außerhalb des Kreises, Wölbung und Farbsaum am Glas | 3,0 |
| 2 | engine | `gameplay/desk.ts:6`, `:48–49` (Kurve), `:56` (Blitz nur noch auf Niedrig bzw. ohne Flag), `:57` (Tiefpass-Bogen) | Fahrkurve mit Verzögerung am Glas, 4,5 s; `skipFlyin` (Z. 62) muss weiter greifen | 1,5 |
| 3 | audio | `audio/sfx.ts` (neuer Klang „Glas-Druck“, synthetisch, kein Asset), `audio/index.ts:127–132` | Druck-Moment am Glas; prüfen, dass der Master im Dorf wieder offen ist | 1,0 |
| 4 | world | `world/globeInterior.ts:29` (Uniform), `:45–49` (Shader), `world/globe.ts:48–58` (Wert je Frame setzen) | `fireGlow` aus dem Kaminzustand; ohne `cabin` bleibt der Wert 0 | 1,5 |

Summe 7 Std. Reihenfolge: 1 und 2 parallel (verschiedene Dateien), dann 3, dann 4. Paket 4 darf entfallen, dann bleibt K6 im zweiten Halbsatz 🟡 und wird so in STATUS eingetragen.

**Abnahmekriterien**
- Bild: 3 feste Punkte im Flug (vor dem Glas, im Glas, nach dem Glas) mit `tests/tools/r9-shots.mjs --flight`, vorher/nachher, Note von `schneekugel-kritik` ≥ 8. Im Bild „im Glas“ darf keine weiße Fläche über 20 % des Frames liegen.
- Technik: alle Suiten grün, 0 Konsolenfehler auch auf GPU, `fps-gpu.mjs` auf Mittel höchstens +0,5 ms p95 gegenüber Flag aus, Draw Calls unverändert (Hütten-Totale ≤ 240).
- Funktion: Einflug und Rückflug mit `?ff=cabin:1` und ohne; Qualität Niedrig ohne Fehler; nach der Landung ist der Tiefpass 0.
- Kuppelblick (Paket 4): Kamin an und aus ergeben zwei messbar verschiedene Bilder (warme Pixel oben rechts).

**Achtung beim Umsetzen:** `r9-shots.mjs --flight` nimmt feste Schrittzahlen (7, 24, 26 × 0,05 s) und prüft, dass der dritte Punkt innerhalb der Kugel liegt. Mit 4,5 s und neuer Kurve schlägt das fehl, die Schritte müssen im selben Paket angepasst werden.
