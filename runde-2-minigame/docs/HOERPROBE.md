# Hörprobe: Nikolausabend

Der Soundtrack besteht aus sieben Lyria-Arrangements nach gemeinfreien Vorlagen. Die Dateien werden erst nach dem ersten Tipp auf die Titelkarte bzw. einem Klick in die Stube geladen. Ist ein Stück noch nicht bereit oder nicht abspielbar, springt die passende Browser-Synthese ein.

| Vorlage | Komponist / Jahr der Fassung | Wo zu hören | Dauer | Datei | Größe | LUFS-I |
|---|---|---|---:|---|---:|---:|
| Es ist ein Ros entsprungen | Trad., Melodie 16. Jh.; Satz Michael Praetorius, 1609 | Titelstart und Stube | 70,92 s | `stube.mp3` | 852.009 B | −18,4 |
| Lasst uns froh und munter sein | Trad., Komponist unbekannt; 1826 im Prompt | Päckchen „Nikolaus-Schiebepuzzle“ | 64,61 s | `puzzle.mp3` | 776.150 B | −18,4 |
| O Tannenbaum | Trad. Melodie; Weihnachtstext Ernst Anschütz, 1824 | Päckchen „Nikolaus-Memory“ | 67,55 s | `memory.mp3` | 811.572 B | −18,3 |
| Stille Nacht | Franz Xaver Gruber, 1818 | Päckchen „Kerzen-Melodie“ (Simon) | 66,29 s | `simon.mp3` | 796.212 B | −18,4 |
| Jingle Bells | James Lord Pierpont, 1857 | Päckchen „Geschenke fangen“ | 58,52 s | `fangen.mp3` | 703.111 B | −18,4 |
| Ihr Kinderlein, kommet | Johann Abraham Peter Schulz, 1794 | Päckchen „Stiefel füllen“ | 61,51 s | `stiefel.mp3` | 738.847 B | −18,4 |
| O du fröhliche | Trad. sizilianische Melodie „O sanctissima“; deutscher Text: Johannes Daniel Falk, 1816, und Heinrich Holzschuher, 1829 | Schlusskarte nach dem fünften Stern | 69,66 s | `finale.mp3` | 836.649 B | −18,4 |

Die sieben 96-kbps-MP3s liegen unter `public/audio/music/` (zusammen 5.514.550 B). Das [Messprotokoll](../ai-log/prompts/046-roh/kandidaten.txt) und die [wörtlichen Lyria-Prompts](../ai-log/prompts/046-audio-soundtrack-lyria.md) sind im KI-Log abgelegt.

1. Auf der Titelkarte **Tippen zum Starten** wählen und in der Stube kurz warten. Mit dem Lautsprecher unten rechts lässt sich der gesamte Ton aus- und wieder einschalten.
2. Die Päckchen unter dem Baum einzeln öffnen, jeweils kurz lauschen und mit **Schließen** zur Stube zurückkehren. Achte beim Öffnen und Schließen auf die Überblendung von rund 1,2 s. Bei **Kerzen-Melodie** ist die Begleitmusik auf 35 % abgesenkt, damit die Kerzentöne im Vordergrund bleiben. Im Panel klingt das Kaminfeuer dumpfer; die Spielmusik läuft ohne diesen Tiefpass.
3. Nach dem fünften Stern das letzte Spiel schließen. Das Finale läuft zur Schlusskarte an und klingt in der Stube weiter, bis wieder ein Päckchen geöffnet wird.
4. **Vergleich:** An die Adresse der Spielseite `?musik=synth` anhängen ([relativ zur Spielseite: `./?musik=synth`](./?musik=synth); bei schon vorhandenen Parametern `&musik=synth`). Dann laufen dieselben Szenen mit den bisherigen Browser-Partituren, ohne MP3-Anfragen.

Dauer, Lautheit und Überblendung lassen sich messen. Ob Lyria die Vorlagen melodisch getroffen hat und ob Klang und Schleifennaht natürlich wirken, lässt sich dagegen nur per Gehör beurteilen.
