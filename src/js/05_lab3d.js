/* Shared 3D helpers for the awe module: a stage that draws only when something changed, orbit controls for mouse,
   touch and keyboard, HTML labels that follow 3D points, and the decoder for the packed brain meshes. */
(function(){
  'use strict';
  const A = window.AWE, T = window.THREE; if (!T) { A.no3d = true; return; }
  const V3 = T.Vector3;

  /* packed mesh (16-bit positions between lo and hi, 16-bit indices, base64) -> geometry */
  A.decodeMesh = m => {
    const b64 = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };
    const qv = new Int16Array(b64(m.v)), idx = new Uint16Array(b64(m.i)), pos = new Float32Array(qv.length);
    for (let i = 0; i < qv.length; i += 3) for (let k = 0; k < 3; k++) pos[i + k] = m.lo[k] + (qv[i + k] + 32768) / 65535 * (m.hi[k] - m.lo[k]);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(new T.BufferAttribute(idx, 1)); g.computeVertexNormals(); return g;
  };

  /* a stage: renderer + scene + camera in a host element. It redraws only after poke(), or every frame while a
     frame callback asks for it (returns true), and it stops when its tab is hidden. */
  A.Stage = (host, o) => {
    o = o || {};
    let renderer;
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.keep }); }
    catch (e){ host.insertAdjacentHTML('beforeend', '<div class="nogl">WebGL is not available in this browser, so this 3D view cannot be drawn.</div>'); return null; }
    renderer.setPixelRatio(Math.min(o.maxDpr || 1.75, window.devicePixelRatio || 1)); renderer.outputEncoding = o.linear ? T.LinearEncoding : T.sRGBEncoding;   // linear: drawn scenes whose colors are used exactly as written
    const cv = renderer.domElement; cv.tabIndex = 0; cv.setAttribute('role', 'img'); if (o.label) cv.setAttribute('aria-label', o.label); host.prepend(cv);
    const scene = new T.Scene(); scene.background = new T.Color(o.bg == null ? 0x070b16 : o.bg);
    const cam = new T.PerspectiveCamera(o.fov || 32, 1.6, o.near || 1, o.far || 5000); scene.add(cam);
    const st = { renderer, scene, cam, cv, w: 1, h: 1, frames: [], dirty: 3 };
    st.poke = () => { st.dirty = 3; };
    st.onFrame = f => { st.frames.push(f); };
    const size = () => { const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight); if (w === st.w && h === st.h) return; st.w = w; st.h = h; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); st.poke(); if (st.onSize) st.onSize(w, h); };
    if (window.ResizeObserver) new ResizeObserver(size).observe(host); window.addEventListener('resize', size);
    let last = performance.now();
    const loop = now => {
      requestAnimationFrame(loop);
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;   // the first frame's clock can be a hair behind: never go backward
      if (host.offsetParent === null) return;   // its tab is hidden
      size();
      let live = false; for (const f of st.frames) if (f(dt, now / 1000) === true) live = true;
      if (live || st.dirty > 0){ st.dirty--; renderer.render(scene, cam); if (st.after) st.after(); }
    };
    requestAnimationFrame(loop);
    return st;
  };

  /* orbit controls: drag to turn, wheel or pinch to zoom, arrow keys to turn, + and - to zoom */
  A.Orbit = (st, o) => {
    const c = Object.assign({ theta: 0.8, phi: 1.3, r: 300, minR: 80, maxR: 900, minPhi: 0.15, maxPhi: Math.PI - 0.15, target: new V3(), turn: true }, o);
    const cam = st.cam, cv = st.cv;
    c.apply = () => {
      c.phi = A.clamp(c.phi, c.minPhi, c.maxPhi); c.r = A.clamp(c.r, c.minR, c.maxR);
      if (c.minTheta != null) c.theta = A.clamp(c.theta, c.minTheta, c.maxTheta);
      const s = Math.sin(c.phi);
      cam.position.set(c.target.x + c.r * s * Math.sin(c.theta), c.target.y + c.r * Math.cos(c.phi), c.target.z + c.r * s * Math.cos(c.theta));
      cam.lookAt(c.target); st.poke(); if (c.onChange) c.onChange();
    };
    const pts = new Map(); let pinch = 0, moved = 0;
    cv.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; try { cv.setPointerCapture(e.pointerId); } catch (x){ /* synthetic events */ }
      if (pts.size === 2){ const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    cv.addEventListener('pointermove', e => {
      const p = pts.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
      if (pts.size === 1 && c.turn){ c.theta -= dx * 0.0062; c.phi -= dy * 0.0062; c.apply(); }
      else if (pts.size === 2){ const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch > 0){ c.r *= pinch / d; c.apply(); } pinch = d; }
    });
    const up = e => { const was = pts.has(e.pointerId); pts.delete(e.pointerId); pinch = 0; if (was && moved < (e.pointerType === 'touch' ? 16 : 6) && c.onTap) c.onTap(e); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { pts.delete(e.pointerId); pinch = 0; });
    cv.addEventListener('wheel', e => { e.preventDefault(); c.r *= Math.exp(e.deltaY * 0.0011); c.apply(); }, { passive: false });
    cv.addEventListener('keydown', e => {
      const k = e.key; let hit = true;
      if (k === 'ArrowLeft') c.theta -= 0.12; else if (k === 'ArrowRight') c.theta += 0.12; else if (k === 'ArrowUp') c.phi -= 0.1; else if (k === 'ArrowDown') c.phi += 0.1;
      else if (k === '+' || k === '=') c.r *= 0.9; else if (k === '-' || k === '_') c.r *= 1.1; else hit = false;
      if (hit){ e.preventDefault(); c.apply(); }
    });
    /* glide to a new view */
    let fly = null;
    c.flyTo = (v, secs) => { fly = { t: 0, d: A.reduced ? 0.001 : (secs || 0.9), a: { theta: c.theta, phi: c.phi, r: c.r, tg: c.target.clone() }, b: v }; };
    st.onFrame(dt => {
      if (!fly) return false; fly.t = Math.min(1, fly.t + dt / fly.d); const k = fly.t < 0.5 ? 2 * fly.t * fly.t : 1 - Math.pow(-2 * fly.t + 2, 2) / 2, a = fly.a, b = fly.b;
      if (b.theta != null){ let d = b.theta - a.theta; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; c.theta = a.theta + d * k; }
      if (b.phi != null) c.phi = A.lerp(a.phi, b.phi, k); if (b.r != null) c.r = A.lerp(a.r, b.r, k); if (b.target) c.target.copy(a.tg).lerp(b.target, k);
      c.apply(); if (fly.t >= 1) fly = null; return true;
    });
    c.apply(); return c;
  };

  /* labels: HTML chips that follow 3D points, pushed apart when they would overlap, with a thin line back to the point */
  A.Labels = (host, st) => {
    const box = document.createElement('div'); box.className = 'lbls'; host.appendChild(box);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'lead'); box.appendChild(svg);
    const L = { items: [], box };
    L.clear = () => { L.items.forEach(i => { i.el.remove(); i.line.remove(); }); L.items = []; };
    L.add = (o) => {   // o: { id, html, color, at: Vector3 (world), onClick, cls }
      const el = document.createElement(o.onClick ? 'button' : 'span'); if (o.onClick) el.type = 'button';
      el.className = 'lbl' + (o.cls ? ' ' + o.cls : ''); el.style.setProperty('--c', o.color || '#8892a6'); el.innerHTML = o.html; if (o.onClick) el.addEventListener('click', o.onClick);
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line'); svg.appendChild(line); box.appendChild(el);
      const it = Object.assign({ el, line, w: 0, h: 0 }, o); L.items.push(it); return it;
    };
    const v = new V3();
    L.update = () => {
      const W = st.w, H = st.h, live = [];
      for (const it of L.items){
        v.copy(it.at).project(st.cam); const vis = v.z < 1 && v.z > -1 && !it.hide;
        it.el.style.display = vis ? '' : 'none'; it.line.style.display = vis ? '' : 'none'; if (!vis) continue;
        it.ax = (v.x * 0.5 + 0.5) * W; it.ay = (-v.y * 0.5 + 0.5) * H;
        if (!it.w){ it.w = it.el.offsetWidth; it.h = it.el.offsetHeight; }
        it.x = it.ax + (it.dx || 0); it.y = it.ay + (it.dy == null ? -it.h - 8 : it.dy); live.push(it);
      }
      // push overlapping labels apart, a few passes, then keep them inside the stage
      for (let pass = 0; pass < 6; pass++){
        let hit = false;
        for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++){
          const a = live[i], b = live[j], ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + 4, oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + 3;
          if (ox > 0 && oy > 0){ hit = true; const s = (a.y + a.h / 2) <= (b.y + b.h / 2) ? 1 : -1; a.y -= s * oy / 2; b.y += s * oy / 2; }
        }
        if (!hit) break;
      }
      for (const it of live){
        it.x = A.clamp(it.x - it.w / 2, 4, W - it.w - 4); it.y = A.clamp(it.y, 4, H - it.h - 4);
        it.el.style.transform = `translate(${it.x.toFixed(1)}px, ${it.y.toFixed(1)}px)`;
        const cx = A.clamp(it.ax, it.x, it.x + it.w), cy = it.y + (it.ay < it.y ? 0 : it.h);
        it.line.setAttribute('x1', it.ax); it.line.setAttribute('y1', it.ay); it.line.setAttribute('x2', cx); it.line.setAttribute('y2', cy);
        it.line.style.display = Math.hypot(cx - it.ax, cy - it.ay) > 6 ? '' : 'none';
      }
    };
    return L;
  };

  /* a simple standing figure, 1.7 m tall, to give a scene its scale */
  A.person = mat => {
    const g = new T.Group(), part = (geo, x, y, z, sz) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z || 0); if (sz) m.scale.z = sz; g.add(m); return m; };
    part(new T.CylinderGeometry(0.075, 0.06, 0.86, 10), -0.09, 0.43); part(new T.CylinderGeometry(0.075, 0.06, 0.86, 10), 0.09, 0.43);
    part(new T.CylinderGeometry(0.19, 0.15, 0.58, 14), 0, 1.15, 0, 0.6); part(new T.CylinderGeometry(0.045, 0.04, 0.62, 8), -0.24, 1.12); part(new T.CylinderGeometry(0.045, 0.04, 0.62, 8), 0.24, 1.12);
    part(new T.CylinderGeometry(0.05, 0.05, 0.08, 8), 0, 1.47); part(new T.SphereGeometry(0.105, 16, 12), 0, 1.6);
    return g;
  };

  /* a soft round glow sprite, shared */
  let glowTex = null;
  A.glow = (color, size, opacity) => {
    if (!glowTex){ const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.2, 'rgba(255,255,255,0.7)'); r.addColorStop(0.5, 'rgba(255,255,255,0.16)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, 128, 128); glowTex = new T.CanvasTexture(c); }
    const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: opacity == null ? 1 : opacity }));
    s.scale.setScalar(size); return s;
  };
})();
