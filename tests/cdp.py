"""Headless Edge over CDP: open a page (file path or URL), run steps, take screenshots, collect JS errors.
usage: python cdp.py <page-or-url> <steps.json> <outdir>   env: WIN=1920,1080  DARK=1  WAITSEL=css (wait until it exists)
steps: [{"js": "...", "wait": s, "shot": "name", "sel": "css|VIEWPORT", "eval": "expr"}]"""
import base64, json, os, subprocess, sys, tempfile, time, urllib.request, shutil
import websocket

target, steps, out = sys.argv[1], json.load(open(sys.argv[2], encoding='utf-8')), sys.argv[3]
os.makedirs(out, exist_ok=True)
trap = "<script>window.__e=[];window.onerror=(m,src,l,c)=>{window.__e.push(m+' @'+l+':'+c);};window.addEventListener('unhandledrejection',e=>window.__e.push('rejection: '+e.reason));</script>"
work = tempfile.mkdtemp(prefix='cdp_'); prof = os.path.join(work, 'prof_cdp')
if target.startswith('http'):
    url = target
else:
    src = open(target, encoding='utf-8').read()
    page = os.path.join(os.path.dirname(os.path.abspath(target)), '_cdp_run.html')
    open(page, 'w', encoding='utf-8').write(src.replace('<head>', '<head>' + trap, 1))
    url = 'file:///' + page.replace(os.sep, '/')
edge = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'; port = 9377
w, h = os.environ.get('WIN', '1920,1080').split(',')
proc = subprocess.Popen([edge, '--headless=new', f'--remote-debugging-port={port}', f'--user-data-dir={prof}', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars', f'--window-size={w},{h}'] + (['--autoplay-policy=no-user-gesture-required'] if os.environ.get('AUTOPLAY') else []) + ['about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    ws_url = None
    for _ in range(80):
        try:
            tabs = json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json')); ws_url = next(t['webSocketDebuggerUrl'] for t in tabs if t.get('type') == 'page'); break
        except Exception:
            time.sleep(0.5)
    ws = websocket.create_connection(ws_url, timeout=int(os.environ.get('TIMEOUT', '75'))); mid = [0]
    def call(method, params):
        mid[0] += 1; ws.send(json.dumps({'id': mid[0], 'method': method, 'params': params}))
        while True:
            r = json.loads(ws.recv())
            if r.get('id') == mid[0]: return r.get('result', {})
    ev = lambda e: call('Runtime.evaluate', {'expression': e, 'returnByValue': True, 'awaitPromise': True}).get('result', {}).get('value')
    mobile = bool(os.environ.get('MOBILE'))   # MOBILE=1: phone emulation (mobile viewport, touch input, a phone user agent)
    call('Emulation.setDeviceMetricsOverride', {'width': int(w), 'height': int(h), 'deviceScaleFactor': float(os.environ.get('DPR', '1')), 'mobile': mobile})
    if mobile:
        call('Emulation.setTouchEmulationEnabled', {'enabled': True, 'maxTouchPoints': 5})
        call('Emulation.setUserAgentOverride', {'userAgent': 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'})
    if os.environ.get('DARK'): call('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-color-scheme', 'value': 'dark'}]})
    call('Page.enable', {}); call('Page.navigate', {'url': url})
    if os.environ.get('DEBUG'): print('navigated', flush=True)
    sel = os.environ.get('WAITSEL')
    for _ in range(120):
        time.sleep(0.5)
        if ev("document.readyState") == 'complete' and (not sel or ev(f"!!document.querySelector({json.dumps(sel)})")): break
    time.sleep(1.0)
    for k, st in enumerate(steps):
        if os.environ.get('DEBUG'): print('step', k, flush=True)
        if st.get('js'): ev("(() => { " + st['js'] + " })(); 1")
        for m in st.get('mouse', []):   # real mouse input: [type, x, y, button, buttons, modifiers]
            call('Input.dispatchMouseEvent', {'type': m[0], 'x': m[1], 'y': m[2], 'button': m[3] if len(m) > 3 else 'left', 'buttons': m[4] if len(m) > 4 else 1, 'modifiers': m[5] if len(m) > 5 else 0, 'clickCount': 1}); time.sleep(0.06)
        for t in st.get('touch', []):   # real touch input: [type, [[x, y], ...]] with type touchStart | touchMove | touchEnd
            call('Input.dispatchTouchEvent', {'type': t[0], 'touchPoints': [{'x': q[0], 'y': q[1], 'id': i} for i, q in enumerate(t[1])]}); time.sleep(0.06)
        if st.get('tap'):   # a real finger tap at the point a JS expression returns as [x, y] (viewport coordinates)
            pt = ev(st['tap']); call('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': pt[0], 'y': pt[1], 'id': 0}]}); time.sleep(0.08); call('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        time.sleep(st.get('wait', 0.5))
        if st.get('eval'): print(st.get('shot') or 'eval', '->', ev(st['eval']))
        if st.get('shot'):
            if st.get('sel', 'VIEWPORT') == 'VIEWPORT':
                img = call('Page.captureScreenshot', {'format': 'png'})['data']
            else:
                s = st['sel']
                ev(f"document.querySelector({json.dumps(s)}).scrollIntoView({{block:'start'}}); 1"); time.sleep(0.3)
                b = json.loads(ev(f"(() => {{ const r = document.querySelector({json.dumps(s)}).getBoundingClientRect(); return JSON.stringify({{x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height}}); }})()"))
                img = call('Page.captureScreenshot', {'format': 'png', 'clip': dict(b, scale=1), 'captureBeyondViewport': True})['data']
            open(os.path.join(out, st['shot'] + '.png'), 'wb').write(base64.b64decode(img))
    print('errors:', ev("JSON.stringify(window.__e || 'no trap')"))
finally:
    proc.kill(); time.sleep(1)
    subprocess.run(['powershell', '-NoProfile', '-Command', "Get-CimInstance Win32_Process -Filter \"Name='msedge.exe'\" | Where-Object { $_.CommandLine -like '*prof_cdp*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"], capture_output=True)
    shutil.rmtree(work, ignore_errors=True)
    if not target.startswith('http'):
        try: os.remove(page)
        except Exception: pass
