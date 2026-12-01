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
  /* ---- the picture. Each named room has a photograph taken from the same spot (the entrance, looking down the middle, one
     person about 8 m ahead), so the rooms can be compared; they are AI-generated rooms of that size, not photographs of the
     named buildings. A section drawn to scale from the numbers sits in the corner; for your own room it fills the stage. ---- */
  const PHOTO = { bed: 'room_bedroom', class: 'room_classroom', parish: 'room_parish', nd: 'room_nd', amiens: 'room_amiens', beauvais: 'room_beauvais' };
  const CAP = { bed: 'An ordinary bedroom', class: 'An ordinary classroom', parish: 'A village church with a timber roof',
    nd: 'A Gothic nave 33 m high, the height of Notre-Dame de Paris', amiens: 'A Gothic nave 42 m high, the height of Amiens', beauvais: 'A Gothic choir 47 m high, the height of Beauvais' };
  function build(){
    const host = $('#chStage'), box = document.createElement('div'); box.className = 'ch-view'; host.insertBefore(box, host.firstChild);
    const imgs = {}, inset = document.createElement('canvas'), big = document.createElement('canvas'), hint = $('.hint', host);
    inset.className = 'ch-inset'; big.className = 'ch-big'; box.append(big, inset);
    const photo = k => { if (!imgs[k]){ const im = document.createElement('img'); im.alt = ''; im.decoding = 'async'; im.src = A.media(PHOTO[k]); im.className = 'ch-photo'; box.insertBefore(im, big); imgs[k] = im; } return imgs[k]; };
    const fit = cv => { const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1), w = Math.max(10, Math.round(r.width * d)), h = Math.max(10, Math.round(r.height * d)); if (cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; } const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); return { g, w, h, d }; };
    /* the cross-section of a room of height H and width W, with x across and y up, in meters, through a mapping m */
    function shape(g, H, W, m, aisles){
      const a = W / 2, gothic = H >= 6, rise = gothic ? Math.min(1.2 * a, 0.5 * H) : 0, hs = H - rise;
      g.beginPath();
      if (aisles){ const ah = Math.min(0.48 * H, hs), aw = 0.55 * W; g.moveTo(...m(-a - aw, 0)); g.lineTo(...m(-a - aw, ah)); g.lineTo(...m(-a, ah)); }
      else g.moveTo(...m(-a, 0));
      g.lineTo(...m(-a, hs));
      if (gothic && rise > a){   // a pointed arch: each half is a circle centered on the far side of the axis, at the springing line
        const c = (rise * rise - a * a) / (2 * a), R = a + c, th = Math.atan2(rise, -c), N = 28, pt = i => { const f = Math.PI + (th - Math.PI) * i / N; return [c + R * Math.cos(f), hs + R * Math.sin(f)]; };
        for (let i = 1; i <= N; i++) g.lineTo(...m(...pt(i)));
        for (let i = N - 1; i >= 0; i--){ const [x, y] = pt(i); g.lineTo(...m(-x, y)); } }
      else if (gothic){ for (let i = 1; i <= 28; i++){ const t = Math.PI - Math.PI * i / 28; g.lineTo(...m(a * Math.cos(t), hs + rise * Math.sin(t))); } }   // a low, rounded vault
      else g.lineTo(...m(a, hs));
      g.lineTo(...m(a, hs));
      if (aisles){ const ah = Math.min(0.48 * H, hs), aw = 0.55 * W; g.lineTo(...m(a, ah)); g.lineTo(...m(a + aw, ah)); g.lineTo(...m(a + aw, 0)); }
      else g.lineTo(...m(a, 0));
    }
    function person(g, m, x, k){   // a standing figure 1.7 m tall
      const [fx, fy] = m(x, 0), [, hy] = m(x, 1.7), hgt = fy - hy, w = hgt * 0.26;
      g.beginPath(); g.arc(fx, hy + hgt * 0.07, hgt * 0.07, 0, 6.283); g.fill();
      g.beginPath(); g.moveTo(fx - w / 2, hy + hgt * 0.17); g.lineTo(fx + w / 2, hy + hgt * 0.17); g.lineTo(fx + w * 0.36, hy + hgt * 0.56); g.lineTo(fx + w * 0.22, fy); g.lineTo(fx + w * 0.04, fy); g.lineTo(fx, hy + hgt * 0.6); g.lineTo(fx - w * 0.04, fy); g.lineTo(fx - w * 0.22, fy); g.lineTo(fx - w * 0.36, hy + hgt * 0.56); g.closePath(); g.fill();
    }
    const INK = '#2b2721', PAPER = '#f4f0e6';
    function drawInset(){   // fixed scale, so a bedroom is small and Beauvais nearly fills it; Beauvais is the faint outline behind
      const { g, w, h } = fit(inset), pad = 14 * (w / 220), sc = Math.min((w - 2 * pad) / 34, (h - 2 * pad - 16) / 50), cx = w / 2, by = h - pad - 14, m = (x, y) => [cx + x * sc, by - y * sc];
      g.fillStyle = 'rgba(244,240,230,0.94)'; g.fillRect(0, 0, w, h);
      shape(g, 46.7, 15, m, true); g.strokeStyle = 'rgba(43,39,33,0.22)'; g.lineWidth = 1; g.setLineDash([3, 3]); g.stroke(); g.setLineDash([]);
      shape(g, S.H, S.W, m, S.H >= 6); g.fillStyle = 'rgba(160,120,60,0.14)'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
      g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.moveTo(pad * 0.6, by); g.lineTo(w - pad * 0.6, by); g.stroke();
      g.fillStyle = INK; person(g, m, -S.W / 2 + Math.min(2.2, S.W * 0.25));
      g.font = `600 ${Math.round(11 * w / 220)}px Inter, sans-serif`; g.textAlign = 'left'; g.fillText('Section to scale', pad * 0.6, pad + 2);
      g.font = `500 ${Math.round(10 * w / 220)}px Inter, sans-serif`; g.fillStyle = 'rgba(43,39,33,0.6)'; g.textAlign = 'right'; g.fillText('dashed: 47 m', w - pad * 0.6, pad + 2);
    }
    function drawBig(){   // your own room: a measured drawing that fills the stage
      const { g, w, h, d } = fit(big), pad = 56 * d, span = Math.max(S.W * (S.H >= 6 ? 2.1 : 1) + 4, 8), sc = Math.min((w - 2 * pad) / span, (h - 2 * pad) / (S.H + 2)), cx = w / 2, by = h - pad, m = (x, y) => [cx + x * sc, by - y * sc];
      g.fillStyle = PAPER; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(43,39,33,0.1)'; g.lineWidth = 1; g.font = `500 ${12 * d}px Inter, sans-serif`; g.fillStyle = 'rgba(43,39,33,0.45)'; g.textAlign = 'left';
      const stepM = S.H > 25 ? 10 : S.H > 8 ? 5 : 1; for (let y = stepM; y <= S.H + 1; y += stepM){ const [, yy] = m(0, y); g.beginPath(); g.moveTo(pad * 0.4, yy); g.lineTo(w - pad * 0.4, yy); g.stroke(); g.fillText(y + ' m', pad * 0.4, yy - 4 * d); }
      shape(g, S.H, S.W, m, S.H >= 6); g.fillStyle = 'rgba(160,120,60,0.1)'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2 * d; g.stroke();
      g.lineWidth = 1.2 * d; g.beginPath(); g.moveTo(pad * 0.4, by); g.lineTo(w - pad * 0.4, by); g.stroke();
      const [rx] = m(S.W / 2, 0), [, ty] = m(0, S.H), [lx] = m(-S.W / 2, 0), dx = rx + (S.H >= 6 ? S.W * 0.55 * sc : 0) + 22 * d;   // dimension lines
      g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 1 * d; g.beginPath(); g.moveTo(dx, by); g.lineTo(dx, ty); g.moveTo(dx - 5 * d, by); g.lineTo(dx + 5 * d, by); g.moveTo(dx - 5 * d, ty); g.lineTo(dx + 5 * d, ty); g.stroke();
      g.font = `600 ${15 * d}px Inter, sans-serif`; g.textAlign = 'left'; g.fillText(S.H.toFixed(1) + ' m', dx + 8 * d, (by + ty) / 2 + 5 * d);
      const wy = by + 26 * d; g.beginPath(); g.moveTo(lx, wy); g.lineTo(rx, wy); g.moveTo(lx, wy - 5 * d); g.lineTo(lx, wy + 5 * d); g.moveTo(rx, wy - 5 * d); g.lineTo(rx, wy + 5 * d); g.stroke();
      g.textAlign = 'center'; g.fillText(S.W.toFixed(1) + ' m wide', (lx + rx) / 2, wy + 20 * d);
      g.fillStyle = INK; person(g, m, -S.W / 2 + Math.min(2.2, S.W * 0.25));
      g.font = `600 ${13 * d}px Inter, sans-serif`; g.textAlign = 'left'; g.fillStyle = 'rgba(43,39,33,0.7)'; g.fillText('Your room in section, to scale, with a person 1.7 m tall', pad * 0.4, pad * 0.55);
    }
    function rebuild(){
      const k = S.pre && PHOTO[S.pre] ? S.pre : null;
      if (k) photo(k); Object.entries(imgs).forEach(([kk, im]) => im.classList.toggle('on', kk === k));
      box.classList.toggle('own', !k);
      if (k){ drawInset(); if (hint) hint.textContent = CAP[k] + ' · AI-generated, seen from the entrance with one person ahead for scale'; }
      else { drawBig(); if (hint) hint.textContent = 'Your own room, drawn to scale from the numbers'; }
    }
    window.addEventListener('resize', () => { if (!$('#sChurch') || !$('#sChurch').hidden) rebuild(); });
    rebuild();
    return { rebuild, look(){} };
  }

  function changed(){ renderRead(); if (!R3) return; clearTimeout(rebuildT); rebuildT = setTimeout(() => { try { R3.rebuild(); } catch (e){ A.fail('cathedral rebuild', e); } }, 30); }
  function setPre(id){ const p = PRE.find(x => x.id === id); if (!p) return; Object.assign(S, { H: p.H, W: p.W, L: p.L, G: p.G, mat: p.mat, pre: id }); $('#chH').value = S.H; $('#chW').value = S.W; $('#chL').value = S.L; $('#chG').value = S.G; changed(); }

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
    $('#chClap').addEventListener('click', () => play('clap')); $('#chOrgan').addEventListener('click', () => play('organ'));
    renderRead();
    try { R3 = build(); } catch (e){ A.fail('cathedral pictures', e); }
  }
  A.space = A.space || {}; A.space.church = { init, setPre, measure, audioTest, state: () => Object.assign({}, S) };
})();
