/* Around you, Geography: a terrain with a viewer you can drag. The page computes the viewshed (everything visible from the
   viewer) by casting rays over a grid of heights, as a GIS does. Below it: candidate predictors of awe that can be mapped. */
(function(){
  'use strict';
  const A = window.AWE, { $, esc } = A, NX = 200, NY = 130, CELL = 150;   // 30 km by 19.5 km on a 150 m grid
  let Hm = null, base = null, vis = null, ox = 46, oy = 92, eyeH = 1.7, cv, g, stat = {};
  function terrain(){
    let seed = 20261130; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const G = 9, grids = [1, 2, 4, 8, 16].map(f => { const w = G * f + 2, a = new Float32Array(w * w); for (let i = 0; i < a.length; i++) a[i] = rnd(); return { w, a, f }; });
    const noise = (x, y) => { let v = 0, amp = 1, tot = 0; for (const gr of grids){ const fx = x * G * gr.f / NX, fy = y * G * gr.f / NX, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), q = (i, j) => gr.a[(iy + j) * gr.w + ix + i]; v += amp * ((q(0, 0) * (1 - sx) + q(1, 0) * sx) * (1 - sy) + (q(0, 1) * (1 - sx) + q(1, 1) * sx) * sy); tot += amp; amp *= 0.5; } return v / tot; };
    Hm = new Float32Array(NX * NY);
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++){
      const n = noise(x, y), ridge = Math.exp(-Math.pow((y - (38 + 16 * Math.sin(x / 31))) / 15, 2)), peak = Math.exp(-(Math.pow(x - 132, 2) + Math.pow(y - 44, 2)) / 420), valley = Math.exp(-Math.pow((y - (96 + 9 * Math.sin(x / 23 + 1))) / 9, 2));
      Hm[y * NX + x] = Math.max(0, 260 + 900 * Math.pow(n, 1.6) + 720 * ridge * (0.55 + 0.9 * n) + 620 * peak - 300 * valley);
    }
    base = new Uint8ClampedArray(NX * NY * 3);
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++){
      const h = Hm[y * NX + x], hx = Hm[y * NX + Math.min(NX - 1, x + 1)] - Hm[y * NX + Math.max(0, x - 1)], hy = Hm[Math.min(NY - 1, y + 1) * NX + x] - Hm[Math.max(0, y - 1) * NX + x];
      const shade = A.clamp(0.72 + (-hx - hy) / 300, 0.3, 1.25), t = A.clamp((h - 200) / 1800, 0, 1), c = t < 0.25 ? [86, 122, 84] : t < 0.5 ? [132, 142, 96] : t < 0.75 ? [150, 128, 100] : [222, 222, 226], k = y * NX * 3 + x * 3;
      base[k] = c[0] * shade; base[k + 1] = c[1] * shade; base[k + 2] = c[2] * shade;
    }
  }
  /* cast rays from the viewer: a cell is visible if its slope from the eye is at least the steepest slope met so far */
  function viewshed(px, py, eye, rays, out){
    const h0 = Hm[py * NX + px] + eye; let count = 0, far = 0, fx = px, fy = py; if (out) out.fill(0);
    const seen = out || new Uint8Array(NX * NY);
    for (let r = 0; r < rays; r++){
      const a = r / rays * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a); let top = -1e9;
      for (let s = 1; s < 260; s++){ const x = Math.round(px + dx * s), y = Math.round(py + dy * s); if (x < 0 || y < 0 || x >= NX || y >= NY) break; const k = y * NX + x, slope = (Hm[k] - h0) / (s * CELL);
        if (slope >= top){ top = slope; if (!seen[k]){ seen[k] = 1; count++; } if (s > far){ far = s; fx = x; fy = y; } } }
    }
    if (!out) for (let i = 0; i < seen.length; i++) seen[i] = 0;
    return { count, far: far * CELL / 1000, fx, fy };
  }
  function draw(){
    const r = viewshed(ox, oy, eyeH, 900, vis), img = g.createImageData(NX, NY), d = img.data; vis[oy * NX + ox] = 1;
    for (let i = 0; i < NX * NY; i++){ const v = vis[i], k = i * 3; d[i * 4] = base[k] * (v ? 1.12 : 0.34); d[i * 4 + 1] = base[k + 1] * (v ? 1.1 : 0.36); d[i * 4 + 2] = base[k + 2] * (v ? 1 : 0.46); d[i * 4 + 3] = 255; }
    const off = draw.off || (draw.off = Object.assign(document.createElement('canvas'), { width: NX, height: NY })); off.getContext('2d').putImageData(img, 0, 0);
    g.imageSmoothingEnabled = true; g.drawImage(off, 0, 0, cv.width, cv.height);
    const sx = cv.width / NX, sy = cv.height / NY;
    g.strokeStyle = 'rgba(255,233,196,0.75)'; g.lineWidth = 1.5; g.setLineDash([5, 5]); g.beginPath(); g.moveTo((ox + 0.5) * sx, (oy + 0.5) * sy); g.lineTo((r.fx + 0.5) * sx, (r.fy + 0.5) * sy); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#fff'; g.strokeStyle = '#12131f'; g.lineWidth = 3; g.beginPath(); g.arc((ox + 0.5) * sx, (oy + 0.5) * sy, 8, 0, 6.283); g.fill(); g.stroke();
    g.fillStyle = 'rgba(8,10,20,0.7)'; g.fillRect(14, cv.height - 30, 5000 / CELL * sx + 16, 20); g.fillStyle = '#fff'; g.fillRect(22, cv.height - 15, 5000 / CELL * sx, 2); g.font = '600 12px Inter, sans-serif'; g.fillText('5 km', 22, cv.height - 18);
    let lo = 1e9, hi = -1e9; for (let y = Math.max(0, oy - 13); y <= Math.min(NY - 1, oy + 13); y++) for (let x = Math.max(0, ox - 13); x <= Math.min(NX - 1, ox + 13); x++){ const h = Hm[y * NX + x]; if (h < lo) lo = h; if (h > hi) hi = h; }
    const area = r.count * CELL * CELL / 1e6; stat = { area, share: r.count / (NX * NY), far: r.far, elev: Hm[oy * NX + ox], relief: hi - lo, x: ox, y: oy };
    $('#gRead').innerHTML = `<dt>Visible area</dt><dd>${Math.round(area)} km²<small>${Math.round(stat.share * 100)} percent of the map</small></dd><dt>Longest line of sight</dt><dd>${r.far.toFixed(1)} km</dd><dt>Your elevation</dt><dd>${Math.round(stat.elev)} m</dd><dt>Relief within 2 km</dt><dd>${Math.round(stat.relief)} m</dd>`;
  }
  const PRED = [
    ['Visible area (viewshed)', 'Land and water visible from the point at eye height, from an elevation model.', 'Copernicus DEM, USGS 3DEP', 'Long, wide views were rated most beautiful on alpine trails {schirpke2016}. The search for this course found no test against awe.', 'More area, more awe, levelling off'],
    ['Horizon distance', 'The longest unobstructed line of sight.', 'The same elevation models', 'Photos with no horizon were rated lower {seresinhe2017}; open, rugged spaces are judged vast {klatzky2017}.', 'Farther, more'],
    ['Relief', 'Range of elevation within 1 to 5 km.', 'Copernicus DEM, SRTM', 'Predicts scenic beauty and where people take photos {havinga2021,vanzanten2016}.', 'More, more'],
    ['Height above the surroundings', 'Elevation of the point minus the mean around it.', 'The same elevation models', 'Related to rated beauty {schirpke2016}. At exposed edges, expect fear as well {gordon2017}.', 'Higher, more; with fear'],
    ['Sky view factor', 'The share of the sky visible from the point, from 0 to 1.', 'Lidar surface models', 'The search for this course found no test against awe. Canyons and cathedrals have little sky and much awe.', 'Unclear'],
    ['Night-sky brightness', 'Artificial brightness overhead, from an atlas or satellite.', 'World Atlas of Artificial Night Sky Brightness, NASA Black Marble', 'Darker US states report more wonder about the universe {barragan2024,falchi2016}. The search for this course found no test in individual people.', 'Darker, more'],
    ['Sun elevation', 'The angle of the sun at that place and minute.', 'NOAA Solar Calculator', 'One of the few predictors tested against rated awe: a sunrise or sunset sky raised it, in pictures on a screen {smalley2023b}.', 'Peak near the horizon'],
    ['Weather events', 'Storm, rainbow, fog, aurora or eclipse at that place and hour.', 'ERA5 reanalysis, NASA eclipse paths', 'Rainbows and storms changed rated awe {smalley2023b}; the eclipse path changed language {goldy2022}.', 'Rare events, more'],
    ['Naturalness and water', 'Share of natural land cover and of water in the view.', 'ESA WorldCover, Global Surface Water', 'Weak on average: flat grass scores low {seresinhe2015,seresinhe2017}.', 'Weakly more'],
    ['Built height and volume', 'Height of buildings; ceiling height and volume indoors.', 'GHSL building height, published dimensions', 'In photographs of interiors, rated immensity, adornment and sanctity predicted awe {negami2021}. Pictures of monumental buildings are reported to slow people’s responses {joye2016}.', 'Larger, more'],
    ['Complexity of the skyline', 'Fractal dimension of the visible horizon.', 'From the viewshed', 'Preference peaks at middling complexity, about 1.3 {taylor2011}. The search for this course found no test against awe.', 'Highest in the middle'],
    ['Novelty against home', 'How different the place is from where the viewer lives.', 'The layers above, plus a survey', 'Familiar places gave less awe in Google Earth VR {ochadleus2023}.', 'More different, more']
  ];
  const NUMS = [
    'About 1.5 million ratings of 217,000 photographs, one for nearly every square kilometer of Great Britain {seresinhe2015,seresinhe2017}.',
    'Scenic beauty and green space are only weakly related: a rank correlation of 0.2 {seresinhe2015}.',
    'Mapped land cover and relief explain 82 percent of the variation in scenic ratings between 5 km cells {havinga2021}.',
    '2,509 people rated the same scene under six skies; sunrise and sunset raised awe {smalley2023b}.',
    '2,891,611 Twitter users in the study of the 2017 solar eclipse {goldy2022}.',
    'Awe on a scale of 1 to 7: 6.21 for mountains, storms, rainbows and sunsets; 4.34 for grass and trees; 2.16 for everyday objects {joye2015}.',
    'More than a third of humanity, 60 percent of Europeans and nearly 80 percent of North Americans cannot see the Milky Way from home {falchi2016}.',
    'The night sky is brightening by 7 to 10 percent a year, from 51,351 star counts by volunteers {kyba2023}.',
    'Asian, Hispanic and Black Americans live with about twice the neighborhood light pollution of White Americans {nadybal2020}.',
    'The brain was tested at six scales of space, from a room to a continent, in 19 people {peer2019}.'
  ];
  function init(){
    cv = $('#gCv'); g = cv.getContext('2d'); terrain(); vis = new Uint8Array(NX * NY);
    const heights = [1.7, 10, 30, 100], setEye = () => { const v = +$('#gE').value, t = v / 100; eyeH = t < 0.02 ? 1.7 : 1.7 * Math.pow(100 / 1.7, t); $('#gEo').textContent = eyeH < 3 ? 'standing, 1.7 m' : eyeH < 40 ? 'a tower, ' + Math.round(eyeH) + ' m' : 'a mast, ' + Math.round(eyeH) + ' m'; };
    setEye(); draw();
    const at = e => { const r = cv.getBoundingClientRect(); ox = A.clamp(Math.floor((e.clientX - r.left) / r.width * NX), 1, NX - 2); oy = A.clamp(Math.floor((e.clientY - r.top) / r.height * NY), 1, NY - 2); draw(); };
    let down = false; cv.addEventListener('pointerdown', e => { down = true; try { cv.setPointerCapture(e.pointerId); } catch (x){ /* synthetic */ } at(e); }); cv.addEventListener('pointermove', e => { if (down) at(e); }); cv.addEventListener('pointerup', () => { down = false; }); cv.addEventListener('pointercancel', () => { down = false; });
    cv.tabIndex = 0; cv.addEventListener('keydown', e => { const m = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]; if (m){ e.preventDefault(); ox = A.clamp(ox + m[0], 1, NX - 2); oy = A.clamp(oy + m[1], 1, NY - 2); draw(); } });
    $('#gE').addEventListener('input', () => { setEye(); draw(); });
    $('#gBest').addEventListener('click', () => { let best = -1, bx = ox, by = oy; for (let y = 4; y < NY - 4; y += 5) for (let x = 4; x < NX - 4; x += 5){ const c = viewshed(x, y, eyeH, 150).count; if (c > best){ best = c; bx = x; by = y; } } ox = bx; oy = by; draw(); });
    $('#gValley').addEventListener('click', () => { let lo = 1e9; for (let y = 6; y < NY - 6; y += 2) for (let x = 6; x < NX - 6; x += 2) if (Hm[y * NX + x] < lo){ lo = Hm[y * NX + x]; ox = x; oy = y; } draw(); });
    $('#gPred').innerHTML = A.table(['What to measure', 'How to compute it', 'Data that exist', 'Evidence so far', 'Expected direction'], PRED);
    $('#gNums').innerHTML = NUMS.map(n => `<li>${A.rich(n)}</li>`).join('');
    A.claimCheck($('#gCheck'), A.claims.geo);
  }
  A.space = A.space || {}; A.space.geo = { init, state: () => stat, move: (x, y) => { ox = x; oy = y; draw(); } };
})();
