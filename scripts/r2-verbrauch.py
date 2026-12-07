#!/usr/bin/env python3
"""Setzt die Verbrauchstabelle in runde-2-minigame/AI_PROCESS.md aus einer usage_report-JSON (R-Doku-Zahlen).
  python3 scripts/r2-verbrauch.py <usage.json>"""
import json, re, sys
from pathlib import Path
u = json.load(open(sys.argv[1], encoding='utf-8'))
de = lambda n: f'{n:,}'.replace(',', ' ')
usd = lambda x: f'{x:.2f}'.replace('.', ',') + ' USD'
rows = []
for m in u['by_model']:
    cost = usd(m['usd']) if m['usd'] is not None else 'im System **ohne Preis** hinterlegt'
    out = de(m['out']) + ((" (" + f"{m['in'] / 1e6:.1f}".replace(".", ",") + " Mio. Eingabe)") if m.get('in') else '')
    rows.append(f"| {m['teil']} | {m['model']} | {de(m['calls'])} | {out} | {cost} |")
priced = [m for m in u['by_model'] if m['usd'] is not None]
rows.append(f"| **Summe (mit Preis)** | | {de(u['llm_calls'])} | {de(u['output_tokens'])} | **{usd(u['cost_usd'])}** |")
block = (f"**Verbrauch (HydraHive `usage_report`, Zeitraum „heute“, abgefragt am {u['abgefragt']}; enthält alle Projekt-Sessions des Tages, "
         f"Rohdaten `_work/abgabe-r2/{Path(sys.argv[1]).name}`).**\n\n| Teil | Modell | Aufrufe | Ausgabe-Tokens | Kosten |\n|---|---|---:|---:|---|\n"
         + '\n'.join(rows) + f"\n\nBilder (Gemini 3 Pro Image), Musik (Lyria 3) und Bildbewertung (GPT-5) laufen über OpenRouter und sind im Bericht nicht enthalten. "
         f"Die Cache-Trefferquote lag bei {str(u['cache_hit_pct']).replace('.', ',')} %.\n")
p = Path(__file__).resolve().parent.parent / 'runde-2-minigame/AI_PROCESS.md'
s = p.read_text(encoding='utf-8')
s2 = re.sub(r'\*\*Verbrauch \(HydraHive.*?Die Cache-Trefferquote lag bei [0-9,]+ %\.\n', lambda _: block, s, flags=re.S)
assert block in s2, 'Verbrauchsblock nicht gefunden'
p.write_text(s2, encoding='utf-8')
print(block)
