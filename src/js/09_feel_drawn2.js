/* Experience, two more drawn scenes.
   Murmuration: a flock of starlings at dusk, simulated live. Each bird follows three rules about its nearest neighbors
   (stay close, steer the same way, do not collide); nobody leads. A falcon can be sent through the flock.
   Deep time: a descent through 13.8 billion years on a scale where every step down is ten times older, with a ruler that
   shows how much of the whole span one human life takes up. */
(function(){
  'use strict';
  const A = window.AWE, F = A.feel, S = A.audio, { clamp, lerp, smooth } = A, M = S.midi, rnd = S.rnd, TAU = Math.PI * 2;
  const at = (h, v, t, tc) => { if (h && Number.isFinite(v) && Number.isFinite(t)) h.gain.gain.setTargetAtTime(v, t, tc || 0.6); };   // a non-finite value would throw and stop the scene

  /* ================= Murmuration ================= */
  function murmSound(){
    let wind, rush, pad, st = { turn: 0, n: 1200 };
    return { start(t){ wind = S.noise({ t, f: 380, q: 0.5, gain: 0.025, a: 2, room: 'open', wet: 0.3 }); rush = S.noise({ t, f: 2400, q: 0.5, gain: 0.00005, a: 0.02, room: 'open', wet: 0.4 }); pad = S.pad([M(38), M(45), M(52)], { t, gain: 0.05, a: 4, cutoff: 800, room: 'hall', wet: 0.8 }); },
      update(s, t){ st = s; if (!Number.isFinite(s.turn)) s.turn = 0; const k = Math.sqrt(s.n / 1200); at(rush, clamp(0.012 + 0.11 * s.turn, 0, 0.14) * k, t, 0.25); rush.filter.frequency.setTargetAtTime(1900 + 1500 * s.turn, t, 0.3); if (s.falcon) sweep(t); },
      tick(){}, stop(){ [wind, rush, pad].forEach(h => h && h.stop(undefined, 1)); } };
    function sweep(t){ const ctx = S.ctx(), o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(2600, t); o.frequency.exponentialRampToValueAtTime(1700, t + 0.35); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.04, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0004, t + 0.4); o.connect(g); o.start(t); o.stop(t + 0.45); S.out(g, { room: 'open', wet: 0.8, dry: 0.5 }); }
  }
  function makeFlock(n, ar){
    const f = { n, x: new Float32Array(n), y: new Float32Array(n), vx: new Float32Array(n), vy: new Float32Array(n), ar, turn: 0, falcon: null, hx: ar / 2, hy: 0.4, ht: 0 };
    for (let i = 0; i < n; i++){ const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 0.16; f.x[i] = ar / 2 + r * Math.cos(a) * 1.6; f.y[i] = 0.4 + r * Math.sin(a); const b = Math.random() * TAU; f.vx[i] = Math.cos(b) * 0.25; f.vy[i] = Math.sin(b) * 0.25; }
    return f;
  }
  function stepFlock(f, dt){
    const R = 0.055, cols = Math.ceil(f.ar / R) + 1, rows = Math.ceil(1 / R) + 1, head = new Int32Array(cols * rows).fill(-1), next = new Int32Array(f.n), { x, y, vx, vy, n } = f;
    for (let i = 0; i < n; i++){ const c = clamp(Math.floor(x[i] / R), 0, cols - 1) + clamp(Math.floor(y[i] / R), 0, rows - 1) * cols; next[i] = head[c]; head[c] = i; }
    f.ht += dt; f.hx = f.ar * (0.5 + 0.3 * Math.sin(f.ht * 0.13) + 0.08 * Math.sin(f.ht * 0.41)); f.hy = 0.4 + 0.17 * Math.sin(f.ht * 0.19 + 1) + 0.05 * Math.sin(f.ht * 0.53);   // the flock circles over the roost, which wanders slowly
    const P = f.falcon; if (P){ P.t += dt; P.x += P.vx * dt; P.y += P.vy * dt; if (P.t > 5) f.falcon = null; }
    let turn = 0;
    for (let i = 0; i < n; i++){
      const cx = clamp(Math.floor(x[i] / R), 0, cols - 1), cy = clamp(Math.floor(y[i] / R), 0, rows - 1); let sx = 0, sy = 0, ax = 0, ay = 0, px = 0, py = 0, k = 0;
      for (let dy = -1; dy <= 1 && k < 7; dy++) for (let dx = -1; dx <= 1 && k < 7; dx++){ const gx = cx + dx, gy = cy + dy; if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) continue;
        for (let j = head[gx + gy * cols]; j >= 0 && k < 7; j = next[j]){ if (j === i) continue; const ex = x[j] - x[i], ey = y[j] - y[i], d2 = ex * ex + ey * ey; if (d2 > R * R) continue; k++; sx += x[j]; sy += y[j]; ax += vx[j]; ay += vy[j]; if (d2 < 0.00018){ const d = Math.sqrt(d2) + 1e-4; px -= ex / d; py -= ey / d; } } }
      let fx = (f.hx - x[i]) * 0.5, fy = (f.hy - y[i]) * 0.75;
      if (k){ fx += (sx / k - x[i]) * 5 + (ax / k - vx[i]) * 3.4 + px * 1.6; fy += (sy / k - y[i]) * 5 + (ay / k - vy[i]) * 3.4 + py * 1.6; }
      if (P){ const ex = x[i] - P.x, ey = y[i] - P.y, d2 = ex * ex + ey * ey; if (d2 < 0.05){ const d = Math.sqrt(d2) + 1e-3, w = (0.224 - d) * 30; fx += ex / d * w; fy += ey / d * w; } }
      if (y[i] > 0.72) fy -= (y[i] - 0.72) * 30; if (y[i] < 0.06) fy += (0.06 - y[i]) * 30;
      const ox = vx[i], oy = vy[i]; vx[i] += fx * dt; vy[i] += fy * dt; const sp = Math.hypot(vx[i], vy[i]) || 1e-4, want = clamp(sp, 0.2, 0.36); vx[i] *= want / sp; vy[i] *= want / sp; x[i] += vx[i] * dt; y[i] += vy[i] * dt;
      turn += Math.abs(vx[i] - ox) + Math.abs(vy[i] - oy);
    }
    if (dt > 0) f.turn = lerp(f.turn, clamp(turn / n / dt / 0.9, 0, 1), 0.12);   // the first frame can have dt = 0
    if (!Number.isFinite(f.turn)) f.turn = 0;
  }
  function paintFlock(g, w, h, f, t){
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#2b3458'); sky.addColorStop(0.5, '#a0647a'); sky.addColorStop(0.78, '#f2a977'); sky.addColorStop(1, '#f6d6a0'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    const s = h, ox = (w - f.ar * s) / 2; g.strokeStyle = 'rgba(18,14,24,0.85)'; g.lineWidth = Math.max(1, s / 520); g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i < f.n; i++){ const px = ox + f.x[i] * s, py = f.y[i] * s, k = s / 260; g.moveTo(px, py); g.lineTo(px - f.vx[i] * k * 10, py - f.vy[i] * k * 10); } g.stroke();
    if (f.falcon){ const P = f.falcon, px = ox + P.x * s, py = P.y * s, a = Math.atan2(P.vy, P.vx); g.save(); g.translate(px, py); g.rotate(a); g.fillStyle = '#0f0b14'; g.beginPath(); g.moveTo(9, 0); g.lineTo(-7, -9); g.lineTo(-3, 0); g.lineTo(-7, 9); g.closePath(); g.fill(); g.restore(); }
    g.fillStyle = '#141018'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * 0.86); for (let i = 0; i <= 60; i++){ const xx = i / 60 * w; g.lineTo(xx, h * (0.86 - 0.035 * Math.abs(Math.sin(i * 1.7)) - 0.02 * Math.sin(i * 0.37) - (i > 40 && i < 52 ? 0.07 * Math.sin((i - 40) / 12 * Math.PI) : 0))); } g.lineTo(w, h); g.closePath(); g.fill();
  }
  F.add({ id: 'murmuration', name: 'Murmuration', group: 'Scale and pattern', line: 'Thousands of starlings at dusk, moving as one body. No bird is in charge.', mins: 2, sound: murmSound,
    paintThumb(c){ const f = makeFlock(900, c.width / c.height); for (let i = 0; i < 260; i++) stepFlock(f, 0.033); paintFlock(c.getContext('2d'), c.width, c.height, f, 0); },
    build(stage, api){
      const fx = F.canvas(stage); let n = 1400, f = null, paused = false, acc = 0, sndObj = null, time = 0, sent = false;
      const ctl = api.range({ label: 'Number of birds', min: 200, max: 3200, step: 100, value: n, marks: ['200', '1,700', '3,200'], onInput: v => { n = v; f = null; } });
      api.button('Send a falcon', () => { if (f){ const left = Math.random() < 0.5; f.falcon = { x: left ? -0.05 : f.ar + 0.05, y: f.hy + rnd(-0.08, 0.08), vx: (left ? 1 : -1) * 0.62, vy: rnd(-0.05, 0.05), t: 0 }; sent = true; } });
      api.button('Scatter', () => { if (f) for (let i = 0; i < f.n; i++){ const a = Math.random() * TAU; f.vx[i] = Math.cos(a) * 0.3; f.vy[i] = Math.sin(a) * 0.3; } });
      return {
        frame(dt, t){
          const { g, w, h } = fx.fit(); if (!f || Math.abs(f.ar - w / h) > 0.05) f = makeFlock(n, w / h);
          if (!paused){ time += dt; stepFlock(f, Math.min(dt, 0.04)); }
          paintFlock(g, w, h, f, t);
          api.readout(`<span>Starlings</span><b class="big">${f.n.toLocaleString('en-US')}</b><span>Each one watches about seven neighbors</span>`);
          api.caption(time < 9 ? 'Every bird does three things: stay close, steer like the others, do not collide.' : time > 16 && time < 28 && !sent ? 'Send a falcon through, and watch a wave cross the flock faster than any bird flies.' : time > 40 ? 'Real flocks reach hundreds of thousands. Nobody decides the shape.' : '', time < 9 ? 'm0' : time > 16 && time < 28 && !sent ? 'm1' : time > 40 ? 'm2' : 'm-');
          acc += dt; if (acc > 0.1){ acc = 0; if (sndObj){ const fal = f.falcon && f.falcon.t < 0.12; sndObj.update({ turn: f.turn, n: f.n, falcon: fal }, S.now()); } }
        },
        soundOn(){ sndObj = murmSound(); sndObj.start(S.now()); }, soundOff(){ if (sndObj) sndObj.stop(); sndObj = null; }, pause(){ paused = true; }, resume(){ paused = false; }, report: () => ({ birds: n, falcon: sent })
      };
    } });

  /* ================= Deep time ================= */
  /* years before now, name, note. Dates are the usual rounded ones; see the debrief for sources. */
  const EV = A.deepTime = [
    [1, 'Last year', 'Everything you remember well.'], [80, 'A long human life', 'Your whole span, start to finish.'], [250, 'The age of engines', 'Coal, steam and factories begin to change the air.'],
    [5200, 'Writing', 'The first written words, in Mesopotamia. All of recorded history fits above this line.'], [12000, 'Farming', 'The ice has gone; people begin to plant crops.'], [50000, 'Painted caves', 'Among the oldest pictures people have left.'],
    [300000, 'Our species', 'The oldest known fossils of Homo sapiens.'], [3300000, 'Stone tools', 'The oldest known tools, made before our own genus.'], [66000000, 'The asteroid', 'An impact ends the age of the great dinosaurs.'],
    [252000000, 'The Great Dying', 'The largest extinction on record: most species in the sea are lost.'], [540000000, 'Animals with eyes', 'Shells, legs and eyes appear in the sea in a geological instant.'], [2400000000, 'Oxygen', 'Microbes fill the air with oxygen and change the planet for good.'],
    [3700000000, 'Life', 'Disputed signs of life in Greenland rocks. The oldest accepted traces are 3.48 billion years old.'], [4540000000, 'The Earth', 'A planet gathers out of dust around a new star.'], [4600000000, 'The Sun', 'A cloud of gas collapses and lights up.'], [13800000000, 'The beginning', 'As far back as physics can describe: the Big Bang.']
  ];
  const TMAX = Math.log10(13.8e9);
  const yearsText = y => y < 950 ? Math.round(y).toLocaleString('en-US') + (Math.round(y) === 1 ? ' year' : ' years') : y < 9.5e5 ? (Math.round(y / 100) * 100).toLocaleString('en-US') + ' years' : y < 9.5e8 ? (y / 1e6).toFixed(y < 1e7 ? 1 : 0).replace(/\.0$/, '') + ' million years' : (y / 1e9).toFixed(y < 1e10 ? 2 : 1).replace(/0$/, '').replace(/\.$/, '') + ' billion years';
  /* the same moment on a calendar that squeezes all 13.8 billion years into one year */
  const calendar = y => { const d = 365 * (1 - Math.min(1, y / 13.8e9)), M0 = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], L = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; let day = Math.floor(d), m = 0; if (day >= 365){ day = 364; } while (day >= L[m]){ day -= L[m]; m++; } const secs = (d - Math.floor(d)) * 86400, hh = Math.floor(secs / 3600), mm = Math.floor(secs % 3600 / 60), ss = Math.floor(secs % 60), p2 = v => String(v).padStart(2, '0'); return `${day + 1} ${M0[m]}, ${p2(d >= 365 ? 23 : hh)}:${p2(d >= 365 ? 59 : mm)}${y < 5e5 ? ':' + p2(d >= 365 ? 59 : ss) : ''}`; };
  function deepSound(){
    let sh, pad, st = { t: 0 }, last = null, nextTick = 0;
    return { start(t){ sh = S.shepard({ gain: 0.045, pos: 0 }); pad = S.pad([M(36), M(43)], { t, gain: 0.05, a: 3, cutoff: 800, room: 'cathedral', wet: 0.8 }); nextTick = t + 0.5; },
      update(s, t){ st = s; sh.set(-s.t / 2.2); const i = EV.findIndex(e => Math.log10(e[0]) > s.t); if (last != null && i !== last) S.bell(M([62, 64, 66, 69, 71, 74][((i % 6) + 6) % 6]), { t, gain: 0.03, len: 5, wet: 0.9 }); last = i; },
      /* a clock that ticks slower the deeper you go: once a second at the top, once a minute at the bottom */
      tick(a, b){ while (nextTick < b){ if (nextTick >= a) S.hit({ t: nextTick, f: 2600, q: 3, len: 0.035, gain: 0.05 / (1 + st.t * 0.25), room: 'hall', wet: 0.4 + st.t * 0.05, dry: 0.6 }); nextTick += 0.9 * Math.pow(1.52, st.t); } },
      stop(){ [sh, pad].forEach(h => h && h.stop(undefined, 1.2)); } };
  }
  const ERA = [[0, [34, 30, 28]], [3.2, [70, 52, 36]], [5.5, [92, 64, 44]], [7.8, [58, 52, 60]], [8.75, [20, 38, 60]], [9.4, [14, 20, 44]], [9.67, [26, 14, 30]], [10.2, [3, 4, 11]]];
  const eraColor = t => { for (let i = 1; i < ERA.length; i++) if (t <= ERA[i][0]){ const a = ERA[i - 1], b = ERA[i], k = (t - a[0]) / (b[0] - a[0]); return a[1].map((v, j) => Math.round(lerp(v, b[1][j], k))); } return ERA[ERA.length - 1][1]; };
  function paintDeep(g, w, h, t, time){
    const PX = h * 0.36, cy = h * 0.5;
    for (let yy = 0; yy < h; yy += 4){ const c = eraColor(clamp(t + (yy - cy) / PX, 0, 10.2)); g.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; g.fillRect(0, yy, w, 4); }
    if (t > 9.3){ g.fillStyle = 'rgba(230,235,255,0.7)'; for (let i = 0; i < 70; i++){ const sx = (Math.sin(i * 127.1) * 0.5 + 0.5) * w, sy = (Math.sin(i * 311.7) * 0.5 + 0.5) * h; g.globalAlpha = smooth(9.3, 9.9, t) * (0.3 + 0.5 * Math.abs(Math.sin(time * 0.5 + i))); g.fillRect(sx, sy, 1.4, 1.4); } g.globalAlpha = 1; }
    const lx = Math.max(60, w * 0.3); g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 1; g.beginPath(); g.moveTo(lx, 0); g.lineTo(lx, h); g.stroke();
    g.textBaseline = 'middle'; g.font = '500 11px Inter, sans-serif'; g.fillStyle = 'rgba(255,255,255,0.5)'; g.textAlign = 'right';
    for (let d = 0; d <= 10; d++){ const yy = cy + (d - t) * PX; if (yy < -20 || yy > h + 20) continue; g.fillRect(lx - 6, yy, 6, 1); g.fillText(['1 year', '10 years', '100 years', '1,000 years', '10,000 years', '100,000 years', '1 million', '10 million', '100 million', '1 billion', '10 billion'][d], lx - 12, yy); }
    g.textAlign = 'left'; let cur = null, best = 9;
    for (const e of EV){ const le = Math.log10(e[0]), yy = cy + (le - t) * PX; if (yy < -40 || yy > h + 40) continue; const near = Math.abs(le - t), a = clamp(1.25 - near * 0.9, 0.25, 1); if (near < best){ best = near; cur = e; }
      g.fillStyle = `rgba(255,233,196,${a.toFixed(2)})`; g.beginPath(); g.arc(lx, yy, near < 0.12 ? 7 : 4.5, 0, TAU); g.fill();
      g.font = `600 ${near < 0.12 ? 22 : 16}px "Source Serif 4", Georgia, serif`; g.fillText(e[1], lx + 18, yy - (near < 0.4 ? 10 : 0));
      if (near < 0.4){ g.font = '400 13px Inter, sans-serif'; g.fillStyle = `rgba(235,238,250,${(a * 0.9).toFixed(2)})`; g.fillText(yearsText(e[0]) + ' ago', lx + 18, yy + 12); } }
    g.strokeStyle = 'rgba(255,233,196,0.9)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(lx - 14, cy); g.lineTo(lx + 8, cy); g.stroke();
    /* the ruler: the whole bar is the time from now back to where you are; the marked piece is one human life */
    const bw = Math.min(w - 40, 560), bx = w - bw - 20, by = 26, span = Math.pow(10, t), life = 80 / span * bw, hist = 5200 / span * bw;
    g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(bx, by, bw, 10); if (hist < bw){ g.fillStyle = 'rgba(160,200,255,0.75)'; g.fillRect(bx + bw - Math.max(hist, 0.5), by, Math.max(hist, 0.5), 10); } g.fillStyle = '#ffe9c4'; g.fillRect(bx + bw - Math.min(bw, Math.max(life, 0.5)), by, Math.min(bw, Math.max(life, 0.5)), 10);
    g.font = '500 11.5px Inter, sans-serif'; g.textAlign = 'right'; g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText(life >= bw ? 'This bar is less than one human life' : life >= 1 ? 'Gold: one human life of 80 years, as a share of the time back to here' : 'One human life is now too thin to draw: 1 part in ' + Math.round(span / 80).toLocaleString('en-US'), bx + bw, by + 26); g.textAlign = 'left';
    return cur;
  }
  F.add({ id: 'deeptime', name: 'Deep time', group: 'Scale and pattern', line: 'Go down through 13.8 billion years, each step ten times older, and watch a human life shrink to nothing.', mins: 3, sound: deepSound,
    paintThumb(c){ paintDeep(c.getContext('2d'), c.width, c.height, 7.82, 0); },
    build(stage, api){
      const fx = F.canvas(stage); let t = 0.2, dir = 0, paused = false, acc = 0, time = 0; const snd = { o: null };
      const ctl = api.range({ label: 'How far back', min: 0, max: Math.round(TMAX * 100), value: 20, marks: ['Now', '300 years', '100,000 years', '40 million', 'The beginning'], onInput: v => { t = v / 100; dir = 0; } });
      api.button('Deeper ▾', () => { dir = dir === 1 ? 0 : 1; }); api.button('▴ Back to now', () => { dir = 0; t = 0.2; ctl.set(20); });
      stage.addEventListener('wheel', e => { e.preventDefault(); dir = 0; t = clamp(t + e.deltaY * 0.0012, 0, TMAX); ctl.set(Math.round(t * 100)); }, { passive: false });
      let py = null; stage.addEventListener('pointerdown', e => { py = e.clientY; }); stage.addEventListener('pointermove', e => { if (py == null || !e.buttons) return; t = clamp(t + (py - e.clientY) * 0.006, 0, TMAX); py = e.clientY; dir = 0; ctl.set(Math.round(t * 100)); }); stage.addEventListener('pointerup', () => { py = null; });
      return {
        frame(dt, now){
          if (!paused){ time += dt; if (time > 5 && time < 5.1 && dir === 0 && t < 0.25) dir = 1; if (dir){ t = clamp(t + dir * dt * 0.085, 0, TMAX); ctl.set(Math.round(t * 100)); if (t >= TMAX) dir = 0; } }
          const { g, w, h } = fx.fit(), cur = paintDeep(g, w, h, t, now), y = Math.pow(10, t);
          api.readout(`<span>You are</span><b class="big">${yearsText(y)}</b><span>before today · on a one-year calendar of the universe: ${calendar(y)}</span>`);
          api.caption(cur && Math.abs(Math.log10(cur[0]) - t) < 0.16 ? cur[2] : '', cur && Math.abs(Math.log10(cur[0]) - t) < 0.16 ? cur[1] : 'none');
          acc += dt; if (acc > 0.08){ acc = 0; if (snd.o) snd.o.update({ t }, S.now()); }
        },
        soundOn(){ snd.o = deepSound(); snd.o.start(S.now()); snd.o.update({ t }, S.now()); snd.tk = S.ticker((a, b) => snd.o && snd.o.tick(a, b)); }, soundOff(){ if (snd.tk) snd.tk.stop(); if (snd.o) snd.o.stop(); snd.o = snd.tk = null; }, pause(){ paused = true; }, resume(){ paused = false; }, report: () => ({ reached: +t.toFixed(1) })
      };
    } });
})();
