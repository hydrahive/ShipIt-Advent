# Plan Runde 2 „Nikolausabend“ (Lead, M0 07.12.2026)

## Idee in einem Satz
Ruhige, realitätsnahe Heiligabend-Stube in 3D; der Nikolaus hat fünf Päckchen unter den Baum gelegt. Jedes Päckchen
packt sich beim Antippen selbst aus und lässt ein kleines Spiel herauswachsen. Alle fünf gelöst → der Baum strahlt und der Nikolaus winkt zum Abschied am Fenster.

## Team (Spezialisten aus R1 weiterverwendet, Rolle je Runde 2)
| Rolle | Spezialist (Modell) | Log | Branch-Präfix | Besitz (R-Besitz) |
|---|---|---|---|---|
| 00 Lead | Projekt-Agent (Claude Opus 5.5) | `00-lead.md` | main | `index.html`, `package.json`, `vite.config.ts`, `src/main.ts`, `src/core/**`, `src/config/**`, `src/games/registry.ts`, `docs/**` |
| 01 World | schneekugel-world (gpt-6.2-sol) | `01-world.md` | `r2/world/` | `src/world/**` außer `presents.ts`-API (Vertrag), `public/textures/**` |
| 01b Realismus | schneekugel-realismus (gpt-6.2-sol) | `01b-realismus.md` | `r2/realismus/` | `src/world/tree.ts` (Baum, Kerzen, Schmuck); Puzzlebilder macht in M1 der Lead |
| 02 Gameplay | schneekugel-engine (gpt-6.2-sol) | `02-gameplay.md` | `r2/gameplay/` | `src/games/<spiel>/**`, `src/games/common/**` |
| 03 Leben im Raum | schneekugel-npc (gpt-6.2-sol) | `03-npc.md` | `r2/npc/` | `src/life/**` (Katze, Schlitten, Klickziele im Raum) |
| 04 Audio | schneekugel-audio (gpt-6.2-sol) | `04-audio.md` | `r2/audio/` | `src/audio/**`, `public/audio/**` |
| 05 UI/FX + Übergang | schneekugel-fx (gpt-6.2-sol) | `05-uifx.md` | `r2/uifx/` | `src/transition/**`, `src/fx/**`, `src/ui/**` |
| 06 QA (GPU, Kaltstart, Bildbewertung) | schneekugel-endabnahme (Claude Opus 5.5) + schneekugel-kritik (Bildurteil) | `06-qa.md` | `r2/qa/` | `tests/**` außer `tests/tools/` (Lead) |
| 07 Media | schneekugel-endabnahme | `07-media.md` | `r2/media/` | `media/**` (erst nach Freeze) |
| Recherche | schneekugel-recherche (claude-sonnet-5) | `00-lead.md` (über Lead) | – | nur `_work/r2-*/` |

Regeln: ein Auftrag ≤ 20 min Umsetzung (Frist 30 min), „nach jedem Schritt committen, Belege danach“; Worktree `_wt/r2-<rolle>-<thema>`;
Merge nur durch den Lead (Merge-Commit), danach Kaltstart-QA auf GPU (T8). Schnittstellen nur über `docs/ARCHITEKTUR.md`.

## Zeitplan (Uhrzeiten nur aus `date`)
| Block | Wann | Inhalt | Wer (parallel) |
|---|---|---|---|
| M0 | Mo 07.12. 11:37–12:30 | ZIEL, PLAN, ARCHITEKTUR, Gerüst + Werkzeuge, Tag `r2-m0` | Lead; Recherche CC0 |
| M1-a | Mo 12:30–13:00 | Stube+Baum+Kerzen+Fenster+5 Päckchen (S1/S2/S4) · Übergang (P1/P2) · Schiebepuzzle (G1/T7) · Puzzlebilder (G1/N3) | World · UI/FX · Gameplay · Realismus |
| M1-b | Mo 13:00–14:30 | Merges, Kaltstart-QA GPU, Nachbesserung je 1 Folgeauftrag | Lead, QA |
| M1-c | Mo 14:30–18:00 | Leben-im-Raum MUST (L1–L3), Audio-Grundlage (A1/A2), Nikolaus im Fenster (N1) | NPC · Audio · World |
| M1 | Mo abends | Tag `r2-m1`, Testseite + Prüfliste an Auftraggeber | Lead |
| M2 | Di 08.12. | Memory, Simon, Fangen (G2–G4), Fortschritt+Stern (G6), Qualitätsstufen (T4), Handy (T6/T7), SHOULD-Leben | alle |
| Freeze | Mi 09.12. 12:00 | nur Fixes; COULD per `src/config/features.ts` aus | Lead |
| Abgabe | Mi 18:00 Material, 23:59 Post | Medien, AI_PROCESS, CREDITS | Media, Lead |

