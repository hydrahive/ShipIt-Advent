# Auftrag 059 → schneekugel-audio · Dorf klingt dauerhaft dumpf; Glasdurchtritt-Klang

Abnahme: A2 U2 K6

**Befund (Lead, im Code geprüft, nicht gehört):**
- `src/audio/graph.ts:10–11`: Der Lowpass liegt auf dem **Master** (`master → low → destination`)
- `src/gameplay/desk.ts:57` setzt `setLowpass(nearVillage * .82)`. Zurückgesetzt wird nur bei `to === 'desk'` (`desk.ts:42`).
- Folge: **Im Dorf bleibt alles bei ca. 962 Hz gefiltert**, also Dorfmusik je Ort, Kapelle, Schritte, Glocken, Schlitten, Ambiente
- `tests/audio-ingame.mjs:127–138` prüft genau diese 962 Hz am Master als Sollwert

**Spezifikation:**
- `AUFTRAG.md:88`: „Die **Schreibtisch-Musik** wird beim Eintauchen per Lowpass dumpf (‚durch Glas gehört‘)“
- `ZIEL.md` U2: „Musik wird per Lowpass dumpf, Dorf-Ambiente blendet ein“

Gemeint ist die Musik der **Außenwelt**, die man von innen durchs Glas hört, nicht die Klänge des Dorfs selbst.

**goal:**
- Im Dorf sind Dorfmusik, Kapelle, SFX und Ambiente **ungefiltert**
- Nur die Schreibtisch- bzw. Hütten-Musik wird beim Eintauchen dumpf (bzw. blendet gedämpft aus)
- Rückflug: umgekehrt
- Den Lowpass auf einen eigenen Bus für die Außenmusik legen (oder gleichwertig). `setLowpass` behält die API (`types.ts:100`).

**Zusätzlich (aus Konzept 056b, Phase 2):** `sfx('whoosh')` beim Glasdurchtritt als **Glas- bzw. Druck-Klang** neu vertonen. Name bleibt, damit `desk.ts` nicht geändert werden muss; schneekugel-fx baut parallel den Bild-Übergang. Synthetisch erzeugt, keine Downloads, Eintrag in `ai-log/assets.jsonl`, wenn es eine Datei wird.

**Nachweis:**
- `audio-ingame.mjs` an das neue Soll anpassen: Im Dorf Cutoff der Dorfmusik ≥ 15 kHz, Außenmusik während des Flugs gefiltert
- Den Nachweis bitte zusätzlich im Kommentar mit Zitat aus AUFTRAG und ZIEL begründen
- Offline-Render bzw. WAV-Probe Dorf vorher/nachher (Spektrum > 2 kHz vorhanden)
- Suiten e2e, audio-ingame, gameplay-m2 grün
- Lastregel: Tests bei loadavg < 12

**Regeln:**
- Branch `r1/audio/dorf-klar` (Worktree `_wt/r1-audio-dorf-klar`)
- Nur `src/audio/*` und `tests/audio-ingame.mjs`, **nicht** `desk.ts`
- Commit je Schritt, Trailer `Agent: schneekugel-audio / Audio`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/04-audio.md`
- Port 18104 nicht anfassen. Nicht mergen, nicht pushen.

**deliverable:**
- Ursache bestätigt/widerlegt
- Commits
- Cutoff- bzw. Spektrumwerte vorher/nachher
- Testausgaben
