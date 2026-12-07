# Zieldokument Runde 2 „Nikolausabend“ (Arbeitstitel)

Stand: final M0, 07.12.2026 (Lead). Änderungen gegenüber dem Entwurf: nur Ergänzungen (IDs T8, T9, L4, L5, N4, P4, G8, A3) und Präzisierungen; keine ID gestrichen.

Quelle: `docs/AUFTRAG.md` (Originalauftrag, wörtlich) und Vorgaben des Auftraggebers vom 07.12.2026 11:30–11:35 (siehe unten).
Jeder Spezialisten-Auftrag nennt die IDs, die er erfüllen muss. Ein Punkt gilt erst als erledigt, wenn ein Beleg vorliegt
(Datei:Zeile, Befehl + Ausgabe, **GPU**-Bildpfad).

## Vorgaben des Auftraggebers (wörtlich)
> ich denke da an etwas ruhiges, eine szene an heiligabend, der weihnachtsbaum kerzen brennen und im fenster eine winterlandschaft. um den tannenbaum liegen einige kleine geschenke. jedes geschenk ist ein kleines minigame das sich öffnet wenn man es anklickt. z.b. ein mini schiebe puzzle und 3-4 single player ablenkspiele dazu, wirklich kleine dinge. wenn ich das päckchen anklicke geht das dazu passende spiel auf, in dem es aus dem päckchen rausgezoomt wird als würde ich es auspacken. das ganz natürlich, grafisch und technisch schön.

> ja die spiele sind gut, im puzzle vielleicht wechselnde bilder und beim lösen eine kleine niedliche animation. / ja bitte 3d realitätsnah / ja bitte [Nikolaus] deutlich herausheben / bitte auf viel interaktion und leben im hauptbild achten

## Termine (CET, Zeiten nur aus `date`)
| Meilenstein | Termin |
|---|---|
| M0 Setup, ZIEL, Plan, Tag `r2-m0` | Mo 07.12., vormittags |
| M1 Durchstich: Stube + Baum + EIN Päckchen mit Zoom-Animation + Schiebepuzzle | Mo 07.12., abends |
| Testseite für Auftraggeber (Port 18104) | Di 08.12., vormittags |
| M2 MVP: alle MUST | Di 08.12., abends |
| Feature-Freeze (was nicht stabil ist, fliegt raus) | Mi 09.12., 12:00 |
| Abgabematerial fertig (Post-Text, KI-Nachweis, Trailer) | Mi 09.12., 18:00 |
| Abgabe (Link + KI-Nachweis im Discord) | **Mi 09.12., 23:59** |

## Leitplanken
- Ordner `runde-2-minigame/`, Three.js 0.187 + TypeScript + Vite, statischer Build `dist/`, `base: './'`, läuft auf GitHub Pages.
- Wiederverwendbares aus R1 wird **kopiert** (Audio-Engine, `gpu-page.mjs`, `mit-sperre.sh`, Kaltstart, Kachelvergleich, Qualitätsstufen); Quell-Commit ins Lead-Log.
- CC0-Recherche (Grab3D, Kenney, Quaternius, Poly Pizza) vor jedem Eigenbau. Keine Marken/geschützten Figuren. Jede Quelle → `CREDITS.md`.
- Regeln aus `docs/RETRO-R1.md`: R-GPU, R-Kachel, R-Kaltstart, R-Zuschnitt, R-Besitz, R-Regel-vorab, R-Kein-Teilen, R-Lead-Git, R-Zeit, R-Doku-Zahlen.
- **Autonomie (Auftraggeber, 07.12. 11:55: „ich greife nicht ein, wenn das nicht geht projekt gescheitert“):** Keine manuellen Schritte für den Auftraggeber, nichts blockiert auf Downloads. Alles wird selbst erzeugt (prozedural, `generate_image`, `image_to_3d`, `generate_music`). CC0-Dateien (Grab3D u. a.) sind nur optionaler Bonus. Blocker löst der Lead selbst oder entscheidet er; er meldet sie nur nachträglich.
- Lead-Kontext schlank halten; GPU-Aufnahmen und Bildbewertung an Spezialisten.

