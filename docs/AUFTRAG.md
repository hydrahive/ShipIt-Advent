# Originalauftrag (wörtlich, unverändert)

- Eingang: 2026-12-01 00:49 CET (Server-Zeit), per Chat vom Auftraggeber
- Anhang: `docs/wettbewerb-aufgabe1.png` (Wettbewerbs-Infografik, sha256 `38c1435b0e6804b4cf7e15af74b93aebbb4a634eec1b963d1dbdf2936a0b01fe`)
- Begleittext des Auftraggebers: „das hier wird ein 4 teiliger kleiner discord wettbewerb, anbei infos in dem bild.
  schaue was du alles an werkzeugen zur verfügung hast und welche tools du noch benötigst. […]
  bitte den auftrag erst notieren wir benötigen genaue logfiles für alles“

## Eckdaten aus der Infografik (abgeschrieben)

| Runde | Thema | Start | Abgabe bis | Voting bis |
|---|---|---|---|---|
| 1 | Diorama, Thema Weihnachten | So 29.11., 18:00 | **Mi 02.12., 23:59** | Sa 05.12., 20:00 |
| 2 | (kommt 06.12. 18:00) | So 06.12., 18:00 | Mi 09.12., 23:59 | Sa 12.12., 20:00 |
| 3 | (kommt 13.12. 18:00) | So 13.12., 18:00 | Mi 16.12., 23:59 | Sa 19.12., 20:00 |
| 4 | (kommt 20.12. 18:00) | So 20.12., 18:00 | Di 22.12., 23:59 | Sa 26.12., 20:00 |

- „Was ist ein Diorama?“ Kleine Szene, die eine ganze Geschichte erzählt: Figuren, Häuser, Landschaft in einem Rahmen,
  wie ein Schaukasten im Museum. Bei uns mit KI, als Bild, 3D-Szene oder kleine Animation.
  Beispiele: Schneekugel, Weihnachtskrippe, Modellbahn im Schnee.
- **In den Post gehört:** 1) Ergebnis (Bild, Video, Datei oder Link) 2) KI-Nachweis (Chat-Link oder Screenshot).
  **Ohne diese beiden zählt die Abgabe nicht.** Freiwillig: benutzte Tools, 1–2 Sätze zum Vorgehen.
- **Punkte:** gültige Abgabe 1 · Platz 1/2/3 im Voting 5/3/1 · schnellste passende Abgabe +1.
  Emojis: Wow-Effekt, Beste Idee, Beste Umsetzung (je eins pro Woche).
- „Lotse zählt mit, die Mods prüfen und geben die Ergebnisse frei.“

---

# AUFTRAG: „Die Schneekugel“ – interaktives Weihnachts-Diorama (Browser, 3D, Open World)

## Kontext
Beitrag zum KI-Wettbewerb „Ship It Adventure“, Aufgabe 1: Diorama, Thema Weihnachten.
HARTE DEADLINE: Mi 02.12., 23:59. Feature-Freeze: Mi 02.12., 20:00.
Danach nur noch Bugfixes, Build, Deploy und Trailer.
Ein laufendes, schönes MVP ist wichtiger als viele halbfertige Features.

## Vision
Ein Diorama, das man betreten kann. Der Startscreen zeigt einen gemütlichen
weihnachtlichen Schreibtisch bei Kerzenlicht. Auf dem Tisch steht eine Schneekugel,
in der ein verschneites Dorf zu sehen ist. Mit „Start“ fliegt die Kamera durch das
Glas in die Kugel, und man spielt den Nikolaus in dieser Miniaturwelt: Häuser betreten,
mit Bewohnern reden, Geschenke verteilen und mit Schlitten und Rentieren in der
Ego-Perspektive durch die Kugel fliegen.

Kerntrick: Die Welt in der Kugel IST das spielbare Level. Auf dem Schreibtisch läuft
dieselbe Szene miniaturisiert. Beim Einflug wird nahtlos auf Spielmaßstab skaliert,
ohne Ladebildschirm und ohne Schnitt.

