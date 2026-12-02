# 01 · Gesamtablauf einer Runde

```
 Sonntag 18:00            Mo/Di                        Mi 14:00        Mi 20:00         Mi 23:59
 ──────┬──────────────────────┬───────────────────────────┬───────────────┬────────────────┬──────
   M0 Eingang          M1 Durchstich               M2 MVP          Freeze           Abgabe
   (notieren,          (Graybox, alles             (alle MUST,     (nur noch        (Link + KI-
    Werkzeuge,          verbunden)                  Testseite)      Fixes, Build,    Nachweis im
    Ziel-Doku)                                                      Trailer)         Discord)
```
Die Termine gelten für Runde 1. Runde 4 endet schon am Dienstag (siehe Infografik).

## Phase M0 – Eingang (Lead, ca. 1 h)
1. Aufgabe und Infografik **wörtlich** nach `runde-N-*/docs/AUFTRAG.md`, Anhänge nach `runde-N-*/docs/` (mit sha256).
2. Nachricht des Auftraggebers wörtlich in `docs/GESPRAECH.md` (Repo-Wurzel) eintragen.
3. Werkzeuge prüfen → `runde-N-*/docs/WERKZEUGE.md` (Befehl + Ausgabe ins Lead-Log).
4. Abnahme-Punkte mit IDs → `runde-N-*/docs/ZIEL.md`; Meilensteine → `runde-N-*/docs/STATUS.md`.
5. Plan dem Auftraggeber vorlegen, **Freigabe abwarten**. Rückfragen und Antworten → `GESPRAECH.md`.
6. Commit `docs(rN): …`, Tag `rN-m0`.

## Phase M1 – Durchstich (Graybox)
- Alle Szenen/Zustände verbunden, Platzhalter-Geometrie, Steuerung grob. Ziel: Man kann einmal komplett durchspielen.
- Lead baut Gerüst (Projekt-Setup, Zustandsautomat, Input) selbst oder mit **einem** Spezialisten, damit die Struktur einheitlich bleibt.
- Abschluss: Playwright-Durchlauf grün, Vorschau auf der Testseite, Tag `rN-m1`, Statusmeldung an den Auftraggeber.

## Phase M2 – MVP (Schichten)
- Spezialisten parallel auf eigenen Branches (`rN/<rolle>/<thema>`), siehe [05](05-agenten-auftraege.md).
- Lead merged nur nach Prüfung (Build grün, Belege da, Log-Einträge da).
- Abschluss: alle MUST-IDs ✅, Tag `rN-m2`, Vorschau + Statusmeldung.

## Phase Freeze
- Ab Freeze-Zeit **keine neuen Features**. Erlaubt sind `fix`, `perf`, `build`, `docs`, `log`, `release`.
- Nicht stabile SHOULD/COULD-Features werden per Feature-Flag (`src/config/features.ts`) **abgeschaltet**, nicht gelöscht.
  Die Entscheidung kommt ins Lead-Log.
- Media-Spezialist macht Screenshots, Trailer und Post-Text ([07](07-release-und-abgabe.md)).

## Phase Abgabe
- `AI_PROCESS.md` und `CREDITS.md` erzeugen bzw. abschließen. Release-Tag `rN-abgabe`, Release-Notiz in `CHANGELOG.md`.
- Auftraggeber postet im Discord: Ergebnis + KI-Nachweis (Link auf dieses Repo bzw. `ai-log/`, Screenshot).

## Statusmeldungen an den Auftraggeber
Nach jedem Meilenstein, kurz: was ist fertig (IDs), was nicht, Blocker, Link auf die Testseite. Dieselbe Meldung kommt
als Eintrag ins Lead-Log und in `STATUS.md`.

## Ergänzungen aus dem Rückblick R1 (`docs/RETRO-R1.md`)
- **M0 baut die Testinfrastruktur zuerst:** GPU-Seitenhelfer, Kachelvergleich, Kaltstart-Rundgang, Touch-Emulation, Testsperre. Erst danach Inhalte.
- **QA-Rolle auf GPU:** ein Spezialist spielt nach jedem Merge den Kaltstart-Rundgang und vergleicht mit dem letzten Stand. Der Lead behält Planung, Prüfung und Merge.
- **Medien erst nach dem Inhaltsstopp** aufnehmen (ein Durchgang, danach nur bei sichtbaren Änderungen neu).
- **Fertige CC0-Modelle vor Eigenbau prüfen** ([04](04-assets-und-lizenzen.md)).
