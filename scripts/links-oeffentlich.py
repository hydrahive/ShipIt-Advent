#!/usr/bin/env python3
"""Prüft die Außendarstellung am ÖFFENTLICHEN GitHub-Stand (R-Öffentlich, docs/workflows/07).
Liest README-Dateien von raw.githubusercontent.com (nicht lokal), löst jeden relativen Link gegen die Repo-Struktur auf
und prüft ihn per HTTP (raw für Dateien, github.com/tree für Ordner); absolute http(s)-Links werden ebenfalls geprüft.
Zusätzlich: Pflichtangaben je Runde (Live-Link, Status) und verbotene Wörter nach Veröffentlichung.
  python3 scripts/links-oeffentlich.py [ref]   (Standard: main). Exit 1 bei einem Fehler. Nur Lesezugriffe (HEAD/GET), nichts wird gespeichert."""
import re, sys, urllib.parse, urllib.request, posixpath
REPO = 'hydrahive/ShipIt-Advent'; REF = sys.argv[1] if len(sys.argv) > 1 else 'main'
RAW = f'https://raw.githubusercontent.com/{REPO}/{REF}/'; TREE = f'https://github.com/{REPO}/tree/{REF}/'
DATEIEN = ['README.md', 'runde-1-diorama/README.md', 'runde-2-minigame/README.md', 'runde-2-minigame/docs/STATUS.md',
           'runde-2-minigame/media/POST.md', 'CHANGELOG.md']
PFLICHT = {'README.md': ['https://hydrahive.github.io/ShipIt-Advent/runde-1/', 'https://hydrahive.github.io/ShipIt-Advent/runde-2/',
                         '🟢 [spielbar](https://hydrahive.github.io/ShipIt-Advent/runde-2/)', 'r1-abgabe', 'r2-live'],
           'runde-2-minigame/README.md': ['https://hydrahive.github.io/ShipIt-Advent/runde-2/', 'Musik startet erst nach dem ersten Klick'],
           'runde-2-minigame/docs/STATUS.md': [('veröffentlicht am', 'Abgegeben am'), 'https://hydrahive.github.io/ShipIt-Advent/runde-2/'],
           'runde-2-minigame/media/POST.md': ['https://hydrahive.github.io/ShipIt-Advent/runde-2/']}
VERBOTEN = ['bereit zur Freigabe', 'lokal fertig', 'wird mit Freigabe', 'nicht veröffentlicht', 'Discord-Post (Entwurf']
UA = {'User-Agent': 'shipit-linkcheck'}
def status(url, method='HEAD'):
    try: return urllib.request.urlopen(urllib.request.Request(url, method=method, headers=UA), timeout=25).status
    except urllib.error.HTTPError as e:
        return status(url, 'GET') if method == 'HEAD' and e.code in (403, 405) else e.code
    except Exception as e: return f'Fehler {e.__class__.__name__}'
def get(url): return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=25).read().decode('utf-8')
fehler = 0; geprueft = 0; cache = {}
for datei in DATEIEN:
    text = get(RAW + datei); basis = posixpath.dirname(datei)
    for w in PFLICHT.get(datei, []):
        alts = w if isinstance(w, tuple) else (w,)   # Tupel = eine der Varianten genügt (z. B. live → abgegeben)
        ok = any(a in text for a in alts); fehler += not ok; print(f"{'✅' if ok else '❌'} {datei}: enthält „{' | '.join(alts)}“")
    for w in VERBOTEN:
        if w in text: fehler += 1; print(f'❌ {datei}: veraltetes „{w}“')
    links = re.findall(r'\]\(([^)\s]+)\)', text) + re.findall(r'(?:src|href)="([^"]+)"', text)
    for l in sorted(set(links)):
        if l.startswith('#') or l.startswith('mailto:'): continue
        if l.startswith('http'): url = l
        else:
            pfad = posixpath.normpath(posixpath.join(basis, urllib.parse.unquote(l.split('#')[0].split('?')[0])))
            url = (TREE + pfad) if l.endswith('/') or '.' not in posixpath.basename(pfad) else RAW + urllib.parse.quote(pfad)
        if url not in cache: cache[url] = status(url)
        geprueft += 1
        if cache[url] != 200: fehler += 1; print(f'❌ {datei}: {l} → {url} → {cache[url]}')
print(f'Links geprüft: {geprueft} (eindeutige URLs {len(cache)}), Fehler gesamt: {fehler} · Ref {REF} · Quelle {RAW}')
sys.exit(1 if fehler else 0)
