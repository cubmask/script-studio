#!/usr/bin/env python3
"""Builds public/strokes/ja/*.json from a KanjiVG checkout (CC BY-SA 3.0, https://kanjivg.tagaini.net).

Usage: python3 scripts/build-strokes.py /path/to/kanjivg [commit]
Only the main file of each character is used (no -Kaisho or other variant files).
Output: one JSON file per 256-code-point block: { "<char>": { "s": [path d, ...], "n": [[x, y], ...] } }
in KanjiVG's own 109 x 109 coordinate space, plus index.json with the source commit and the character count.
Paths and numbers are copied unchanged; nothing is generated or inferred from fonts.
"""
import json, os, re, sys
from xml.etree import ElementTree as ET

src = sys.argv[1]
commit = sys.argv[2] if len(sys.argv) > 2 else 'unknown'
out = os.path.join(os.path.dirname(__file__), '..', 'public', 'strokes', 'ja')
os.makedirs(out, exist_ok=True)
NS = {'svg': 'http://www.w3.org/2000/svg'}
blocks = {}
count = 0
for name in sorted(os.listdir(os.path.join(src, 'kanji'))):
    m = re.fullmatch(r'([0-9a-f]{5})\.svg', name)
    if not m:
        continue
    cp = int(m.group(1), 16)
    ch = chr(cp)
    root = ET.parse(os.path.join(src, 'kanji', name)).getroot()
    paths = [p.get('d') for p in root.iter('{http://www.w3.org/2000/svg}path')]
    # Stroke order = the order of the "-sN" ids.
    ids = [p.get('id') for p in root.iter('{http://www.w3.org/2000/svg}path')]
    order = [int(re.search(r'-s(\d+)$', i).group(1)) for i in ids]
    strokes = [d for _, d in sorted(zip(order, paths))]
    nums = []
    for t in root.iter('{http://www.w3.org/2000/svg}text'):
        mm = re.search(r'matrix\(1 0 0 1 ([\d.\-]+) ([\d.\-]+)\)', t.get('transform', ''))
        if mm:
            nums.append((int(t.text), [float(mm.group(1)), float(mm.group(2))]))
    nums = [xy for _, xy in sorted(nums)]
    if not strokes or len(nums) != len(strokes):
        print('skip', name, len(strokes), len(nums), file=sys.stderr)
        continue
    blocks.setdefault(cp >> 8, {})[ch] = {'s': strokes, 'n': nums}
    count += 1
for b, data in blocks.items():
    with open(os.path.join(out, f'{b:03x}.json'), 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
with open(os.path.join(out, 'index.json'), 'w', encoding='utf-8') as f:
    json.dump({'source': 'KanjiVG', 'url': 'https://kanjivg.tagaini.net', 'license': 'CC-BY-SA-3.0',
               'copyright': 'KanjiVG is copyright Ulrich Apel and released under the Creative Commons Attribution-Share Alike 3.0 licence. Stroke data here is extracted unchanged from KanjiVG (https://kanjivg.tagaini.net).',
               'commit': commit, 'characters': count, 'blocks': sorted(f'{b:03x}' for b in blocks)}, f, indent=1)
print(count, 'characters in', len(blocks), 'blocks')