## Tech-Stack (verbindlich)
- Three.js (aktuelle Version) + TypeScript + Vite. Ausgabe als statischer Build in /dist,
  ohne Backend, lauffähig auf GitHub Pages oder itch.io.
- Physik und Kollision: einfach halten (Heightmap-Boden + Box/Capsule-Collider oder
  three-mesh-bvh). Rapier nur, wenn es Zeit spart.
- Audio: Web Audio API (optional Tone.js). Start erst nach Nutzerklick (Autoplay-Policy).
- Zielbrowser: aktuelles Chrome, Firefox, Safari (Desktop). Mobile: Touch-Steuerung als Nice-to-have.
- Performance: 60 FPS auf einem Mittelklasse-Laptop, unter 300 Draw Calls, Build unter 40 MB.
  Instancing für Schnee, Bäume und Zäune. Qualitätsregler (Niedrig/Mittel/Hoch).

## Assets und Lizenzen (wichtig für den Wettbewerb)
- 3D: Stilisierter Low-Poly-Look, „handgebastelte Modellbau-Optik“ (Pappe, Filz, Holz, Watte-Schnee).
  Bevorzugt prozedural im Code modelliert oder mit den eigenen 3D/Bild-Generatoren von HydraHive erzeugt.
  Ergänzend nur CC0-Assets (z. B. Kenney, Quaternius, Poly Pizza) als glTF/GLB.
- Texturen, Plakate, Bilder an Wänden, Ladegrafiken: per Bildgenerierung erzeugen.
- Musik: nur gemeinfreie Kompositionen (Jingle Bells, O Tannenbaum, Stille Nacht,
  Kling Glöckchen …), selbst arrangiert/generiert. KEINE Fremdaufnahmen, keine modernen Hits.
- Keine geschützten Figuren oder Marken. Nikolaus, Elfen, Rentiere und Schneemann sind eigene Designs.
- Jede Quelle kommt in CREDITS.md mit Lizenz.

## Szene 1 – Startscreen: Der Schreibtisch
- Holzschreibtisch, Abendstimmung: Kerze mit flackerndem Licht, Schreibtischlampe,
  Teller mit Plätzchen, Tannenzweig, Wunschzettel, Tasse Kakao mit Dampf.
- Fenster im Hintergrund mit fallendem Schnee draußen.
- Die Schneekugel: Glas mit MeshPhysicalMaterial (transmission, ior, Reflexionen),
  Holzsockel mit eingraviertem Titel. Innen die miniaturisierte Spielwelt und ruhig
  rieselnde Schneepartikel. Langsamer Kamera-Orbit, Maus-Parallax.
- UI (dezent, verspielt, Schriftzug passend zum Thema):
  - [ Start ] → Einflug
  - [ Schütteln ] → Kugel wackelt mit federnder Animation (Spring-Damping), der Schnee
    wirbelt dicht auf und setzt sich langsam wieder. Glas-Klirren und Glöckchen-Sound.
    Auch per Mausziehen an der Kugel möglich (Should).
  - [ 🔊 Musik an/aus ] und [ ⚙ Qualität ]
- Hintergrundmusik: warmes Arrangement, Kaminknistern.

## Übergang – Einflug
- Kamerafahrt ca. 3–4 s auf die Kugel zu, durch das Glas (kurzer Refraktions- und
  Lichtblitz-Effekt), dann wird der Maßstab nahtlos umgeschaltet.
- Landung über dem Dorfplatz, Kamera schwenkt hinter den Nikolaus, Steuerung wird freigegeben.
- Audio: Die Schreibtisch-Musik wird beim Eintauchen per Lowpass dumpf („durch Glas gehört“),
  Dorf-Ambiente blendet ein.

## Szene 2 – Die Welt in der Kugel
Layout: rundes Dorf unter einer Glaskuppel (unsichtbare Kugel-Grenze mit sanftem
Zurückschieben). Zentraler Dorfplatz mit großem Weihnachtsbaum, 4–6 Häuser, zugefrorener
Teich, kleiner Tannenwald, Hügel mit Rodelbahn, Rentier-Stall mit Schlitten, Werkstatt der Elfen.

