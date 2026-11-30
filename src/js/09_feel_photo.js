/* Experience, the four photographic scenes: Dawn, The nave, The storm, Orbit. Each is a short series of generated pictures of one
   place that dissolve into one another under one control, with live effects on top and sound that follows the same control.
   Every scene has a sound factory -> { start(t), update(state, t), tick(t0, t1), stop() } so that tests can render it offline. */
(function(){
  'use strict';
  const A = window.AWE, F = A.feel, S = A.audio, { clamp, lerp, smooth } = A, M = S.midi, rnd = S.rnd;
  const at = (h, v, t, tc) => { if (h && Number.isFinite(v) && Number.isFinite(t)) h.gain.gain.setTargetAtTime(v, t, tc || 0.6); };   // a non-finite value would throw and stop the scene
  const many = (rate, dt) => { let n = Math.floor(rate * dt); if (Math.random() < rate * dt - n) n++; return n; };
  const live = make => { let snd = null, tk = null; return { on(){ snd = make(); snd.start(S.now()); tk = S.ticker((a, b) => snd.tick(a, b)); }, off(){ if (tk) tk.stop(); if (snd) snd.stop(); snd = tk = null; }, set(s){ if (snd) snd.update(s, S.now()); } }; };
  const fmt = (v, d) => v.toLocaleString('en-US', { maximumFractionDigits: d == null ? 0 : d, minimumFractionDigits: d == null ? 0 : d });

  /* ================= Dawn ================= */
  const LUX = [[-20, -3.1], [-18, -3.05], [-15, -2.6], [-12, -2.1], [-9, -0.9], [-6, 0.53], [-3, 1.6], [0, 2.6], [3, 3.3], [6, 3.75], [9, 3.98], [12, 4.11]];   // log10 of typical clear-sky illuminance by sun elevation
  const luxAt = e => { e = clamp(e, -20, 12); for (let i = 1; i < LUX.length; i++) if (e <= LUX[i][0]) return Math.pow(10, lerp(LUX[i - 1][1], LUX[i][1], (e - LUX[i - 1][0]) / (LUX[i][0] - LUX[i - 1][0]))); return 12900; };
  A.luxAt = luxAt;
  function dawnSound(){
    const D2 = 73.42, H = [[1, -99, 0.03], [2, -99, 0.05], [3, -16, 0.06], [4, -12, 0.058], [5, -8.5, 0.05], [6, -6, 0.046], [8, -4, 0.038], [9, -2.5, 0.032], [10, -1.2, 0.028], [12, 0, 0.024]];
    let wind, parts = [], bloomed = false, st = { elev: -20 }, lastE = -20;
    const bloom = t => { S.voices([50, 57, 62, 66, 69, 76].map(M), { t, vowel: 'a', gain: 0.085, a: 5, dur: 12, r: 9, room: 'hall', wet: 0.85, dry: 0.4 }); S.bell(M(86), { t: t + 0.4, gain: 0.018, len: 7, wet: 0.9 }); S.tone(D2, { t, a: 3, dur: 6, r: 6, gain: 0.04 }); };
    return {
      start(t){ wind = S.noise({ t, f: 380, q: 0.5, gain: 0.02, a: 2, room: 'open', wet: 0.3 }); parts = H.map(([n]) => S.pad([D2 * n], { t, wave: 'sine', gain: 0.00005, a: 0.02, room: 'hall', wet: 0.7, dry: 0.5 })); },
      update(s, t){ st = s; const e = s.elev;
        H.forEach(([n, th, g], i) => at(parts[i], 1.35 * g * (th < -90 ? 1 : smooth(th, th + 3.5, e)) * (1 - 0.4 * smooth(2, 9, e)), t, 1.3));   // the overtones of one low note enter one by one as the sun climbs
        at(wind, 0.05 + 0.035 * smooth(-12, 2, e), t, 2); wind.filter.frequency.setTargetAtTime(330 + 240 * (0.5 + 0.5 * Math.sin(t * 0.21)), t, 1.5);
        if (!bloomed && lastE < -0.7 && e >= -0.7){ bloomed = true; bloom(t); } if (e < -4) bloomed = false; lastE = e; },
      tick(t0, t1){ const e = st.elev, dt = t1 - t0, night = 1 - smooth(-15, -7, e);
        for (let i = many(night * 0.45, dt); i > 0; i--) S.tone(M([86, 88, 90, 93, 95, 98][Math.floor(rnd(0, 6))]), { t: rnd(t0, t1), a: 0.004, dur: 0.004, r: 2.4, gain: 0.03, room: 'hall', wet: 1, dry: 0.3, pan: rnd(-1, 1) });
        for (let i = many(3 * smooth(-9.5, -1.5, e) * (1 - 0.35 * smooth(3, 10, e)), dt); i > 0; i--) S.bird(rnd(t0, t1), { gain: rnd(0.04, 0.13) });   // birds begin in twilight, before the sun
      },
      stop(){ [wind].concat(parts).forEach(h => h && h.stop(undefined, 1.2)); }
    };
  }
  F.add({ id: 'dawn', name: 'Dawn', line: 'From the Milky Way to first light, on a summit above a sea of clouds.', mins: 3, thumb: 'dawn_d', sound: dawnSound,
    build(stage, api){
      const L = F.layers(stage, ['dawn_a', 'dawn_b', 'dawn_c', 'dawn_d', 'dawn_e']), ELEV = [-20, -9, -3, -0.3, 10], fx = F.canvas(stage), snd = live(dawnSound);
      const stars = Array.from({ length: 80 }, () => [Math.random(), Math.random() * 0.47, Math.random() * 6.28, 0.5 + Math.random() * 1.8, 0.5 + Math.random()]);
      let p = 0, auto = true, paused = false, meteor = null, nextMeteor = 6, acc = 0;
      const ctl = api.range({ label: 'Time', min: 0, max: 1000, value: 0, marks: ['Night', 'First light', 'Twilight', 'Sunrise', 'Morning'], onInput: v => { p = v / 1000; auto = false; play.textContent = '▶ Let it rise'; } });
      const play = api.button('❚❚ Hold', b => { auto = !auto; if (auto && p >= 0.999) p = 0; b.textContent = auto ? '❚❚ Hold' : '▶ Let it rise'; });
      const elevAt = () => { const x = p * 4, k = Math.min(3, Math.floor(x)); return lerp(ELEV[k], ELEV[k + 1], x - k); };
      const CAP = [[-21, -15, 'Start in the dark. Give your eyes a minute.'], [-15, -10.5, 'More than a third of humanity can no longer see the Milky Way from home.'], [-10.5, -6.5, 'The first light arrives long before the sun: it is scattered to you around the curve of the Earth.'],
        [-6.5, -2.2, 'Birds start before sunrise. So do cells in your retina that only measure brightness, for your body’s clock.'], [-2.2, 0.4, ''], [0.4, 4, 'The horizon is about 195 kilometers away. You are 1.7 meters tall.'], [4, 8, 'It happens every day.'], [8, 11, '']];
      return {
        frame(dt, t){
          if (auto && !paused){ const e0 = elevAt(); p = Math.min(1, p + dt / 170 * (e0 > -2.5 && e0 < 1.2 ? 0.5 : 1)); ctl.set(Math.round(p * 1000)); if (p >= 1){ auto = false; play.textContent = '↺ Again'; } }
          L.set(p * 4); const e = elevAt(), z = 1.03 + 0.05 * p;
          L.imgs.forEach(im => { im.style.transform = `scale(${z.toFixed(4)}) translate(${(Math.sin(t * 0.045) * 0.25).toFixed(3)}%, ${(-p * 0.7).toFixed(3)}%)`; });
          const { g, w, h } = fx.fit(), night = 1 - smooth(-14, -8, e); g.clearRect(0, 0, w, h);
          if (night > 0.01){ g.globalCompositeOperation = 'lighter';
            for (const s of stars){ const a = night * (0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * s[3] + s[2]), 2)) * 0.8; g.fillStyle = `rgba(235,240,255,${a.toFixed(3)})`; g.beginPath(); g.arc(s[0] * w, s[1] * h, s[4], 0, 6.283); g.fill(); }
            nextMeteor -= dt; if (nextMeteor < 0 && !meteor){ meteor = { x: rnd(0.1, 0.8) * w, y: rnd(0.04, 0.25) * h, a: rnd(0.3, 0.9), t: 0 }; nextMeteor = rnd(11, 24); }
            if (meteor){ meteor.t += dt; const k = meteor.t / 0.7, len = 150 * Math.sin(Math.min(1, k) * Math.PI), dx = Math.cos(meteor.a), dy = Math.sin(meteor.a), hx = meteor.x + dx * k * 240, hy = meteor.y + dy * k * 240, gr = g.createLinearGradient(hx, hy, hx - dx * len, hy - dy * len); gr.addColorStop(0, `rgba(255,255,255,${(0.9 * night).toFixed(2)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = gr; g.lineWidth = 1.6; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx - dx * len, hy - dy * len); g.stroke(); if (k >= 1) meteor = null; }
            g.globalCompositeOperation = 'source-over'; }
          const mins = (e + 0.83) / 12.47 * 60, lux = luxAt(e), phase = e < -18 ? 'Night' : e < -12 ? 'Astronomical twilight' : e < -6 ? 'Nautical twilight' : e < -0.83 ? 'Civil twilight' : e < 1.5 ? 'Sunrise' : 'Morning';
          api.readout(`<b>${phase}</b><span>${Math.abs(mins) < 1 ? 'Sunrise' : Math.round(Math.abs(mins)) + ' min ' + (mins < 0 ? 'before' : 'after') + ' sunrise'} · sun ${e < 0 ? '−' : '+'}${Math.abs(e).toFixed(1)}°</span><span>Light on the ground: ${lux < 0.01 ? lux.toFixed(4) : lux < 10 ? lux.toFixed(2) : fmt(lux)} lux</span>`);
          const c = CAP.find(x => e >= x[0] && e < x[1]); api.caption(c && c[2], c ? c[0] : 'x');
          acc += dt; if (acc > 0.1){ acc = 0; snd.set({ elev: e }); }
        },
        soundOn(){ snd.on(); snd.set({ elev: elevAt() }); }, soundOff(){ snd.off(); }, pause(){ paused = true; }, resume(){ paused = false; }, report: () => ({ reached: +p.toFixed(2) })
      };
    } });

  /* ================= The nave ================= */
  const CH = [ { n: [38, 45, 50, 53, 57, 62], v: [62, 65, 69], len: 5 }, { n: [34, 41, 46, 50, 53, 58], v: [62, 65, 70], len: 5 }, { n: [41, 48, 53, 57, 60, 65], v: [60, 65, 69], len: 5 }, { n: [36, 43, 48, 52, 55, 60], v: [60, 64, 67], len: 5 },
    { n: [43, 50, 55, 58, 62], v: [58, 62, 67], len: 5 }, { n: [45, 52, 57, 62, 64], v: [57, 62, 69], len: 4 }, { n: [45, 52, 57, 61, 64], v: [57, 61, 69], len: 4 }, { n: [38, 45, 50, 54, 57, 62, 66], v: [62, 66, 69, 74], len: 10 } ];   // D minor, turning to D major at the end
  function naveSound(){
    let hush, air, st = { x: 0, moving: false }, nextStep = 0, nextBell = 0, chordAt = null, ci = 0;
    return {
      start(t){ air = S.noise({ t, f: 900, q: 0.3, type: 'lowpass', gain: 0.02, a: 1.5, room: 'open', wet: 0.2 }); hush = S.noise({ t, f: 170, q: 0.4, type: 'lowpass', gain: 0.00005, a: 0.02, room: 'cathedral', wet: 1, dry: 0.3 }); nextStep = t + 0.4; nextBell = t + 1.2; },
      update(s, t){ st = s; at(air, 0.03 * (1 - smooth(0.6, 1.1, s.x)), t, 0.5); at(hush, 0.05 * smooth(1.3, 2, s.x), t, 0.8); },
      tick(a, b){ const x = st.x;
        while (nextBell < b){ if (nextBell >= a && x < 0.9) S.bell(M(55), { t: nextBell, gain: 0.06 * (1 - smooth(0.4, 0.9, x)), len: 8, room: 'open', wet: 0.5 }); nextBell += 5.4; }
        for (let i = many(0.5 * (1 - smooth(0.3, 0.8, x)), b - a); i > 0; i--) S.bird(rnd(a, b), { gain: rnd(0.02, 0.05) });
        while (nextStep < b){ if (nextStep >= a && st.moving){ const inside = smooth(1.35, 1.9, x); S.step(nextStep, { gain: 0.55, room: x < 0.75 ? 'open' : inside > 0.5 ? 'cathedral' : 'small', wet: x < 0.75 ? 0.15 : inside > 0.5 ? 0.9 : 0.3, dry: 0.8, pan: rnd(-0.15, 0.15) }); } nextStep += 0.57 + rnd(-0.03, 0.03); }
        if (x > 1.45){ if (chordAt == null || chordAt < a - 1) chordAt = a + 0.1;
          while (chordAt < b){ const c = CH[ci % CH.length]; S.organ(c.n.map(M), { t: chordAt, dur: c.len, a: 0.6, r: 1.4, gain: 0.04 + 0.05 * smooth(1.5, 2.6, x) });
            if (x > 2.25) S.voices(c.v.map(M), { t: chordAt, dur: c.len, a: 1.6, r: 2.4, gain: 0.075 * smooth(2.25, 2.9, x), vowel: ci % 2 ? 'o' : 'a' });
            chordAt += c.len; ci++; } }
        else chordAt = null;
      },
      stop(){ [air, hush].forEach(h => h && h.stop(undefined, 1)); }
    };
  }
  const roomAt = x => x < 0.75 ? ['open', 0.15] : x < 1.4 ? ['small', 0.35] : ['cathedral', 0.9];
  F.add({ id: 'nave', name: 'The nave', line: 'Across the square, through a low dark door, into forty meters of light.', mins: 2, thumb: 'nave_b', sound: naveSound,
    build(stage, api){
      const L = F.layers(stage, ['nave_0', 'nave_a', 'nave_b', 'nave_c']), fx = F.canvas(stage), snd = live(naveSound), ORG = ['50% 88%', '50% 46%', '50% 30%', '50% 50%'];
      const motes = Array.from({ length: 90 }, () => [Math.random(), Math.random(), Math.random() * 6.28, 0.4 + Math.random() * 1.3]);
      let p = 0, auto = true, paused = false, hold = 3.5, lastX = 0, moving = false, acc = 0;
      const ctl = api.range({ label: 'Walk', min: 0, max: 1000, value: 0, marks: ['The square', 'The door', 'The nave', 'Look up'], onInput: v => { p = v / 1000; auto = false; walk.textContent = '▶ Walk in'; } });
      const walk = api.button('❚❚ Stop', b => { auto = !auto; if (auto && p >= 0.999){ p = 0; hold = 2; } b.textContent = auto ? '❚❚ Stop' : '▶ Walk in'; });
      api.button('👏 Clap', () => { if (S.on){ const r = roomAt(p * 3); S.clap(S.now() + 0.02, { room: r[0], wet: r[1], dry: 0.8 }); } });
      api.button('♪ Sing', () => { if (S.on){ const r = roomAt(p * 3); S.voices([M(57)], { t: S.now() + 0.02, dur: 1.3, a: 0.15, r: 0.25, gain: 0.16, room: r[0], wet: r[1], dry: 0.7, per: 1 }); } });
      const CAP = ['The west front was built to be seen from far away, and to make you slow down.', 'A low, dark entrance comes first. Architects call it compression.', '', 'The vault is about 24 times your height. One note lasts more than seven seconds here.'];
      return {
        frame(dt, t){
          const x0 = p * 3;
          if (auto && !paused){ if (hold > 0) hold -= dt; else { const before = Math.floor(p * 3 + 1e-6); p = Math.min(1, p + dt / 54); if (Math.floor(p * 3 + 1e-6) > before && p < 1){ p = (before + 1) / 3; hold = before === 1 ? 9 : 5; } if (p >= 1){ auto = false; walk.textContent = '↺ Again'; } } ctl.set(Math.round(p * 1000)); }
          const x = p * 3, k = Math.min(2, Math.floor(x)), f = x - k, ez = f * f * (3 - 2 * f);
          moving = Math.abs(x - lastX) > 1e-5 && x < 2.2; lastX = x;
          L.imgs.forEach((im, i) => {
            let op = 0, tf = 'none'; im.style.transformOrigin = ORG[i];
            if (i === k){ op = 1; tf = k === 2 ? `scale(${(1.04 + 0.3 * ez).toFixed(4)}) translateY(${(16 * ez).toFixed(2)}%)` : `scale(${(1.02 + (k === 0 ? 1.5 : 1.9) * ez * ez).toFixed(4)})`; }
            else if (i === k + 1){ op = smooth(0.42, 0.98, f); tf = i === 3 ? `scale(${(1.3 - 0.26 * ez).toFixed(4)}) rotate(${((1 - ez) * -7 + Math.sin(t * 0.05) * 1.2).toFixed(2)}deg)` : `scale(${(1.2 - 0.18 * ez).toFixed(4)})`; }
            if (x >= 3 && i === 3){ op = 1; tf = `scale(${(1.04 + 0.02 * Math.sin(t * 0.11)).toFixed(4)}) rotate(${(Math.sin(t * 0.05) * 1.2).toFixed(2)}deg)`; }
            im.style.opacity = op.toFixed(3); im.style.visibility = op > 0 ? 'visible' : 'hidden'; im.style.transform = tf; });
          const { g, w, h } = fx.fit(), inside = smooth(1.5, 2.1, x) * (1 - 0.5 * smooth(2.5, 3, x)); g.clearRect(0, 0, w, h);
          if (inside > 0.02){ g.globalCompositeOperation = 'lighter'; for (const m of motes){ const mx = (m[0] + Math.sin(t * 0.07 * m[3] + m[2]) * 0.02) * w, my = ((m[1] + t * 0.006 * m[3]) % 1) * h; g.fillStyle = `rgba(255,236,200,${(inside * 0.5 * (0.4 + 0.6 * Math.sin(t * m[3] + m[2]) ** 2)).toFixed(3)})`; g.beginPath(); g.arc(mx, my, 0.7 + m[3] * 0.5, 0, 6.283); g.fill(); } g.globalCompositeOperation = 'source-over'; }
          const ceil = x < 0.8 ? null : x < 1.5 ? 2.3 : lerp(2.3, 40, smooth(1.5, 2, x)), rt = x < 0.8 ? null : x < 1.5 ? 0.35 : lerp(0.35, 7.5, smooth(1.5, 2, x));
          api.readout(`<b>${['The square', 'The door', 'The nave', 'Under the vault'][Math.min(3, Math.round(x))]}</b><span>${ceil == null ? 'Above you: open sky' : 'Above you: ' + ceil.toFixed(1) + ' m of ' + (ceil < 3 ? 'stone' : 'air')}</span><span>${rt == null ? 'A clap is gone at once' : 'A clap lasts ' + rt.toFixed(1) + ' s'}</span>`);
          const ci = Math.abs(x - Math.round(x)) < 0.12 ? Math.round(x) : -1; api.caption(ci >= 0 ? CAP[ci] : '', 'n' + ci);
          acc += dt; if (acc > 0.1){ acc = 0; snd.set({ x, moving }); }
        },
        soundOn(){ snd.on(); snd.set({ x: p * 3, moving: false }); }, soundOff(){ snd.off(); }, pause(){ paused = true; }, resume(){ paused = false; }, report: () => ({ reached: +p.toFixed(2) })
      };
    } });

  /* ================= The storm ================= */
  const kmAt = x => x < 1 ? Math.exp(lerp(Math.log(25), Math.log(8), x)) : Math.exp(lerp(Math.log(8), Math.log(0.8), x - 1));
  function stormSound(){
    let wind, rain, low, st = { x: 0 }, nextCricket = 0;
    return {
      start(t){ wind = S.noise({ t, f: 480, q: 0.6, gain: 0.015, a: 2, room: 'open', wet: 0.3 }); rain = S.noise({ t, f: 2300, q: 0.35, type: 'bandpass', gain: 0.00005, a: 0.02 }); low = S.noise({ t, f: 110, q: 0.5, type: 'lowpass', gain: 0.03, a: 3, rate: 0.5 }); nextCricket = t + 0.5; },
      update(s, t){ st = s; const x = s.x; at(wind, 0.09 + 0.13 * smooth(0.5, 2, x), t, 1); wind.filter.frequency.setTargetAtTime(380 + 500 * smooth(0.8, 2, x) + 160 * Math.sin(t * 0.5), t, 0.8); at(rain, 0.11 * smooth(1.3, 2, x), t, 1); at(low, 0.17 + 0.17 * smooth(0.6, 2, x), t, 1.5); },
      tick(a, b){ if (st.sim && st.sim.length && st.sim[0] < b){ this.strike(Math.max(a, st.sim.shift()), st.simKm || 3); } while (nextCricket < b){ if (nextCricket >= a && st.x < 0.75) S.bird(nextCricket, { kind: 2, f: rnd(4500, 5000), gain: 0.06 * (1 - smooth(0.35, 0.75, st.x)), pan: rnd(-1, 1) }); nextCricket += rnd(0.5, 1.2); } },   // the insects fall silent as the storm comes near
      strike(t, km){ return S.thunder(t, km); },
      stop(){ [wind, rain, low].forEach(h => h && h.stop(undefined, 1)); }
    };
  }
  F.add({ id: 'storm', name: 'The storm', line: 'A supercell crosses the plain toward one small farmhouse. How close is too close?', mins: 3, thumb: 'storm_b', sound: stormSound,
    build(stage, api){
      const L = F.layers(stage, ['storm_a', 'storm_b', 'storm_c']), FL = ['storm_a_l', 'storm_b_l', 'storm_c_l'].map(n => { const im = document.createElement('img'); im.className = 'f-layer'; im.alt = ''; im.src = A.media(n); im.style.opacity = '0'; im.style.zIndex = '5'; stage.appendChild(im); return im; });
      const fx = F.canvas(stage); fx.cv.style.zIndex = '6'; const white = api.flash(); white.style.zIndex = '7';
      const drops = Array.from({ length: 260 }, () => [Math.random(), Math.random(), 0.6 + Math.random() * 0.8]);
      let p = 0, auto = true, paused = false, next = 5, flash = null, heard = null, tooClose = null, acc = 0, sndObj = null, tk = null, shake = 0;
      const ctl = api.range({ label: 'Distance to the storm', min: 0, max: 1000, value: 0, marks: ['25 km', '8 km', 'Overhead'], onInput: v => { p = v / 1000; auto = false; go.textContent = '▶ Let it come'; } });
      const go = api.button('❚❚ Hold', b => { auto = !auto; if (auto && p >= 0.999) p = 0; b.textContent = auto ? '❚❚ Hold' : '▶ Let it come'; });
      api.button('⚡ Lightning', () => strike());
      const tc = api.button('Too close: turn back here', b => { tooClose = kmAt(p * 2); auto = false; go.textContent = '▶ Let it come'; b.textContent = 'You stopped at ' + (tooClose < 10 ? tooClose.toFixed(1) : Math.round(tooClose)) + ' km'; });
      function strike(){ const x = p * 2, k = clamp(Math.round(x), 0, 2), km = kmAt(x) * rnd(0.85, 1.15); flash = { k, t: 0 }; let delay = km / 0.343; if (S.on && sndObj) delay = sndObj.strike(S.now() + 0.03, km); heard = { km, delay, t: 0 }; if (k === 2 && !A.reduced) shake = 0.5; }
      const SEQ = [[0, 1], [0.06, 0.2], [0.11, 0.95], [0.17, 0.3], [0.26, 0.6], [0.45, 0]];
      return {
        frame(dt, t){
          if (auto && !paused){ p = Math.min(1, p + dt / 150); ctl.set(Math.round(p * 1000)); if (p >= 1){ auto = false; go.textContent = '↺ Again'; } }
          const x = p * 2, km = kmAt(x); L.set(x);
          const z = 1.02 + 0.06 * p, sx = shake > 0 ? rnd(-1, 1) * shake * 0.5 : 0, sy = shake > 0 ? rnd(-1, 1) * shake * 0.5 : 0; shake = Math.max(0, shake - dt * 1.2);
          L.imgs.concat(FL).forEach(im => { im.style.transformOrigin = '50% 62%'; im.style.transform = `scale(${z.toFixed(4)}) translate(${sx.toFixed(2)}%, ${sy.toFixed(2)}%)`; });
          if (!paused){ next -= dt; if (next < 0){ strike(); next = lerp(11, 5, p) * rnd(0.6, 1.5); } }
          FL.forEach(im => { im.style.opacity = '0'; }); white.style.opacity = '0';
          if (flash){ flash.t += dt; let v = 0; for (let i = 1; i < SEQ.length; i++) if (flash.t <= SEQ[i][0]){ v = lerp(SEQ[i - 1][1], SEQ[i][1], (flash.t - SEQ[i - 1][0]) / (SEQ[i][0] - SEQ[i - 1][0])); break; } FL[flash.k].style.opacity = v.toFixed(3); if (flash.k === 2 && !A.reduced) white.style.opacity = (v * 0.22).toFixed(3); if (flash.t > 0.46) flash = null; }
          const { g, w, h } = fx.fit(), rainy = smooth(1.3, 2, x); g.clearRect(0, 0, w, h);
          if (rainy > 0.01){ g.strokeStyle = `rgba(210,225,235,${(0.16 * rainy).toFixed(3)})`; g.lineWidth = 1; g.beginPath(); const n = Math.floor(drops.length * rainy); for (let i = 0; i < n; i++){ const d = drops[i], yy = ((d[1] + t * 1.5 * d[2]) % 1) * h, xx = ((d[0] + t * 0.22 * d[2]) % 1) * w; g.moveTo(xx, yy); g.lineTo(xx - 5 * d[2], yy + 26 * d[2]); } g.stroke(); }
          let line = 'Tap ⚡ and count the seconds';
          if (heard){ heard.t += dt; line = heard.t < heard.delay ? `Flash … ${heard.t.toFixed(1)} s` : `Thunder after ${heard.delay.toFixed(1)} s: ${heard.km < 10 ? heard.km.toFixed(1) : Math.round(heard.km)} km away`; if (heard.t > heard.delay + 6) heard = null; }
          api.readout(`<b>${km < 10 ? km.toFixed(1) : Math.round(km)} km</b><span>${line}</span><span>Sound travels 343 m each second</span>`);
          api.caption(x < 0.35 ? 'From far away a storm is a sculpture. Crickets are still singing.' : x > 0.9 && x < 1.25 ? 'The cloud is about 12 kilometers tall. The farmhouse is 8 meters.' : x > 1.75 ? 'Edmund Burke, 1757: terror delights us only at a certain distance.' : '', x < 0.35 ? 's0' : x > 0.9 && x < 1.25 ? 's1' : x > 1.75 ? 's2' : 's-');
          acc += dt; if (acc > 0.1){ acc = 0; if (sndObj) sndObj.update({ x }, S.now()); }
        },
        soundOn(){ sndObj = stormSound(); sndObj.start(S.now()); tk = S.ticker((a, b) => sndObj.tick(a, b)); sndObj.update({ x: p * 2 }, S.now()); }, soundOff(){ if (tk) tk.stop(); if (sndObj) sndObj.stop(); sndObj = tk = null; },
        pause(){ paused = true; }, resume(){ paused = false; }, report: () => ({ reached: +p.toFixed(2), tooCloseKm: tooClose == null ? null : +tooClose.toFixed(1) })
      };
    } });

  /* ================= Orbit ================= */
  function orbitSound(){
    let st = { x: 0 }, nextPad = 0, pi = 0, bloomed = false, lastX = 0, hiss;
    const PADS = [[38, 50, 57, 64], [36, 48, 55, 64], [41, 53, 60, 67], [38, 50, 57, 66]];
    return {
      start(t){ nextPad = t + 0.2; hiss = S.noise({ t, f: 5200, q: 0.4, gain: 0.004, a: 2 }); },
      update(s, t){ st = s; if (!bloomed && lastX < 0.93 && s.x >= 0.93){ bloomed = true; S.voices([50, 57, 62, 66, 69].map(M), { t, vowel: 'o', gain: 0.07, a: 5, dur: 10, r: 9, room: 'cathedral', wet: 0.9, dry: 0.3 }); S.bell(M(81), { t: t + 2.5, gain: 0.016, len: 8, wet: 1 }); } if (s.x < 0.5) bloomed = false; lastX = s.x; },
      tick(a, b){ while (nextPad < b){ if (nextPad >= a){ S.pad(PADS[pi % PADS.length].map(M), { t: nextPad, dur: 11, a: 5, r: 7, gain: 0.085, cutoff: 1300 + 900 * smooth(0.8, 1.6, st.x), room: 'cathedral', wet: 0.8 }); if (Math.random() < 0.6) S.tone(M([81, 83, 86, 88, 90][Math.floor(rnd(0, 5))]), { t: nextPad + rnd(2, 8), a: 0.01, dur: 0.01, r: 4, gain: 0.014, room: 'cathedral', wet: 1, dry: 0.3, pan: rnd(-0.8, 0.8) }); pi++; } nextPad += 9; } },
      stop(){ if (hiss) hiss.stop(undefined, 1); }
    };
  }
  F.add({ id: 'orbit', name: 'Orbit', line: 'Four hundred kilometers up, moving at 7.7 kilometers a second, a sunrise every hour and a half.', mins: 3, thumb: 'orbit_a', sound: orbitSound,
    build(stage, api){
      const L = F.layers(stage, ['orbit_c', 'orbit_a', 'orbit_b']), snd = live(orbitSound);
      let p = 0, auto = true, paused = false, secs = 0, acc = 0;
      const ctl = api.range({ label: 'Along the orbit', min: 0, max: 1000, value: 0, marks: ['Night side', 'Sunrise', 'Day side'], onInput: v => { p = v / 1000; auto = false; go.textContent = '▶ Drift'; } });
      const go = api.button('❚❚ Hold', b => { auto = !auto; if (auto && p >= 0.999) p = 0; b.textContent = auto ? '❚❚ Hold' : '▶ Drift'; });
      return {
        frame(dt, t){
          if (!paused) secs += dt;
          if (auto && !paused){ p = Math.min(1, p + dt / 150 * (p > 0.42 && p < 0.56 ? 0.5 : 1)); ctl.set(Math.round(p * 1000)); if (p >= 1){ auto = false; go.textContent = '↺ Again'; } }
          const x = p * 2; L.set(x);
          L.imgs.forEach(im => { im.style.transform = `scale(1.14) translate(${(-3 + 6 * p + Math.sin(t * 0.03) * 0.3).toFixed(3)}%, ${(1.2 - 2.4 * p).toFixed(3)}%) rotate(${(-1.5 + 3 * p).toFixed(3)}deg)`; });
          api.readout(`<span>Altitude 400 km · 7.66 km/s</span><b class="big">${fmt(secs * 7.66)} km</b><span>traveled since you arrived</span>`);
          api.caption(x < 0.6 ? 'Below you it is night. The green line is air, glowing.' : x > 0.85 && x < 1.25 ? '' : x > 1.3 && x < 1.7 ? 'Everything that has ever lived, lived under that thin blue line.' : x >= 1.7 ? 'From here you can see about 3 percent of the planet at once.' : '', x < 0.6 ? 'o0' : x > 1.3 && x < 1.7 ? 'o1' : x >= 1.7 ? 'o2' : 'o-');
          acc += dt; if (acc > 0.1){ acc = 0; snd.set({ x }); }
        },
        soundOn(){ snd.on(); snd.set({ x: p * 2 }); }, soundOff(){ snd.off(); }, pause(){ paused = true; }, resume(){ paused = false; }, report: () => ({ reached: +p.toFixed(2) })
      };
    } });
})();
