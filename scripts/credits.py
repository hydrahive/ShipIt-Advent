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
(runde / "CREDITS.md").write_text("\n".join(out) + "\n", encoding="utf-8")
print(f"{runde.name}/CREDITS.md: {len(eintraege)} Assets")
