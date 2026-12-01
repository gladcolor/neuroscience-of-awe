/* Around you, Sunrise: a drawn landscape whose light follows the sun's elevation, with the numbers that reach the eye
   (illuminance, air path, color, horizon distance) and the path of the signal from photon to feeling, step by step.
   The landscape is a stylized picture; the numbers come from the formulas and typical clear-sky values below. */
(function(){
  'use strict';
  const A = window.AWE, T = window.THREE, { $, $$, esc } = A;
  const D2R = Math.PI / 180, R_EARTH = 6371;
  /* ---- models ---- */
  const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const css = c => '#' + c.map(v => Math.round(A.clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
  const interp = (keys, e, f) => { let i = 0; while (i < keys.length - 2 && e > keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1], t = A.clamp((e - a[0]) / (b[0] - a[0]), 0, 1); return f(a[1], b[1], t); };
  // the sky by sun elevation (degrees): zenith, horizon, the band of color near the sun, clouds, how strong the glow is, how many stars
  const SKY = [[-12, { zen: '#060a1e', hor: '#121a3e', band: '#1b2452', cloud: '#1a1f38', glow: 0, star: 1 }], [-8, { zen: '#0c1438', hor: '#2a2f6a', band: '#4a3f86', cloud: '#2c2a52', glow: 0.1, star: 0.7 }],
    [-6, { zen: '#13205a', hor: '#4d4a96', band: '#b0688f', cloud: '#5d4f7a', glow: 0.25, star: 0.35 }], [-3, { zen: '#1e3a8a', hor: '#8f7fc0', band: '#ff9a6a', cloud: '#e58a7a', glow: 0.6, star: 0.05 }],
    [-0.8, { zen: '#2f55ad', hor: '#c9a6c4', band: '#ffb066', cloud: '#ffab7a', glow: 0.9, star: 0 }], [1.5, { zen: '#3f6fc6', hor: '#ffd1a3', band: '#ffc070', cloud: '#ffd0a0', glow: 1, star: 0 }],
    [5, { zen: '#4a84d6', hor: '#cfe0f2', band: '#ffe2b0', cloud: '#fff0dc', glow: 0.9, star: 0 }], [12, { zen: '#4e90e2', hor: '#d9e8f7', band: '#f4f0e6', cloud: '#ffffff', glow: 0.7, star: 0 }]];
  const skyAt = e => interp(SKY, e, (a, b, t) => ({ zen: mix(hex(a.zen), hex(b.zen), t), hor: mix(hex(a.hor), hex(b.hor), t), band: mix(hex(a.band), hex(b.band), t), cloud: mix(hex(a.cloud), hex(b.cloud), t), glow: A.lerp(a.glow, b.glow, t), star: A.lerp(a.star, b.star, t) }));
  const SUNC = [[-2, '#ff5230'], [0, '#ff5a36'], [2, '#ff9a52'], [5, '#ffd08a'], [12, '#fff4d6']];
  const sunCol = e => interp(SUNC, e, (a, b, t) => mix(hex(a), hex(b), t));
  // light on open ground under a clear sky (log10 of lux), typical values
  const LUX = [[-12, -2.1], [-9, -0.9], [-6, 0.53], [-3, 1.6], [0, 2.6], [3, 3.3], [6, 3.75], [9, 3.98], [12, 4.11]];
  const luxAt = e => Math.pow(10, interp(LUX, e, A.lerp));
  // how much air the sunlight crosses, in units of the air overhead (Kasten and Young, 1989)
  const airMass = e => { const z = 90 - e; return 1 / (Math.cos(z * D2R) + 0.50572 * Math.pow(96.07995 - z, -1.6364)); };
  const KELVIN = [[3, 3000], [8, 3800], [12, 4200]];   // rough color temperature of the low sun's direct light
  const horizonKm = h => Math.sqrt(2 * R_EARTH * h / 1000 + Math.pow(h / 1000, 2));
  A.sunModel = { luxAt, airMass, horizonKm, skyAt };
  const fmt = n => n >= 100 ? Math.round(n).toLocaleString('en-US') : n >= 10 ? n.toFixed(0) : n >= 1 ? n.toFixed(1) : n >= 0.1 ? n.toFixed(2) : n.toFixed(3);
  const phase = e => e < -6 ? ['nautical twilight', 'the horizon is just visible; the brightest stars are out'] : e < -0.83 ? ['civil twilight', e < -4 ? 'the blue hour' : 'color builds along the horizon']
    : e < 0.3 ? ['sunrise', 'the upper edge of the sun clears the horizon'] : e < 6 ? ['golden hour', 'low, warm light and long shadows'] : ['morning', 'full daylight is building'];
  const likeLux = l => l < 0.05 ? 'darker than a full moon' : l < 0.4 ? 'about a full moon' : l < 20 ? 'a deep twilight' : l < 150 ? 'a dim living room' : l < 800 ? 'an office' : l < 3000 ? 'a very overcast day' : l < 12000 ? 'a bright overcast day' : 'full daylight';
  const vision = l => l < 0.03 ? ['rods only', 'shapes without color'] : l < 30 ? ['rods and cones together', 'colors begin to appear'] : ['cones', 'full color and fine detail'];

  /* ---- the eight steps from photon to feeling ---- */
  const STEPS = [
    { t: 'Light leaves the sun and crosses the air', n: ['sun', 'air'], sun: -6, cite: 'fact_illuminance,fact_colortemp',
      x: 'Sunlight is all colors. Air molecules scatter blue light far more than red (Rayleigh scattering). With the sun on the horizon its light crosses about 38 times more air than when the sun is overhead, so most of the blue is scattered out of the beam: the sun looks red, and the scattered blue fills the sky above you.' },
    { t: 'The eye forms an image', n: ['eye'], sun: -3,
      x: 'The cornea and lens focus the scene onto the retina. The pupil is wide open in twilight and narrows as the light on the ground grows more than a hundredfold, from a few lux at the start of civil twilight to several hundred at sunrise.' },
    { t: 'Three kinds of cells catch the light', n: ['ret'], sun: -1, cite: 'curcio1990,baylor1979,fact_phototransduction',
      x: 'Each retina has about 92 million rods for dim light and 4.6 million cones for color. In both, a photon changes the shape of a pigment molecule, retinal. A G protein passes this on, ion channels close, and the cell releases less glutamate: that drop in glutamate is the signal for light. A third kind of cell, a ganglion cell that holds the pigment melanopsin, simply reports how bright the world is.' },
    { t: 'Three messages leave the eye', n: ['on', 'lgn', 'sc', 'mel'], sun: 0, cite: 'hattar2002,berson2002',
      x: 'About a million fibers leave each eye in the optic nerve. Most go through the thalamus (LGN) to the visual cortex and carry the picture. Some go to the superior colliculus, which aims the eyes and head. The melanopsin cells go to the body clock.' },
    { t: 'The clock is set', n: ['mel', 'scn', 'pin'], sun: 1.5, cite: 'brainard2001,walmsley2015,legates2014',
      x: 'The suprachiasmatic nucleus is the master clock. Morning light resets it each day. The melanopsin cells respond best to blue, and the brightening sky supplies it even while the sun itself looks red. Light shuts off what is left of the night’s melatonin, and it also raises alertness directly. In mice the clock reads the shift from blue to yellow at twilight as well. A sunrise is a time signal as well as a view.' },
    { t: 'The scene becomes a space', n: ['v1', 'scene', 'hip'], sun: 3, cite: 'epstein1998,kravitz2011,okeefe1971,hafting2005',
      x: 'The visual cortex extracts edges and color. One area of the brain tells an open scene from a closed one. Another tracks which way you face. Cells in the hippocampus and next to it mark where you stand. From a 300 m hill the horizon is 62 km away.' },
    { t: 'It does not fit', n: ['fit', 'lc'], sun: 4, cite: 'keltner2003,bouret2005',
      x: 'The scene is larger and more beautiful than what your memory predicted for “a morning”. That mismatch is the need for accommodation. The locus coeruleus releases norepinephrine in the brain and attention locks onto the scene. At the same moment sympathetic nerves release norepinephrine in the iris and the skin: the pupils widen and the skin may prickle with goosebumps. This step is inferred from research on surprise. The search for this course found no recording of it during a sunrise.' },
    { t: 'The self gets small', n: ['dmn', 'awe'], sun: 6, cite: 'vanelk2019,bai2017',
      x: 'In the one study that has tested this, awe videos watched passively gave lower activity than other videos in the default mode network, which carries self-focused thought. People describe a small self. The search for this course found no test of whether the same happens at a real sunrise, or of whether norepinephrine plays a part.' }
  ];
  const NODES = { sun: [8, 100, 78, 'The sun', ''], air: [104, 100, 112, 'The air', 'scatters blue'], eye: [234, 100, 112, 'Cornea, pupil, lens', 'focus the image'], ret: [364, 100, 132, 'Retina', 'three kinds of light cells'],
    on: [526, 26, 96, 'Optic nerve', 'a million fibers'], lgn: [640, 26, 78, 'LGN', 'thalamus'], v1: [736, 26, 100, 'Visual cortex', 'edges, color'], scene: [854, 26, 124, 'Scene areas', 'place area, retrosplenial'], hip: [996, 26, 130, 'Hippocampus', 'place and grid cells'],
    sc: [526, 100, 150, 'Superior colliculus', 'aims eyes and head'],
    mel: [526, 174, 124, 'Melanopsin cells', 'how bright is it?'], scn: [668, 174, 100, 'SCN', 'the body clock'], pin: [786, 174, 112, 'Pineal gland', 'night melatonin ends'],
    fit: [700, 100, 116, 'Does it fit?', 'temporal, cingulate'], lc: [1030, 174, 124, 'Norepinephrine', 'brain, iris, skin'],
    dmn: [838, 100, 124, 'Default mode', 'network quiets'], awe: [984, 100, 56, 'Awe', ''] };
  const EDGES = [['sun', 'air'], ['air', 'eye'], ['eye', 'ret'], ['ret', 'on'], ['on', 'lgn'], ['lgn', 'v1'], ['v1', 'scene'], ['scene', 'hip'], ['ret', 'sc'], ['ret', 'mel'], ['mel', 'scn'], ['scn', 'pin'], ['v1', 'fit'], ['fit', 'dmn'], ['dmn', 'awe'], ['fit', 'lc', 'diag'], ['lc', 'awe']];
  function flowSvg(){
    const H = 40, mid = n => [NODES[n][0] + NODES[n][2] / 2, NODES[n][1] + H / 2];
    const edge = ([a, b, kind]) => { const A0 = NODES[a], B0 = NODES[b], x1 = A0[0] + A0[2], y1 = A0[1] + H / 2, x2 = B0[0], y2 = B0[1] + H / 2;
      if (kind === 'diag') return `<path class="fl-edge" data-e="${a}-${b}" d="M${x1 - 6},${A0[1] + H} L${x2 - 3},${y2 - 6}" marker-end="url(#flArr)"/>`;   // a straight line from the lower right corner, passing under the boxes of the row
      if (x2 < x1 + 6){ const [ax, ay] = mid(a), [bx, by] = mid(b); return `<path class="fl-edge" data-e="${a}-${b}" d="M${ax},${ay + (by > ay ? H / 2 : -H / 2)} L${bx},${by + (by > ay ? -H / 2 : H / 2)}" marker-end="url(#flArr)"/>`; }
      const mx = (x1 + x2) / 2; return `<path class="fl-edge" data-e="${a}-${b}" d="M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2 - 3},${y2}" marker-end="url(#flArr)"/>`; };
    return `<svg viewBox="0 0 1162 224" role="img" aria-label="Flow diagram of the path from sunlight through the eye to three brain pathways and on to awe."><defs><marker id="flArr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="context-stroke"/></marker></defs>`
      + `<text class="fl-lane" x="526" y="18">Picture</text><text class="fl-lane" x="526" y="92">Aim</text><text class="fl-lane" x="526" y="166">Clock</text><text class="fl-lane" x="736" y="92">Feeling</text>`
      + EDGES.map(edge).join('')
      + Object.entries(NODES).map(([id, [x, y, w, a, b]]) => `<g class="fl-node" data-n="${id}"><rect x="${x}" y="${y}" width="${w}" height="${H}" rx="9"/><text x="${x + w / 2}" y="${y + (b ? 17 : 24)}" text-anchor="middle">${esc(a)}</text>${b ? `<text class="sub" x="${x + w / 2}" y="${y + 31}" text-anchor="middle">${esc(b)}</text>` : ''}</g>`).join('') + '</svg>';
  }

  /* ---- state and panels ---- */
  let elev = -7, eyeH = 300, step = 0, playing = false, scene3 = null;
  function renderRead(){
    const lux = luxAt(elev), ph = phase(elev), sc = sunCol(elev), sk = skyAt(elev), d = horizonKm(eyeH), area = Math.PI * d * d, vz = vision(lux), clock = A.clamp(Math.log10(lux) / 3.5, 0, 1);
    $('#sunOut').textContent = (Math.abs(elev) < 0.05 ? 'on the horizon' : Math.abs(elev).toFixed(1) + '° ' + (elev < 0 ? 'below the horizon' : 'above the horizon'));
    $('#sunHud').innerHTML = `<span class="s-pill"><b>${esc(ph[0])}</b> · ${esc(ph[1])}</span><span class="s-pill">${fmt(lux)} lux</span>`;
    // two groups in two containers: the three numbers that stay in view, and the rest inside the "More numbers" disclosure (whose open state is then never touched)
    $('#sunRead').innerHTML = `<dt>Light on the ground</dt><dd>${fmt(lux)} lux<small>${likeLux(lux)}</small></dd>`
      + `<dt>Your vision uses</dt><dd>${vz[0]}<small>${vz[1]}</small></dd>`
      + `<dt>Horizon from here (${eyeH.toLocaleString('en-US')} m)</dt><dd>${fmt(d)} km<small>about ${(area >= 1000 ? Math.round(area / 100) * 100 : Math.round(area)).toLocaleString('en-US')} km² in a full turn</small></dd>`;
    const more = $('#sunMore'); if (!more) return;
    more.innerHTML = `<dt>Air the sunlight crosses</dt><dd>${elev >= 0 ? airMass(elev).toFixed(elev < 3 ? 0 : 1) + ' × overhead' : 'sun below horizon'}<small>${elev >= 0 ? 'with the sun overhead: 1 ×' : 'only scattered light reaches you'}</small></dd>`
      + `<dt>Color of the sun’s own light</dt><dd>${elev >= 0 ? `<i class="sw" style="--c:${css(sc)}"></i>${elev < 3 ? '3,000 K or less' : 'about ' + (Math.round(interp(KELVIN, elev, A.lerp) / 100) * 100).toLocaleString('en-US') + ' K'}` : 'not yet visible'}<small>${elev >= 0 ? 'color temperature: lower is redder. A candle: about 1,900 K; noon: about 5,700 K' : ''}</small></dd>`
      + `<dt>Sky overhead</dt><dd><i class="sw" style="--c:${css(sk.zen)}"></i>${elev < -6 ? 'deep blue' : elev < 0 ? 'blue' : 'bright blue'}</dd>`
      + `<dt>Signal to the body clock</dt><dd><span class="s-bar"><i style="width:${Math.round(clock * 100)}%"></i></span><small>grows with brightness, most with blue light</small></dd>`;
  }
  function renderSteps(){
    const s = STEPS[step];
    $('#sunSteps').innerHTML = `<p class="eyebrow">What happens in you</p><div class="s-stepn"><div class="s-dots" role="tablist" aria-label="Step">${STEPS.map((x, i) => `<button type="button" data-i="${i}" aria-current="${i === step}" aria-label="Step ${i + 1}: ${esc(x.t)}">${i + 1}</button>`).join('')}</div></div>`
      + `<h3>${step + 1}. ${esc(s.t)}</h3><p>${esc(s.x)}${s.cite ? ' ' + A.rich('{' + s.cite + '}').trim() : ''}</p>`
      + `<div class="s-nav"><button type="button" class="btn sm" data-d="-1" ${step === 0 ? 'disabled' : ''}>◀ Back</button><button type="button" class="btn sm primary" data-d="1" ${step === STEPS.length - 1 ? 'disabled' : ''}>Next ▶</button>${step >= 5 ? '<button type="button" class="btn sm" data-go="brain-awe">See it on the 3D brain ▸</button>' : ''}</div>`;
    const on = new Set(); for (let i = 0; i <= step; i++) STEPS[i].n.forEach(n => on.add(n)); const now = new Set(s.n);
    $$('#sunFlow .fl-node').forEach(g => { g.classList.toggle('on', now.has(g.dataset.n)); g.style.opacity = on.has(g.dataset.n) ? 1 : 0.45; });
    $$('#sunFlow .fl-edge').forEach(p => { const [a, b] = p.dataset.e.split('-'); p.classList.toggle('on', now.has(b) && on.has(a)); p.style.opacity = on.has(a) && on.has(b) ? 1 : 0.4; });
  }
  function setElev(e, fromSlider){ elev = A.clamp(e, -12, 12); if (!fromSlider) $('#sunEl').value = elev; renderRead(); if (scene3) scene3.light(); }
  function setStep(i, moveSun){ step = A.clamp(i, 0, STEPS.length - 1); renderSteps(); if (moveSun && !playing && STEPS[step].sun != null) glide(STEPS[step].sun); }
  let glideTo = null;
  function glide(e){ glideTo = e; if (scene3) scene3.st.poke(); else setElev(e); }

  /* ---- the picture: photographs of one view from night to morning, a series for each place to stand, dissolved into
     one another as the sun moves. They are AI-generated illustrations, like the scenes in Experience; the summit series is
     the one used by the Dawn scene. ---- */
  const SERIES = {
    beach: ['sun_beach_a', 'sun_beach_b', 'sun_beach_c', 'sun_beach_d', 'sun_beach_e'],
    hill: ['sun_hill_a', 'sun_hill_b', 'sun_hill_c', 'sun_hill_d', 'sun_hill_e'],
    summit: ['dawn_a', 'dawn_b', 'dawn_c', 'dawn_d', 'dawn_e']
  };
  const AT = [-16, -9, -3, -0.3, 10];   // the sun elevation each picture shows, in degrees
  function build(){
    const host = $('#sunStage'), box = document.createElement('div'); box.className = 's-photo'; host.insertBefore(box, host.firstChild);
    const sets = {}; let cur = null, raf = 0, last = 0;
    const where = () => eyeH <= 2 ? 'beach' : eyeH <= 300 ? 'hill' : 'summit';
    function light(){
      if (!cur) return; const e = A.clamp(elev, AT[0], AT[AT.length - 1]); let i = 0; while (i < AT.length - 2 && e > AT[i + 1]) i++;
      const f = A.clamp((e - AT[i]) / (AT[i + 1] - AT[i]), 0, 1);
      sets[cur].forEach((im, j) => { im.style.opacity = j === i ? '1' : j === i + 1 ? f.toFixed(3) : '0'; });
    }
    function place(){
      const k = where();
      if (!sets[k]) sets[k] = SERIES[k].map(n => { const im = document.createElement('img'); im.alt = ''; im.decoding = 'async'; im.src = A.media(n); im.className = 's-layer'; im.style.opacity = '0'; box.appendChild(im); return im; });
      if (cur && cur !== k) sets[cur].forEach(im => { im.style.opacity = '0'; });
      cur = k; box.dataset.place = k; light();
    }
    function tick(now){
      const dt = Math.min(0.1, (now - last) / 1000); last = now; let live = false;
      if (playing){ setElev(elev + dt * (A.reduced ? 3 : 0.75)); live = true; if (elev >= 10){ playing = false; $('#sunPlay').textContent = '▶ Play sunrise'; } }
      else if (glideTo != null){ const d = glideTo - elev; if (Math.abs(d) < 0.05){ setElev(glideTo); glideTo = null; } else { setElev(elev + Math.sign(d) * Math.min(Math.abs(d), dt * (A.reduced ? 60 : 5))); live = true; } }
      raf = live ? requestAnimationFrame(tick) : 0;
    }
    const poke = () => { if (!raf){ last = performance.now(); raf = requestAnimationFrame(tick); } };
    place();
    return { st: { poke }, light, place };
  }

  function init(){
    $('#sunFlow').innerHTML = flowSvg(); renderRead(); renderSteps();
    $('#sunEl').addEventListener('input', e => { playing = false; glideTo = null; $('#sunPlay').textContent = '▶ Play sunrise'; setElev(+e.target.value, true); });
    $('#sunPlay').addEventListener('click', e => { playing = !playing; glideTo = null; if (playing && elev > 8) setElev(-9); e.currentTarget.textContent = playing ? '❚❚ Pause' : '▶ Play sunrise'; if (scene3) scene3.st.poke(); });
    $('#sunEye').addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (!b) return; eyeH = +b.dataset.h; $$('#sunEye button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); renderRead(); if (scene3) scene3.place(); });
    $('#sunSteps').addEventListener('click', e => { const i = e.target.closest('[data-i]'), d = e.target.closest('[data-d]'); if (i) setStep(+i.dataset.i, true); else if (d && !d.disabled) setStep(step + +d.dataset.d, true); });
    $('#sunFlow').addEventListener('click', e => { const g = e.target.closest('.fl-node'); if (!g) return; const i = STEPS.findIndex(s => s.n.includes(g.dataset.n)); if (i >= 0) setStep(i, true); });
    try { scene3 = build(); } catch (e){ A.fail('sunrise pictures', e); }
  }
  A.space = A.space || {}; A.space.sun = { init, setElev, setStep, state: () => ({ elev, eyeH, step, playing }) };
})();
