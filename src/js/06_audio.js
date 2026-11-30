/* Sound for the awe module. Nothing is recorded: every sound is synthesized in the browser. One shared audio context that
   starts only after a click, a master bus with a limiter, four synthetic rooms (small, open air, hall, cathedral) and a few
   instruments: sung voices (formant synthesis), organ, soft pad, bell, wind and rain, birds, thunder, footsteps and claps.
   The same code can render into an offline context, so tests can measure what a scene sounds like (AWE.audio.offline). */
(function(){
  'use strict';
  const A = window.AWE, AC = window.AudioContext || window.webkitAudioContext;
  const S = A.audio = { ok: !!AC, on: false, vol: 0.9 };
  let G = null, live = null; const subs = [];
  const rnd = (a, b) => a + Math.random() * (b - a), db = x => Math.pow(10, x / 20);
  S.rnd = rnd; S.db = db;
  S.midi = m => 440 * Math.pow(2, (m - 69) / 12);

  function build(ctx){
    const g = { ctx, rooms: {}, waves: {} };
    g.mix = ctx.createGain();
    g.comp = ctx.createDynamicsCompressor(); g.comp.threshold.value = -15; g.comp.knee.value = 12; g.comp.ratio.value = 6; g.comp.attack.value = 0.006; g.comp.release.value = 0.3;
    g.out = ctx.createGain(); g.out.gain.value = 0;
    g.mix.connect(g.comp); g.comp.connect(g.out); g.out.connect(ctx.destination);
    g.bus = ctx.createGain(); g.bus.connect(g.mix);   // everything a scene plays goes through this bus, so that leaving the scene can silence all of it at once
    g.live = new Set();   // every source that has been created and has not ended: S.cut() stops them
    const reg = n => { g.live.add(n); n.addEventListener('ended', () => g.live.delete(n)); return n; }, mkOsc = ctx.createOscillator.bind(ctx), mkBuf = ctx.createBufferSource.bind(ctx);
    ctx.createOscillator = () => reg(mkOsc()); ctx.createBufferSource = () => reg(mkBuf());
    try { g.an = ctx.createAnalyser(); g.an.fftSize = 2048; g.comp.connect(g.an); } catch (e){ g.an = null; }
    const n = Math.floor(ctx.sampleRate * 3), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++){ const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
    g.noise = b; return g;
  }
  S.ctx = () => G && G.ctx;
  S.now = () => G ? G.ctx.currentTime : 0;
  S.onChange = f => { subs.push(f); };
  /* must be called from a click or key press: browsers do not let a page make sound before that */
  S.enable = () => { if (!AC) return null; if (!live){ try { live = build(new AC()); } catch (e){ S.ok = false; return null; } } G = live; if (live.ctx.state === 'suspended') live.ctx.resume(); return live.ctx; };
  S.setOn = on => {
    if (on && !S.enable()) on = false;
    S.on = !!on;
    if (live){ const t = live.ctx.currentTime; live.out.gain.cancelScheduledValues(t); live.out.gain.setTargetAtTime(S.on ? S.vol : 0, t, 0.09); }
    subs.forEach(f => { try { f(S.on); } catch (e){ A.fail('sound listener', e); } });
  };

  /* ---- rooms: synthetic impulse responses. High frequencies die sooner, as air and stone absorb them first. ---- */
  const ROOMS = { small: { rt: 0.35, bright: 7000, pre: 0.003 }, open: { rt: 1.5, bright: 3200, pre: 0.035, level: 0.55 }, hall: { rt: 2.6, bright: 5200, pre: 0.016 }, cathedral: { rt: 7.5, bright: 3600, pre: 0.028, rise: 0.05 } };
  S.makeIR = (ctx, rt, o) => {
    o = o || {}; const sr = ctx.sampleRate, n = Math.floor(sr * Math.min(rt * 1.2 + 0.25, 12)), buf = ctx.createBuffer(2, n, sr), pre = Math.floor((o.pre || 0.01) * sr);
    for (let ch = 0; ch < 2; ch++){
      const d = buf.getChannelData(ch); let y = 0;
      for (let i = pre; i < n; i++){
        const t = (i - pre) / sr, fc = Math.max(350, (o.bright || 5000) * Math.exp(-t / (rt * 0.5))), a = 1 - Math.exp(-2 * Math.PI * fc / sr);
        y += a * ((Math.random() * 2 - 1) - y);
        d[i] = y * Math.sqrt((2 - a) / a) * Math.pow(10, -3 * t / rt) * (o.rise ? 1 - Math.exp(-t / o.rise) : 1);   // the square root keeps the loudness of the filtered noise constant
      }
      for (let k = 0; k < 7; k++){ const i = pre + Math.floor(rnd(0.004, 0.02 + rt * 0.012) * sr * (k + 1) / 2); if (i < n) d[i] += (Math.random() < 0.5 ? -1 : 1) * 1.6 / (k + 1.5); }   // a few early reflections
    }
    return buf;
  };
  S.room = k => {
    if (!G.rooms[k]){ const r = ROOMS[k] || ROOMS.hall, cv = G.ctx.createConvolver(), inp = G.ctx.createGain(), ret = G.ctx.createGain(); cv.buffer = S.makeIR(G.ctx, r.rt, r); ret.gain.value = r.level || 1; inp.connect(cv); cv.connect(ret); ret.connect(G.bus); G.rooms[k] = inp; inp.ret = ret; }
    return G.rooms[k];
  };
  S.roomRT = k => (ROOMS[k] || ROOMS.hall).rt;
  /* send a node to the listener: dry level, optional place left to right, optional room and how much of it */
  S.out = (node, o) => {
    o = o || {}; const ctx = G.ctx; let last = node;
    if (o.pan != null && ctx.createStereoPanner){ const p = ctx.createStereoPanner(); p.pan.value = A.clamp(o.pan, -1, 1); last.connect(p); last = p; }
    const d = ctx.createGain(); d.gain.value = o.dry == null ? 1 : o.dry; last.connect(d); d.connect(G.bus);
    let w = null; if (o.room && o.wet !== 0){ w = ctx.createGain(); w.gain.value = o.wet == null ? 0.5 : o.wet; last.connect(w); w.connect(S.room(o.room)); }
    return { dry: d, wet: w };
  };

  /* ---- timbres ---- */
  const WAVES = {
    voice: n => 1 / Math.pow(n, 1.15),                              // the buzz of the vocal folds, before the mouth shapes it
    warm: n => 1 / Math.pow(n, 1.7),
    principal: n => [1, 0.52, 0.34, 0.25, 0.15, 0.11, 0.07, 0.05, 0.035, 0.025][n - 1] || 0,   // an organ's principal pipe
    flute: n => (n % 2 ? 1 : 0.18) / Math.pow(n, 2.1)
  };
  S.wave = name => {
    if (!G.waves[name]){ const N = name === 'voice' ? 40 : 16, re = new Float32Array(N + 1), im = new Float32Array(N + 1); for (let n = 1; n <= N; n++) im[n] = WAVES[name](n); G.waves[name] = G.ctx.createPeriodicWave(re, im); }
    return G.waves[name];
  };
  const handle = (ctx, srcs, g) => ({ gain: g, srcs, stop(t, rel){ t = t == null ? ctx.currentTime : t; rel = rel == null ? 1.2 : rel; try { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, rel / 3); } catch (e){ /* already stopped */ } srcs.forEach(s => { try { s.stop(t + rel * 2); } catch (e){ /* already stopped */ } }); } });
  const shape = (g, o, t, peak) => {   // attack, optional length, release
    const a = o.a == null ? 1.5 : o.a; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a);
    if (o.dur != null){ const r = o.r == null ? 1.5 : o.r, e = t + Math.max(a, o.dur); g.gain.setValueAtTime(peak, e); g.gain.linearRampToValueAtTime(0, e + r); return e + r + 0.05; }
    return null;
  };

  /* sung voices. Every note is sung by a few voices with their own small pitch drift and vibrato; they share one set of
     formant filters, the resonances of the mouth and throat that make a vowel. Formant values: standard tables for sung vowels. */
  const VOW = { ba: [[600, 1040, 2250], [0, -7, -9], [60, 70, 110]], bo: [[400, 750, 2400], [0, -11, -21], [40, 80, 100]], bu: [[350, 600, 2400], [0, -20, -32], [40, 80, 100]],
    ta: [[650, 1080, 2650], [0, -6, -7], [80, 90, 120]], to: [[400, 800, 2600], [0, -10, -12], [40, 80, 100]], tu: [[350, 600, 2700], [0, -20, -17], [40, 60, 100]],
    aa: [[800, 1150, 2800], [0, -4, -20], [80, 90, 120]], ao: [[450, 800, 2830], [0, -9, -16], [70, 80, 100]], au: [[325, 700, 2530], [0, -12, -30], [50, 60, 170]],
    sa: [[800, 1150, 2900], [0, -6, -32], [80, 90, 120]], so: [[450, 800, 2830], [0, -11, -22], [70, 80, 100]], su: [[325, 700, 2700], [0, -16, -35], [50, 60, 170]] };
  const reg = f => f < 160 ? 'b' : f < 270 ? 't' : f < 450 ? 'a' : 's';
  S.formants = (f, vowel) => {   // -> { in, out } : feed a buzzing source into .in
    const ctx = G.ctx, F = VOW[reg(f) + (vowel || 'a')], inp = ctx.createGain(), out = ctx.createGain();
    F[0].forEach((fc, i) => { const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = i === 0 ? Math.max(fc, f * 1.03) : fc; bp.Q.value = bp.frequency.value / (F[2][i] * 1.25); const g = ctx.createGain(); g.gain.value = db(F[1][i]); inp.connect(bp); bp.connect(g); g.connect(out); });
    return { in: inp, out };
  };
  S.voices = (freqs, o) => {
    o = o || {}; const ctx = G.ctx, t = o.t == null ? ctx.currentTime : o.t, per = o.per || 3, g = ctx.createGain(), srcs = [];
    freqs.forEach(f => {
      const bank = S.formants(f, o.vowel); bank.out.connect(g);
      for (let k = 0; k < per; k++){
        const osc = ctx.createOscillator(); osc.setPeriodicWave(S.wave('voice')); osc.frequency.value = f; osc.detune.value = rnd(-10, 10);
        const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = rnd(4.6, 6.1); lg.gain.value = rnd(5, 12); lfo.connect(lg); lg.connect(osc.detune);
        const vg = ctx.createGain(); vg.gain.value = 1 / per; osc.connect(vg); vg.connect(bank.in); osc.start(t); lfo.start(t); srcs.push(osc, lfo);
      }
    });
    const end = shape(g, Object.assign({ a: 2.2, r: 2.5 }, o), t, o.gain == null ? 0.16 : o.gain); if (end) srcs.forEach(s => s.stop(end));
    S.out(g, { pan: o.pan, dry: o.dry == null ? 0.55 : o.dry, room: o.room || 'cathedral', wet: o.wet == null ? 0.6 : o.wet });
    return handle(ctx, srcs, g);
  };
  /* organ: a principal pipe at pitch, one an octave above, and a deep pipe an octave below for bass notes */
  S.organ = (freqs, o) => {
    o = o || {}; const ctx = G.ctx, t = o.t == null ? ctx.currentTime : o.t, g = ctx.createGain(), srcs = [];
    const pipe = (f, lvl, wave) => { const osc = ctx.createOscillator(); if (wave) osc.setPeriodicWave(S.wave(wave)); else osc.type = 'sine'; osc.frequency.value = f; osc.detune.value = rnd(-3, 3); const vg = ctx.createGain(); vg.gain.value = lvl; osc.connect(vg); vg.connect(g); osc.start(t); srcs.push(osc); };
    freqs.forEach(f => { pipe(f, 1, 'principal'); pipe(f * 2, 0.3, 'principal'); if (f < 150) pipe(f / 2, 0.75); if (o.bright) pipe(f * 3, 0.1, 'flute'); });
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.cutoff || 4200; g.connect(lp);
    const end = shape(g, Object.assign({ a: 0.09, r: 0.25 }, o), t, (o.gain == null ? 0.1 : o.gain) / Math.sqrt(Math.max(1, freqs.length) / 3)); if (end) srcs.forEach(s => s.stop(end));
    S.out(lp, { pan: o.pan, dry: o.dry == null ? 0.5 : o.dry, room: o.room || 'cathedral', wet: o.wet == null ? 0.7 : o.wet });
    return handle(ctx, srcs, g);
  };
  /* a soft sustained pad: three slightly mistuned warm tones per note */
  S.pad = (freqs, o) => {
    o = o || {}; const ctx = G.ctx, t = o.t == null ? ctx.currentTime : o.t, g = ctx.createGain(), srcs = [];
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.cutoff || 1600; lp.Q.value = 0.4;
    freqs.forEach(f => [-7, 0, 6].forEach(c => { const osc = ctx.createOscillator(); if (o.wave === 'sine') osc.type = 'sine'; else osc.setPeriodicWave(S.wave(o.wave || 'warm')); osc.frequency.value = f; osc.detune.value = c + rnd(-2, 2); const vg = ctx.createGain(); vg.gain.value = 0.33; osc.connect(vg); vg.connect(lp); osc.start(t); srcs.push(osc); }));
    lp.connect(g);
    const end = shape(g, Object.assign({ a: 3, r: 3 }, o), t, (o.gain == null ? 0.1 : o.gain) / Math.sqrt(Math.max(1, freqs.length) / 2)); if (end) srcs.forEach(s => s.stop(end));
    S.out(g, { pan: o.pan, dry: o.dry == null ? 0.6 : o.dry, room: o.room || 'hall', wet: o.wet == null ? 0.5 : o.wet });
    const h = handle(ctx, srcs, g); h.filter = lp; return h;
  };
  /* one plain tone with its own envelope: the building block for overtones, pings and sub-bass */
  S.tone = (f, o) => {
    o = o || {}; const ctx = G.ctx, t = o.t == null ? ctx.currentTime : o.t, osc = ctx.createOscillator(), g = ctx.createGain();
    if (o.wave) osc.setPeriodicWave(S.wave(o.wave)); else osc.type = o.type || 'sine'; osc.frequency.value = f; osc.connect(g); osc.start(t);
    const end = shape(g, o, t, o.gain == null ? 0.1 : o.gain); if (end) osc.stop(end);
    S.out(g, { pan: o.pan, dry: o.dry, room: o.room, wet: o.wet });
    const h = handle(ctx, [osc], g); h.osc = osc; return h;
  };
  /* a bell: partials of a tuned church bell (hum, prime, minor third, fifth, octave and above), each dying at its own rate */
  S.bell = (f, o) => {
    o = o || {}; const ctx = G.ctx, t = o.t == null ? ctx.currentTime : o.t, g = ctx.createGain(), len = o.len || 6;
    [[0.5, 0.5, 1.2], [1, 1, 1], [1.2, 0.55, 0.8], [1.5, 0.3, 0.6], [2, 0.6, 0.5], [2.5, 0.2, 0.35], [3, 0.22, 0.3], [4, 0.14, 0.2], [5.2, 0.06, 0.12]].forEach(([r, a, d]) => {
      const osc = ctx.createOscillator(), pg = ctx.createGain(); osc.frequency.value = f * r * (1 + rnd(-0.002, 0.002)); pg.gain.setValueAtTime(0, t); pg.gain.linearRampToValueAtTime(a, t + 0.006); pg.gain.setTargetAtTime(0, t + 0.006, len * d / 4.5); osc.connect(pg); pg.connect(g); osc.start(t); osc.stop(t + len * d * 1.7 + 0.5); });
    g.gain.value = o.gain == null ? 0.1 : o.gain; S.out(g, { pan: o.pan, dry: o.dry == null ? 0.7 : o.dry, room: o.room || 'hall', wet: o.wet == null ? 0.6 : o.wet });
  };
  /* filtered noise that plays until stopped: wind, rain, the hush of a large room */
  S.noise = o => {
    o = o || {}; const ctx = G.ctx, t = o.t == null ? ctx.currentTime : o.t, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = G.noise; src.loop = true; src.loopStart = 0; src.playbackRate.value = o.rate || 1; f.type = o.type || 'bandpass'; f.frequency.value = o.f || 600; f.Q.value = o.q == null ? 0.7 : o.q;
    src.connect(f); f.connect(g); g.gain.value = 0; g.gain.setTargetAtTime(o.gain == null ? 0.05 : o.gain, t, o.a || 1); src.start(t, rnd(0, 2.5));
    S.out(g, { pan: o.pan, dry: o.dry, room: o.room, wet: o.wet });
    const h = handle(ctx, [src], g); h.filter = f; return h;
  };
  /* a short burst of noise through a filter: a footstep, a clap, a raindrop */
  S.hit = o => {
    o = o || {}; const ctx = G.ctx, t = o.t == null ? ctx.currentTime : o.t, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), len = o.len || 0.05;
    src.buffer = G.noise; f.type = o.type || 'bandpass'; f.frequency.value = o.f || 1500; f.Q.value = o.q == null ? 1 : o.q; src.connect(f); f.connect(g);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.gain == null ? 0.2 : o.gain, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0005, t + len); src.start(t, rnd(0, 2.8), len + 0.05);
    S.out(g, { pan: o.pan, dry: o.dry == null ? 1 : o.dry, room: o.room, wet: o.wet });
  };
  S.step = (t, o) => { o = o || {}; const k = o.gain == null ? 1 : o.gain; S.hit({ t, f: 180, q: 0.8, len: 0.09, gain: 0.5 * k, room: o.room, wet: o.wet, dry: o.dry, pan: o.pan }); S.hit({ t: t + 0.004, f: 2400, q: 0.9, len: 0.03, gain: 0.1 * k, room: o.room, wet: o.wet, dry: o.dry, pan: o.pan }); };
  S.clap = (t, o) => { o = o || {}; const k = o.gain == null ? 1 : o.gain; [0, 0.011, 0.02].forEach((d, i) => S.hit({ t: t + d, f: rnd(1100, 1900), q: 0.7, len: i === 2 ? 0.12 : 0.02, gain: 0.5 * k, room: o.room, wet: o.wet, dry: o.dry, pan: o.pan })); };
  /* a bird: a short whistle that slides in pitch. kind 0 falling whistle, 1 two notes, 2 trill, 3 rising chirps */
  S.bird = (t, o) => {
    o = o || {}; const ctx = G.ctx, kind = o.kind == null ? Math.floor(rnd(0, 4)) : o.kind, base = o.f || rnd(2300, 4600), g = ctx.createGain(), osc = ctx.createOscillator(); osc.type = 'sine'; osc.connect(g);
    const lvl = o.gain == null ? 0.03 : o.gain, note = (t0, d, f0, f1) => { osc.frequency.setValueAtTime(f0, t0); osc.frequency.exponentialRampToValueAtTime(f1, t0 + d); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(lvl, t0 + Math.min(0.02, d / 3)); g.gain.linearRampToValueAtTime(0, t0 + d); };
    let end = t; g.gain.setValueAtTime(0, t);
    if (kind === 0){ note(t, 0.28, base * 1.25, base * 0.9); end = t + 0.3; }
    else if (kind === 1){ note(t, 0.13, base, base * 1.04); note(t + 0.19, 0.2, base * 0.8, base * 0.76); end = t + 0.42; }
    else if (kind === 2){ const n = Math.floor(rnd(6, 13)); for (let i = 0; i < n; i++) note(t + i * 0.055, 0.04, base * 1.1, base * 0.97); end = t + n * 0.055 + 0.05; }
    else { const n = Math.floor(rnd(2, 5)); for (let i = 0; i < n; i++) note(t + i * 0.13, 0.08, base * (0.85 + i * 0.05), base * (1.15 + i * 0.05)); end = t + n * 0.13 + 0.05; }
    osc.start(t); osc.stop(end + 0.05); S.out(g, { pan: o.pan == null ? rnd(-0.9, 0.9) : o.pan, dry: 0.5, room: 'open', wet: o.wet == null ? 0.7 : o.wet });
  };
  /* thunder from a strike `km` away, heard `km / 0.343` seconds after the flash. Near: a sharp crack, then the roll.
     Far: only the low roll, because air absorbs the high frequencies on the way. Returns the delay in seconds. */
  S.thunder = (t0, km, o) => {
    o = o || {}; const ctx = G.ctx, delay = km / 0.343, t = t0 + delay, lvl = (o.gain == null ? 1 : o.gain) * 1.25 / (1 + km * 0.28), len = 3.5 + Math.min(8, km * 0.8);
    const src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = G.noise; src.loop = true; src.playbackRate.value = 0.5;
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.max(160, 1500 / (1 + km * 0.7)), t); lp.frequency.exponentialRampToValueAtTime(70, t + len); lp.Q.value = 0.3; src.connect(lp); lp.connect(g);
    g.gain.setValueAtTime(0, t); const bumps = 3 + Math.floor(rnd(0, 4)); let tt = t;
    for (let i = 0; i < bumps; i++){ const pk = lvl * (i === 0 ? 1 : rnd(0.35, 0.8)) * (1 - i / (bumps + 2)); g.gain.linearRampToValueAtTime(pk, tt + rnd(0.03, 0.12)); tt += rnd(0.25, len / bumps); g.gain.linearRampToValueAtTime(pk * rnd(0.2, 0.45), tt); }
    g.gain.linearRampToValueAtTime(0.0001, t + len + 1.5); src.start(t, rnd(0, 2)); src.stop(t + len + 1.7);
    S.out(g, { pan: o.pan == null ? rnd(-0.4, 0.4) : o.pan, dry: 1, room: 'open', wet: 0.5 });
    const sub = ctx.createOscillator(), sg = ctx.createGain(); sub.frequency.setValueAtTime(58, t); sub.frequency.exponentialRampToValueAtTime(34, t + 2.2); sg.gain.setValueAtTime(0, t); sg.gain.linearRampToValueAtTime(lvl * 0.28, t + 0.05); sg.gain.setTargetAtTime(0, t + 0.1, 0.8); sub.connect(sg); sg.connect(G.bus); sub.start(t); sub.stop(t + 5);
    if (km < 2.2){ const k = 1 - km / 2.2; S.hit({ t, type: 'highpass', f: 1800, q: 0.5, len: 0.16, gain: 0.9 * k * (o.gain == null ? 1 : o.gain), room: 'open', wet: 0.4 }); S.hit({ t: t + 0.03, f: 700, q: 0.5, len: 0.4, gain: 0.8 * k * (o.gain == null ? 1 : o.gain), room: 'open', wet: 0.4 }); }
    return delay;
  };
  /* an endlessly falling (or rising) tone: octave-spaced tones under a fixed loudness curve. pos is in octaves. */
  S.shepard = o => {
    o = o || {}; const ctx = G.ctx, t = ctx.currentTime, g = ctx.createGain(), N = 8, oscs = [], gs = []; g.gain.value = 0; g.gain.setTargetAtTime(o.gain == null ? 0.07 : o.gain, t, 1.2);
    for (let i = 0; i < N; i++){ const osc = ctx.createOscillator(), pg = ctx.createGain(); osc.type = 'sine'; pg.gain.value = 0; osc.connect(pg); pg.connect(g); osc.start(t); oscs.push(osc); gs.push(pg); }
    S.out(g, { dry: 0.6, room: 'hall', wet: 0.6 });
    const h = handle(ctx, oscs, g);
    h.set = pos => { const tt = ctx.currentTime, fr = ((pos % 1) + 1) % 1; for (let i = 0; i < N; i++){ const oct = i + fr, f = 27.5 * Math.pow(2, oct), w = Math.exp(-Math.pow((oct - 4) / 1.5, 2)); oscs[i].frequency.setTargetAtTime(f, tt, 0.06); gs[i].gain.setTargetAtTime(w / 2.6, tt, 0.06); } };
    h.set(o.pos || 0); return h;
  };

  /* Silence everything that is playing or scheduled: used when a scene is left. The old bus fades out in a fraction of a second,
     every source is stopped, and later sounds get a new bus and new rooms, so no note, echo or tail of the old scene can return. */
  S.cut = () => {
    if (!G) return; const ctx = G.ctx, t = ctx.currentTime, old = G.bus, rooms = Object.values(G.rooms), srcs = Array.from(G.live);
    try { old.gain.cancelScheduledValues(t); old.gain.setValueAtTime(old.gain.value, t); old.gain.linearRampToValueAtTime(0, t + 0.18); } catch (e){ /* closed context */ }
    G.bus = ctx.createGain(); G.bus.connect(G.mix); G.rooms = {}; G.live.clear();
    srcs.forEach(s => { try { s.stop(t + 0.22); } catch (e){ /* never started, or already stopped */ } });
    setTimeout(() => { try { old.disconnect(); rooms.forEach(r => { r.disconnect(); if (r.ret) r.ret.disconnect(); }); } catch (e){ /* already gone */ } }, 400);
  };
  /* the level at the output right now, in dB (for tests: after S.cut it must fall to silence) */
  S.level = () => { if (!G || !G.an) return null; const b = new Float32Array(G.an.fftSize); G.an.getFloatTimeDomainData(b); let q = 0; for (let i = 0; i < b.length; i++) q += b[i] * b[i]; const r = Math.sqrt(q / b.length); return r > 0 ? +(20 * Math.log10(r)).toFixed(1) : -160; };
  S.liveCount = () => G ? G.live.size : 0;

  /* ---- a scheduler: fn(t0, t1) is asked every 100 ms to schedule the sounds that fall between t0 and t1 ---- */
  S.ticker = fn => { let last = S.now() + 0.05, id = setInterval(() => { if (!G || !S.on) { last = S.now() + 0.05; return; } const now = S.now(), to = now + 0.3; if (to > last){ try { fn(Math.max(last, now + 0.02), to); } catch (e){ A.fail('sound ticker', e); } last = to; } }, 100); return { stop(){ clearInterval(id); } }; };

  /* ---- offline rendering and measurement, for tests ---- */
  function fft(re, im){ const n = re.length; for (let i = 1, j = 0; i < n; i++){ let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j){ let x = re[i]; re[i] = re[j]; re[j] = x; x = im[i]; im[i] = im[j]; im[j] = x; } }
    for (let len = 2; len <= n; len <<= 1){ const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang); for (let i = 0; i < n; i += len){ let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++){ const a = i + k, b = a + len / 2, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } } } }
  S.stats = buf => {
    const L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L, n = L.length, sr = buf.sampleRate, toDb = x => x > 0 ? +(20 * Math.log10(x)).toFixed(1) : -120;
    let pk = 0, sq = 0; const secs = []; let acc = 0;
    for (let i = 0; i < n; i++){ const a = Math.abs(L[i]), b = Math.abs(R[i]); if (a > pk) pk = a; if (b > pk) pk = b; const e = (L[i] * L[i] + R[i] * R[i]) / 2; sq += e; acc += e; if ((i + 1) % sr === 0){ secs.push(toDb(Math.sqrt(acc / sr))); acc = 0; } }
    const N = 8192, edges = [20, 60, 250, 1000, 4000, 12000], bands = new Float64Array(edges.length - 1); let frames = 0;
    for (let s = 0; s + N <= n; s += N * 2){ const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = (L[s + i] + R[s + i]) / 2 * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)); fft(re, im); frames++;
      for (let k = 1; k < N / 2; k++){ const f = k * sr / N, p = re[k] * re[k] + im[k] * im[k]; for (let b = 0; b < bands.length; b++) if (f >= edges[b] && f < edges[b + 1]){ bands[b] += p; break; } } }
    const tot = bands.reduce((a, b) => a + b, 0) || 1;
    return { seconds: +(n / sr).toFixed(1), peakDb: toDb(pk), rmsDb: toDb(Math.sqrt(sq / n)), perSecondDb: secs, bandShare: Object.fromEntries(Array.from(bands).map((b, i) => [edges[i] + '-' + edges[i + 1], +(b / tot).toFixed(3)])), clipped: pk >= 0.999 };
  };
  S.offline = (secs, fn) => {
    const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OC) return Promise.reject(new Error('no offline audio'));
    const c = new OC(2, Math.ceil(secs * 44100), 44100), g = build(c), keep = G; g.out.gain.value = S.vol; G = g;
    try { fn(c); } finally { G = keep; }
    return c.startRendering().then(S.stats);
  };
})();
