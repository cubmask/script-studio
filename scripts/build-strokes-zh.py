#!/usr/bin/env python3
"""Builds public/strokes/zh/*.json from the hanzi-writer-data npm package (Make Me a Hanzi, Arphic Public License).

Usage: npm pack hanzi-writer-data && tar xzf hanzi-writer-data-*.tgz
       python3 scripts/build-strokes-zh.py /path/to/package
Only each stroke's centre line ("medians") is used, in the package's own stroke order; the outlines are left out.
The points are moved from the source's 1024 box (y up, top at 900) to the 109 box (y down) that the app uses for KanjiVG.
Output: one JSON file per 256-code-point block: { "<char>": { "s": [path d, ...], "n": [[x, y], ...] } }, plus index.json.
Every block carries a "_notice" entry, because the licence asks each modified file to say how and when it was changed.
"""
import json, os, sys

src = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'strokes', 'zh')
os.makedirs(out, exist_ok=True)
with open(os.path.join(src, 'package.json'), encoding='utf-8') as f:
    version = json.load(f)['version']
K = 109 / 1024
NOTICE = ('Modified from hanzi-writer-data ' + version + ' (Make Me a Hanzi, from fonts copyright 1999 Arphic Technology Co., Ltd.): '
          'on 2026-12-24 Script Studio kept only the stroke centre lines, rescaled to a 109 x 109 box. '
          'Licensed under the Arphic Public License, see ARPHICPL.TXT.')


def num(v):
    r = round(v, 1)
    return int(r) if r == int(r) else r


blocks, count = {}, 0
for name in sorted(os.listdir(src)):
    ch, ext = os.path.splitext(name)
    if ext != '.json' or len(ch) != 1:
        continue
    with open(os.path.join(src, name), encoding='utf-8') as f:
        d = json.load(f)
    if not d['medians'] or len(d['medians']) != len(d['strokes']) or any(len(m) < 2 for m in d['medians']):
        print('skip', ch, file=sys.stderr)
        continue
    pts = [[(num(x * K), num((900 - y) * K)) for x, y in m] for m in d['medians']]
    blocks.setdefault(ord(ch) >> 8, {})[ch] = {
        's': ['M' + 'L'.join(f'{x} {y}' for x, y in m) for m in pts],
        'n': [[m[0][0], m[0][1]] for m in pts],
    }
    count += 1
for b, data in blocks.items():
    with open(os.path.join(out, f'{b:03x}.json'), 'w', encoding='utf-8') as f:
        json.dump({'_notice': NOTICE, **data}, f, ensure_ascii=False, separators=(',', ':'))
with open(os.path.join(out, 'index.json'), 'w', encoding='utf-8') as f:
    json.dump({'source': 'Make Me a Hanzi, via hanzi-writer-data', 'url': 'https://github.com/chanind/hanzi-writer-data',
               'license': 'Arphic Public License (ARPHICPL.TXT)', 'notice': NOTICE, 'version': version,
               'characters': count, 'blocks': sorted(f'{b:03x}' for b in blocks)}, f, indent=1)
print(count, 'characters in', len(blocks), 'blocks')
