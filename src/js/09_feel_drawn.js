/* Experience, the two drawn scenes.
   Many voices: a crowd of clapping, singing people modeled as coupled oscillators (the Kuramoto model). One control: how much
   each person listens to the others. Past a critical value the crowd falls into step by itself.
   Scale: one continuous zoom over 41 powers of ten, from an atomic nucleus to the observable universe, with you in the middle. */
(function(){
  'use strict';
  const A = window.AWE, F = A.feel, S = A.audio, { clamp, lerp, smooth } = A, M = S.midi, rnd = S.rnd, TAU = Math.PI * 2;
  const at = (h, v, t, tc) => { if (h && Number.isFinite(v) && Number.isFinite(t)) h.gain.gain.setTargetAtTime(v, t, tc || 0.6); };   // a non-finite value would throw and stop the scene
  const sup = n => String(n).replace(/[-0-9]/g, c => ({ '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }[c]));
  const seeded = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  /* ================= Many voices ================= */
  const SIGMA = 0.9, KC = 2 * SIGMA * Math.sqrt(TAU) / Math.PI;   // spread of personal tempos (rad/s) and the coupling at which order appears
  function voicesSound(){
    let choir, high, st = { r: 0 }, simT = 0;
    return {
      start(t){ choir = S.voices([38, 45, 50, 57, 62].map(M), { t, vowel: 'o', gain: 0.00005, a: 0.02, room: 'hall', wet: 0.8 }); high = S.voices([66, 69, 74].map(M), { t, vowel: 'a', gain: 0.00005, a: 0.02, room: 'hall', wet: 0.9 }); simT = t; },
      update(s, t){ st = s; at(choir, 0.26 * s.r * s.r, t, 0.8); at(high, 0.15 * smooth(0.7, 0.95, s.r), t, 1.2); },
      clap(t, pan, g){ S.hit({ t, f: rnd(900, 2100), q: 0.8, len: 0.035, gain: g, pan, room: 'hall', wet: 0.35, dry: 0.8 }); },
      tick(a, b){ if (!st.sim) return; const beat = 0.8; while (simT < b){ for (let i = 0; i < 56; i++){ const tt = simT + (Math.random() < st.r ? rnd(-1, 1) * 0.03 : rnd(0, beat)); if (tt >= a) this.clap(tt, rnd(-1, 1), 0.06); } simT += beat; } },   // only for offline tests: stand-in for the simulated crowd
      stop(){ [choir, high].forEach(h => h && h.stop(undefined, 1.5)); }
    };
  }
  function crowd(n){ const rs = seeded(11), P = []; let row = 0;
    while (P.length < n){ const rx = 0.13 + 0.047 * row, ry = 0.05 + 0.028 * row, m = Math.round(16 + row * 7.5); for (let j = 0; j < m && P.length < n; j++){ const a = (j + (row % 2) * 0.5) / m * TAU; let u = rs() + rs() + rs() - 1.5; P.push({ x: 0.5 + rx * Math.cos(a) * 1.55, y: 0.5 + ry * Math.sin(a) * 1.5 + row * 0.006, depth: 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(a)), th: rs() * TAU, w: TAU * 1.25 + u * SIGMA * 1.63, fl: 0, pan: Math.cos(a) * 0.9 }); } row++; }
    return P; }
  function paintCrowd(g, w, h, P, r, pulse){
    g.fillStyle = '#04050c'; g.fillRect(0, 0, w, h);
    const cg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.6); cg.addColorStop(0, `rgba(255,190,120,${(0.05 + 0.22 * r * pulse).toFixed(3)})`); cg.addColorStop(1, 'rgba(255,190,120,0)'); g.fillStyle = cg; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter'; const s = Math.min(w, h * 1.5);
    for (const p of P){ const b = 0.3 + 0.7 * p.fl, rad = (1.1 + 2.6 * p.fl) * p.depth * s / 900 + 0.6; g.fillStyle = `rgba(255,${Math.round(196 + 40 * p.fl)},${Math.round(130 + 90 * p.fl)},${(b * p.depth).toFixed(3)})`; g.beginPath(); g.arc(p.x * w, p.y * h, rad, 0, TAU); g.fill();
      if (p.fl > 0.25){ g.fillStyle = `rgba(255,200,140,${(0.1 * p.fl * p.depth).toFixed(3)})`; g.beginPath(); g.arc(p.x * w, p.y * h, rad * 3.2, 0, TAU); g.fill(); } }
    g.globalCompositeOperation = 'source-over';
  }
  F.add({ id: 'voices', name: 'Many voices', line: 'A thousand people, each clapping at their own pace. Turn up how much they listen to one another.', mins: 2, sound: voicesSound,
    paintThumb(c){ const g = c.getContext('2d'), P = crowd(420); P.forEach((p, i) => { p.fl = i % 3 ? 0.15 : 1; }); paintCrowd(g, c.width, c.height, P, 0.8, 1); },
    build(stage, api){
      const fx = F.canvas(stage), P = crowd(760); let K = 0, auto = true, paused = false, r = 0, psi = 0, pulse = 0, time = 0, acc = 0, sndObj = null, rShow = 0;
      const ctl = api.range({ label: 'How much each person listens to the others', min: 0, max: 400, value: 0, marks: ['Not at all', 'A little', 'Closely'], onInput: v => { K = v / 100; auto = false; go.textContent = '▶ Let it grow'; } });
      const go = api.button('❚❚ Hold', b => { auto = !auto; if (auto && K >= 3.4) K = 0; b.textContent = auto ? '❚❚ Hold' : '▶ Let it grow'; });
      api.button('Scatter them', () => { P.forEach(p => { p.th = Math.random() * TAU; }); });
      return {
        frame(dt){
          if (!paused){ time += dt; if (auto && time > 9){ K = Math.min(3.4, K + dt * 3.4 / 85); ctl.set(Math.round(K * 100)); if (K >= 3.4){ auto = false; go.textContent = '↺ Again'; } }
            let sx = 0, sy = 0; for (const p of P){ sx += Math.cos(p.th); sy += Math.sin(p.th); } r = Math.hypot(sx, sy) / P.length; psi = Math.atan2(sy, sx);
            const now = S.on && sndObj ? S.now() : 0;
            for (let i = 0; i < P.length; i++){ const p = P[i]; p.th += (p.w + K * r * Math.sin(psi - p.th)) * dt + (Math.random() - 0.5) * 0.25 * Math.sqrt(dt); p.fl = Math.max(0, p.fl - dt * 3.2);
              if (p.th > TAU){ p.th -= TAU; p.fl = 1; if (now && i < 56) sndObj.clap(now + 0.02 + Math.random() * 0.012, p.pan, 0.06); } }
            pulse = Math.pow(0.5 + 0.5 * Math.cos(psi), 6); rShow = lerp(rShow, r, 0.08); }
          const { g, w, h } = fx.fit(); paintCrowd(g, w, h, P, rShow, pulse);
          api.readout(`<span>In step</span><b class="big">${Math.round(rShow * 100)}%</b><span>${K < KC * 0.9 ? 'Everyone keeps their own time' : K < KC * 1.25 ? 'Something is starting to form' : 'One pulse'}</span>`);
          api.caption(time < 8 ? 'Each light is a person, clapping at their own tempo.' : K > KC * 0.85 && K < KC * 1.2 ? 'Nobody is conducting. Order appears once people listen just enough.' : rShow > 0.86 ? 'Sociologists call this collective effervescence. It can fill a cathedral, or a rally.' : '', time < 8 ? 'v0' : K > KC * 0.85 && K < KC * 1.2 ? 'v1' : rShow > 0.86 ? 'v2' : 'v-');
          acc += dt; if (acc > 0.1){ acc = 0; if (sndObj) sndObj.update({ r: rShow }, S.now()); }
        },
        soundOn(){ sndObj = voicesSound(); sndObj.start(S.now()); }, soundOff(){ if (sndObj) sndObj.stop(); sndObj = null; }, pause(){ paused = true; }, resume(){ paused = false; }, report: () => ({ coupling: +K.toFixed(2), inStep: +rShow.toFixed(2) })
      };
    } });

  /* ================= Scale ================= */
  const AU = 1.496e11, LY = 9.461e15, EARTH = 1.2742e7, HOME = [33.79, -84.32];   // the globe is centered on Atlanta
  function scaleSound(){
    let sh, pad, st = { z: 0.7 }, lastZ = null;
    return { start(t){ sh = S.shepard({ gain: 0.05, pos: 0 }); pad = S.pad([38, 45].map(M), { t, gain: 0.05, a: 3, cutoff: 900, room: 'cathedral', wet: 0.8 }); },
      update(s, t){ st = s; sh.set(-s.z / 2.6); const zi = Math.floor(s.z); if (lastZ != null && zi !== lastZ) S.bell(M([62, 64, 66, 69, 71][((zi % 5) + 5) % 5] + 12), { t, gain: 0.022, len: 4, wet: 0.9 }); lastZ = zi; },
      tick(){}, stop(){ [sh, pad].forEach(h => h && h.stop(undefined, 1.2)); } };
  }
  /* pre-computed point clouds */
  const rs = seeded(7), gauss = () => rs() + rs() + rs() + rs() - 2;
  const GAL = (() => { const p = []; for (let i = 0; i < 2600; i++){ const arm = i % 2, t = Math.pow(rs(), 0.7) * 4.2, rad = 0.07 * Math.exp(0.42 * t), a = t + arm * Math.PI + gauss() * 0.22; if (rad < 1.05) p.push([rad * Math.cos(a) + gauss() * 0.02, rad * Math.sin(a) + gauss() * 0.02, 0.4 + rs() * 0.6]); } for (let i = 0; i < 700; i++){ const rr = Math.abs(gauss()) * 0.13, a = rs() * TAU; p.push([rr * Math.cos(a) * 1.6, rr * Math.sin(a) * 0.7, 1]); } return p; })();
  const WEB = (() => { const nodes = Array.from({ length: 46 }, () => [gauss() * 0.42, gauss() * 0.42]), p = []; for (let i = 0; i < nodes.length; i++){ const a = nodes[i]; const near = nodes.map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1]), j]).sort((x, y) => x[0] - y[0]).slice(1, 4); for (const [, j] of near){ const b = nodes[j]; for (let k = 0; k < 46; k++){ const t = rs(); p.push([lerp(a[0], b[0], t) + gauss() * 0.012, lerp(a[1], b[1], t) + gauss() * 0.012]); } } for (let k = 0; k < 30; k++) p.push([a[0] + gauss() * 0.02, a[1] + gauss() * 0.02]); } return p; })();
  const STARS = Array.from({ length: 150 }, () => { const rr = Math.sqrt(rs()), a = rs() * TAU; return [rr * Math.cos(a), rr * Math.sin(a), rs()]; });
  const NEAR = [['Alpha Centauri', 4.37, 2.2], ['Barnard’s Star', 5.96, 0.6], ['Sirius', 8.6, 4.1], ['Procyon', 11.46, 5.3], ['Epsilon Eridani', 10.5, 3.2], ['Tau Ceti', 11.9, 1.4]];
  const blob = (g, R, seed, wob) => { const q = seeded(seed), n = 26, ph = [q() * 6, q() * 6, q() * 6]; g.beginPath(); for (let i = 0; i <= n; i++){ const a = i / n * TAU, rr = R * (1 + wob * (Math.sin(a * 2 + ph[0]) * 0.5 + Math.sin(a * 3 + ph[1]) * 0.3 + Math.sin(a * 5 + ph[2]) * 0.2)); if (i) g.lineTo(rr * Math.cos(a), rr * Math.sin(a)); else g.moveTo(rr * Math.cos(a), rr * Math.sin(a)); } g.closePath(); };
  const ring = (g, R, col, lw, dash) => { g.strokeStyle = col; g.lineWidth = lw || 1; if (dash) g.setLineDash(dash); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); if (dash) g.setLineDash([]); };
  const dot = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, Math.max(0.9, r), 0, TAU); g.fill(); };
  function globe(g, R){
    const gr = g.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.1, 0, 0, R); gr.addColorStop(0, '#2f6fb3'); gr.addColorStop(0.7, '#17406f'); gr.addColorStop(1, '#0a1c38'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
    if (R > 5 && A.world){ const la0 = HOME[0] * Math.PI / 180, lo0 = HOME[1] * Math.PI / 180, s0 = Math.sin(la0), c0 = Math.cos(la0); g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); g.fillStyle = '#4f8a5b'; g.strokeStyle = 'rgba(210,235,210,0.45)'; g.lineWidth = 0.6;
      for (const poly of A.world){ g.beginPath(); let pen = false, any = false; for (let i = 0; i < poly.length; i += 2){ const lo = poly[i] * Math.PI / 180 - lo0, la = poly[i + 1] * Math.PI / 180, cl = Math.cos(la), cosc = s0 * Math.sin(la) + c0 * cl * Math.cos(lo); let x = cl * Math.sin(lo), y = -(c0 * Math.sin(la) - s0 * cl * Math.cos(lo)); if (cosc < 0){ const m = Math.hypot(x, y) || 1; x /= m; y /= m; } else any = true; if (pen) g.lineTo(x * R, y * R); else { g.moveTo(x * R, y * R); pen = true; } } if (any){ g.closePath(); g.fill(); if (R > 60) g.stroke(); } }
      g.restore(); }
    const sh = g.createRadialGradient(R * 0.5, R * 0.45, R * 0.2, R * 0.2, R * 0.2, R * 1.5); sh.addColorStop(0, 'rgba(0,0,10,0.55)'); sh.addColorStop(0.6, 'rgba(0,0,10,0)'); g.fillStyle = sh; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(120,190,255,0.6)'; g.lineWidth = Math.max(1, R * 0.012); g.beginPath(); g.arc(0, 0, R * 1.008, 0, TAU); g.stroke();
  }
  /* The ladder. s: diameter in meters. cx: where its center is, in meters to the left of you (the Sun is 1 AU away, the middle of the
     galaxy 26,000 light-years). draw(g, R): R is its radius in pixels; the origin is its center. */
  const UP = [
    { s: 0.5, name: 'You', note: 'seen from above, standing on a summit', draw(g, R){ g.fillStyle = '#e9e2d2'; g.beginPath(); g.ellipse(0, 0, R, R * 0.42, 0, 0, TAU); g.fill(); dot(g, 0, 0, R * 0.36, '#3a2f2a'); } },
    { s: 60, name: 'The summit', note: '60 meters of rock', draw(g, R){ g.fillStyle = '#3c3a3f'; blob(g, R, 3, 0.16); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.14)'; for (const k of [0.75, 0.5, 0.28]){ blob(g, R * k, 3, 0.16); g.stroke(); } } },
    { s: 9000, name: 'The mountain', note: '9 kilometers across at its base', draw(g, R){ g.strokeStyle = 'rgba(190,210,190,0.3)'; g.lineWidth = 1; for (let k = 1; k >= 0.12; k -= 0.11){ blob(g, R * k, 5, 0.22 * k + 0.05); g.stroke(); } } },
    { s: 3.9e5, name: 'Everything you can see', note: 'the horizon from 3,000 meters is 195 kilometers away', draw(g, R){ g.fillStyle = 'rgba(255,214,150,0.07)'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); ring(g, R, 'rgba(255,214,150,0.8)', 1.2, [6, 5]); } },
    { s: EARTH, name: 'The Earth', note: '12,742 kilometers across; you are at the center of this view, in Georgia', draw: globe, keep: 1 },
    { s: 7.688e8, name: 'The Moon’s orbit', note: '384,400 kilometers away: three days by spacecraft', draw(g, R){ ring(g, R, 'rgba(200,205,220,0.45)', 1); dot(g, R * Math.cos(-0.6), R * Math.sin(-0.6), R * 0.0045, '#cfd2da'); } },
    { s: 2 * AU, cx: AU, name: 'The Earth’s orbit', note: 'the Sun is 150 million kilometers away: 8 minutes for light', draw(g, R){ for (const a of [0.387, 0.723, 1, 1.524]) ring(g, R * a, a === 1 ? 'rgba(120,190,255,0.75)' : 'rgba(200,205,220,0.3)', 1); dot(g, 0, 0, Math.max(2.2, R * 0.0047), '#ffe9a8'); } },
    { s: 60.1 * AU, cx: AU, name: 'The planets', note: 'Neptune’s orbit is 9 billion kilometers across', draw(g, R){ for (const a of [5.203, 9.537, 19.19, 30.07]) ring(g, R * a / 30.07, 'rgba(200,205,220,0.34)', 1); g.fillStyle = 'rgba(180,200,230,0.35)'; for (let i = 0; i < 260; i++){ const a = STARS[i % 150][2] * TAU + i, rr = R * (1.02 + 0.6 * STARS[(i * 7) % 150][2]); g.fillRect(rr * Math.cos(a), rr * Math.sin(a), 1, 1); } dot(g, 0, 0, 2, '#ffe9a8'); } },
    { s: 346 * AU, cx: AU, name: 'Voyager 1', note: 'launched in 1977; in November 2026 it reached one light-day from Earth, the farthest thing people have made', draw(g, R){ ring(g, R * 120 / 173, 'rgba(160,140,255,0.3)', 1, [3, 6]); const a = -2.1; g.strokeStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(R * Math.cos(a), R * Math.sin(a)); g.stroke(); dot(g, R * Math.cos(a), R * Math.sin(a), 2.2, '#fff'); } },
    { s: 3.2 * LY, name: 'The Oort cloud', note: 'a shell of comets held by the Sun, about three light-years across', draw(g, R){ g.fillStyle = 'rgba(190,205,235,0.35)'; for (let i = 0; i < 520; i++){ const s = STARS[i % 150], a = s[2] * TAU + i * 0.7, rr = R * (0.35 + 0.65 * Math.sqrt(STARS[(i * 13) % 150][2])); g.fillRect(rr * Math.cos(a), rr * Math.sin(a), 1, 1); } dot(g, 0, 0, 1.6, '#ffe9a8'); } },
    { s: 26 * LY, name: 'The nearest stars', note: 'the closest is 4.2 light-years away', draw(g, R){ g.font = '500 11px Inter, sans-serif'; g.textAlign = 'left'; for (const [n, d, a] of NEAR){ const x = R * d / 13 * Math.cos(a), y = R * d / 13 * Math.sin(a); dot(g, x, y, 2, '#fff7e0'); if (R > 90){ g.fillStyle = 'rgba(230,235,250,0.75)'; g.fillText(n + ' · ' + d + ' ly', x + 6, y + 4); } } dot(g, 0, 0, 2.2, '#ffe9a8'); } },
    { s: 1.05e5 * LY, cx: 2.6e4 * LY, name: 'The Milky Way', note: '100,000 light-years across, a few hundred billion stars; the Sun is one of them', draw(g, R){ g.globalCompositeOperation = 'lighter'; for (const p of GAL){ g.fillStyle = `rgba(${p[2] === 1 ? '255,225,180' : '190,205,255'},${(0.5 * p[2]).toFixed(2)})`; g.fillRect(p[0] * R, p[1] * R, R > 300 ? 1.6 : 1, R > 300 ? 1.6 : 1); } g.globalCompositeOperation = 'source-over'; } },
    { s: 6e6 * LY, name: 'The Local Group', note: 'the Andromeda galaxy is 2.5 million light-years away', draw(g, R){ const gal = (x, y, r, n) => { g.fillStyle = 'rgba(205,215,255,0.8)'; g.beginPath(); g.ellipse(x, y, Math.max(1.6, r), Math.max(1, r * 0.45), 0.6, 0, TAU); g.fill(); if (R > 120){ g.fillStyle = 'rgba(230,235,250,0.7)'; g.font = '500 11px Inter, sans-serif'; g.fillText(n, x + r + 5, y + 4); } }; gal(0, 0, R * 0.0175, 'Milky Way'); gal(R * 0.72, -R * 0.4, R * 0.037, 'Andromeda'); gal(R * 0.8, -R * 0.12, R * 0.01, 'Triangulum'); for (let i = 0; i < 26; i++){ const s = STARS[i]; dot(g, s[0] * R * 0.9, s[1] * R * 0.9, 0.9, 'rgba(200,210,255,0.5)'); } } },
    { s: 5.2e8 * LY, name: 'Laniakea', note: 'our supercluster: about 100,000 galaxies in 520 million light-years', draw(g, R){ g.fillStyle = 'rgba(205,215,255,0.5)'; for (const p of WEB){ const x = p[0] * R * 1.1, y = p[1] * R * 1.1; if (x * x + y * y < R * R) g.fillRect(x, y, 1.2, 1.2); } } },
    { s: 9.3e10 * LY, name: 'The observable universe', note: '93 billion light-years across; light from farther away has not had time to reach us', draw(g, R){ g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); g.fillStyle = 'rgba(190,200,255,0.55)'; const k = R / 0.9; for (let rep = 0; rep < 4; rep++) for (const p of WEB){ const x = (p[0] * (rep % 2 ? -1 : 1) + (rep > 1 ? 0.5 : -0.3)) * k, y = (p[1] * (rep === 1 || rep === 2 ? -1 : 1) + (rep % 2 ? 0.4 : -0.35)) * k; g.fillRect(x, y, 1, 1); } g.restore(); const e = g.createRadialGradient(0, 0, R * 0.8, 0, 0, R); e.addColorStop(0, 'rgba(255,170,120,0)'); e.addColorStop(1, 'rgba(255,170,120,0.28)'); g.fillStyle = e; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); ring(g, R, 'rgba(255,190,150,0.8)', 1.4); } }
  ];
  const DOWN = [
    { s: 0.024, name: 'Your eye', note: '24 millimeters across', draw(g, R){ dot(g, 0, 0, R, '#e8e4dc'); dot(g, 0, 0, R * 0.5, '#5a7d6a'); dot(g, 0, 0, R * 0.2, '#0a0a10'); } },
    { s: 6e-4, name: 'One nerve cell', note: 'its branches span about half a millimeter', draw(g, R){ const q = seeded(21); g.strokeStyle = 'rgba(255,215,160,0.75)'; g.lineCap = 'round'; const br = (x, y, a, len, d) => { if (d > 4 || len < 2) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; g.lineWidth = Math.max(0.6, (5 - d) * R / 260); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); br(x2, y2, a + 0.35 + q() * 0.4, len * 0.68, d + 1); br(x2, y2, a - 0.35 - q() * 0.4, len * 0.68, d + 1); }; for (let i = 0; i < 6; i++) br(0, 0, i / 6 * TAU + q(), R * 0.36, 0); dot(g, 0, 0, R * 0.035, '#ffd9a0'); } },
    { s: 2e-5, name: 'The cell body', note: '20 micrometers: a fifth of the width of a hair', draw(g, R){ g.fillStyle = 'rgba(255,205,150,0.25)'; blob(g, R, 9, 0.08); g.fill(); g.strokeStyle = 'rgba(255,215,160,0.9)'; g.lineWidth = 1.4; g.stroke(); dot(g, R * 0.1, 0, R * 0.38, 'rgba(150,120,200,0.5)'); } },
    { s: 1e-6, name: 'A synapse', note: 'one micrometer: where one cell passes a signal to the next', draw(g, R){ g.fillStyle = 'rgba(255,205,150,0.22)'; g.strokeStyle = 'rgba(255,215,160,0.9)'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(0, -R * 0.52, R * 0.8, R * 0.46, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(150,200,255,0.2)'; g.strokeStyle = 'rgba(150,200,255,0.9)'; g.beginPath(); g.ellipse(0, R * 0.56, R * 0.7, R * 0.42, 0, 0, TAU); g.fill(); g.stroke(); for (let i = 0; i < 14; i++){ const s = STARS[i]; g.strokeStyle = 'rgba(255,230,190,0.9)'; g.beginPath(); g.arc(s[0] * R * 0.55, -R * 0.52 + s[1] * R * 0.26, Math.max(1, R * 0.04), 0, TAU); g.stroke(); } } },
    { s: 4e-8, name: 'A vesicle', note: '40 nanometers: a packet of a few thousand transmitter molecules', draw(g, R){ ring(g, R, 'rgba(255,230,190,0.9)', Math.max(1.5, R * 0.08)); for (let i = 0; i < 60; i++){ const s = STARS[i]; dot(g, s[0] * R * 0.82, s[1] * R * 0.82, Math.max(1, R * 0.018), '#ff9fc0'); } } },
    { s: 8e-9, name: 'A receptor', note: '8 nanometers: a protein of seven coils that crosses the cell membrane', draw(g, R){ for (let i = 0; i < 7; i++){ const a = i / 6 * TAU, x = i === 6 ? 0 : R * 0.56 * Math.cos(a), y = i === 6 ? 0 : R * 0.56 * Math.sin(a); dot(g, x, y, R * 0.24, 'rgba(120,200,190,0.55)'); g.strokeStyle = 'rgba(160,235,225,0.9)'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, R * 0.24, 0, TAU); g.stroke(); } } },
    { s: 8e-10, name: 'Dopamine', note: 'a molecule of 22 atoms, less than a nanometer long', draw(g, R){ g.strokeStyle = '#ff9fc0'; g.lineWidth = Math.max(1.5, R * 0.05); g.lineJoin = 'round'; const h = R * 0.42; g.beginPath(); for (let i = 0; i <= 6; i++){ const a = i / 6 * TAU + Math.PI / 6, x = -R * 0.35 + h * Math.cos(a), y = h * Math.sin(a); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); g.beginPath(); g.moveTo(-R * 0.35 + h * Math.cos(Math.PI / 6 * -1), h * Math.sin(-Math.PI / 6)); g.lineTo(R * 0.36, -h * 0.9); g.lineTo(R * 0.66, -h * 0.35); g.lineTo(R * 0.96, -h * 0.9); g.stroke(); } },
    { s: 1.5e-10, name: 'A carbon atom', note: 'a cloud of six electrons; nearly all of it is empty', draw(g, R){ const e = g.createRadialGradient(0, 0, 0, 0, 0, R); e.addColorStop(0, 'rgba(160,190,255,0.5)'); e.addColorStop(0.6, 'rgba(160,190,255,0.16)'); e.addColorStop(1, 'rgba(160,190,255,0)'); g.fillStyle = e; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); } },
    { s: 5e-15, name: 'The nucleus', note: '30,000 times smaller than its atom: a grain of sand in the middle of a cathedral', draw(g, R){ for (let i = 0; i < 12; i++){ const s = STARS[i + 40]; dot(g, s[0] * R * 0.6, s[1] * R * 0.6, R * 0.3, i % 2 ? '#ff8a7a' : '#9fb8ff'); } } }
  ];
  const LAD = UP.concat(DOWN), ZMIN = -15.3, ZMAX = 27.3;
  const nice = m => { const U = [[LY * 1e9, 'billion light-years'], [LY * 1e6, 'million light-years'], [LY, 'light-years'], [AU, 'times the Earth–Sun distance'], [1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'micrometers'], [1e-9, 'nanometers'], [1e-12, 'picometers'], [1e-15, 'femtometers']]; for (const [u, n] of U) if (m >= u * 0.999){ if (u === LY && m > 9e3 * LY) return Math.round(m / LY / 1000).toLocaleString('en-US') + ',000 light-years'; if (u === AU && m < 3 * AU) continue; if (u === 1e3 && m > 2e11) continue; const v = m / u; return (v >= 100 ? Math.round(v).toLocaleString('en-US') : v >= 10 ? v.toFixed(0) : v.toFixed(1).replace(/\.0$/, '')) + ' ' + n; } return m.toExponential(1) + ' m'; };
  function paintScale(g, w, h, z, t){
    g.fillStyle = '#03040b'; g.fillRect(0, 0, w, h); const k = Math.min(w, h * 1.6) / Math.pow(10, z), cx = w / 2, cy = h / 2, big = Math.max(w, h);
    if (z > 5){ g.fillStyle = 'rgba(220,228,255,0.5)'; for (let i = 0; i < 90; i++){ const s = STARS[i], tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.4 + i)); g.globalAlpha = 0.35 * tw * smooth(5, 8, z); g.fillRect((s[0] * 0.5 + 0.5) * w, (s[1] * 0.5 + 0.5) * h, 1.2, 1.2); } g.globalAlpha = 1; }
    let cur = null, best = 9;
    for (const L of LAD){ const R = L.s * k / 2; if (R < 0.35 || R > big * 30) continue; const a = smooth(big * 9, big * 1.6, R) * (L.keep ? smooth(0.4, 1.6, R) : smooth(0.6, 5, R)); if (a <= 0.004) continue;
      g.save(); g.translate(cx - (L.cx || 0) * k, cy); g.globalAlpha = a; try { L.draw(g, R, t); } finally { g.restore(); }
      const d = Math.abs(Math.log10(R / (Math.min(w, h) * 0.3))); if (d < best){ best = d; cur = L; } }
    g.globalAlpha = 1; const you = smooth(0.2, 2.5, z); if (you > 0){ g.strokeStyle = `rgba(255,233,196,${(0.9 * you).toFixed(2)})`; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, 7 + 2 * Math.sin(t * 2), 0, TAU); g.stroke(); dot(g, cx, cy, 1.6, `rgba(255,233,196,${you.toFixed(2)})`); }
    return cur;
  }
  F.add({ id: 'scale', name: 'Scale', line: 'From the nucleus of one atom to the edge of what can be seen, 41 powers of ten, with you in the middle.', mins: 4, sound: scaleSound,
    paintThumb(c){ paintScale(c.getContext('2d'), c.width, c.height, 21.3, 0); },
    build(stage, api){
      const fx = F.canvas(stage); let z = 0.7, dir = 0, paused = false, acc = 0, time = 0; const snd = { o: null };
      const ctl = api.range({ label: 'Zoom', min: Math.round(ZMIN * 100), max: Math.round(ZMAX * 100), value: 70, marks: ['Nucleus', 'Molecule', 'Cell', 'You', 'Earth', 'Sun', 'Galaxy', 'Universe'], onInput: v => { z = v / 100; dir = 0; } });
      api.button('◂◂ Inward', () => { dir = dir === -1 ? 0 : -1; }); api.button('Outward ▸▸', () => { dir = dir === 1 ? 0 : 1; }); api.button('Back to you', () => { dir = 0; z = 0.7; ctl.set(70); });
      stage.addEventListener('wheel', e => { e.preventDefault(); dir = 0; z = clamp(z + e.deltaY * 0.0016, ZMIN, ZMAX); ctl.set(Math.round(z * 100)); }, { passive: false });
      let py = null; stage.addEventListener('pointerdown', e => { py = e.clientY; }); stage.addEventListener('pointermove', e => { if (py == null || !e.buttons) return; z = clamp(z + (py - e.clientY) * 0.012, ZMIN, ZMAX); py = e.clientY; dir = 0; ctl.set(Math.round(z * 100)); }); stage.addEventListener('pointerup', () => { py = null; });
      return {
        frame(dt, t){
          if (!paused){ time += dt; if (time > 5 && time < 5.1 && dir === 0 && Math.abs(z - 0.7) < 0.01) dir = 1; if (dir){ z = clamp(z + dir * dt * 0.33, ZMIN, ZMAX); ctl.set(Math.round(z * 100)); if (z >= ZMAX || z <= ZMIN) dir = 0; } }
          const { g, w, h } = fx.fit(), cur = paintScale(g, w, h, z, t), width = Math.pow(10, z);
          api.readout(`<span>This view is</span><b class="big">10<sup>${String(Math.round(z)).replace('-', '−')}</sup> m</b><span>${nice(width)} wide</span>`);
          api.caption(cur ? cur.name + ': ' + cur.note + '.' : '', cur ? cur.name : 'none');
          acc += dt; if (acc > 0.08){ acc = 0; if (snd.o) snd.o.update({ z }, S.now()); }
        },
        soundOn(){ snd.o = scaleSound(); snd.o.start(S.now()); snd.o.update({ z }, S.now()); }, soundOff(){ if (snd.o) snd.o.stop(); snd.o = null; }, pause(){ paused = true; }, resume(){ paused = false; }, report: () => ({ zoom: +z.toFixed(1) })
      };
    } });
})();
