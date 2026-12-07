#!/usr/bin/env python3
"""Prüft relative Links und Bildpfade in Markdown-Dateien des Repos (nur Git-verfolgte + neue Dateien).

  python3 scripts/links-pruefen.py            # alle *.md außer node_modules/dist/_work und ai-log/prompts/
  python3 scripts/links-pruefen.py README.md runde-2-minigame/README.md

Meldet tote Ziele (Datei/Ordner fehlt) und fehlende Anker (#abschnitt) in Markdown-Zielen.
Externe Links (http/https/mailto) werden nur gezählt, nicht abgerufen. Exit 1 bei toten Links.
"""
import os, re, subprocess, sys, unicodedata

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP = ('node_modules/', 'dist/', '_work/', '_wt/')
SKIP_IN = ('/ai-log/prompts/',)  # Briefings sind wörtliche Ablagen, ihre Links gelten im Ziel-Kontext
LINK = re.compile(r'(?<!\\)!?\[(?:[^\]\\]|\\.)*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)')
HTML = re.compile(r'''(?:src|href)\s*=\s*["']([^"']+)["']''')
FENCE = re.compile(r'^(`{3,}|~{3,})')  # Codezaun; Länge zählt (CommonMark: schließt nur gleicher Typ, ≥ gleiche Länge)

def fence_step(open_fence, stripped):
    m = FENCE.match(stripped)
    if not m: return open_fence
    f = m.group(1)
    if open_fence is None: return f
    if f[0] == open_fence[0] and len(f) >= len(open_fence) and stripped.strip() == f: return None
    return open_fence

def slug(h):
    h = re.sub(r'[`*_~\[\]]|<[^>]+>', '', h.strip()).lower()
    h = ''.join(c for c in h if unicodedata.category(c)[0] in 'LN' or c in ' -_')
    return h.replace(' ', '-')

def anchors(path, cache={}):
    if path not in cache:
        seen, out = {}, set()
        try:
            text = open(path, encoding='utf-8').read()
        except OSError:
            text = ''
        infence = False
        infence = None
        for line in text.splitlines():
            was = infence
            infence = fence_step(infence, line.strip())
            if was is not None or infence is not None:
                continue
            m = re.match(r'^#{1,6}\s+(.*?)\s*#*\s*$', line)
            if m:
                s = slug(m.group(1)); n = seen.get(s, 0); seen[s] = n + 1
                out.add(s if n == 0 else f'{s}-{n}')
        out.update(re.findall(r'<a\s+(?:name|id)="([^"]+)"', text))
        cache[path] = out
    return cache[path]

def files(args):
    if args:
        return [os.path.abspath(a) for a in args]
    out = subprocess.run(['git', '-C', REPO, 'ls-files', '-co', '--exclude-standard', '*.md'],
                         capture_output=True, text=True, check=True).stdout.split()
    return [os.path.join(REPO, f) for f in out if not f.startswith(SKIP) and '/node_modules/' not in f
            and not any(x in '/' + f for x in SKIP_IN)]

def main():
    dead, ok, ext = [], 0, 0
    for md in files(sys.argv[1:]):
        infence = None
        for no, line in enumerate(open(md, encoding='utf-8'), 1):
            was = infence
            infence = fence_step(infence, line.strip())
            if was is not None or infence is not None:
                continue
            line = re.sub(r'`[^`]*`', '', line)  # Inline-Code ist kein Link
            for target in LINK.findall(line) + HTML.findall(line):
                if re.match(r'^(https?:|mailto:|data:)', target):
                    ext += 1; continue
                path, _, anchor = target.partition('#')
                path = path.split('?')[0]
                dest = os.path.normpath(os.path.join(os.path.dirname(md), path)) if path else md
                rel = os.path.relpath(md, REPO)
                if not os.path.exists(dest):
                    dead.append(f'{rel}:{no}: fehlt {target}'); continue
                if anchor and dest.endswith('.md') and anchor.lower() not in anchors(dest):
                    dead.append(f'{rel}:{no}: Anker fehlt {target}'); continue
                ok += 1
    for d in dead:
        print('TOT', d)
    print(f'Geprüft: {ok} relative Links ok, {len(dead)} tot, {ext} extern (nicht abgerufen)')
    sys.exit(1 if dead else 0)

if __name__ == '__main__':
    main()
