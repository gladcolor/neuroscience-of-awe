"""Collect the brain meshes the awe module needs into awe_mesh.js (window.AWE_MESH).
Sources: ../../brain_atlas_mesh.js (gyri and deep parts) and the hull and anterior cingulate meshes embedded in
../../Dopamine_Pathway_3D.html (window.BRAIN, window.BRAIN2). All are simplified BodyParts3D models, CC BY 4.0.
usage: python make_mesh.py"""
import json, os
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..', '..')
s = open(os.path.join(R, 'brain_atlas_mesh.js'), encoding='utf-8').read(); A = json.loads(s[s.index('{'):s.rindex('}') + 1])
page = open(os.path.join(R, 'Dopamine_Pathway_3D.html'), encoding='utf-8').read()
def grab(name):
    i = page.index(name); j = page.index('\n', i); return json.loads(page[i + len(name):j].rstrip().rstrip(';'))
B, B2 = grab('window.BRAIN = '), grab('window.BRAIN2 = ')
KEEP = ('sfgLa sfgRa sfgLp sfgRp mfgLa mfgRa ifgLp ifgLa ifgR splL splR smgL smgR angL angR stgaL stgaR mtgL mtgR occL occR insL insR '
        'cingL cingR phgLp phgLa phgRp phgRa orb thal hyp pineal caud put gp amy hip mid sc pons med cbl sclera cornea lens on chiasm ot').split()
M = {k: {f: A[k][f] for f in ('lo', 'hi', 'v', 'i')} for k in KEEP}
M['hull'] = {f: B['telencephalon'][f] for f in ('lo', 'hi', 'v', 'i')}; M['hull']['c'] = B['telencephalon']['c']
M['acc'] = {f: B2['acc'][f] for f in ('lo', 'hi', 'v', 'i')}
M['_attrib'] = 'BodyParts3D, (c) The Database Center for Life Science, licensed under CC Attribution 4.0 International; meshes simplified'
out = 'window.AWE_MESH = ' + json.dumps(M, separators=(',', ':')) + ';'
open(os.path.join(D, 'awe_mesh.js'), 'w', encoding='utf-8', newline='\n').write(out)
print(len(M) - 1, 'meshes,', len(out) // 1024, 'KB')