Gimmick Kuppel: Beim Blick nach oben sieht man durch das gekrümmte Glas verschwommen den
riesigen Schreibtisch, die Kerze und das Fenster von außen. Die Welt ist wirklich IN der Kugel.

Atmosphäre: blaue Stunde, warm leuchtende Fenster, Laternen, Schneefall (instanziert),
leichter Nebel, Fußspuren im Schnee (Decals oder Trail), knirschende Schritte.

### Spieler: Nikolaus
- Third-Person-Ansicht, umschaltbar auf Ego-Perspektive (Taste V).
- WASD laufen, Shift rennen, Leertaste springen, Maus = Blick (Pointer Lock),
  E = interagieren, F = Schneeball werfen, Q = „Schütteln von innen“ (die Welt bebt kurz,
  Schneesturm-Böe), M = Musik, Esc = Pause-Menü (inkl. „Zurück zum Schreibtisch“).
- Einfache Animationen: Laufen, Idle, Winken, Geschenk abgeben (prozedural reicht).

### Häuser betreten
- Mindestens 2 begehbare Häuser (MVP), Ziel 4. Tür mit E öffnen. Das Innere ist ein
  echter Raum (gleiche Szene, kein Szenenwechsel, oder kurzer Fade, je nachdem, was stabiler läuft).
- Innenräume mit Charakter: Bäckerei (Plätzchen-Duft-Partikel, Bäckerin), Wohnstube mit
  Kamin, Strumpf und Baum, Spielzeugwerkstatt der Elfen, Kapelle mit Chor.
- Interaktionen: Kamin anzünden, Baumkerzen an/aus, Geschenk unter den Baum legen,
  Strumpf füllen, Radio/Grammophon schaltet die Musik um.

### Schlitten und Rentiere
- Beim Stall mit E einsteigen. Vier Rentiere sind animiert vorgespannt (Laufzyklus,
  Geschirr als Linie/Tube).
- Flugmodus in Ego-Perspektive aus dem Schlitten: W/S = schneller/langsamer,
  Maus = lenken, Leertaste/Strg = steigen/sinken. Glockengeläut, Funkenspur hinter den
  Rentieren, Wind-Sound abhängig vom Tempo, leichte Kamera-Neigung in Kurven.
- Flug durch die ganze Kugel möglich, an der Glaswand sanfte Umlenkung.
- Optional: Ringe/Sterne zum Durchfliegen (Mini-Parcours).
- Landen und Aussteigen mit E auf dem Boden.

### Figuren, die die Kugel lebendig machen (NPCs)
Mindestens 5 NPCs mit Idle-Verhalten, Wegpunkten und Dialogen (Sprechblasen, 2–4 Zeilen, mit Charme):
- Kinder bauen einen Schneemann → Quest: Karottennase finden.
- Bäckerin → gibt Plätzchen, Quest: Zimt aus der Werkstatt holen.
- Elf-Vorarbeiter → Quest: 5 Geschenke im Dorf verteilen (Schornsteine/Türen markiert).
- Sprechender Schneemann → Rätsel und Witze, reagiert auf Schneebälle.
- Chor an der Kapelle → singt, wenn man zuhört (E).
- Rentiere im Stall → lassen sich streicheln (Herzpartikel).
NPCs reagieren auf Schneeball-Treffer (lachen, werfen zurück, Kinder rennen weg).

### Umgebungs-Interaktionen
- Schneebälle werfen (Physik-Bogen, Spritzer beim Aufprall)
- Auf dem zugefrorenen Teich rutschen (reduzierte Reibung)
- Rodelhang: auf einem Schlitten hinunter (Should)
- Laternen anzünden, Glocke am Dorfplatz läuten
- Versteckte Sammelobjekte: 12 goldene Sterne

### Finale
Wenn alle Geschenke verteilt sind: Der große Baum leuchtet komplett auf, Feuerwerk und
Nordlicht über der Kuppel, Chor singt. Danach zoomt die Kamera optional zurück hinaus
auf den Schreibtisch, und die Kugel glüht.

