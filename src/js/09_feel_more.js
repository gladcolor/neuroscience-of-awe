/* Experience, five more photographic scenes: Eclipse, Aurora, Giant trees, The whale, Launch. Same construction as the first
   four (js/09_feel_photo.js): a series of generated pictures of one place under one control, live effects on top, and sound
   from a factory -> { start(t), update(state, t), tick(t0, t1), stop() } that tests can render offline. */
(function(){
  'use strict';
  const A = window.AWE, F = A.feel, S = A.audio, { clamp, lerp, smooth } = A, M = S.midi, rnd = S.rnd;
  const at = (h, v, t, tc) => { if (h && Number.isFinite(v) && Number.isFinite(t)) h.gain.gain.setTargetAtTime(v, t, tc || 0.6); };   // a non-finite value would throw and stop the scene
  const many = (rate, dt) => { let n = Math.floor(rate * dt); if (Math.random() < rate * dt - n) n++; return n; };
  const live = make => { let snd = null, tk = null; return { on(){ snd = make(); snd.start(S.now()); tk = S.ticker((a, b) => snd.tick(a, b)); }, off(){ if (tk) tk.stop(); if (snd) snd.stop(); snd = tk = null; }, set(s){ if (snd) snd.update(s, S.now()); }, get: () => snd }; };
  /* a tone that slides in pitch: ice pings, a whale's call, a cheer */
  const sweep = (f0, f1, dur, o) => { o = o || {}; const ctx = S.ctx(), t = o.t == null ? ctx.currentTime : o.t, osc = ctx.createOscillator(), g = ctx.createGain(); if (o.wave) osc.setPeriodicWave(S.wave(o.wave)); else osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f0, t); osc.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.gain == null ? 0.05 : o.gain, t + (o.a == null ? 0.01 : o.a)); g.gain.setValueAtTime(o.gain == null ? 0.05 : o.gain, t + Math.max(o.a || 0.01, dur * (o.hold == null ? 0.2 : o.hold))); g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
    let last = osc; if (o.lp){ const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; osc.connect(f); last = f; } last.connect(g); osc.start(t); osc.stop(t + dur + 0.05); S.out(g, { pan: o.pan, dry: o.dry == null ? 0.7 : o.dry, room: o.room, wet: o.wet }); };
  /* a crowd reacting: a swell of voices made of noise shaped like open vowels, with a few whoops on top */
  const cheer = (t, k) => { const n = S.noise({ t, f: 950, q: 0.5, gain: 0.00005, a: 0.02, room: 'open', wet: 0.4 }); n.gain.gain.setTargetAtTime(0.07 * k, t, 0.5); n.gain.gain.setTargetAtTime(0.0001, t + 3.5, 2.2); n.srcs.forEach(s => s.stop(t + 14)); for (let i = 0; i < 6; i++) sweep(rnd(500, 800), rnd(900, 1500), rnd(0.25, 0.6), { t: t + rnd(0.1, 3.5), gain: 0.012 * k, pan: rnd(-0.8, 0.8), room: 'open', wet: 0.5 }); };

  /* ================= Eclipse ================= */
  function eclipseSound(){
    let wind, pad, st = { cover: 0, total: false }, was = false, cricket = 0;
    return {
      start(t){ wind = S.noise({ t, f: 420, q: 0.5, gain: 0.03, a: 2, room: 'open', wet: 0.3 }); pad = S.pad([M(38), M(45)], { t, gain: 0.00005, a: 0.02, cutoff: 700, room: 'hall', wet: 0.8 }); cricket = t + 1; },
      update(s, t){ st = s; at(wind, 0.1 * (1 - 0.75 * smooth(0.6, 1, s.cover)), t, 1.5); at(pad, s.total ? 0.11 : 0.05 * smooth(0.85, 1, s.cover), t, 1.5);
        if (s.total && !was){ cheer(t + 0.3, 1); S.voices([50, 57, 62, 69].map(M), { t: t + 1.5, vowel: 'o', gain: 0.06, a: 4, dur: 9, r: 8, room: 'hall', wet: 0.9, dry: 0.3 }); }
        if (!s.total && was){ S.bell(M(86), { t, gain: 0.03, len: 6, wet: 0.9 }); cheer(t + 0.2, 0.8); S.voices([50, 57, 62, 66, 69, 74].map(M), { t: t + 0.3, vowel: 'a', gain: 0.07, a: 2.5, dur: 6, r: 7, room: 'hall', wet: 0.85, dry: 0.35 }); }
        was = s.total; },
      tick(a, b){ const c = st.cover, dt = b - a;
        for (let i = many(2.2 * (1 - smooth(0.55, 0.97, c)), dt); i > 0; i--) S.bird(rnd(a, b), { gain: rnd(0.05, 0.15) });   // birds thin out as the light fails
        while (cricket < b){ if (cricket >= a && c > 0.9) S.bird(cricket, { kind: 2, f: rnd(4400, 4900), gain: 0.035 * smooth(0.9, 1, c), pan: rnd(-1, 1) }); cricket += rnd(0.5, 1.1); } },
      stop(){ [wind, pad].forEach(h => h && h.stop(undefined, 1)); }
    };
  }
  F.add({ id: 'eclipse', name: 'Eclipse', group: 'Sky', line: 'A bright morning, a crescent sun, and then for two minutes the day goes out.', mins: 3, thumb: 'ecl_c', sound: eclipseSound,
    build(stage, api){
      const L = F.layers(stage, ['ecl_a', 'ecl_b', 'ecl_c', 'ecl_d', 'ecl_b', 'ecl_a']), snd = live(eclipseSound), white = api.flash();
      /* seconds spent on each stretch when it plays by itself: daylight to deep partial, the last minute, totality, the diamond ring, the light returning */
      const SEG = [34, 12, 46, 5, 18], TOT = SEG.reduce((a, b) => a + b, 0), xAt = p => { let t = p * TOT; if (t < SEG[0]) return t / SEG[0]; t -= SEG[0]; if (t < SEG[1]) return 1 + t / SEG[1]; t -= SEG[1]; if (t < SEG[2]) return 2; t -= SEG[2]; if (t < SEG[3]) return 2 + t / SEG[3]; t -= SEG[3]; return 3 + 2 * t / SEG[4]; };
      let p = 0, auto = true, paused = false, acc = 0, flashT = 9;
      const ctl = api.range({ label: 'Time', min: 0, max: 1000, value: 0, marks: ['Daylight', 'Crescent sun', 'Totality', 'Light returns'], onInput: v => { p = v / 1000; auto = false; play.textContent = '▶ Let it run'; } });
      const play = api.button('❚❚ Hold', b => { auto = !auto; if (auto && p >= 0.999) p = 0; b.textContent = auto ? '❚❚ Hold' : '▶ Let it run'; });
      return {
        frame(dt, t){
          const x0 = xAt(p);
          if (auto && !paused){ p = Math.min(1, p + dt / TOT); ctl.set(Math.round(p * 1000)); if (p >= 1){ auto = false; play.textContent = '↺ Again'; } }
          const x = xAt(p), total = x >= 1.985 && x <= 2.06, cover = x <= 2 ? clamp(x <= 1 ? 0.9 * x * x : 0.9 + 0.1 * smooth(1, 1.98, x), 0, 1) : clamp(1 - 0.12 * smooth(2.05, 3, x) - 0.88 * smooth(3, 5, x), 0, 1);
          L.set(x); if (x0 < 2.5 && x >= 2.5) flashT = 0; flashT += dt; white.style.opacity = (A.reduced ? 0 : 0.35 * Math.max(0, 1 - flashT / 0.5)).toFixed(3);
          L.imgs.forEach(im => { im.style.transformOrigin = '50% 30%'; im.style.transform = `scale(${(1.03 + 0.03 * smooth(0.5, 2, x) - 0.03 * smooth(3, 5, x)).toFixed(4)})`; });
          api.readout(`<b>${total ? 'Totality' : x < 0.1 ? 'Before first contact' : x < 2 ? 'Partial eclipse' : x < 3 ? 'The diamond ring' : 'The light returns'}</b><span>Sun covered: ${Math.round(cover * 100)} percent</span><span>${total ? 'The corona is visible.' : cover > 0.5 ? 'Shadows sharpen. The air cools.' : 'An ordinary day'}</span>`);
          api.caption(x > 0.5 && x < 1.0 ? 'At half cover you would notice nothing. The eye adapts.' : x > 1.25 && x < 1.9 ? 'In the last minute the light fails faster than any dusk. At totality some birds call less, some more.' : x > 3.6 && x < 4.6 ? 'It was over in minutes. People cross oceans to stand in that shadow again.' : '', x > 0.5 && x < 1.0 ? 'e0' : x > 1.25 && x < 1.9 ? 'e1' : x > 3.6 && x < 4.6 ? 'e2' : 'e-');
          acc += dt; if (acc > 0.1){ acc = 0; snd.set({ cover, total }); }
        },
        soundOn(){ snd.on(); }, soundOff(){ snd.off(); }, pause(){ paused = true; }, resume(){ paused = false; }, report: () => ({ reached: +p.toFixed(2) })
      };
    } });

  /* ================= Aurora ================= */
  function auroraSound(){
    let wind, glass, st = { x: 0 }, was = 0;
    return {
      start(t){ wind = S.noise({ t, f: 300, q: 0.6, gain: 0.02, a: 3, room: 'open', wet: 0.3 }); glass = S.pad([62, 69, 76].map(M), { t, wave: 'sine', gain: 0.00005, a: 0.02, room: 'cathedral', wet: 0.9, dry: 0.4 }); },
      update(s, t){ st = s; at(glass, 0.06 * smooth(0.5, 1.6, s.x), t, 2); at(wind, 0.05 + 0.02 * Math.sin(t * 0.3), t, 2);
        if (was < 1.55 && s.x >= 1.55) S.voices([50, 57, 62, 66].map(M), { t, vowel: 'o', gain: 0.05, a: 5, dur: 10, r: 9, room: 'cathedral', wet: 0.9, dry: 0.3 }); was = s.x; },
      tick(a, b){ const dt = b - a;
        for (let i = many(0.13, dt); i > 0; i--){ const t = rnd(a, b), f = rnd(500, 1400); sweep(f, f * rnd(0.25, 0.5), rnd(0.25, 0.6), { t, gain: rnd(0.04, 0.11), pan: rnd(-0.9, 0.9), room: 'open', wet: 0.9, dry: 0.5 }); if (Math.random() < 0.4) S.hit({ t: t + 0.02, f: 110, q: 0.8, len: 0.5, gain: 0.22, room: 'open', wet: 0.6 }); }   // lake ice cracking in the cold
        for (let i = many(0.5 * smooth(0.4, 1.8, st.x), dt); i > 0; i--) S.tone(M([86, 88, 90, 93, 95][Math.floor(rnd(0, 5))]), { t: rnd(a, b), a: 0.3, dur: 0.3, r: 3, gain: 0.014, room: 'cathedral', wet: 1, dry: 0.3, pan: rnd(-1, 1) }); },
      stop(){ [wind, glass].forEach(h => h && h.stop(undefined, 1)); }
    };
  }
  F.add({ id: 'aurora', name: 'Aurora', group: 'Sky', line: 'A frozen lake at midnight. A pale arc on the horizon starts to move.', mins: 3, thumb: 'aur_c', sound: auroraSound,
    build(stage, api){
      const L = F.layers(stage, ['aur_a', 'aur_b', 'aur_c']), fx = F.canvas(stage), snd = live(auroraSound), rays = Array.from({ length: 26 }, () => [Math.random(), 0.3 + Math.random() * 0.7, Math.random() * 6.28, 0.2 + Math.random() * 0.6]);
      let p = 0, auto = true, paused = false, acc = 0;
      const ctl = api.range({ label: 'Activity', min: 0, max: 1000, value: 0, marks: ['Quiet sky', 'An arc', 'A storm'], onInput: v => { p = v / 1000; auto = false; play.textContent = '▶ Let it grow'; } });
      const play = api.button('❚❚ Hold', b => { auto = !auto; if (auto && p >= 0.999) p = 0; b.textContent = auto ? '❚❚ Hold' : '▶ Let it grow'; });
      return {
        frame(dt, t){
          if (auto && !paused){ p = Math.min(1, p + dt / 140 * (p < 0.12 ? 0.5 : 1)); ctl.set(Math.round(p * 1000)); if (p >= 1){ auto = false; play.textContent = '↺ Again'; } }
          const x = p * 2, act = smooth(0.35, 2, x); L.set(x);
          L.imgs.forEach(im => { im.style.transformOrigin = '50% 70%'; im.style.transform = `scale(${(1.03 + 0.04 * p).toFixed(4)})`; });
          const { g, w, h } = fx.fit(); g.clearRect(0, 0, w, h);
          if (act > 0.02 && !A.reduced){ g.globalCompositeOperation = 'lighter';   // slow moving rays, so that the still picture breathes
            for (const r of rays){ const cx = (r[0] + 0.03 * Math.sin(t * 0.11 * r[3] + r[2])) * w, hh = h * 0.5 * r[1], a = act * 0.07 * (0.5 + 0.5 * Math.sin(t * r[3] * 0.7 + r[2])), gr = g.createLinearGradient(0, h * 0.06, 0, h * 0.06 + hh); gr.addColorStop(0, 'rgba(120,255,170,0)'); gr.addColorStop(0.6, `rgba(120,255,170,${a.toFixed(3)})`); gr.addColorStop(1, `rgba(255,120,220,${(a * 0.5).toFixed(3)})`); g.fillStyle = gr; g.fillRect(cx - w * 0.012, h * 0.06, w * 0.024, hh); }
            g.globalCompositeOperation = 'source-over'; }
          api.readout(`<b>${x < 0.4 ? 'A quiet sky' : x < 1.3 ? 'The arc brightens' : 'Substorm'}</b><span>The light is 80 to 500 km above you</span><span>Air temperature: about −25 °C</span>`);
          api.caption(x < 0.35 ? 'It is very quiet. The cracks you may hear stand for lake ice.' : x > 0.8 && x < 1.3 ? 'Green is oxygen, 100 to 200 kilometers up, struck by particles from the sun.' : x > 1.7 ? '' : '', x < 0.35 ? 'a0' : x > 0.8 && x < 1.3 ? 'a1' : 'a-');
          acc += dt; if (acc > 0.1){ acc = 0; snd.set({ x }); }
        },
        soundOn(){ snd.on(); snd.set({ x: p * 2 }); }, soundOff(){ snd.off(); }, pause(){ paused = true; }, resume(){ paused = false; }, report: () => ({ reached: +p.toFixed(2) })
      };
    } });

  /* ================= Giant trees ================= */
  function treeSound(){
    let air, hush, canopy, st = { x: 0, moving: false }, nextStep = 0, nextDrip = 0, nextKnock = 0;
    return {
      start(t){ air = S.noise({ t, f: 900, q: 0.3, type: 'lowpass', gain: 0.03, a: 1.5, room: 'open', wet: 0.2 }); hush = S.noise({ t, f: 260, q: 0.4, type: 'lowpass', gain: 0.00005, a: 0.02, room: 'hall', wet: 0.8 }); canopy = S.noise({ t, f: 3200, q: 0.4, gain: 0.00005, a: 0.02, room: 'hall', wet: 0.5 }); nextStep = t + 0.4; nextDrip = t + 1; nextKnock = t + 6; },
      update(s, t){ st = s; at(air, 0.1 * (1 - smooth(0.4, 1, s.x)), t, 0.8); at(hush, 0.16 * smooth(0.5, 1.1, s.x), t, 1); at(canopy, 0.07 * smooth(1.2, 2, s.x) * (0.7 + 0.3 * Math.sin(t * 0.4)), t, 1.2); },
      tick(a, b){ const x = st.x, dt = b - a, inside = smooth(0.5, 1, x);
        for (let i = many(1.4 * (1 - inside) + 0.25 * inside, dt); i > 0; i--) S.bird(rnd(a, b), { gain: rnd(0.06, 0.16) * (1 - 0.4 * inside), wet: 0.6 + 0.3 * inside, kind: inside > 0.5 ? 3 : undefined });
        while (nextStep < b){ if (nextStep >= a && st.moving) S.hit({ t: nextStep, f: 130, q: 0.7, len: 0.1, gain: 0.6, room: inside > 0.5 ? 'hall' : 'open', wet: 0.3 + 0.3 * inside, dry: 0.7, pan: rnd(-0.15, 0.15) }); nextStep += 0.6 + rnd(-0.03, 0.03); }
        while (nextDrip < b){ if (nextDrip >= a && inside > 0.4){ const f = rnd(1400, 2600); sweep(f, f * 1.4, 0.07, { t: nextDrip, gain: 0.07 * inside, pan: rnd(-1, 1), room: 'hall', wet: 0.9, dry: 0.5 }); } nextDrip += rnd(0.7, 3.5); }   // fog dripping from the crowns
        while (nextKnock < b){ if (nextKnock >= a && inside > 0.5){ const n = Math.floor(rnd(6, 12)); for (let i = 0; i < n; i++) S.hit({ t: nextKnock + i * 0.055, f: 900, q: 2, len: 0.03, gain: 0.14, pan: 0.5, room: 'hall', wet: 0.9, dry: 0.3 }); } nextKnock += rnd(9, 17); } },   // a woodpecker far off
      stop(){ [air, hush, canopy].forEach(h => h && h.stop(undefined, 1)); }
    };
  }
  F.add({ id: 'trees', name: 'Giant trees', group: 'Land and water', line: 'From a bright meadow into a grove where the trunks are wider than a room.', mins: 2, thumb: 'tree_b', sound: treeSound,
    build(stage, api){
      const L = F.layers(stage, ['tree_a', 'tree_b', 'tree_c']), fx = F.canvas(stage), snd = live(treeSound), ORG = ['50% 52%', '50% 20%', '50% 50%'], motes = Array.from({ length: 70 }, () => [Math.random(), Math.random(), Math.random() * 6.28, 0.4 + Math.random() * 1.2]);
      let p = 0, auto = true, paused = false, hold = 3.5, lastX = 0, moving = false, acc = 0;
      const ctl = api.range({ label: 'Walk', min: 0, max: 1000, value: 0, marks: ['The meadow', 'Among the trunks', 'Look up'], onInput: v => { p = v / 1000; auto = false; walk.textContent = '▶ Walk in'; } });
      const walk = api.button('❚❚ Stop', b => { auto = !auto; if (auto && p >= 0.999){ p = 0; hold = 2; } b.textContent = auto ? '❚❚ Stop' : '▶ Walk in'; });
      const CAP = ['The trail goes in under the first branches, far above your head.', 'The oldest coast redwoods are about two thousand years old. Most old ones are 500 to 700.', 'The crowns hold their own soil, ferns and salamanders. Few people have ever been up there.'];
      return {
        frame(dt, t){
          if (auto && !paused){ if (hold > 0) hold -= dt; else { const before = Math.floor(p * 2 + 1e-6); p = Math.min(1, p + dt / 44); if (Math.floor(p * 2 + 1e-6) > before && p < 1){ p = (before + 1) / 2; hold = 8; } if (p >= 1){ auto = false; walk.textContent = '↺ Again'; } } ctl.set(Math.round(p * 1000)); }
          const x = p * 2, k = Math.min(1, Math.floor(x)), f = x - k, ez = f * f * (3 - 2 * f);
          moving = Math.abs(x - lastX) > 1e-5 && x < 1.2; lastX = x;
          L.imgs.forEach((im, i) => { let op = 0, tf = 'none'; im.style.transformOrigin = ORG[i];
            if (i === k){ op = 1; tf = k === 1 ? `scale(${(1.04 + 0.3 * ez).toFixed(4)}) translateY(${(14 * ez).toFixed(2)}%)` : `scale(${(1.02 + 1.3 * ez * ez).toFixed(4)})`; }
            else if (i === k + 1){ op = smooth(0.42, 0.98, f); tf = i === 2 ? `scale(${(1.28 - 0.24 * ez).toFixed(4)}) rotate(${((1 - ez) * 6 + Math.sin(t * 0.05)).toFixed(2)}deg)` : `scale(${(1.18 - 0.16 * ez).toFixed(4)})`; }
            if (x >= 2 && i === 2){ op = 1; tf = `scale(${(1.04 + 0.02 * Math.sin(t * 0.1)).toFixed(4)}) rotate(${Math.sin(t * 0.05).toFixed(2)}deg)`; }
            im.style.opacity = op.toFixed(3); im.style.visibility = op > 0 ? 'visible' : 'hidden'; im.style.transform = tf; });
          const { g, w, h } = fx.fit(), inside = smooth(0.6, 1.1, x); g.clearRect(0, 0, w, h);
          if (inside > 0.02){ g.globalCompositeOperation = 'lighter'; for (const m of motes){ g.fillStyle = `rgba(255,240,205,${(inside * 0.35 * (0.4 + 0.6 * Math.sin(t * m[3] + m[2]) ** 2)).toFixed(3)})`; g.beginPath(); g.arc((m[0] + Math.sin(t * 0.06 * m[3] + m[2]) * 0.02) * w, ((m[1] + t * 0.004 * m[3]) % 1) * h, 0.7 + m[3] * 0.5, 0, 6.283); g.fill(); } g.globalCompositeOperation = 'source-over'; }
          api.readout(`<b>${['The meadow', 'Among the trunks', 'Under the crowns'][Math.min(2, Math.round(x))]}</b><span>${x < 0.5 ? 'Above you: open sky' : 'Above you: about ' + Math.round(lerp(40, 90, smooth(0.6, 1.6, x))) + ' m of tree'}</span><span>${x < 0.5 ? 'You are 1.7 m tall' : 'The nearest trunk is 5 m across'}</span>`);
          const ci = Math.abs(x - Math.round(x)) < 0.14 ? Math.round(x) : -1; api.caption(ci >= 0 ? CAP[ci] : '', 't' + ci);
          acc += dt; if (acc > 0.1){ acc = 0; snd.set({ x, moving }); }
        },
        soundOn(){ snd.on(); snd.set({ x: p * 2, moving: false }); }, soundOff(){ snd.off(); }, pause(){ paused = true; }, resume(){ paused = false; }, report: () => ({ reached: +p.toFixed(2) })
      };
    } });

  /* ================= The whale ================= */
  function whaleSound(){
    let sea, st = { x: 0 }, nextCall = 0, nextBub = 0;
    return {
      start(t){ sea = S.noise({ t, f: 320, q: 0.3, type: 'lowpass', gain: 0.11, a: 2, rate: 0.5, room: 'cathedral', wet: 0.5 }); nextCall = t + 5; nextBub = t + 0.6; },
      update(s, t){ st = s; at(sea, 0.11 + 0.04 * Math.sin(t * 0.25), t, 2); },
      tick(a, b){ const x = st.x;
        while (nextBub < b){ if (nextBub >= a){ const n = Math.floor(rnd(2, 6)); for (let i = 0; i < n; i++){ const f = rnd(500, 1300); sweep(f, f * 1.8, 0.06, { t: nextBub + i * rnd(0.05, 0.12), gain: 0.012, pan: -0.5 + rnd(-0.2, 0.2), dry: 0.8 }); } } nextBub += rnd(3.5, 6); }   // your own breath, rising
        /* the call: a long, low, pulsed moan. A real blue whale calls mostly below the range of small speakers, so this one is raised about two octaves. */
        while (nextCall < b){ if (nextCall >= a && x > 0.35){ const near = smooth(0.4, 2, x), f = rnd(64, 72); for (let i = 0; i < 2; i++) sweep(f * (i ? 2 : 1), f * 0.8 * (i ? 2 : 1), 9, { t: nextCall, wave: 'warm', gain: (i ? 0.035 : 0.09) * (0.35 + 0.65 * near), a: 1.5, hold: 0.7, lp: 520, room: 'cathedral', wet: 0.9, dry: 0.5, pan: 0.5 - near * 0.6 }); } nextCall += rnd(13, 19); } },
      stop(){ if (sea) sea.stop(undefined, 1); }
    };
  }
  F.add({ id: 'whale', name: 'The whale', group: 'Land and water', line: 'Open ocean, fifteen meters down, nothing in sight. Then a shape in the blue.', mins: 3, thumb: 'whale_c', sound: whaleSound,
    build(stage, api){
      const L = F.layers(stage, ['whale_a', 'whale_b', 'whale_c']), fx = F.canvas(stage), snd = live(whaleSound), snow = Array.from({ length: 110 }, () => [Math.random(), Math.random(), 0.3 + Math.random(), Math.random() * 6.28]);
      let p = 0, auto = true, paused = false, acc = 0;
      const ctl = api.range({ label: 'Time', min: 0, max: 1000, value: 0, marks: ['Empty blue', 'A shape', 'Alongside'], onInput: v => { p = v / 1000; auto = false; play.textContent = '▶ Wait for it'; } });
      const play = api.button('❚❚ Hold', b => { auto = !auto; if (auto && p >= 0.999) p = 0; b.textContent = auto ? '❚❚ Hold' : '▶ Wait for it'; });
      return {
        frame(dt, t){
          if (auto && !paused){ p = Math.min(1, p + dt / 130 * (p < 0.3 ? 0.75 : 1)); ctl.set(Math.round(p * 1000)); if (p >= 1){ auto = false; play.textContent = '↺ Again'; } }
          const x = p * 2; L.set(x);
          L.imgs.forEach(im => { im.style.transform = `scale(1.05) translate(${(Math.sin(t * 0.21) * 0.5).toFixed(3)}%, ${(Math.sin(t * 0.33) * 0.6).toFixed(3)}%)`; });   // you drift with the swell
          const { g, w, h } = fx.fit(); g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(210,235,255,0.5)';
          for (const s of snow){ const yy = ((s[1] + t * 0.004 * s[2]) % 1) * h, xx = ((s[0] + Math.sin(t * 0.1 + s[3]) * 0.01) % 1) * w; g.globalAlpha = 0.12 + 0.2 * s[2] * 0.5; g.fillRect(xx, yy, s[2] * 1.6, s[2] * 1.6); } g.globalAlpha = 1;
          api.readout(`<b>${x < 0.5 ? 'Open water' : x < 1.4 ? 'Something is coming' : 'A blue whale'}</b><span>Depth 15 m · the bottom is 3,000 m below</span><span>${x < 1.4 ? 'Visibility about 40 m' : 'You are 1.7 m. It is about 25 m.'}</span>`);
          api.caption(x < 0.4 ? 'There is nothing to look at, in every direction. Wait.' : x > 0.75 && x < 1.25 ? 'The call here is an imitation made by the page, pitched higher than a real one so speakers can play it.' : x > 1.75 ? 'No living animal is larger. On dives, the heart of one tagged whale slowed to 2 beats a minute.' : '', x < 0.4 ? 'w0' : x > 0.75 && x < 1.25 ? 'w1' : x > 1.75 ? 'w2' : 'w-');
          acc += dt; if (acc > 0.1){ acc = 0; snd.set({ x }); }
        },
        soundOn(){ snd.on(); snd.set({ x: p * 2 }); }, soundOff(){ snd.off(); }, pause(){ paused = true; }, resume(){ paused = false; }, report: () => ({ reached: +p.toFixed(2) })
      };
    } });

  /* ================= Launch ================= */
  function launchSound(){
    let marsh, roar, crack, st = { T: -20, km: 5 }, arrived = false;
    return {
      start(t){ marsh = S.noise({ t, f: 500, q: 0.5, gain: 0.025, a: 2, room: 'open', wet: 0.3 }); roar = S.noise({ t, f: 420, q: 0.3, type: 'lowpass', gain: 0.00005, a: 0.02, rate: 0.8, room: 'open', wet: 0.4 }); crack = S.noise({ t, f: 1500, q: 0.6, gain: 0.00005, a: 0.02, room: 'open', wet: 0.3 }); },
      /* the sound leaves the pad at T = 0 and reaches you km / 0.343 seconds later: light first, then the ground, then the air */
      update(s, t){ st = s; const delay = s.km / 0.343, since = s.T - delay, on = since > 0, lvl = on ? (0.2 + 0.8 * smooth(0, 4, since)) * (1 - 0.85 * smooth(25, 70, since)) * 3 / (1 + s.km * 0.5) : 0;
        at(roar, 0.3 * lvl, t, 0.3); roar.filter.frequency.setTargetAtTime(420 + 700 * lvl, t, 0.5); at(crack, 0.12 * lvl * (0.4 + 0.6 * Math.random()), t, 0.05);   // the crackle is the roar breaking into shock waves
        if (on && !arrived){ arrived = true; S.tone(55, { t, a: 0.3, dur: 5, r: 6, gain: 0.05 * Math.min(1, 3 / (1 + s.km * 0.5)) }); cheer(t + 1.5, 0.7); } if (s.T < 0) arrived = false;
        at(marsh, s.T < 0 ? 0.08 : 0.03, t, 1); },
      tick(a, b){ if (st.T < 0 || st.T > 80) for (let i = many(st.T < 0 ? 1.1 : 0.4, b - a); i > 0; i--) S.bird(rnd(a, b), { gain: rnd(0.05, 0.14) }); },
      stop(){ [marsh, roar, crack].forEach(h => h && h.stop(undefined, 1)); }
    };
  }
  F.add({ id: 'launch', name: 'Launch', group: 'People and their works', line: 'A lagoon before dawn, a rocket on the far shore. The light reaches you first; the sound takes its time.', mins: 2, thumb: 'launch_b', sound: launchSound,
    build(stage, api){
      const L = F.layers(stage, ['launch_a', 'launch_b', 'launch_c']), snd = live(launchSound), white = api.flash();
      let T = -12, km = 5, running = true, paused = false, acc = 0, shake = 0;
      const dist = api.range({ label: 'How far away you stand', min: 30, max: 120, value: 50, marks: ['3 km', '7.5 km', '12 km'], onInput: v => { km = v / 10; } });
      const go = api.button('↺ Count again', () => { T = -12; running = true; });
      return {
        frame(dt, t){
          if (running && !paused){ T += dt; if (T > 95) running = false; }
          const x = T < 0 ? 0 : T < 2.5 ? smooth(0, 2.5, T) : 1 + smooth(7, 34, T), delay = km / 0.343, since = T - delay;
          L.set(x); white.style.opacity = (A.reduced ? 0 : 0.3 * Math.max(0, 1 - Math.abs(T - 0.6) / 0.8) * (T > 0 ? 1 : 0)).toFixed(3);
          if (since > 0 && since < 14 && !A.reduced) shake = 0.5 * smooth(0, 2, since) * (1 - smooth(8, 14, since)) * 3 / (1 + km * 0.5); else shake = 0;
          L.imgs.forEach(im => { im.style.transformOrigin = '50% 60%'; im.style.transform = `scale(${(1.03 + 0.02 * smooth(0, 30, T)).toFixed(4)}) translate(${(rnd(-1, 1) * shake * 0.25).toFixed(2)}%, ${(rnd(-1, 1) * shake * 0.25 - 1.2 * smooth(8, 34, T)).toFixed(2)}%)`; });
          api.readout(`<b class="big">${T < 0 ? 'T − ' + Math.ceil(-T) : 'T + ' + Math.floor(T) + ' s'}</b><span>${km.toFixed(1)} km from the pad</span><span>${T < 0 ? 'The sound will take ' + delay.toFixed(0) + ' s to reach you' : since < 0 ? 'Silence. Sound arrives in ' + (-since).toFixed(1) + ' s' : 'The sound is here'}</span>`);
          api.caption(T > -12 && T < -4 ? 'Thousands of people are standing in the dark, looking at one bright thing.' : T > 1.5 && since < -0.5 ? 'You see everything and hear nothing.' : since > 2 && since < 9 ? 'The crackle is the sound itself breaking into shock waves.' : T > 45 ? 'The historian David Nye calls this the technological sublime.' : '', T < -4 ? 'l0' : T > 1.5 && since < -0.5 ? 'l1' : since > 2 && since < 9 ? 'l2' : T > 45 ? 'l3' : 'l-');
          acc += dt; if (acc > 0.08){ acc = 0; snd.set({ T, km }); }
        },
        soundOn(){ snd.on(); snd.set({ T, km }); }, soundOff(){ snd.off(); }, pause(){ paused = true; }, resume(){ paused = false; }, report: () => ({ km: +km.toFixed(1) })
      };
    } });
})();
