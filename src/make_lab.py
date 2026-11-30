"""Build data/66_lab.js from the experiment drafts (one JSON per study) after checking them.
   usage: python make_lab.py <folder with *.out.json> [--write]
   Checks: required fields, dashes, citation ids against the Library, every number in take/sim against the research file
   (research2/lab/<key>.json): a number passes when it appears in that file or is declared as assumed in the draft's own checks."""
import os, sys, json, re
D = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; WRITE = '--write' in sys.argv
ORDER = ['smalley2023b', 'bai2017', 'piff2015', 'rudd2012', 'valdesolo2014', 'mcphetres2021', 'preuschoff2011', 'opioid-music', 'konvalinka2011', 'lin2025']
IMG = { 'smalley2023b': 'dawn_rainbow', 'bai2017': 'dawn_d', 'piff2015': 'tree_a', 'rudd2012': 'aur_c', 'valdesolo2014': 'aur_b', 'mcphetres2021': 'body_goose', 'preuschoff2011': 'lab_cards', 'opioid-music': 'w_music', 'konvalinka2011': 'firewalk', 'lin2025': 'w_moral' }
lib = set(re.findall(r'^\s*"id": "([^"]+)"', open(os.path.join(D, 'data', '30_evidence.js'), encoding='utf-8').read(), re.M))
cur = open(os.path.join(D, 'data', '66_lab.js'), encoding='utf-8').read()
out, bad = {}, 0
def nums(o, path=''):
    if isinstance(o, dict):
        for k, v in o.items(): yield from nums(v, path + '.' + k if path else k)
    elif isinstance(o, list):
        for i, v in enumerate(o): yield from nums(v, f'{path}[{i}]')
    elif isinstance(o, (int, float)) and not isinstance(o, bool): yield path, o
for key in ORDER:
    p = os.path.join(SRC, key + '.out.json')
    if not os.path.exists(p): print('--', key, 'no draft'); continue
    try: x = json.load(open(p, encoding='utf-8'))
    except Exception as e: print('!!', key, 'not JSON:', e); bad += 1; continue
    txt = json.dumps(x, ensure_ascii=False); probs = []
    for f in ('title', 'kicker', 'question', 'ids', 'take', 'sim', 'did', 'found', 'since', 'level', 'verdict', 'discuss', 'project'):
        if f not in x: probs.append('missing ' + f)
    if '—' in txt or '–' in txt or '―' in txt: probs.append('dash');
    for cid in set(re.findall(r'\{([a-z0-9_,]+)\}', txt)):
        for one in cid.split(','):
            if one not in lib: probs.append('unknown id {' + one + '}')
    for one in x.get('ids', []):
        if one not in lib: probs.append('ids: not in Library: ' + one)
    research = open(os.path.join(D, 'research2', 'lab', key + '.json'), encoding='utf-8').read()
    declared = { c.get('field'): c for c in x.get('checks', []) if isinstance(c, dict) }
    SKIP = re.compile(r'(nMin|nMax|secs|strings|len|target|total|rounds|presets\[\d\]\[1\]|\.min|\.max|tally\.options|level|take\.n$)')
    print('==', key, '|', x.get('title'), '| level', x.get('level'), '| words', len(re.findall(r'\w+', re.sub(r'"checks".*', '', txt))))
    for path, v in list(nums(x.get('take', {}), 'take')) + list(nums(x.get('sim', {}), 'sim')):
        if SKIP.search(path) and not path.endswith('answer'): continue
        s = ('%g' % v); found = bool(re.search(r'(?<![\d.])' + re.escape(s) + r'(?![\d])', research)) or (s.startswith('0.') and bool(re.search(r'(?<![\d])' + re.escape(s[1:]) + r'(?![\d])', research)))
        c = declared.get(path) or next((c for f, c in declared.items() if f and (f in path or path in f)), None)
        print('   %-22s %-8s %s %s' % (path, s, 'in file' if found else 'NOT IN FILE', ('| ' + str(c.get('from'))[:110]) if c else ''))
    if x.get('sim', {}).get('presets'): print('   presets', x['sim']['presets'])
    if probs: print('   PROBLEMS:', '; '.join(sorted(set(probs)))); bad += 1
    x.pop('checks', None); x['img'] = IMG[key]; out[key] = x
if WRITE:
    m = re.search(r"  preuschoff2011: (\{.*?\n\s*project: [^\n]*\})\n\};", cur, re.S)
    keep = None
    if 'preuschoff2011' not in out and os.path.exists(os.path.join(D, 'data', '66_lab_preuschoff.json')): out['preuschoff2011'] = json.load(open(os.path.join(D, 'data', '66_lab_preuschoff.json'), encoding='utf-8'))
    order = [k for k in ORDER if k in out]
    head = cur[:cur.index('window.AWE = window.AWE')]
    open(os.path.join(D, 'data', '66_lab.js'), 'w', encoding='utf-8', newline='\n').write(head + 'window.AWE = window.AWE || {};\nwindow.AWE.labOrder = ' + json.dumps(order) + ';\nwindow.AWE.labData = ' + json.dumps({ k: out[k] for k in order }, ensure_ascii=False, indent=1) + ';\n')
    print('wrote', len(order), 'experiments:', order)
print('drafts with problems:', bad)
