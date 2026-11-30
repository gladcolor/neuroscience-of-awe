"""Check that every citation in the page sources points to a record in the Library. usage: python check_cites.py"""
import glob, json, os, re
D = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(D, 'data', '30_evidence.js'), encoding='utf-8').read()
ids = {e['id'] for e in json.loads(s[s.index('window.AWE.evidence = ') + len('window.AWE.evidence = '):].rstrip().rstrip(';'))}
bad = {}
for f in sorted(glob.glob(os.path.join(D, 'data', '*.js')) + glob.glob(os.path.join(D, 'js', '*.js')) + glob.glob(os.path.join(D, 'sec', '*.html'))):
    if f.endswith('30_evidence.js') or f.endswith('06_world.js') or f.endswith('05_media.js'): continue
    t = open(f, encoding='utf-8').read(); found = set()
    for m in re.finditer(r'\{([a-z][a-z0-9_]*(?:,[a-z][a-z0-9_]*)*)\}', t): found.update(m.group(1).split(','))
    for m in re.finditer(r"A\.cite\(([^)]*)\)", t): found.update(re.findall(r"'([a-z][a-z0-9_]*)'", m.group(1)))
    for m in re.finditer(r'data-cite="([a-z][a-z0-9_]*)"', t): found.add(m.group(1))
    miss = sorted(x for x in found if x not in ids and len(x) > 3 and not re.fullmatch(r'[a-z]{1,3}\d?', x))
    if miss: bad[os.path.relpath(f, D).replace(os.sep, '/')] = miss
print('unknown citation ids:', json.dumps(bad, indent=1) if bad else 'none', '|', len(ids), 'records')
