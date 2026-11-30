"""Assemble the files of the public site and repository (github.com/gladcolor/neuroscience-of-awe) into a folder.
usage: python publish.py <folder of the repository clone>
Copies: the built page as index.html, awe_media/, the sources as src/, the tests as tests/. It does not commit or push."""
import glob, os, shutil, sys
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(D, '..', '..')); OUT = os.path.abspath(sys.argv[1])
os.makedirs(OUT, exist_ok=True)
def copy(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copy2(src, dst)
def mirror(src, dst, pats=('*',)):
    if os.path.isdir(dst): shutil.rmtree(dst)
    os.makedirs(dst)
    for p in pats:
        for f in glob.glob(os.path.join(src, p)):
            if os.path.isfile(f): shutil.copy2(f, os.path.join(dst, os.path.basename(f)))
copy(os.path.join(ROOT, 'Neuroscience_of_Awe.html'), os.path.join(OUT, 'index.html'))
mirror(os.path.join(ROOT, 'awe_media'), os.path.join(OUT, 'awe_media'), ('*.webp', '*.mp3'))
for sub in ('css', 'js', 'data', 'sec', 'research', 'research2', 'research2/lab', 'research2/rituals', 'media_src'):
    if not os.path.isdir(os.path.join(D, sub)): continue
    mirror(os.path.join(D, sub), os.path.join(OUT, 'src', sub))
for f in ('shell.html', 'build.py', 'make_evidence.py', 'make_media.py', 'make_rituals.py', 'make_depth.py', 'make_lab.py', 'make_debriefs.py', 'make_credits.py', 'make_mesh.py', 'make_world.py', 'check_cites.py', 'publish.py', 'awe_mesh.js'):
    if os.path.exists(os.path.join(D, f)): copy(os.path.join(D, f), os.path.join(OUT, 'src', f))
T = os.path.join(D, '..', 'site_tests'); os.makedirs(os.path.join(OUT, 'tests'), exist_ok=True)
for f in ['cdp.py'] + [os.path.basename(x) for x in glob.glob(os.path.join(T, 'awe2_*.json'))]: copy(os.path.join(T, f), os.path.join(OUT, 'tests', f))
open(os.path.join(OUT, '.nojekyll'), 'w').close()
n = sum(len(fs) for _, _, fs in os.walk(OUT) if '.git' not in _)
print('assembled', OUT, n, 'files')