## Abnahme-Punkte

### Technik / Setup
- **T1** `npm run build` und `tsc --noEmit` ohne Fehler.
- **T2** Build `dist/` < 10 MB, läuft relativ aus Unterordner (GitHub Pages).
- **T3** Headless-Test lädt die Seite in < 10 s ohne Konsolenfehler.
- **T4** Qualitätsregler Niedrig/Mittel/Hoch wirkt (Pixelratio, Schatten, Partikel, Post-FX); Standard wird auf Handy automatisch gewählt.
- **T5** < 200 Draw Calls in der Hauptszene (`renderer.info`).
- **T6** Gerätematrix: Desktop, Handy, Tablet × Chrome, Firefox, Safari. Mindestens Desktop-Chrome und Handy-Format auf GPU belegt, Rest als Test-Hinweis an Auftraggeber.
- **T7** Touch ist MUST: Tippen auf Päckchen und alle Spiele ohne Tastatur bedienbar; Hover-Effekte haben Touch-Ersatz.
  Beleg: Playwright mit `hasTouch` + Viewport 390×844, alle Aktionen per `tap`/Touch-Events.
- **T8** (neu) Kaltstart-Rundgang nach jedem Merge auf **GPU** (R-Kaltstart): erstes Bild, Fenster, Wandecken, Päckchen offen/zu, Handy hochkant; Rückkehr aus einem Spiel = Startbild (Kachel-Maximum, R-Kachel).
- **T9** (neu) `npm run test:e2e` (SwiftShader, nur Logik): Start → Päckchen öffnen → Spiel lösen (Debug-Hilfe erlaubt) → Schließen → Stern sichtbar; 0 Konsolenfehler.

### Hauptszene „Stube Heiligabend“ (MUST)
- **S1** Realitätsnahe 3D-Stube (PBR-Materialien mit Texturen, weiche Schatten, Tonemapping, Bloom), fester Kamerastandpunkt mit leichtem Parallax (Maus/Kippen).
- **S2** Weihnachtsbaum mit brennenden, flackernden Kerzen (max. 3 echte Lichter, Rest emissiv), Schmuck, Lametta.
- **S3** Fenster mit lebendiger Winterlandschaft (Schneefall, Mond, Wald, Schneetreiben).
- **S4** ≥5 Päckchen unter dem Baum, unterscheidbar, Hover-/Touch-Glühen, klickbar.
- **S5** Ruhige, gemütliche Gesamtwirkung; Kaltstart ohne sichtbare Fehler (Fenster, Wände, Boden, Startbild, Handy-Format).

### Leben und Interaktion im Hauptbild (MUST, Auftraggeber-Wunsch)
- **L1** Mindestens 6 anklickbare/antippbare Dinge mit sichtbarer und hörbarer Reaktion (Lead priorisiert aus: Kerzen anpusten/anzünden, Christbaumkugeln anstupsen und schwingen lassen, Kamin mit Feuer, Katze/Haustier schläft und reagiert, Spieluhr/Glocke, Lichterkette schalten, Standuhr, Fensterhauch mit Fingerzeichnung, Rentier/Nikolaus im Fenster reagiert aufs Winken).
- **L2** Ständige Eigenbewegung ohne Eingabe (Flammen, Schnee, Rauch/Funken, Tier atmet, Lichterspiel).
- **L3** Mindestens ein Ereignis, das von selbst passiert (z. B. Nikolaus-Schlitten fliegt am Fenster vorbei).
- **L4** (neu) Jedes Klickziel im Raum zeigt sich ohne Anleitung: dezentes Glühen/Cursor bei Hover, auf Touch kurzer Hinweis-Puls nach 8 s ohne Eingabe. Priorisierte Liste in `PLAN.md` („Leben im Raum“).
- **L5** (neu) Raum-Interaktionen stören nie das Öffnen eines Päckchens (Päckchen haben Vorrang bei überlappenden Treffern).

