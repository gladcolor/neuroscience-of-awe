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

  /* ---- the 3D picture ---- */
  function build(){
    const host = $('#sunStage'), st = A.Stage(host, { fov: 58, near: 0.3, far: 4000, linear: true, label: 'A drawn landscape at sunrise. The colors of the sky follow the position of the sun, which you set with the slider.' }); if (!st) return null;
    const V3 = T.Vector3, C = a => new T.Color(a[0], a[1], a[2]);
    // sky dome
    const skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { zen: { value: new V3() }, hor: { value: new V3() }, band: { value: new V3() }, sunCol: { value: new V3() }, sunDir: { value: new V3(0, 0, -1) }, glow: { value: 0 } },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 zen; uniform vec3 hor; uniform vec3 band; uniform vec3 sunCol; uniform vec3 sunDir; uniform float glow; varying vec3 vDir;'
        + 'void main(){ vec3 d = normalize(vDir); float h = d.y; vec3 col = mix(hor, zen, pow(clamp(h, 0.0, 1.0), 0.42)); if (h < 0.0) col = mix(hor, hor * 0.55, clamp(-h * 6.0, 0.0, 1.0));'
        + ' float az = max(dot(normalize(d.xz), normalize(sunDir.xz)), 0.0); col = mix(col, band, pow(az, 2.5) * exp(-abs(h) * 7.5) * 0.92);'
        + ' float sd = max(dot(d, sunDir), 0.0); col += sunCol * (pow(sd, 10.0) * 0.22 + pow(sd, 90.0) * 0.5) * glow; gl_FragColor = vec4(col, 1.0); }' });
    const sky = new T.Mesh(new T.SphereGeometry(3000, 48, 24), skyMat); st.scene.add(sky);
    // stars
    const sp = []; let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 520; i++){ const th = rnd() * Math.PI * 2, y = 0.04 + rnd() * 0.96, r = Math.sqrt(1 - y * y); sp.push(r * Math.cos(th) * 2800, y * 2800, r * Math.sin(th) * 2800); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
    const stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 1.7, sizeAttenuation: false, transparent: true, depthWrite: false })); st.scene.add(stars);
    // the sun: a disc and a halo
    const disc = new T.Mesh(new T.CircleGeometry(30, 40),   // drawn about twice its true size (half a degree across) so it can be seen
      new T.MeshBasicMaterial({ color: 0xffffff, depthWrite: false })); const halo = A.glow(0xffffff, 520, 0.9); halo.material.depthTest = true; st.scene.add(disc, halo);
    // ridges: silhouettes, paler with distance
    const ridges = [], RZ = [70, 120, 190, 290, 430, 640], RY = [8, 11, 14, 17, 19, 20], RA = [4, 5, 6, 6, 6, 5];
    RZ.forEach((z, i) => {
      const n = 160, W = z * 5, pos = [], ph = [rnd() * 9, rnd() * 9, rnd() * 9, rnd() * 9];
      for (let k = 0; k <= n; k++){ const u = k / n, x = (u - 0.5) * W, y = RY[i] + RA[i] * (0.55 * Math.sin(u * 7 + ph[0]) + 0.3 * Math.sin(u * 17 + ph[1]) + 0.15 * Math.sin(u * 41 + ph[2])) + (i < 2 ? -6 * Math.exp(-Math.pow((u - 0.5) * 7, 2)) : 0);
        pos.push(x, y, -z, x, -40, -z); }
      const idx = []; for (let k = 0; k < n; k++){ const a = k * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
      const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0x000000 })); st.scene.add(m); ridges.push(m);
    });
    // water or plain, and a streak of light on it under the sun
    const water = new T.Mesh(new T.PlaneGeometry(9000, 9000), new T.MeshBasicMaterial({ color: 0x000000 })); water.rotation.x = -Math.PI / 2; st.scene.add(water);
    const streak = new T.Mesh(new T.PlaneGeometry(26, 640), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); streak.rotation.x = -Math.PI / 2; streak.position.set(0, 0.05, -330); st.scene.add(streak);
    // clouds
    const cc = document.createElement('canvas'); cc.width = 256; cc.height = 64; const cg = cc.getContext('2d'), gr = cg.createRadialGradient(128, 32, 2, 128, 32, 128); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    cg.fillStyle = gr; cg.fillRect(0, 0, 256, 64); const ctex = new T.CanvasTexture(cc), clouds = [];
    [[-520, 150, -900, 520, 46], [260, 190, -1000, 640, 52], [620, 120, -820, 420, 34], [-180, 250, -1100, 720, 56], [-760, 210, -700, 460, 40], [40, 108, -940, 380, 26], [880, 240, -900, 560, 48]].forEach(([x, y, z, w, h]) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: ctex, transparent: true, depthWrite: false, opacity: 0.85 })); m.position.set(x, y, z); m.lookAt(0, y * 0.4, 0); st.scene.add(m); clouds.push(m); });
    // where you stand: a ledge and a person for scale
    const ground = new T.Mesh(new T.CylinderGeometry(16, 22, 6, 28, 1, false, 0, Math.PI * 2), new T.MeshBasicMaterial({ color: 0x05070d })); st.scene.add(ground);
    const pm = new T.MeshBasicMaterial({ color: 0x04060b }), person = A.person(pm); st.scene.add(person);
    // look around by dragging
    let yaw = 0, pitch = 0.07, camY = 18; const pts = new Map();
    const aim = () => { st.cam.position.set(0, camY, 0); const cp = Math.cos(pitch); st.cam.lookAt(Math.sin(yaw) * cp * 100, camY + Math.sin(pitch) * 100, -Math.cos(yaw) * cp * 100); st.poke(); };
    st.cv.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); try { st.cv.setPointerCapture(e.pointerId); } catch (x){ /* synthetic */ } });
    st.cv.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; yaw = A.clamp(yaw - (e.clientX - p[0]) * 0.004, -1.25, 1.25); pitch = A.clamp(pitch + (e.clientY - p[1]) * 0.004, -0.25, 0.95); pts.set(e.pointerId, [e.clientX, e.clientY]); aim(); });
    ['pointerup', 'pointercancel'].forEach(n => st.cv.addEventListener(n, e => pts.delete(e.pointerId)));
    st.cv.addEventListener('keydown', e => { const k = e.key; if (k === 'ArrowLeft') yaw -= 0.08; else if (k === 'ArrowRight') yaw += 0.08; else if (k === 'ArrowUp') pitch += 0.06; else if (k === 'ArrowDown') pitch -= 0.06; else return; e.preventDefault(); yaw = A.clamp(yaw, -1.25, 1.25); pitch = A.clamp(pitch, -0.25, 0.95); aim(); });
    function place(){   // the three places to stand: a beach, a hill, a summit
      camY = eyeH <= 2 ? 1.7 : eyeH <= 300 ? 18 : 62; const beach = eyeH <= 2;
      ridges.forEach((r, i) => { r.visible = !beach || i >= 4; r.position.y = beach ? -22 : 0; });
      ground.position.set(0, camY - 4.72, 4); ground.scale.set(beach ? 6 : 1, 1, beach ? 3 : 1); person.position.set(beach ? 2.6 : 3.4, camY - 1.72, -9.5); aim();
    }
    function light(){
      const s = skyAt(elev), sc = sunCol(elev), u = skyMat.uniforms, er = elev * D2R, day = A.clamp((elev + 6) / 14, 0, 1);
      u.zen.value.set(...s.zen); u.hor.value.set(...s.hor); u.band.value.set(...s.band); u.sunCol.value.set(...sc); u.glow.value = s.glow; u.sunDir.value.set(0, Math.sin(er), -Math.cos(er)).normalize();
      stars.material.opacity = s.star;
      const sd = u.sunDir.value; disc.position.set(sd.x * 2600, sd.y * 2600, sd.z * 2600); disc.lookAt(0, 0, 0); disc.scale.setScalar(2600 / 1600); disc.material.color.copy(C(mix(sc, [1, 1, 1], A.clamp((elev - 1) / 9, 0, 0.75)))); disc.visible = elev > -1.4;
      halo.position.copy(disc.position); halo.material.color.copy(C(sc)); halo.material.opacity = 0.85 * s.glow; halo.visible = elev > -4;
      const near = mix([0.02, 0.03, 0.05], [0.11, 0.16, 0.14], day);
      ridges.forEach((r, i) => r.material.color.copy(C(mix(near, s.hor, [0.06, 0.18, 0.34, 0.5, 0.64, 0.76][i]))));
      water.material.color.copy(C(mix(mix([0.02, 0.03, 0.07], s.zen, 0.35), s.hor, 0.4)));
      streak.material.color.copy(C(sc)); streak.material.opacity = A.clamp((elev + 1.5) / 4, 0, 1) * 0.5 * (1 - A.clamp((elev - 6) / 8, 0, 0.7));
      clouds.forEach((c, i) => { c.material.color.copy(C(mix(s.cloud, [1, 1, 1], i % 3 === 0 ? 0.15 : 0))); c.material.opacity = 0.5 + 0.35 * day; });
      const dark = mix([0.015, 0.02, 0.035], [0.07, 0.08, 0.07], day); ground.material.color.copy(C(dark)); pm.color.copy(C(mix([0.01, 0.015, 0.03], [0.05, 0.05, 0.06], day)));
      st.poke();
    }
    st.onFrame(dt => {
      let live = false;
      if (playing){ setElev(elev + dt * (A.reduced ? 3 : 0.75)); live = true; if (elev >= 10){ playing = false; $('#sunPlay').textContent = '▶ Play sunrise'; } }
      else if (glideTo != null){ const d = glideTo - elev; if (Math.abs(d) < 0.05){ setElev(glideTo); glideTo = null; } else { setElev(elev + Math.sign(d) * Math.min(Math.abs(d), dt * (A.reduced ? 60 : 5))); live = true; } }
      return live;
    });
    place(); light();
    return { st, light, place };
  }

  function init(){
    $('#sunFlow').innerHTML = flowSvg(); renderRead(); renderSteps();
    $('#sunEl').addEventListener('input', e => { playing = false; glideTo = null; $('#sunPlay').textContent = '▶ Play sunrise'; setElev(+e.target.value, true); });
    $('#sunPlay').addEventListener('click', e => { playing = !playing; glideTo = null; if (playing && elev > 8) setElev(-9); e.currentTarget.textContent = playing ? '❚❚ Pause' : '▶ Play sunrise'; if (scene3) scene3.st.poke(); });
    $('#sunEye').addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (!b) return; eyeH = +b.dataset.h; $$('#sunEye button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); renderRead(); if (scene3) scene3.place(); });
    $('#sunSteps').addEventListener('click', e => { const i = e.target.closest('[data-i]'), d = e.target.closest('[data-d]'); if (i) setStep(+i.dataset.i, true); else if (d && !d.disabled) setStep(step + +d.dataset.d, true); });
    $('#sunFlow').addEventListener('click', e => { const g = e.target.closest('.fl-node'); if (!g) return; const i = STEPS.findIndex(s => s.n.includes(g.dataset.n)); if (i >= 0) setStep(i, true); });
    if (A.no3d){ $('#sunStage').insertAdjacentHTML('beforeend', '<div class="nogl">The 3D library did not load, so the landscape cannot be drawn. The numbers and steps still work.</div>'); return; }
    try { scene3 = build(); } catch (e){ A.fail('sunrise 3D', e); }
  }
  A.space = A.space || {}; A.space.sun = { init, setElev, setStep, state: () => ({ elev, eyeH, step, playing }) };
})();
