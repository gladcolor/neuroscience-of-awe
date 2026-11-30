"""Build the standalone page ../../Neuroscience_of_Awe.html from the parts in this folder:
shell.html, css/*.css, sec/*.html, awe_mesh.js (make_mesh.py), data/*.js, js/*.js. Files are joined in name order.
usage: python build.py [out.html]"""
import glob, os, re, sys
D = os.path.dirname(os.path.abspath(__file__))
rd = lambda p: open(p, encoding='utf-8').read().replace('\r\n', '\n')
cat = lambda pat, sep='\n': sep.join(rd(p).rstrip('\n') for p in sorted(glob.glob(os.path.join(D, pat))))
s = rd(os.path.join(D, 'shell.html'))
def put(s, mark, body):
    assert s.count(mark) == 1, mark; i = s.index(mark); return s[:i] + body + s[i + len(mark):]   # no str.replace: the body may hold backslashes
s = put(s, '/*CSS*/', cat('css/*.css'))
s = put(s, '<!--SECTIONS-->', cat('sec/*.html', '\n\n'))
s = put(s, '/*MESH*/', rd(os.path.join(D, 'awe_mesh.js')))
s = put(s, '/*DATA*/', cat('data/*.js', '\n</script>\n<script>\n'))
s = put(s, '/*JS*/', cat('js/*.js', '\n</script>\n<script>\n'))
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, '..', '..', 'Neuroscience_of_Awe.html')
open(out, 'w', encoding='utf-8', newline='\n').write(s)
bad = [m for m in ('—', '―') if m in s]
print('built', os.path.abspath(out), len(s.encode('utf-8')) // 1024, 'KB;', 'em dashes or bars found: %d' % sum(s.count(m) for m in bad) if bad else 'no em dashes')