### Thema Nikolaus (MUST)
- **N1** Nikolaus ist im Hauptbild deutlich erkennbar (Schlitten/Figur im Fenster, Figur oder Stiefel in der Stube).
- **N2** Spieltitel nennt den Nikolaus; Geschenkanhänger „Von: Nikolaus“; Nikolausstiefel am Fenster.
- **N3** Jedes Minigame hat ein Nikolaus-Motiv; Puzzlebilder zeigen Nikolaus- und Winterszenen.
- **N4** (neu) Startbild/Titelkarte „Nikolausabend“ mit Nikolaus-Silhouette; Schlusskarte im Finale mit Nikolaus-Gruß. Bildbewertung auf GPU (gpt-5): Frage „Welches Fest/welche Figur ist Thema?“ muss ohne Hinweis „Nikolaus/St. Nicholas/Santa“ ergeben.

### Päckchen-Übergang (MUST)
- **P1** Klick → Kamera fährt zum Päckchen, Deckel hebt sich, Schleife springt auf, Licht strömt heraus, Spielfeld wächst aus dem Päckchen (kein Schnitt, kein Ladebildschirm).
- **P2** Szene dahinter weich unscharf, bleibt lebendig; Schließen zoomt zurück ins Päckchen; Esc/Zurück-Button/Wisch zum Schließen.
- **P3** Übergang ≤ 1,5 s, flüssig (≥ 30 FPS auf GPU, Handy-Format), kein Zucken der Spielfeld-Skalierung.
- **P4** (neu) Immer nur ein Spiel offen; während Übergang keine zweite Eingabe; Spielfeld passt in 360×640 (hochkant) und 1280×720 ohne Scrollen.

### Minigames (je 30–90 s, eine Idee, Touch + Maus)
- **G1** (MUST) Schiebepuzzle 3×3, **wechselnde Bilder** (≥4 Nikolaus-/Winterbilder, generiert, Prompts im Log), Zugzähler, Bestzeit, beim Lösen kleine niedliche Animation.
- **G2** (MUST) Memory mit Weihnachtspaaren (≥8 Paare), Zugzähler.
- **G3** (MUST) Lichter-Simon mit den Baumkerzen (steigende Länge, Highscore).
- **G4** (MUST) Geschenke fangen (Sack per Wischen/Maus, Nikolaus wirft, Highscore).
- **G5** (COULD, fliegt zuerst raus) Stiefel füllen.
- **G6** Fortschritt in localStorage (Highscores, Bestzeit); erledigtes Päckchen bekommt goldenen Stern.
- **G7** (SHOULD) Finale, wenn alle Spiele gespielt: Baum leuchtet auf, besonderer Schneefall.
- **G8** (neu, MUST) Jedes Spiel ist in ≤ 5 s verstanden: ein Satz Anleitung im Panel, sofort spielbar, Knopf „Nochmal“ nach Ende, Ergebnis mit Bestwert.

### Audio (MUST)
- **A1** Musik startet erst nach Klick, Stumm-Schalter; nur gemeinfreie Melodie (Komponist + Jahr im Lyria-Prompt, geloggt).
- **A2** Ambiente (Kaminknistern), SFX für Päckchen, Klicks im Raum, Spielereignisse.
- **A3** (neu) Ton im Spiel-Panel gedämpft gegenüber Raum (Tiefpass auf Ambiente, wie R1 `setLowpass`), Stumm-Schalter auch im Panel erreichbar.

### KI-Nachweis und Abgabe (MUST)
- **K1** `ai-log/` je Rolle, `assets.jsonl` mit sha256, `CREDITS.md`, `AI_PROCESS.md` mit Zahlen aus Skript (R-Doku-Zahlen).
- **K2** Post-Text, Screenshots (GPU), Kurz-Trailer, Link zur spielbaren Version.
- **K3** Commits mit `Agent:`/`Modell:`-Trailer.
