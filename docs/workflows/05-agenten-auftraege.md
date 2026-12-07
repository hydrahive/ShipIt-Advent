# 05 · Aufträge an Spezialisten

## Rollen (laut Auftrag Runde 1, für spätere Runden anpassbar)
| Nr | Rolle | Log-Datei | Branch-Präfix |
|---|---|---|---|
| 00 | Lead/Architekt (Projekt-Agent) | `00-lead.md` | – (main) |
| 01 | World-Builder (3D) | `01-world.md` | `rN/world/` |
| 02 | Gameplay | `02-gameplay.md` | `rN/gameplay/` |
| 03 | NPC/Narrative | `03-npc.md` | `rN/npc/` |
| 04 | Audio | `04-audio.md` | `rN/audio/` |
| 05 | UI/FX | `05-uifx.md` | `rN/uifx/` |
| 06 | QA/Performance | `06-qa.md` | `rN/qa/` |
| 07 | Media | `07-media.md` | `rN/media/` |

## Briefing (Pflichtfelder bei jedem `ask_agent`)
| Feld | Inhalt |
|---|---|
| `goal` | ein prüfbarer Satz |
| `deliverable` | was zurückkommt: Branch + Commit-Hash, Dateien, Messwerte, Screenshot-Pfade |
| `known` | Befunde, Entscheidungen, Ausgeschlossenes |
| `files` | relevante Pfade |
| `ziel_doc` | `shipitgithub/runde-N-*/docs/ZIEL.md` |
| `abnahme` | IDs, die dieser Auftrag erfüllen muss |

Zusätzlich steht im Auftragstext immer:
> Arbeite auf Branch `rN/<rolle>/<thema>` in Worktree `_wt/…`. Logge nach `docs/workflows/03-ki-nachweis.md`
> in `runde-N/ai-log/0X-<rolle>.md`. Registriere jedes Asset. Commits nach `docs/workflows/02-git.md`.

Das Briefing wird **vor** dem Absenden wörtlich nach `runde-N/ai-log/prompts/<NNN>-<rolle>-<thema>.md` geschrieben.

## Zuschnitt (seit Rückblick R1, Regel R-Zuschnitt)
- Ein Auftrag umfasst höchstens **ca. 20 Minuten Umsetzung**. Die Frist des Spezialisten beträgt 30 Minuten; Wartezeit an der Testsperre zählt mit.
  In R1 liefen 4 von 10 Nachtaufträgen in den Timeout.
- Im Auftragstext steht immer: **„Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.“**
- Bei Timeout prüft der Lead **zuerst** Branch, Worktree und `_work/<thema>/`, bevor er neu beauftragt. Nur der Rest wird neu vergeben.
  Seit HydraHive #861 sichert ein Timeout den Zwischenstand. Ein mitgeliefertes `resume_token` setzt den **selben** Lauf fort (`ask_agent` mit `resume_token`), statt einen neuen zu starten.
- Seit HydraHive #865 bekommt der Spezialist bei 80 % der Frist einen Hinweis. Er committet dann sofort und schreibt den Bericht.

## Übernahmeregel vorab (R-Regel-vorab)
Bei kosmetischen bzw. subjektiven Punkten legt der Lead im Briefing die Zahl für eine Übernahme fest, z. B. „Dorf ≥ 7 oder Dorf ≥ 6 und Ausschnitt ≥ 8“.
Höchstens **zwei Versuche**, danach bleibt der bessere Stand. Verworfene Branches bleiben als Nachweis bestehen.

## Prüfung der Rückmeldung (Lead)
1. Steht hinter jeder Abnahme-ID ✅ mit Beleg? Sonst geht der Auftrag zurück an **denselben** Spezialisten.
2. Belege stichprobenartig selbst nachprüfen (Build laufen lassen, Screenshot ansehen, Datei:Zeile öffnen).
   **Bildbelege:** Startbefehl der Aufnahme prüfen. `--use-angle=swiftshader` ist für sichtbare Änderungen **kein** Beleg (R-GPU).
   Vergleiche gestapelt vorher/nachher selbst bewerten lassen; Einzelurteil ohne Begründung („9“) gilt nicht.
3. Log-Einträge und Asset-Register vorhanden?
4. Erst dann mergen ([02](02-git.md)). Das Prüfergebnis kommt ins Lead-Log.

## Parallelisierung
- Unabhängige Aufträge (z. B. Audio und World) laufen gleichzeitig, jeweils in einem eigenen Worktree.
- Gemeinsame Schnittstellen (Game-State, Event-Namen, Ordnerstruktur) legt der Lead **vorher** fest.
  Sie stehen in `runde-N/docs/ARCHITEKTUR.md`. Spezialisten ändern sie nicht eigenmächtig, sondern melden Änderungsbedarf.
- Folgeaufträge zum selben Thema gehen an denselben Spezialisten.
- **Dateibesitz (R-Besitz):** Jede Quelldatei gehört höchstens **einem** laufenden Auftrag. Unvermeidbare Überschneidungen (z. B. zwei Klickziele in `cabin-interaction.ts`) nennt der Lead in beiden Briefings ausdrücklich; die Rollen halten die Änderung dort minimal, der Lead führt zusammen.
- **Keine geteilten veränderlichen Objekte zwischen Szenen (R-Kein-Teilen):** Wird ein Material oder Shader in einer Szene verändert (z. B. `onBeforeCompile`, Uniforms), bekommt jede andere Szene eine eigene Kopie. Ursache von R1-F1 (weiße Fensterbäume).

## Scope-Entscheidungen
Nur der Lead streicht oder verschiebt Features. Jede Entscheidung kommt als Eintrag ins Lead-Log (was, warum, Alternative)
und als Zeile in `STATUS.md`.
