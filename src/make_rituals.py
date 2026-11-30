"""Build the ritual gallery of the first page from the checked entries in research2/rituals/*.json.
For each entry: fetch the photograph (the 1600-pixel rendition from Wikimedia Commons) and the sound recording, convert the
photograph to WebP in ../../awe_media (rit_<id>.webp and rit_<id>_s.webp), cut the recording to a short mp3 excerpt with ffmpeg
(rit_<id>.mp3), and write
data/09_rituals.js with the texts and the credit of every file. Downloads are kept in media_dl/rituals/ (not published).
Run with:  python -I make_rituals.py      (-I: the script handles files that came from the web)
Only files whose license is public domain, CC0, CC BY or CC BY-SA are used; anything else is skipped and reported."""
import glob, json, os, re, shutil, subprocess, sys, time, urllib.parse, urllib.request
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(D, 'research2', 'rituals'); DL = os.path.join(D, 'media_dl', 'rituals')
OUT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.abspath(os.path.join(D, '..', '..', 'awe_media'))
os.makedirs(DL, exist_ok=True); os.makedirs(OUT, exist_ok=True)
FFMPEG = shutil.which('ffmpeg')
UA = {'User-Agent': 'course-media-check/1.0 (educational course site build)'}
OKLIC = re.compile(r'^(public domain|pd|cc0|cc[ -]by([ -]sa)?([ -]\d(\.\d)?)?( [a-z]{2,4})?|cc by(-sa)? \d\.\d.*|attribution.*)$', re.I)
def ok_license(lic):
    l = (lic or '').strip().lower().replace('creative commons ', 'cc ').replace('_', ' ')
    if 'nd' in re.split(r'[ -]', l) or 'nc' in re.split(r'[ -]', l): return False
    return bool(l) and (l.startswith(('public domain', 'pd', 'cc0', 'cc by', 'cc-by', 'no restrictions')) or OKLIC.match(l) is not None)
def fetch(url, dest, tries=3):
    if os.path.exists(dest) and os.path.getsize(dest) > 2000: return True
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r: data = r.read()
            if len(data) < 2000: raise IOError('too small: %d bytes' % len(data))
            open(dest, 'wb').write(data); time.sleep(1.2); return True
        except Exception as e:
            err = e; time.sleep(3 + 4 * k)
    print('   could not fetch', url[:110], '->', err); return False
def commons_thumb(file_url, width=1600):
    """the standard scaled rendition of an original on upload.wikimedia.org"""
    m = re.match(r'(https://upload\.wikimedia\.org/wikipedia/commons)/([0-9a-f]/[0-9a-f]{2})/(.+)$', file_url or '')
    if not m: return None
    name = m.group(3); ext = '' if name.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')) else '.jpg'
    return f'{m.group(1)}/thumb/{m.group(2)}/{name}/{width}px-{name}{ext}'
def commons_mp3(file_url):
    m = re.match(r'(https://upload\.wikimedia\.org/wikipedia/commons)/([0-9a-f]/[0-9a-f]{2})/(.+)$', file_url or '')
    return f'{m.group(1)}/transcoded/{m.group(2)}/{m.group(3)}/{m.group(3)}.mp3' if m else None
clean = lambda s: re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', str(s or ''))).strip().replace('—', ', ').replace('―', ', ')
def credit(m):
    c = clean(m.get('credit')) or f"{clean(m.get('author')) or 'unknown author'}, “{clean(m.get('title')).replace('File:', '')}” (Wikimedia Commons), {clean(m.get('license'))}"
    return { 'credit': c, 'page': m.get('pageUrl', ''), 'license': clean(m.get('license')), 'licenseUrl': m.get('licenseUrl', '') }