## Leben im Raum (L1–L5), priorisiert
| # | Idee | Reaktion (Bild + Ton) | Prio | Begründung |
|---|---|---|---|---|
| 1 | **Nikolaus-Schlitten im Fenster** | fliegt alle ~45 s von selbst vorbei (L3); Antippen des Fensters → Nikolaus winkt zurück, Glöckchen, „Ho ho ho“ leise | MUST | N1 + L3, Thema deutlich |
| 2 | **Kerzen am Baum** | Antippen → Kerze pustet aus (Rauchfaden, Zischen), nochmal → zündet wieder an (Streichholz-Ton) | MUST | Auftraggeber: „kerzen brennen“, leicht |
| 3 | **Christbaumkugeln anstupsen** | Kugel schwingt gedämpft (Pendel), heller Glasklang je nach Farbe andere Tonhöhe | MUST | viel Leben pro Aufwand |
| 4 | **Kamin** | knistert ständig (L2, Funken); Antippen → Holzscheit nachlegen, Funkenflug, Licht kurz heller | MUST | Wärme, Ambiente-Ton A2 |
| 5 | **Katze auf dem Teppich** | atmet/Schwanz zuckt (L2); Antippen → streckt sich, schnurrt, schläft weiter; nach 3× Antippen schaut zum Fenster | MUST | Herz der Szene; CC0-Modell nötig |
| 6 | **Nikolausstiefel am Fenster** | Antippen → Stiefel wackelt, Nuss/Apfel/Mandarine hüpft heraus und zurück | MUST | N2 |
| 7 | **Spieluhr auf der Kommode** | Antippen → Deckel auf, Tänzerin dreht sich, gemeinfreie Melodie („Süßer die Glocken nie klingen“, trad. 1826) | SHOULD | Musik-Erlebnis ohne Menü |
| 8 | **Fensterhauch zeichnen** | Wischen auf der Scheibe hinterlässt Spur im beschlagenen Glas, verblasst langsam | SHOULD | toller Touch-Effekt, aber Shader-Aufwand |
| 9 | **Lichterkette am Fensterrahmen** | Antippen → Modus wechselt (warm, funkeln, Lauflicht) | SHOULD | einfach, emissiv |
| 10 | **Standuhr** | Pendel schwingt (L2); Antippen → Gong, Kuckuck-ähnlich nicht, nur Schlag | COULD | Platz im Raum unsicher |
| 11 | Schneetreiben draußen nach Antippen stärker | Windstoß, Schneeflocken am Glas | COULD | |

MUST = 6 Ziele (1–6) erfüllt L1 allein. L2 durch Flammen, Kaminfeuer, Schnee, Katze, Pendel. L3 durch den Schlitten.
Päckchen haben bei Treffern Vorrang (L5).

## Spiele (G1–G5), je ein Päckchen
| Päckchen | Farbe/Schleife | Spiel | Nikolaus-Motiv |
|---|---|---|---|
| 1 | rot, Goldschleife | Schiebepuzzle 3×3, wechselnde Bilder | Bilder: Nikolaus mit Sack, Schlitten über Dorf, Nikolaus am Kamin, Rentiere im Schnee, Stiefel am Fenster, Nikolaus mit Kindern |
| 2 | grün, rote Schleife | Memory 4×4 (8 Paare) | Karten: Stiefel, Mütze, Rentier, Glocke, Mandarine, Lebkuchen, Nikolausstab, Sack |
| 3 | blau, Silberschleife | Lichter-Simon | vier Kerzen in Nikolausfarben, Nikolaus nickt bei Erfolg |
| 4 | gold, rote Schleife | Geschenke fangen | Nikolaus auf dem Dach wirft, Spieler hält den Sack |
| 5 | weiß-rot gestreift | (COULD) Stiefel füllen | Stiefel des Nikolaus |

## Risiken
- Realismus vs. Handy: Qualitätsstufen ab M1 einbauen, Schatten nur von 1 Licht (Kamin/Baum), Kerzen emissiv + 2 Punktlichter.
- CC0-Katze/Nikolaus kommen evtl. zu groß → Reduktion (gltf-transform/Meshopt); ohne Download keine Figur → Fallback Silhouette/Eigenbau.
- Übergang Päckchen → Panel ist der Wow-Moment: frühe GPU-Aufnahme (Bildfolge) und Bewertung.