### HUD
Minimalistisch: Geschenk-Zähler, Sterne-Zähler, Interaktions-Hinweis („E – Tür öffnen“),
kleine Quest-Liste. Tastenbelegung im Pause-Menü.

## Agenten-Rollen (parallelisieren, Lead koordiniert)
1. **Lead/Architekt**: Projekt-Setup (Vite+TS+Three), Szenen-Graph, Game-State, Input-System,
   Maßstabs-Übergang Schreibtisch ↔ Welt, Integration, Merges, Scope-Entscheidungen.
2. **World-Builder (3D)**: Schreibtisch, Kugel, Dorf, Häuser inkl. Innenräume, Terrain,
   Vegetation, Licht, Materialien, Instancing, Asset-Generierung.
3. **Gameplay**: Charakter-Controller, Kamera (3rd/1st), Kollision, Schlittenflug,
   Interaktionssystem (E), Schneebälle, Teich, Quests, Finale.
4. **NPC/Narrative**: Figuren, Verhalten, Dialogtexte (Deutsch, humorvoll, familientauglich), Quest-Logik.
5. **Audio**: Musik-Arrangements (gemeinfrei), SFX, Mixing, Lowpass-Übergang, Musikwechsel pro Ort.
6. **UI/FX**: Startscreen-UI, HUD, Menüs, Partikel (Schnee, Schütteln, Funken, Feuerwerk,
   Nordlicht), Glas-Shader, Post-Processing (Bloom, leichte Vignette).
7. **QA/Performance**: FPS-Messung, Browser-Tests, Bugliste, Qualitätsstufen, Ladezeit.
8. **Media**: Am Ende 3 Screenshots + 60–90 s Trailer (Schreibtisch → Schütteln → Einflug
   → Dorf → Haus → Schlittenflug → Finale), kurze Beschreibung für den Post.

## Priorisierung
**MUST (MVP, bis Mi 14:00 spielbar):**
Startscreen mit Kugel + Start + Schütteln + Musik · Einflug-Übergang · begehbares Dorf
mit Nikolaus (3rd/1st Person) · 2 begehbare Häuser · Schlittenflug · 3 NPCs mit Dialog ·
1 Quest (Geschenke verteilen) · Deploy-Link.
**SHOULD (bis Feature-Freeze):**
weitere Häuser und NPCs · Schneebälle · Teich · Finale · Kuppel-Blick nach außen · Sound-Feinschliff.
**COULD:**
Rodeln, Flug-Parcours, Mobile-Touch, Zurück-zum-Schreibtisch-Outro, Sterne-Sammeln.
Was bis Mi 20:00 nicht stabil läuft, wird deaktiviert und nicht halb ausgeliefert.

## Lieferumfang
- Git-Repo mit sauberem README (Steuerung, Build, Credits)
- Öffentlicher Deploy-Link (GitHub Pages oder itch.io)
- /media: 3 Screenshots, Trailer (MP4, 1080p)
- KI-NACHWEIS: Jeder Agent protokolliert seine wichtigsten Schritte in /ai-log/*.md
  (Prompt, Ergebnis, verwendetes Modell/Tool). Am Ende eine Zusammenfassung
  AI_PROCESS.md (2–3 Absätze: welche Tools, wie vorgegangen).

## Abnahmekriterien
- Seite lädt in unter 10 s, keine Konsolenfehler, 60 FPS auf „Mittel“
- Ablauf komplett ohne Bug spielbar: Start → Schütteln → Einflug → Haus betreten →
  NPC ansprechen → Schlitten fliegen → Quest abschließen
- Musik startet nach Klick, lässt sich stummschalten
- Alle Assets und Musik nachweislich selbst erzeugt oder CC0/gemeinfrei

Arbeite iterativ: zuerst ein durchgehend spielbarer Graybox-Durchstich (alle Szenen
verbunden, Platzhalter-Geometrie), dann Optik und Inhalte schichtweise darüber.
Melde nach jedem Meilenstein Status + Deploy-Preview.
