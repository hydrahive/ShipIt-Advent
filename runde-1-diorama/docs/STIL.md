# Stil-Bibel „Die Schneekugel“ – Kurswechsel Fotorealismus

Festgelegt vom Lead am 01.12.2026 ~02:15 nach Vorgabe des Auftraggebers (GESPRAECH N7, Lead-Log #023).
Ersetzt die bisherige Bastel-Optik (Pappe, Filz, Watte). Gilt für alle Spezialisten.

## Leitbild
**Wie ein Produktfoto einer hochwertigen, echten Schneekugel und, nach dem Einflug, wie ein Film-Still eines echten
verschneiten Alpendorfs in der blauen Stunde.**
- **Außen, am Schreibtisch:** physisch glaubwürdige Glaskugel, Fotografie mit geringer Schärfentiefe, warmes Kerzenlicht.
- **Innen:** realistische Materialien, Licht und Figuren. Die Welt ist „echt“, nur winzig. Wer nach oben schaut, sieht durch Glas und Wasser
  verschwommen den riesigen Raum.

## Die Schneekugel (physisch korrekt; Befund des Auftraggebers: „unten leer, flache Erde schwebt“)
So ist eine echte Schneekugel gebaut. Das ist verbindlich:
1. **Sockel:** gedrechseltes, lackiertes Nussholz (oder Holz mit Messingring). Der Glaskörper sitzt **im** Sockel.
   Ein Kragen umschließt das untere Glasdrittel. Die Kugel ist unten nie „frei“ sichtbar.
2. **Innenleben füllt die untere Kugel:** Die Szene steht auf einem **Fundament**, einem schneebedeckten Felsen- bzw. Erdhügel, der den
   gesamten Raum unterhalb der Spielfläche ausfüllt und **lückenlos an die Glaswand anschließt**. Von außen sieht man unter dem Dorf
   Schnee, Fels und Erdschichten an der Glasinnenseite, keine Leere und keine schwebende Scheibe.
3. **Füllung:** klare Flüssigkeit (Wasser/Glycerin). Leichte Brechung (IOR ≈ 1,33 innen, Glas 1,5), minimaler Blau-Grün-Stich,
   ein kleiner Luftblasen-Meniskus oben ist optional.
4. **Glas:** Fresnel-Reflexion der Umgebung (Fenster, Kerze, Lampe als Glanzlichter), Brechung, ganz leichte Dicke am Rand.
5. **Flocken:** keine Kreise, sondern unregelmäßige weiße Plättchen und etwas Glitzer, die **in Flüssigkeit sinken**
   (Endgeschwindigkeit, Taumeln, Strömung nach dem Schütteln, Absetzen am Boden in mehreren Sekunden).
6. **Gravur:** Titel „Die Schneekugel“ eingraviert oder als Messingplakette am Sockel.

## Materialien und Licht (Echtzeit-PBR in three.js)
- Alles mit `MeshStandardMaterial`/`MeshPhysicalMaterial` und **Texturen**: Albedo, Normal, Roughness, optional AO.
  Generierte nahtlose Texturen (Bildmodelle) für Holz, Schnee, Putz, Fachwerk, Dachziegel, Kopfstein, Rinde, Stoffe.
- **Umgebung:** HDRI/Panorama des Zimmers für Reflexionen (PMREM) und ein Nacht-Himmel bzw. Dorf-Panorama für die Innenwelt.
- **Tonemapping** AgX oder ACES, sRGB-Ausgabe, physikalisch plausible Lichtstärken.
- **Schatten** von Mond bzw. Kerze (eine Shadow-Map, Kontaktschatten), AO (GTAO aus `three/addons`) auf „Hoch“.
- **Schnee:** heller, leicht bläulich im Schatten, feine Normal-Struktur, Glitzer-Specular, Verwehungen an Kanten. Keine glatten Flächen.
- **Atmosphäre:** Höhennebel, leichter Dunst, warme Fenster mit Volumenglanz (Bloom), Laternen mit Lichtkegeln.

## Figuren
- **Realistisch**, keine Cartoons: Nikolaus (eigenes Design, klassischer roter Mantel mit Pelzbesatz, echter weißer Bart,
  Lederstiefel, Jutesack), Rentiere (naturgetreue Anatomie, braun-graues Fell, Geschirr aus Leder mit Messingglocken),
  Bäckerin, Elf (eher „Werkstattgehilfe“ als Comic), Kinder in Winterkleidung, Schneemann mit Kohle-Augen und echter Karotte.
- Erzeugung: Charakter-Bilder (Vorderansicht, neutrale Pose, neutraler Hintergrund) → `image_to_3d` → GLB, komprimiert.
  Bewegung prozedural (Gehen, Idle, Winken). Recherche-Auftrag dazu: automatisches Rigging bzw. Skinning im Browser.
- Keine Marken und keine geschützten Figuren (kein „Rudolph“, keine Film-Weihnachtsmänner).

## Ton
- Musik: echte Arrangements gemeinfreier Melodien mit realen Instrumenten (Generator Lyria, Prompt nennt die gemeinfreie Melodie).
  Die selbst synthetisierte Version bleibt Fallback und Grammophon-Klang.
- Geräusche: realistisch (Glas-Klirren, Glöckchen, Kaminknistern, Schritte im Schnee, Wind).
- Optional: deutsche Sprachausgabe der NPC-Zeilen.

## Grenzen
- Build < 40 MB (Texturen WebP/KTX2 ≤ 2048², Modelle mit Meshopt/Draco), 60 FPS auf „Mittel“, < 300 Draw Calls.
- Was zum Freeze (Mi 20:00) nicht stabil fotorealistisch ist, fällt auf die bisherige Optik zurück (Feature-Flag), nicht halbfertig.
