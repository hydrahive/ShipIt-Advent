# Auftrag R2-LOOK (wörtlich, Auftraggeber N15, 01.12.2026 ~15:30 CET)

> Ersetzt laut eigenem Wortlaut „Stilisierter Low-Poly-Look / Modellbau-Optik“ aus `AUFTRAG.md`.

```
AUFTRAG R2-LOOK: „Die Schneekugel“ als interaktiver Film

ROLLE
Du bist Lead. Arbeite mit Recherche-, Art-, Render-, Gameplay- und QA-Agenten.
Logs, Credits und Tests laufen wie bisher (ai-log, assets.jsonl, alle Suiten grün).

ZIEL
Das Projekt soll aussehen wie ein spielbarer Weihnachtsfilm: physikalisch
plausibles Licht, echte Materialien, Kamera wie im Kino. Diese Vorgabe ERSETZT
„Stilisierter Low-Poly-Look / Modellbau-Optik“ aus AUFTRAG.md. Ein einziger
Stil für Zimmer, Kugel, Dorf und Figuren. Nichts darf mehr nach Box, Zylinder
oder Kachel-Textur aussehen.

HARTE GRENZEN
- Three.js + TypeScript + Vite, statischer Build, kein Backend.
- Mittel-Qualität: 60 FPS auf Mittelklasse-Laptop, < 300 Draw Calls, Build < 40 MB.
- Assets nur selbst erzeugt oder CC0, jede Datei in assets.jsonl.
- Bestehendes Gameplay (Quests, Schlitten, Häuser, Finale) bleibt spielbar.
- Feature-Freeze Mi 02.12. 20:00. Reihenfolge unten ist Priorität; was bis
  dahin nicht abnahmefähig ist, bleibt hinter einem Feature-Flag aus.

PHASE 0 – RECHERCHE (Zeitbox 60 min, parallel, Ergebnis als docs/recherche/C–F)
Jedes Dossier: Quellen, 3–5 Referenzbilder beschrieben, konkrete Technik für
unsere Three.js-Version, geschätzte Kosten (ms, Draw Calls, MB), Empfehlung.
C  Filmlook im Browser: Tonemapping (AgX/ACES/Neutral), Color Grading per LUT,
   Tiefenschärfe, Filmkorn, Bloom mit physikalischen Lichtstärken, Ambient
   Occlusion (GTAO/N8AO), Kamerafahrten und Brennweiten aus dem Kino.
D  Innenraum-Realismus: Almhütte bei Nacht. Gebackenes Licht (Lightmaps) vs.
   Echtzeit-Schatten, Feuer als Lichtquelle (Farbtemperatur, Flackerspektrum),
   Glut, Funken, Rauch, Fensterglas mit Eisblumen und Beschlag.
E  Schnee und Winterdorf: Schnee-Shading (Streuung, Glitzern), verformbarer
   Schnee, Schneelast auf Dächern und Ästen, Nadelbäume, volumetrischer Nebel,
   Lichtkegel von Laternen, alpine Dorfarchitektur als Referenz.
F  Physik: Kollision und Starrkörper (Rapier vs. three-mesh-bvh), Stoff und
   Äste im Wind, Partikel in Flüssigkeit für die Kugel (auf Dossier A aufbauen).
Lead entscheidet danach schriftlich pro Dossier: was wird gebaut, was nicht, warum.

PHASE 1 – DIE ALMHÜTTE (höchste Priorität, das ist der erste Eindruck)
Ersetze das Arbeitszimmer durch eine kuschelige Almhütte:
- Blockbohlenwände, Balkendecke, Dielenboden, Steinkamin mit Feuer, Sessel mit
  Wolldecke, Teppich, geschmückter kleiner Baum, Lichterkette, Tannengirlande,
  Strümpfe am Kaminsims, Bücher, Schreibtisch mit Kugel, Kerze, Kakao.
- Umschauen: Spieler sitzt am Schreibtisch und dreht den Blick frei
  (Maus ziehen / Touch, 360° horizontal, begrenzt vertikal, sanfte Dämpfung,
  leichtes Atmen der Kamera). Kein Laufen nötig.
- Interaktion per Blick + Klick, mit dezentem Hinweis beim Anvisieren:
  · Kamin an/aus: Flammen, Glut, Funken, Knistern, Lichtfarbe und Schatten des
    ganzen Raums ändern sich weich; aus = kaltes Mondlicht dominiert.
  · Fenster: Kamera lehnt sich hin, man sieht hinaus.
  · Kerze auspusten/anzünden, Lampe schalten, Kugel schütteln.
  · „Start“ oder Klick auf die Kugel löst den Einflug aus.
- Fenster zeigt eine echte 3D-Außenszene (verschneiter Hang, Tannen, fallender
  Schnee, Mond) mit Parallaxe, kein flaches Bild. Eisblumen am Scheibenrand.
- Licht physikalisch begründet: jede Helligkeit hat eine sichtbare Quelle
  (Feuer, Kerze, Lampe, Mond). Echte Schatten oder gebackene Lightmaps statt
  der fest in den Tisch-Shader geschriebenen Schatten und Kaustik; alles muss
  aus jedem Blickwinkel stimmen.

PHASE 2 – ÜBERGANG
Einflug als Kamerafahrt ohne Schnitt: Schärfe zieht vom Raum auf die Kugel,
Raumton wird dumpf, Lichtbrechung beim Durchtritt durchs Glas, Landung im Dorf.
Vom Dorf aus bleibt die Hütte riesig und unscharf hinter dem Glas sichtbar,
inklusive Feuerschein, wenn der Kamin an ist.

PHASE 3 – DAS DORF
- Gelände mit Höhenprofil: Hügel, Hohlwege, Schneewehen an Hauswänden, Pfade.
- Häuser als echte Modelle mit Dachüberstand, Fensterlaibungen, Schornstein-
  rauch, Schneelast, Eiszapfen; Texturen passend zur Geometrie statt gekachelt.
- Dichte: Zäune, Holzstapel, Brunnen, Marktstand, Bänke, Schlitten, mehr und
  unterschiedliche Tannen; ein Waldrand verdeckt den Horizont.
- Licht: jedes Fenster und jede Laterne beleuchtet Schnee und Wände warm,
  Mond kalt als Gegenlicht, leichter Bodennebel, sichtbare Lichtkegel im Schnee.
- Figuren: matte Stoff- und Hautmaterialien statt Metallglanz, korrekte
  Proportionen (Kinder sind keine kleinen Erwachsenen), Bodenkontakt mit
  Schatten und Fußspuren, Atemwolken.
- Open World: frei begehbar bis zur Glaswand, keine unsichtbaren Sperren davor.
- Physik: Spieler-Kollision am Gelände, Schneebälle mit Flugbahn und Abdruck,
  Schnee fällt von angestoßenen Ästen, Schlitten mit Trägheit.

PHASE 4 – FILMLOOK ÜBER ALLES
Ein gemeinsames Grading für Zimmer und Dorf (warm innen, kalt außen),
Tiefenschärfe, feines Korn, zurückhaltender Bloom, Ambient Occlusion.
Qualitätsstufen Niedrig/Mittel/Hoch schalten Effekte sauber ab.

ABNAHME
- Pro Phase je 3 Screenshots an festen Kamerapunkten, vorher/nachher.
- Ein unabhängiger Kritik-Agent, der den Bau nicht gesehen hat, bewertet jedes
  Bild 1–10 auf: Stileinheit, Lichtglaubwürdigkeit, Materialien, Bildtiefe,
  „Standbild aus einem Film?“. Unter 8 → konkrete Mängelliste → nachbessern,
  maximal 3 Runden pro Phase.
- Technik: alle Suiten grün, 0 Konsolenfehler, Budgets oben gemessen und in
  STATUS.md eingetragen.
- Am Ende: neuer Trailer (20–30 s) mit Kamin-Schalten, Blick aus dem Fenster,
  Einflug und Dorf bei Nacht, plus 3 saubere Screenshots ohne Overlays.
```