out, report, total = [], [], 0
for f in sorted(glob.glob(os.path.join(SRC, '*.json'))):
    try: r = json.load(open(f, encoding='utf-8'))
    except Exception as e: print('bad json', f, e); continue
    rid = re.sub(r'[^a-z0-9]+', '_', str(r.get('id', os.path.basename(f)[:-5])).lower()).strip('_')
    item = { 'id': rid, 'name': clean(r.get('name')), 'place': clean(r.get('place')), 'tradition': clean(r.get('tradition')), 'when': clean(r.get('when')), 'what': clean(r.get('what')), 'how': clean(r.get('how')),
             'levers': { k: int(max(0, min(3, round(float((r.get('levers') or {}).get(k, 0)))))) for k in ('scale', 'threshold', 'light', 'sound', 'together', 'ordeal') }, 'sources': [u for u in (r.get('sources') or []) if str(u).startswith('http')][:4] }
    img = r.get('image') or {}
    if not ok_license(img.get('license')): print(rid, ': image license not usable:', img.get('license')); report.append((rid, 'SKIPPED', img.get('license', ''), 0)); continue
    urls = [u for u in (img.get('thumbUrl'), commons_thumb(img.get('fileUrl')), img.get('fileUrl')) if u]
    raw = os.path.join(DL, rid + '_img'); got = False
    for u in urls:
        if fetch(u, raw):
            try: im = Image.open(raw); im.load(); got = True; break
            except Exception as e: print('   not an image:', u[:90], e); os.remove(raw)
    if not got: report.append((rid, 'NO IMAGE', '', 0)); continue
    im = im.convert('RGB')
    if im.width > 1600: im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    p = os.path.join(OUT, f'rit_{rid}.webp'); im.save(p, 'WEBP', quality=80, method=6)
    sm = im.resize((560, round(im.height * 560 / im.width)), Image.LANCZOS); sm.save(os.path.join(OUT, f'rit_{rid}_s.webp'), 'WEBP', quality=72, method=6)
    item['image'] = dict(credit(img), w=im.width, h=im.height); kb = os.path.getsize(p) // 1024; total += kb
    report.append((rid, 'image', item['image']['license'], kb))
    au = r.get('audio') or {}
    if au and ok_license(au.get('license')) and au.get('fileUrl'):
        ext = os.path.splitext(urllib.parse.urlparse(au['fileUrl']).path)[1].lower() or '.ogg'; raw_snd = os.path.join(DL, rid + '_snd' + ext); dest = os.path.join(OUT, f'rit_{rid}.mp3')
        if (au.get('sizeBytes') or 0) <= 60_000_000 and fetch(au['fileUrl'], raw_snd):
            # one common format and a short excerpt: at most 75 seconds, starting a little in if the recording is long, with a fade at the end
            dur = float(au.get('durationSec') or 0); start = 8 if dur > 150 else 0; length = min(75, dur - start) if dur else 75
            cmd = [FFMPEG, '-y', '-loglevel', 'error', '-ss', str(start), '-t', str(length), '-i', raw_snd, '-vn', '-ac', '2', '-ar', '44100', '-af', f'afade=t=in:st=0:d=0.6,afade=t=out:st={max(0.5, length - 3):.1f}:d=3,loudnorm=I=-18:TP=-2', '-b:a', '112k', dest]
            ok = FFMPEG and subprocess.run(cmd).returncode == 0 and os.path.exists(dest) and os.path.getsize(dest) > 5000
            if ok:
                cr = credit(au); cr['credit'] += '. Excerpt, level adjusted.' if dur > length + 1 else '. Level adjusted.'
                item['audio'] = dict(cr, file=f'rit_{rid}.mp3', secs=round(length), shows=clean(au.get('shows'))); kb = os.path.getsize(dest) // 1024; total += kb
                report.append((rid, 'sound, %d s excerpt' % length, item['audio']['license'], kb))
            else: report.append((rid, 'sound: could not convert', au.get('license', ''), 0))
        else: report.append((rid, 'sound not fetched', au.get('license', ''), 0))
    vd = r.get('video') or {}
    m = re.search(r'(?:v=|youtu\.be/|embed/)([A-Za-z0-9_-]{11})', vd.get('fileUrl') or vd.get('pageUrl') or '')
    if m: item['video'] = { 'yt': m.group(1), 'title': clean(vd.get('title')), 'by': clean(vd.get('author')) }
    out.append(item)
js = '/* generated by make_rituals.py from research2/rituals/*.json: real rituals and ceremonies, with the credit and license of every file */\nwindow.AWE = window.AWE || {};\nwindow.AWE.rituals = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n'
open(os.path.join(D, 'data', '09_rituals.js'), 'w', encoding='utf-8', newline='\n').write(js)
print('%d rituals, %d KB of media' % (len(out), total))
for r in report: print('  %-22s %-34s %-26s %5d KB' % r)
