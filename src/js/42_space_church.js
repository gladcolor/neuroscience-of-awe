/* Around you, Cathedral: a room you can stretch from a bedroom to the tallest Gothic vault. The picture is rebuilt from
   four numbers (height, width, length, share of glass); the panel reports what a visitor's senses receive: volume,
   height against the body, how far the head must tilt, and the reverberation time, which you can also hear. */
(function(){
  'use strict';
  const A = window.AWE, T = window.THREE, { $, $$, esc } = A;
  const PRE = [
    { id: 'bed', name: 'Bedroom', H: 2.6, W: 4, L: 5, G: 15, mat: 'soft' }, { id: 'class', name: 'Classroom', H: 3.2, W: 9, L: 12, G: 30, mat: 'pews' },
    { id: 'parish', name: 'Parish church', H: 11, W: 8, L: 30, G: 35, mat: 'pews' }, { id: 'nd', name: 'Notre-Dame de Paris', H: 33, W: 12, L: 60, G: 55, mat: 'pews' },
    { id: 'amiens', name: 'Amiens', H: 42.3, W: 14.6, L: 64, G: 65, mat: 'stone' }, { id: 'beauvais', name: 'Beauvais', H: 46.7, W: 15, L: 47, G: 72, mat: 'stone' }];
  const S = { H: 33, W: 12, L: 60, G: 55, mat: 'pews', pre: 'nd' };
  const EYE = 1.6, BODY = 1.7;
  const gothic = () => S.H >= 6;

  /* ---- what the space measures ---- */
  function measure(){
    const { H, W, L } = S, g = gothic(), hs = g ? H * 0.72 : H, ha = H * 0.42, aw = g ? W * 0.5 : 0;
    const V = g ? W * L * (hs + (H - hs) * 0.71) + 2 * aw * L * ha : W * L * H;
    const aFloor = { stone: 0.02, pews: 0.12, soft: 0.35 }[S.mat], floor = (W + 2 * aw) * L;
    let Aabs;
    if (g){ const arc = 2 * Math.hypot(W / 2, H - hs) * 1.08, stone = 2 * L * hs + arc * L + 2 * L * ha + 2 * aw * L + 2 * (W + 2 * aw) * H * 0.8; Aabs = floor * aFloor + stone * 0.05; }
    else { const walls = 2 * (W + L) * H + W * L; Aabs = floor * aFloor + walls * 0.1 + floor * 0.15 * (S.mat === 'stone' ? 0 : 1); }
    const rt = 0.161 * V / (Aabs + 4 * 0.0009 * V);   // Sabine, with the absorption of the air itself
    const ahead = Math.min(8, L / 2), up = Math.atan2(H - EYE, ahead) * 180 / Math.PI;
    return { V, rt, up, ahead, ratio: H / BODY, floor, hs, ha, aw };
  }
  const n0 = v => Math.round(v).toLocaleString('en-US');
  function renderRead(){
    const m = measure();
    $('#chHo').textContent = S.H.toFixed(1) + ' m'; $('#chWo').textContent = S.W.toFixed(1) + ' m'; $('#chLo').textContent = S.L.toFixed(0) + ' m'; $('#chGo').textContent = S.G + '% of the upper wall';
    $('#chRead').innerHTML = `<dt>Height against your body</dt><dd>${m.ratio.toFixed(1)} × your height<small>${m.ratio < 2 ? 'you could almost touch the ceiling' : m.ratio < 4 ? 'a tall room' : 'as high as a building of ' + Math.round(S.H / 3) + ' stories, in one room'}</small></dd>`
      + `<dt>Volume of air</dt><dd>${n0(m.V)} m³<small>${m.V < 100 ? 'one small room' : m.V < 10000 ? 'the air of ' + n0(m.V / 52) + ' bedrooms' : 'the water of ' + n0(m.V / 2500) + ' Olympic pools'}</small></dd>`
      + `<dt>To see the vault ${m.ahead.toFixed(0)} m ahead</dt><dd>look up ${Math.round(m.up)}°<small>${m.up < 30 ? 'the eyes alone can do it' : m.up < 55 ? 'the eyes reach their upper limit' : 'the head has to tilt back'}</small></dd>`
      + `<dt>Reverberation time</dt><dd>about ${m.rt < 3 ? m.rt.toFixed(1) : Math.round(m.rt)} s<small>${m.rt < 0.8 ? 'speech is crisp; music sounds dry' : m.rt < 1.5 ? 'good for speech and chamber music' : m.rt < 2.5 ? 'like a concert hall' : m.rt < 5 ? 'like a large church' : 'each sound hangs in the air and blends with the next'}</small></dd>`;
    $('#chHud').innerHTML = `<span class="s-pill"><b>${esc((PRE.find(p => p.id === S.pre) || { name: 'Your room' }).name)}</b> · ${S.H.toFixed(1)} m high</span><span class="s-pill">a clap rings for about ${m.rt < 3 ? m.rt.toFixed(1) : Math.round(m.rt)} s</span>`;
    $$('#chPre .chip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === S.pre)));
    $$('#chMat button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === S.mat)));
  }

  /* ---- sound: a clap or a chord, with a synthetic reverberation of the computed length ---- */
  let ac = null;
  // the impulse response of the room: noise that fades by 60 dB in rt seconds and grows duller as it fades
  function makeIR(ctx, rt){
    const len = Math.min(14, rt * 1.15 + 0.2), sr = ctx.sampleRate, ir = ctx.createBuffer(2, Math.floor(len * sr), sr);
    for (let c = 0; c < 2; c++){ const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < d.length; i++){ const t = i / sr, w = Math.random() * 2 - 1, k = Math.min(0.9, 0.25 + t / rt * 0.5); lp = lp * k + w * (1 - k); d[i] = lp * Math.sqrt((1 + k) / (1 - k)) * 0.5 * Math.pow(10, -3 * t / rt) * (t < 0.004 ? t / 0.004 : 1); } }
    return ir;
  }
  // a clap or a chord sent both straight to the listener and through the room
  function chain(ctx, kind, rt, dest){
    const sr = ctx.sampleRate, conv = ctx.createConvolver(); conv.buffer = makeIR(ctx, rt); const wet = ctx.createGain(), dry = ctx.createGain(), out = ctx.createGain(); wet.gain.value = rt > 1.2 ? 0.5 : 0.3; dry.gain.value = 0.7; out.gain.value = 1.5;   // measured peak stays near half of full scale: loud enough, never clipped
    conv.connect(wet); wet.connect(out); dry.connect(out); out.connect(dest);
    const t0 = ctx.currentTime + 0.03;
    if (kind === 'clap'){
      const b = ctx.createBuffer(1, Math.floor(0.03 * sr), sr), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (0.004 * sr));
      const src = ctx.createBufferSource(); src.buffer = b; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = 0.7; src.connect(bp); bp.connect(dry); bp.connect(conv); src.start(t0);
    } else {
      [65.41, 130.81, 196.0, 261.63, 329.63, 392.0].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = i < 2 ? 'sine' : 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.11 / (1 + i * 0.25), t0 + 0.18); g.gain.setValueAtTime(0.11 / (1 + i * 0.25), t0 + 1.5); g.gain.linearRampToValueAtTime(0, t0 + 1.75); o.connect(g); g.connect(dry); g.connect(conv); o.start(t0); o.stop(t0 + 1.8); });
    }
  }
  function play(kind){
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const rt = Math.max(0.15, measure().rt); chain(ac, kind, rt, ac.destination);
      $('#chSound').textContent = (kind === 'clap' ? 'A clap' : 'A chord') + ' in this room: listen for about ' + (rt < 3 ? rt.toFixed(1) : Math.round(rt)) + ' s of ringing.';
    } catch (e){ $('#chSound').textContent = 'Sound is not available in this browser.'; }
  }
  // the same sound rendered without loudspeakers, to measure it: how loud it gets and how long it takes to fade by 60 dB
  // (the fade is read from the decay curve between 5 and 35 dB below its start and doubled, the usual T30 method)
  async function audioTest(kind){
    const rt = Math.max(0.15, measure().rt), sr = 44100, secs = Math.min(16, rt * 1.2 + (kind === 'clap' ? 0.6 : 2.6)), oc = new OfflineAudioContext(2, Math.floor(sr * secs), sr);
    chain(oc, kind, rt, oc.destination); const buf = await oc.startRendering(), d = buf.getChannelData(0);
    let peak = 0, pi = 0; for (let i = 0; i < d.length; i++){ const v = Math.abs(d[i]); if (v > peak){ peak = v; pi = i; } }
    const start = kind === 'clap' ? pi + Math.floor(0.05 * sr) : Math.floor((0.03 + 1.8) * sr), n = d.length - start, edc = new Float64Array(n); let acc = 0;
    for (let i = n - 1; i >= 0; i--){ acc += d[start + i] * d[start + i]; edc[i] = acc; }
    const db = i => 10 * Math.log10(edc[i] / edc[0] + 1e-30); let i5 = -1, i35 = -1; for (let i = 0; i < n; i++){ const v = db(i); if (i5 < 0 && v <= -5) i5 = i; if (v <= -35){ i35 = i; break; } }
    return { kind, expected: +rt.toFixed(2), measured: i5 >= 0 && i35 > i5 ? +((i35 - i5) / sr * 2).toFixed(2) : null, peak: +peak.toFixed(3), seconds: +secs.toFixed(1) };
  }

  /* ---- the 3D room ---- */
  let R3 = null, rebuildT = 0;
  function build(){
    const host = $('#chStage'), st = A.Stage(host, { fov: 70, near: 0.1, far: 600, linear: true, bg: 0x08070a, label: 'The inside of a room that grows from a bedroom to a Gothic cathedral as you move the sliders. A person stands in it for scale.' }); if (!st) return null;
    const V3 = T.Vector3, room = new T.Group(); st.scene.add(room);
    const amb = new T.AmbientLight(0xfff1dd, 0.5), hemi = new T.HemisphereLight(0xdfe8ff, 0x2a2118, 0.45), sun = new T.DirectionalLight(0xfff0d0, 0.6); sun.position.set(30, 60, -10); st.scene.add(amb, hemi, sun);
    st.scene.fog = new T.Fog(0x0b0908, 30, 200);
    // textures drawn on canvases: stone blocks, floor tiles, stained glass
    const canvasTex = (w, h, draw, rx, ry) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx || 1, ry || 1); return t; };
    let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const stoneTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#b9ad98'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++){ const o = (y % 2) * 32, v = 168 + Math.floor(rnd() * 36); g.fillStyle = `rgb(${v + 14},${v + 4},${v - 14})`; g.fillRect(x * 64 + o - 64, y * 32, 62, 30); g.fillRect(x * 64 + o + 192, y * 32, 62, 30); } });
    const glassTex = canvasTex(128, 512, (g, w, h) => { const cols = ['#2a56c8', '#c22e3a', '#e2b33c', '#2f9a6a', '#7a3fb0', '#1f7fbf', '#d86a2c']; g.fillStyle = '#0c0f1c'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < 32; y++) for (let x = 0; x < 6; x++){ g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.globalAlpha = 0.75 + rnd() * 0.25; g.fillRect(x * 21.3 + 1.5, y * 16 + 1.5, 18.5, 13); } g.globalAlpha = 1; });
    const roseTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#0c0f1c'; g.fillRect(0, 0, w, h); const cols = ['#2a56c8', '#c22e3a', '#e2b33c', '#7a3fb0', '#1f7fbf'];
      for (let r = 5; r >= 1; r--) for (let k = 0; k < 16; k++){ g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, r * 24, k * Math.PI / 8, (k + 0.86) * Math.PI / 8); g.closePath(); g.fillStyle = cols[(k + r) % cols.length]; g.fill(); } g.beginPath(); g.arc(128, 128, 14, 0, 7); g.fillStyle = '#f2d98a'; g.fill(); });
    const M = { stone: new T.MeshLambertMaterial({ map: stoneTex, side: T.DoubleSide }), dark: new T.MeshLambertMaterial({ color: 0x8d8371, side: T.DoubleSide }), vault: new T.MeshLambertMaterial({ color: 0xc9bfae, side: T.DoubleSide }),
      rib: new T.MeshLambertMaterial({ color: 0x9a8f7c }), floor: new T.MeshLambertMaterial({ color: 0x7d7566 }), wood: new T.MeshLambertMaterial({ color: 0x5a3d26 }), soft: new T.MeshLambertMaterial({ color: 0x7a2630 }), plaster: new T.MeshLambertMaterial({ color: 0xd8d2c4, side: T.DoubleSide }),
      glass: new T.MeshBasicMaterial({ map: glassTex, side: T.DoubleSide }), rose: new T.MeshBasicMaterial({ map: roseTex, side: T.DoubleSide }), pane: new T.MeshBasicMaterial({ color: 0xcfe2ff, side: T.DoubleSide }), body: new T.MeshLambertMaterial({ color: 0x2b3550 }),
      shaft: new T.MeshBasicMaterial({ color: 0xffe9b8, transparent: true, opacity: 0.07, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }) };
    const add = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); room.add(m); return m; };
    // a wall panel in the y-z plane (u runs along the nave, v up), with pointed openings cut out
    const lancet = (path, u0, u1, v0, v1) => { const uc = (u0 + u1) / 2, vs = v1 - (u1 - u0) * 0.85; path.moveTo(u0, v0); path.lineTo(u0, Math.max(v0, vs)); path.quadraticCurveTo(u0, v1 - (v1 - Math.max(v0, vs)) * 0.25, uc, v1); path.quadraticCurveTo(u1, v1 - (v1 - Math.max(v0, vs)) * 0.25, u1, Math.max(v0, vs)); path.lineTo(u1, v0); path.closePath(); };
    function person(x, z){ const g = A.person(M.body); g.position.set(x, 0, z); room.add(g); }

    function rebuild(){
      while (room.children.length){ const c = room.children.pop(); c.traverse(k => { if (k.geometry) k.geometry.dispose(); }); room.remove(c); }
      const { H, W, L, G } = S, m = measure(), g = gothic(), glass = G / 100;
      M.shaft.opacity = 0.05 + 0.08 * glass;
      amb.intensity = 0.28 + 0.4 * glass; hemi.intensity = 0.25 + 0.35 * glass; sun.intensity = 0.25 + 0.5 * glass;
      st.scene.fog.near = Math.max(12, L * 0.5); st.scene.fog.far = Math.max(60, L * 2.2 + 30);
      if (!g){   // an ordinary room: flat ceiling, plain walls, windows on one side
        add(new T.PlaneGeometry(W, L), S.mat === 'soft' ? M.soft : S.mat === 'pews' ? M.wood : M.floor, 0, 0, -L / 2).rotation.x = -Math.PI / 2;
        add(new T.PlaneGeometry(W, L), M.plaster, 0, H, -L / 2).rotation.x = Math.PI / 2;
        [[-W / 2, Math.PI / 2], [W / 2, -Math.PI / 2]].forEach(([x, ry]) => { add(new T.PlaneGeometry(L, H), M.plaster, x, H / 2, -L / 2).rotation.y = ry; });
        add(new T.PlaneGeometry(W, H), M.plaster, 0, H / 2, -L); add(new T.PlaneGeometry(W, H), M.plaster, 0, H / 2, 0.02);
        const nw = Math.max(1, Math.round(L / 3)), ww = Math.min(1.8, L / nw * 0.6) * (0.4 + glass), wh = H * 0.45;
        for (let i = 0; i < nw; i++){ const z = -(i + 0.5) * L / nw; add(new T.PlaneGeometry(ww, wh), M.pane, W / 2 - 0.02, H * 0.55, z).rotation.y = -Math.PI / 2; }
        if (S.mat !== 'stone'){ add(new T.BoxGeometry(1.5, 0.5, 2), M.soft, -W / 2 + 0.9, 0.25, -L + 1.2); add(new T.BoxGeometry(1.2, 0.75, 0.6), M.wood, W / 2 - 0.8, 0.38, -L * 0.5); }
        amb.intensity = 0.62; person(0.5, -Math.max(L * 0.75, L - 1.4)); return;
      }
      const hs = m.hs, ha = m.ha, aw = m.aw, nb = Math.max(2, Math.round(L / A.clamp(W * 0.62, 2.6, 7.5))), b = L / nb, pr = A.clamp(W * 0.045, 0.25, 0.75);
      stoneTex.repeat.set(1, 1);
      // floor
      add(new T.PlaneGeometry(W + 2 * aw, L), M.floor, 0, 0, -L / 2).rotation.x = -Math.PI / 2;
      if (S.mat === 'soft') add(new T.PlaneGeometry(W * 0.3, L), M.soft, 0, 0.02, -L / 2).rotation.x = -Math.PI / 2;
      // nave walls bay by bay: arcade below, a band of small arches, tall windows above
      const wallShape = new T.Shape(); wallShape.moveTo(0, 0); wallShape.lineTo(b, 0); wallShape.lineTo(b, hs); wallShape.lineTo(0, hs); wallShape.closePath();
      const ao = new T.Path(); lancet(ao, b * 0.14, b * 0.86, 0, ha); wallShape.holes.push(ao);
      const t0 = ha + H * 0.045, t1 = ha + H * 0.13; for (let k = 0; k < 3; k++){ const p = new T.Path(), u = b * (0.2 + k * 0.22); lancet(p, u, u + b * 0.16, t0, t1); wallShape.holes.push(p); }
      const ww = b * (0.22 + 0.5 * glass), w0 = t1 + H * 0.035, w1 = hs - H * 0.015, wo = new T.Path(); lancet(wo, b / 2 - ww / 2, b / 2 + ww / 2, w0, w1); wallShape.holes.push(wo);
      const wallGeo = new T.ShapeGeometry(wallShape), uv = wallGeo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 4, uv.getY(i) / 4); uv.needsUpdate = true;
      const glassGeo = new T.PlaneGeometry(ww, w1 - w0), aisleWin = new T.PlaneGeometry(b * 0.3, ha * 0.5);
      for (let i = 0; i < nb; i++){
        const z = -i * b;
        [-1, 1].forEach(sd => {
          const wall = add(wallGeo, M.stone, sd * W / 2, 0, z); wall.rotation.y = Math.PI / 2;   // the shape's u axis now runs toward -z
          add(glassGeo, M.glass, sd * (W / 2 + 0.12), (w0 + w1) / 2, z - b / 2).rotation.y = Math.PI / 2;
          add(new T.CylinderGeometry(pr, pr * 1.15, hs, 14), M.dark, sd * W / 2, hs / 2, z);
          add(new T.CylinderGeometry(pr * 1.5, pr * 1.2, pr * 0.9, 14), M.rib, sd * W / 2, ha, z);
          add(aisleWin, M.glass, sd * (W / 2 + aw - 0.05), ha * 0.55, z - b / 2).rotation.y = Math.PI / 2;
        });
        if (glass > 0.2 && i % 2 === 0 && i < nb - 1){   // a sheet of light from a window on the right down to the floor
          const zc = z - b / 2, fx = -W * 0.22, fz = b * 0.35, q = [W / 2, w1, zc - ww / 2, W / 2, w1, zc + ww / 2, fx, 0, zc + ww / 2 - fz, fx, 0, zc - ww / 2 - fz];
          const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(q, 3)); sg.setIndex([0, 1, 2, 0, 2, 3]); add(sg, M.shaft);
        }
      }
      add(new T.CylinderGeometry(pr, pr * 1.15, hs, 14), M.dark, -W / 2, hs / 2, -L); add(new T.CylinderGeometry(pr, pr * 1.15, hs, 14), M.dark, W / 2, hs / 2, -L);
      // aisles: outer walls and flat ceilings
      [-1, 1].forEach(sd => { const ow = add(new T.PlaneGeometry(L, ha), M.dark, sd * (W / 2 + aw), ha / 2, -L / 2); ow.rotation.y = -sd * Math.PI / 2; add(new T.PlaneGeometry(aw, L), M.dark, sd * (W / 2 + aw / 2), ha, -L / 2).rotation.x = Math.PI / 2; });
      // the vault: a pointed arch swept along the nave, with a rib at every bay and one along the ridge
      // half of the arch is a circular arc centered on the opposite springing point (an equilateral pointed arch), stretched in height so that its top is at H
      const NU = 26, prof = []; for (let k = 0; k <= NU; k++){ const t = k / NU, left = t <= 0.5, th = Math.PI - (Math.PI / 3) * 2 * (left ? t : 1 - t), x = W / 2 + W * Math.cos(th);
        prof.push([left ? x : -x, hs + (H - hs) * Math.sin(th) / Math.sin(Math.PI / 3)]); }
      const pos = [], idx = []; for (let j = 0; j <= nb; j++) prof.forEach(p => pos.push(p[0], p[1], -j * b)); for (let j = 0; j < nb; j++) for (let k = 0; k < NU; k++){ const a = j * (NU + 1) + k, c = a + NU + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
      const vg = new T.BufferGeometry(); vg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); vg.setIndex(idx); vg.computeVertexNormals(); add(vg, M.vault);
      const curve = new T.CatmullRomCurve3(prof.map(p => new V3(p[0], p[1], 0))), ribGeo = new T.TubeGeometry(curve, 30, A.clamp(W * 0.014, 0.08, 0.24), 6);
      for (let j = 0; j <= nb; j++) add(ribGeo, M.rib, 0, 0, -j * b);
      add(new T.BoxGeometry(A.clamp(W * 0.02, 0.1, 0.3), A.clamp(W * 0.02, 0.1, 0.3), L), M.rib, 0, H - 0.05, -L / 2);
      // east end: a wall under the vault with three lancets and a rose window; west wall behind you
      const end = new T.Shape(); end.moveTo(prof[0][0], 0); prof.forEach(p => end.lineTo(p[0], p[1])); end.lineTo(prof[NU][0], 0); end.closePath();
      add(new T.ShapeGeometry(end), M.dark, 0, 0, -L); add(new T.ShapeGeometry(end), M.dark, 0, 0, 0);   // the west wall closes the room right behind you
      const lw = W * 0.16, lh = hs * 0.62; [-1, 0, 1].forEach(k => add(new T.PlaneGeometry(lw, lh * (k === 0 ? 1.12 : 1)), M.glass, k * W * 0.26, lh * (k === 0 ? 0.56 : 0.5) + H * 0.06, -L + 0.06));
      add(new T.CircleGeometry(Math.min(W * 0.26, (H - hs) * 0.42 + W * 0.1), 40), M.rose, 0, hs + (H - hs) * 0.18, -L + 0.07);
      [-1, 1].forEach(sd => { add(new T.PlaneGeometry(aw, ha), M.dark, sd * (W / 2 + aw / 2), ha / 2, -L); add(new T.PlaneGeometry(aw, ha), M.dark, sd * (W / 2 + aw / 2), ha / 2, 0); });
      // pews and a person for scale
      if (S.mat !== 'stone'){ const rows = Math.min(26, Math.floor(L * 0.6 / 1.1)), pw = W * 0.3; for (let r = 0; r < rows; r++) [-1, 1].forEach(sd => add(new T.BoxGeometry(pw, 0.9, 0.12), S.mat === 'soft' ? M.soft : M.wood, sd * (W * 0.1 + pw / 2), 0.45, -5 - r * 1.1)); }
      person(0.9, -Math.min(L * 0.3, 12)); person(-W * 0.3, -Math.min(L * 0.7, 40));
    }
    // look around by dragging
    let yaw = 0, pitch = 0.1, camZ = -1.2, flip = false; const pts = new Map();
    const aim = () => { st.cam.position.set(0, EYE, camZ); const cp = Math.cos(pitch), h = yaw + (flip ? Math.PI : 0); st.cam.lookAt(Math.sin(h) * cp * 50, EYE + Math.sin(pitch) * 50, camZ - Math.cos(h) * cp * 50); st.poke(); };
    st.cv.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); try { st.cv.setPointerCapture(e.pointerId); } catch (x){ /* synthetic */ } });
    st.cv.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; yaw = A.clamp(yaw - (e.clientX - p[0]) * 0.005, -1.6, 1.6); pitch = A.clamp(pitch + (e.clientY - p[1]) * 0.005, -0.5, 1.5); pts.set(e.pointerId, [e.clientX, e.clientY]); aim(); });
    ['pointerup', 'pointercancel'].forEach(n => st.cv.addEventListener(n, e => pts.delete(e.pointerId)));
    st.cv.addEventListener('keydown', e => { const k = e.key; if (k === 'ArrowLeft') yaw -= 0.1; else if (k === 'ArrowRight') yaw += 0.1; else if (k === 'ArrowUp') pitch += 0.08; else if (k === 'ArrowDown') pitch -= 0.08; else return; e.preventDefault(); yaw = A.clamp(yaw, -1.6, 1.6); pitch = A.clamp(pitch, -0.5, 1.5); aim(); });
    let goal = null;
    const look = v => { goal = v; st.poke(); };
    st.onFrame(dt => { if (!goal) return false; const k = A.reduced ? 1 : Math.min(1, dt * 4); yaw += (goal.yaw - yaw) * k; pitch += (goal.pitch - pitch) * k; if (goal.flip != null && goal.flip !== flip){ flip = goal.flip; camZ = flip ? -S.L + 1.5 : -1.2; }
      aim(); if (Math.abs(goal.yaw - yaw) + Math.abs(goal.pitch - pitch) < 0.004) goal = null; return true; });
    const fit = () => { st.cam.fov = S.H < 6 ? 78 : 70; st.cam.updateProjectionMatrix(); camZ = flip ? -S.L + 1.5 : -Math.min(1.2, S.L * 0.15); aim(); };
    rebuild(); fit();
    return { st, rebuild: () => { rebuild(); fit(); }, look };
  }
  function changed(){ renderRead(); if (!R3) return; clearTimeout(rebuildT); rebuildT = setTimeout(() => { try { R3.rebuild(); } catch (e){ A.fail('cathedral rebuild', e); } }, 60); }
  function setPre(id){ const p = PRE.find(x => x.id === id); if (!p) return; Object.assign(S, { H: p.H, W: p.W, L: p.L, G: p.G, mat: p.mat, pre: id }); $('#chH').value = S.H; $('#chW').value = S.W; $('#chL').value = S.L; $('#chG').value = S.G; changed(); if (R3) R3.look({ yaw: 0, pitch: S.H > 6 ? 0.32 : 0.05, flip: false }); }

  const CARDS = [
    ['How the brain reads the room', 'Scene areas code the shape of a space before you name it. Patterns of activity in the parahippocampal place area separate open scenes from closed ones, whatever kind of place they show {kravitz2011,park2011}. A nave is “open” upward as well as forward.'],
    ['Height changes what people call beautiful', 'In the scanner, photos of rooms with higher ceilings were more often judged beautiful, and they engaged regions used for exploring space with the eyes and attention (precuneus, middle frontal gyrus). Enclosed rooms made people want to leave {vartanian2015}.'],
    ['Which features predict awe?', 'Students rated 60 photos of building interiors. Three groups of features predicted awe: immensity, adornment and a sense of sanctity {negami2021}. Immensity is awe’s first ingredient, vastness, supplied by an architect.'],
    ['Tall buildings make people slow down', 'After seeing pictures of very tall, monumental buildings, people were reported to respond more slowly and to feel more still, a kind of freezing that often goes with awe {joye2016}.'],
    ['Buildings made for contemplation', 'Twelve architects viewed photos of contemplative buildings in a scanner. They reported calm, absorbed states with less inner talk, and the deeper the state, the less the default mode network was engaged {bermudez2017}: the same network that quiets in awe.'],
    ['Light from above', 'Gothic builders opened the walls into glass. Abbot Suger, whose new east end of the church at Saint-Denis (its choir) was consecrated in 1144, wrote that the work was “pervaded by the new light” {suger}. In a tall nave the brightest surfaces are high above you, so the eyes are led upward.'],
    ['Sound that does not stop', 'A large stone room returns each sound for many seconds: about 7 s in Notre-Dame before the fire, about 11 s in St Paul’s in London when empty {fact_reverb}. A single voice becomes a field of sound around you. Long reverberation is a second kind of vastness, taken in through the ears.'],
    ['Reading these studies critically', 'Most of this work used photographs or virtual rooms seen for seconds, with small samples, and asked for ratings. The search for this course found no study that recorded brain activity in people standing in a real cathedral. What would a good test look like?']
  ];
  function init(){
    $('#chPre').innerHTML = PRE.map(p => `<button type="button" class="chip" data-p="${p.id}" aria-pressed="false">${esc(p.name)}${p.H > 20 ? ' · ' + Math.round(p.H) + ' m' : ''}</button>`).join('');
    $('#chCards').innerHTML = CARDS.map(([t, x]) => `<div class="panel-c s-card"><h3>${esc(t)}</h3><p>${A.rich(x)}</p></div>`).join('');
    $('#chPre').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) setPre(b.dataset.p); });
    [['chH', 'H'], ['chW', 'W'], ['chL', 'L'], ['chG', 'G']].forEach(([id, k]) => $('#' + id).addEventListener('input', e => { S[k] = +e.target.value; S.pre = ''; changed(); }));
    $('#chMat').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b){ S.mat = b.dataset.m; changed(); } });
    $('#chLook').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b || !R3) return; R3.look(b.dataset.l === 'up' ? { yaw: 0, pitch: 1.35, flip: false } : b.dataset.l === 'back' ? { yaw: 0, pitch: 0.3, flip: true } : { yaw: 0, pitch: gothic() ? 0.32 : 0.05, flip: false }); });
    $('#chClap').addEventListener('click', () => play('clap')); $('#chOrgan').addEventListener('click', () => play('organ'));
    renderRead();
    if (A.no3d){ $('#chStage').insertAdjacentHTML('beforeend', '<div class="nogl">The 3D library did not load, so the room cannot be drawn. The numbers and the sound still work.</div>'); return; }
    try { R3 = build(); if (R3) R3.look({ yaw: 0, pitch: 0.32, flip: false }); } catch (e){ A.fail('cathedral 3D', e); }
  }
  A.space = A.space || {}; A.space.church = { init, setPre, measure, audioTest, state: () => Object.assign({}, S) };
})();
