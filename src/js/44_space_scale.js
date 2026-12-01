/* Around you, Scale: four kinds of space by size (after Montello, 1993), a horizon calculator (how far you
   can see from a given eye height) and an isovist explorer (how much you can see from a spot in a floor plan). */
(function(){
  'use strict';
  const A = window.AWE, { $, $$, esc } = A, R = 6371;

  /* ---- four kinds of space ---- */
  const LADDER = [
    { name: 'Figural space', c: 'var(--c-amuse)', size: 'looks smaller than your body', ex: 'A shell, a face, a painting, a map on a table.',
      take: 'At a glance, from one place, without moving.', brain: 'Object areas of the visual cortex (lateral occipital cortex, fusiform gyrus).', awe: 'Craft and fine detail: a snowflake under a lens, a page of an illuminated manuscript.', geo: 'Visual angle in degrees; level of detail.' },
    { name: 'Vista space', c: 'var(--c-amaze)', size: 'looks larger than your body, yet is seen from one spot', ex: 'A room, the inside of a cathedral, a valley, the sky at dawn.',
      take: 'By turning the eyes and head; no walking needed.', brain: 'Scene areas (parahippocampal place area, occipital place area) read the layout: open or closed, near or far.', awe: 'Most awe lives here: the sunrise, the cathedral, the canyon rim.', geo: 'Isovist or viewshed area, depth of view, distance to the horizon, share of sky.' },
    { name: 'Environmental space', c: 'var(--c-wonder)', size: 'too large to see at once', ex: 'A building, a campus, a city. You have to move through it.',
      take: 'By walking, over minutes to days, joining many views into one map.', brain: 'Place cells in the hippocampus, grid and border cells in the entorhinal cortex, heading in the retrosplenial cortex.', awe: 'A pilgrimage route, a cave system, a great city on foot.', geo: 'Path length, travel time, network distance.' },
    { name: 'Geographical space', c: 'var(--c-awe)', size: 'far too large to walk', ex: 'A country, the Earth, the galaxy. Known from maps, models and pictures.',
      take: 'Through symbols: a map shrinks it to figural size.', brain: 'The same spatial system working on maps and imagination, with knowledge stored in the temporal lobes.', awe: 'The overview effect: from orbit a region about 4,400 km across, the size of Australia, and the curve of the planet become one view from one spot. A map of the galaxy.', geo: 'Map scale, coordinates, kilometers to light-years.' }
  ];
  function renderLadder(){
    $('#scLadder').innerHTML = LADDER.map(r => `<div class="panel-c s-rung" style="--c:${r.c}"><h3>${esc(r.name)}</h3><p class="s-size">${esc(r.size)}</p><dl><dt>Examples</dt><dd>${esc(r.ex)}</dd><dt>How you take it in</dt><dd>${esc(r.take)}</dd><dt>In the brain</dt><dd>${esc(r.brain)}</dd><dt>Where awe comes in</dt><dd>${esc(r.awe)}</dd><dt>A geographer measures</dt><dd>${esc(r.geo)}</dd></dl></div>`).join('')
      + `<p class="fine" style="grid-column:1/-1; margin:0">The four classes are from ${A.cite('montello1993') || 'Montello (1993)'}; what counts is how large a space appears from where you are, so the Earth seen from an airplane is a vista. People agree closely on which scenes look vast: very open ones, or moderately open ones with rugged relief ${A.cite('klatzky2017') ? '(' + A.cite('klatzky2017') + ')' : ''}. The links to brain systems are a teaching summary of work on scenes, place cells and grid cells ${A.cite('epstein2008', 'hafting2005', 'solstad2008', 'doeller2010') ? '(' + A.cite('epstein2008', 'hafting2005', 'solstad2008', 'doeller2010') + ')' : ''}.</p>`;
  }

  /* ---- the horizon ---- */
  const MARKS = [['Standing', 1.7], ['Lighthouse', 30], ['Tall tower', 300], ['Mountain top', 3000], ['Airliner', 11000], ['Edge of space', 100000], ['Space station', 400000]];
  const hOf = t => Math.pow(10, t / 1000 * 5.602);   // slider 0..1000 -> 1 m .. 400 km, evenly on a log scale
  const tOf = h => Math.round(Math.log10(h) / 5.602 * 1000);
  const horizon = h => { const k = h / 1000, d = Math.sqrt(2 * R * k + k * k), cap = 2 * Math.PI * R * R * k / (R + k), dip = Math.acos(R / (R + k)) * 180 / Math.PI; return { d, cap, share: k / (2 * (R + k)), dip }; };
  A.horizon = horizon;
  const nice = v => v >= 100 ? Math.round(v).toLocaleString('en-US') : v >= 10 ? v.toFixed(0) : v.toFixed(1);
  const hTxt = h => h < 1000 ? (h < 10 ? h.toFixed(1) : Math.round(h)) + ' m' : (h / 1000 < 10 ? (h / 1000).toFixed(1) : Math.round(h / 1000).toLocaleString('en-US')) + ' km';
  /* the same kind of view, the sea horizon, photographed from each preset height (AI-generated illustrations) */
  const VIEWS = [[1.7, 'hz_1', 'from a beach'], [30, 'hz_30', 'from a lighthouse'], [300, 'hz_300', 'from a tall tower'], [3000, 'hz_3000', 'from a mountain top'], [11000, 'hz_11k', 'from an airliner'], [100000, 'hz_100k', 'from the edge of space'], [400000, 'hz_400k', 'from a space station']];
  let hzImgs = null;
  function hzView(h){
    const box = $('#scHz');
    if (!hzImgs){ box.innerHTML = '<div class="s-hzview"></div><div class="s-hzdia"></div><span class="s-hzcap"></span>'; hzImgs = VIEWS.map(([, n]) => { const im = document.createElement('img'); im.alt = ''; im.decoding = 'async'; im.src = A.media(n); im.className = 's-hzimg'; $('.s-hzview', box).appendChild(im); return im; }); }
    let k = 0; VIEWS.forEach((v, i) => { if (Math.abs(Math.log10(v[0] / h)) < Math.abs(Math.log10(VIEWS[k][0] / h))) k = i; });
    hzImgs.forEach((im, i) => im.classList.toggle('on', i === k));
    $('.s-hzcap', box).textContent = 'The view ' + VIEWS[k][2] + ', about ' + hTxt(VIEWS[k][0]) + ' up · AI-generated';
  }
  function renderHz(){
    const h = hOf(+$('#scH').value), z = horizon(h); hzView(h);
    // a schematic: the curve of the Earth is drawn far too strong at low heights, so the geometry stays visible
    const a = A.clamp(Math.pow(z.dip / 19.6, 0.36), 0.12, 1) * 0.62, Rv = 330, cx = 320, cy = 168 + Rv, ex = cx, ey = cy - Rv - 26 - 96 * Math.pow(z.dip / 19.6, 0.5);
    const hx = cx + Rv * Math.sin(a), hy = cy - Rv * Math.cos(a), hx2 = cx - Rv * Math.sin(a);
    $('#scHz .s-hzdia').innerHTML = `<svg viewBox="0 0 640 300" role="img" aria-label="Diagram: an eye above the curved Earth, with sight lines touching the surface at the horizon."><defs><radialGradient id="hzE" cx="50%" cy="0%" r="100%"><stop offset="0" stop-color="#2a4d86"/><stop offset="1" stop-color="#0d1a36"/></radialGradient></defs>`
      + `<circle cx="${cx}" cy="${cy}" r="${Rv}" fill="url(#hzE)" stroke="#5f86c6" stroke-width="1.5"/>`
      + `<path d="M${hx2},${hy} A${Rv},${Rv} 0 0 1 ${hx},${hy}" fill="none" stroke="#ffc247" stroke-width="5" stroke-linecap="round"/>`
      + `<line x1="${ex}" y1="${ey}" x2="${hx}" y2="${hy}" stroke="#ffe08a" stroke-width="1.5" stroke-dasharray="5 4"/><line x1="${ex}" y1="${ey}" x2="${hx2}" y2="${hy}" stroke="#ffe08a" stroke-width="1.5" stroke-dasharray="5 4"/>`
      + `<line x1="${ex}" y1="${ey}" x2="${ex}" y2="${cy - Rv}" stroke="#97a2b8" stroke-width="1.2"/><circle cx="${ex}" cy="${ey}" r="5.5" fill="#fff"/><circle cx="${hx}" cy="${hy}" r="4" fill="#ffc247"/><circle cx="${hx2}" cy="${hy}" r="4" fill="#ffc247"/>`
      + `<text x="${ex + 12}" y="${ey + 5}" fill="#e8ecf6" font-size="26" font-weight="600">eye at ${esc(hTxt(h))}</text>`
      + `<text x="${Math.min(hx + 10, 440)}" y="${hy - 8}" fill="#ffc247" font-size="26" font-weight="600">horizon: ${nice(z.d)} km</text>`
      + `<text x="320" y="290" fill="#97a2b8" font-size="21" text-anchor="middle">not to scale: the yellow arc is the ground you can see</text></svg>`;
    $('#scHo').textContent = hTxt(h);
    $('#scRead').innerHTML = `<dt>Distance to the horizon</dt><dd>${nice(z.d)} km</dd><dt>Ground in view, in a full turn</dt><dd>${z.cap >= 1e6 ? (z.cap / 1e6).toFixed(1) + ' million' : nice(z.cap)} km²<small>${z.share < 0.0001 ? 'a dot on the globe' : (z.share * 100).toFixed(z.share < 0.01 ? 2 : 1) + '% of the Earth’s surface'}</small></dd>`
      + `<dt>The horizon sits below eye level by</dt><dd>${z.dip < 1 ? z.dip.toFixed(2) : z.dip.toFixed(1)}°<small>${z.dip < 0.5 ? 'too little to notice' : z.dip < 4 ? 'the edge of the world begins to curve' : 'the Earth is a ball below you'}</small></dd>`;
    $$('#scMarks .chip').forEach(b => b.setAttribute('aria-pressed', String(Math.abs(tOf(+b.dataset.h) - +$('#scH').value) < 2)));
  }

  /* ---- the isovist ---- */
  // plans are in meters on a 64 x 40 field; walls are line segments [x1, y1, x2, y2]
  const box = (x, y, w, h) => [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]];
  const PLANS = {
    cathedral: { name: 'Narthex into nave', start: [5, 20], tip: 'Start in the low entrance hall on the left, then drag through the door into the nave.',
      walls: [...box(2, 6, 60, 28), [10, 6, 10, 17.5], [10, 22.5, 10, 34], ...[16, 22, 28, 34, 40, 46].flatMap(x => [...box(x, 12.4, 1.2, 1.2), ...box(x, 26.4, 1.2, 1.2)]), [54, 6, 54, 12], [54, 28, 54, 34]] },
    corridor: { name: 'Corridor and rooms', start: [6, 20], tip: 'A corridor gives a long, thin view. Step into a room and the view turns short and wide.',
      walls: [...box(2, 6, 60, 28), [2, 18.6, 14, 18.6], [18, 18.6, 30, 18.6], [34, 18.6, 46, 18.6], [50, 18.6, 62, 18.6], [2, 21.4, 14, 21.4], [18, 21.4, 30, 21.4], [34, 21.4, 46, 21.4], [50, 21.4, 62, 21.4], [16, 6, 16, 18.6], [32, 6, 32, 18.6], [48, 6, 48, 18.6], [16, 21.4, 16, 34], [32, 21.4, 32, 34], [48, 21.4, 48, 34]] },
    forest: { name: 'Hall of columns', start: [32, 20], tip: 'Many columns: you see far along the rows and little between them, as among tree trunks.',
      walls: [...box(2, 6, 60, 28), ...[8, 14, 20, 26, 32, 38, 44, 50, 56].flatMap(x => [10, 15, 20, 25, 30].flatMap(y => box(x - 0.6, y - 0.6, 1.2, 1.2)))] },
    plaza: { name: 'Open square', start: [32, 20], tip: 'Almost nothing blocks the view: prospect without refuge.',
      walls: [...box(2, 6, 60, 28), ...box(30, 18, 4, 4), ...box(12, 10, 2, 2), ...box(50, 28, 2, 2)] }
  };
  let plan = 'cathedral', eye = PLANS.cathedral.start.slice();
  function cast(walls, ox, oy, n){   // the polygon of everything visible from (ox, oy): one ray per direction, cut at the nearest wall
    const pts = []; let far = 0;
    for (let k = 0; k < n; k++){
      const a = k / n * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a); let best = 1e9;
      for (const [x1, y1, x2, y2] of walls){ const ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
        const t = ((x1 - ox) * ey - (y1 - oy) * ex) / den, u = ((x1 - ox) * dy - (y1 - oy) * dx) / den; if (t > 1e-6 && u >= -1e-6 && u <= 1 + 1e-6 && t < best) best = t; }
      if (best > 1e8) best = 0; pts.push([ox + dx * best, oy + dy * best]); if (best > far) far = best;
    }
    let area = 0; for (let k = 0; k < n; k++){ const p = pts[k], q = pts[(k + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    return { pts, area: Math.abs(area) / 2, far };
  }
  A.isovist = (name, x, y) => { const v = cast(PLANS[name].walls, x, y, 720); return { area: v.area, far: v.far }; };
  function drawIso(){
    const cv = $('#scIso'), g = cv.getContext('2d'), P = PLANS[plan], k = cv.width / 64, v = cast(P.walls, eye[0], eye[1], 900);
    const INK = '#2b2721'; g.fillStyle = '#f4f0e6'; g.fillRect(0, 0, cv.width, cv.height);
    g.strokeStyle = 'rgba(43,39,33,0.07)'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= 64; x += 2){ g.moveTo(x * k, 0); g.lineTo(x * k, cv.height); } for (let y = 0; y <= 40; y += 2){ g.moveTo(0, y * k); g.lineTo(cv.width, y * k); } g.stroke();   // a 2 m drafting grid
    g.beginPath(); v.pts.forEach((p, i) => i ? g.lineTo(p[0] * k, p[1] * k) : g.moveTo(p[0] * k, p[1] * k)); g.closePath();
    const gr = g.createRadialGradient(eye[0] * k, eye[1] * k, 2, eye[0] * k, eye[1] * k, Math.max(40, v.far * k)); gr.addColorStop(0, 'rgba(214,146,52,0.5)'); gr.addColorStop(1, 'rgba(214,146,52,0.16)');
    g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(180,110,30,0.75)'; g.lineWidth = 1.2; g.stroke();
    g.strokeStyle = INK; g.lineWidth = Math.max(3, 0.55 * k); g.lineCap = 'square'; g.beginPath(); P.walls.forEach(([x1, y1, x2, y2]) => { g.moveTo(x1 * k, y1 * k); g.lineTo(x2 * k, y2 * k); }); g.stroke();   // walls and piers in solid ink
    g.beginPath(); g.arc(eye[0] * k, eye[1] * k, 7, 0, 7); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); g.beginPath(); g.arc(eye[0] * k, eye[1] * k, 2.5, 0, 7); g.fillStyle = INK; g.fill();
    g.fillStyle = INK; g.font = '600 14px Inter, system-ui, sans-serif'; g.fillText('10 m', 4 * k, 38.6 * k); g.lineWidth = 2; g.lineCap = 'butt'; g.beginPath(); g.moveTo(4 * k, 37 * k); g.lineTo(14 * k, 37 * k); g.moveTo(4 * k, 36.5 * k); g.lineTo(4 * k, 37.5 * k); g.moveTo(14 * k, 36.5 * k); g.lineTo(14 * k, 37.5 * k); g.stroke();
    const floor = 60 * 28;
    $('#scIsoRead').innerHTML = `<dt>Area you can see</dt><dd>${Math.round(v.area).toLocaleString('en-US')} m²<small>${Math.round(v.area / floor * 100)}% of this floor</small></dd><dt>Longest line of sight</dt><dd>${v.far.toFixed(0)} m</dd>`
      + `<dt>What to try</dt><dd style="font-weight:400; text-align:left; grid-column:1/-1">${esc(P.tip)}</dd>`;
  }
  function setPlan(p){ plan = p; eye = PLANS[p].start.slice(); $$('#scPlans .chip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pl === p))); drawIso(); }
  const inside = (x, y) => x > 2.4 && x < 61.6 && y > 6.4 && y < 33.6;

  function init(){
    renderLadder();
    $('#scMarks').innerHTML = MARKS.map(([n, h]) => `<button type="button" class="chip" data-h="${h}" aria-pressed="false">${esc(n)} · ${esc(hTxt(h))}</button>`).join('');
    $('#scH').value = tOf(1.7); renderHz();
    $('#scH').addEventListener('input', renderHz);
    $('#scMarks').addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b){ $('#scH').value = tOf(+b.dataset.h); renderHz(); } });
    $('#scPlans').innerHTML = Object.entries(PLANS).map(([k, p]) => `<button type="button" class="chip" data-pl="${k}" aria-pressed="${k === plan}">${esc(p.name)}</button>`).join('');
    $('#scPlans').addEventListener('click', e => { const b = e.target.closest('[data-pl]'); if (b) setPlan(b.dataset.pl); });
    const cv = $('#scIso'); let drag = false;
    const move = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 64, y = (e.clientY - r.top) / r.height * 40; if (inside(x, y)){ eye = [x, y]; drawIso(); } };
    cv.addEventListener('pointerdown', e => { drag = true; try { cv.setPointerCapture(e.pointerId); } catch (x){ /* synthetic */ } move(e); });
    cv.addEventListener('pointermove', e => { if (drag) move(e); });
    ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { drag = false; }));
    cv.tabIndex = 0; cv.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); const x = eye[0] + d[0], y = eye[1] + d[1]; if (inside(x, y)){ eye = [x, y]; drawIso(); } });
    drawIso();
  }
  A.space = A.space || {}; A.space.scale = { init, setPlan, moveEye: (x, y) => { eye = [x, y]; drawIso(); } };
})();
