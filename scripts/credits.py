#!/usr/bin/env python3
"""Erzeugt <runde>/CREDITS.md aus <runde>/ai-log/assets.jsonl.

    python3 scripts/credits.py runde-1-diorama

Regeln: docs/workflows/04-assets-und-lizenzen.md. Verworfene Assets (status=verworfen) werden ausgelassen.
"""
import json
import sys
from collections import defaultdict
from pathlib import Path

repo = Path(__file__).resolve().parent.parent
runde = repo / sys.argv[1]
reg = runde / "ai-log" / "assets.jsonl"
eintraege = [json.loads(l) for l in reg.read_text(encoding="utf-8").splitlines() if l.strip()]
eintraege = [e for e in eintraege if e.get("status") != "verworfen"]

# R3: Nur die letzte nicht verworfene Fassung je Pfad wie in protokoll-check.sh.
# Bei erneuter Generierung bleiben die redaktionellen Nachweise erhalten.
ziel = runde / "CREDITS.md"
marker = "<!-- R3: redaktionelle Nachweise -->"
zusatz = ""
if runde.name == "runde-3-webapp":
    eintraege = list({e["file"]: e for e in eintraege}.values())
    if ziel.exists():
        _, trennung, rest = ziel.read_text(encoding="utf-8").partition(marker)
        zusatz = trennung + rest
    for e in eintraege:
        for feld in ("tool", "model", "license", "source"):
            e[feld] = e[feld].replace("|", r"\|").replace("\n", " ")

gruppen = defaultdict(list)
for e in eintraege:
    gruppen[e["source"].split(" (")[0]].append(e)

out = [f"# Credits – {runde.name}", "",
       "Automatisch erzeugt aus `ai-log/assets.jsonl` (`scripts/credits.py`). Jede Datei ist mit Prüfsumme belegt.", ""]
for quelle in sorted(gruppen):
    out += [f"## {quelle}", "", "| Datei | Werkzeug / Modell | Lizenz | Herkunft | sha256 (Anfang) |", "|---|---|---|---|---|"]
    for e in sorted(gruppen[quelle], key=lambda x: x["file"]):
        out.append(f"| `{e['file']}` | {e['tool']} / {e['model']} | {e['license']} | {e['source']} | `{e['sha256'][:12]}` |")
    out.append("")
if not eintraege:
    out.append("_Noch keine Assets registriert._")
ziel.write_text("\n".join(out) + "\n" + zusatz, encoding="utf-8")
print(f"{runde.name}/CREDITS.md: {len(eintraege)} Assets")
