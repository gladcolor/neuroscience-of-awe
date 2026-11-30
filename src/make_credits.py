"""Write MEDIA_CREDITS.md: every third-party picture and recording used on the site, with author, source page, license and size.
   usage: python make_credits.py <output folder>   (reads data/09_rituals.js and data/28_history_media.js; sizes from awe_media)"""
import os, sys, json, re
D = os.path.dirname(os.path.abspath(__file__)); MEDIA = os.path.abspath(os.path.join(D, '..', '..', 'awe_media')); OUT = os.path.abspath(sys.argv[1])
def load(name):
    s = open(os.path.join(D, 'data', name), encoding='utf-8').read(); i = s.index('= [') + 2
    return json.loads(s[i:].rstrip().rstrip(';'))
def kb(f):
    p = os.path.join(MEDIA, f); return f'{os.path.getsize(p) // 1024} KB' if os.path.exists(p) else 'missing'
cell = lambda s: str(s or '').replace('|', '/').replace('\n', ' ').strip()
rows, total = [], 0
L = ['# Media credits', '', 'Third-party pictures and recordings used on the site. Each keeps its own license, shown here and next to the item on the page. They are not covered by the license of the site (CC BY-NC-SA 4.0).',
     'Pictures were resized and saved as WebP; recordings were cut to short excerpts and the level adjusted. No other changes were made.', '',
     'The pictures of scenes, faces and the eight sources of awe are AI-generated illustrations made for this course and are not listed here. Videos are not copied: the page embeds or links the official player.', '',
     '## Rituals and ceremonies (first page)', '', '| Item | File | Credit | License | Source | Size |', '|---|---|---|---|---|---|']
for r in load('09_rituals.js'):
    for kind, ext in (('image', '.webp'), ('audio', '.mp3')):
        m = r.get(kind)
        if not m: continue
        f = 'rit_' + r['id'] + ext; L.append(f"| {cell(r['name'])} ({'photograph' if kind == 'image' else 'sound excerpt'}) | `{f}` | {cell(m.get('credit'))} | {cell(m.get('license'))} | {cell(m.get('page') or m.get('pageUrl'))} | {kb(f)} |")
L += ['', '## History of the idea', '', '| Entry | File | Credit | License | Source | Size |', '|---|---|---|---|---|---|']
for h in load('28_history_media.js'):
    m = h.get('img')
    if not m or m.get('own'): continue
    f = m['file'] + '.webp'; L.append(f"| {cell(h['who'])}, {cell(h['when'])} | `{f}` | {cell(m.get('credit'))} | {cell(m.get('license'))} | {cell(m.get('page'))} | {kb(f)} |")
open(os.path.join(OUT, 'MEDIA_CREDITS.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(L) + '\n')
print('wrote MEDIA_CREDITS.md with', sum(1 for x in L if x.startswith('| ') and '`' in x), 'items')
