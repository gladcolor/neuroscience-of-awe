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
  /* ---- the map: drawn once at full resolution like a printed relief map (hypsometric tint, multidirectional hillshade,
     contours every 50 m, a river in the valley), then only the viewshed layer and the marker are redrawn on each move ---- */
  const W = 1350, H = Math.round(W * NY / NX), PXM = NX * CELL / W;   // canvas pixels; meters per pixel
  const TINT = [[150, [196, 210, 182]], [400, [214, 222, 194]], [700, [230, 228, 204]], [1000, [236, 228, 208]], [1300, [232, 226, 216]], [1600, [240, 238, 234]], [2600, [252, 252, 250]]];
  const tint = h => { if (h <= TINT[0][0]) return TINT[0][1]; for (let i = 1; i < TINT.length; i++) if (h <= TINT[i][0]){ const a = TINT[i - 1], b = TINT[i], k = (h - a[0]) / (b[0] - a[0]); return a[1].map((v, j) => v + (b[1][j] - v) * k); } return TINT[TINT.length - 1][1]; };
  const hAt = (fx, fy) => { fx = A.clamp(fx, 0, NX - 1.001); fy = A.clamp(fy, 0, NY - 1.001); const ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy, k = iy * NX + ix; return (Hm[k] * (1 - tx) + Hm[k + 1] * tx) * (1 - ty) + (Hm[k + NX] * (1 - tx) + Hm[k + NX + 1] * tx) * ty; };
  /* the same heights with smooth (Catmull-Rom) interpolation, for the shading only: straight-line interpolation leaves facets */
  const cr = (p0, p1, p2, p3, t) => p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
  const hAtC = (fx, fy) => { fx = A.clamp(fx, 0, NX - 1.001); fy = A.clamp(fy, 0, NY - 1.001); const ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy, at = (x, y) => Hm[A.clamp(y, 0, NY - 1) * NX + A.clamp(x, 0, NX - 1)], row = j => cr(at(ix - 1, j), at(ix, j), at(ix + 1, j), at(ix + 2, j), tx); return cr(row(iy - 1), row(iy), row(iy + 1), row(iy + 2), ty); };
  const riverY = x => 96 + 9 * Math.sin(x / 23 + 1);   // the valley axis used by terrain()
  /* marching squares: the line where a grid field crosses a level, as segments in canvas pixels */
  function iso(field, level, path){
    const sx = W / NX, sy = H / NY, P = (x, y) => [(x + 0.5) * sx, (y + 0.5) * sy];
    for (let y = 0; y < NY - 1; y++) for (let x = 0; x < NX - 1; x++){
      const a = field[y * NX + x], b = field[y * NX + x + 1], c = field[(y + 1) * NX + x + 1], d = field[(y + 1) * NX + x];
      const m = (a > level) | (b > level) << 1 | (c > level) << 2 | (d > level) << 3; if (m === 0 || m === 15) continue;
      const e = [P(x + (level - a) / (b - a), y), P(x + 1, y + (level - b) / (c - b)), P(x + (level - d) / (c - d), y + 1), P(x, y + (level - a) / (d - a))];
      const S = [[], [3, 0], [0, 1], [3, 1], [1, 2], [3, 0, 1, 2], [0, 2], [3, 2], [2, 3], [0, 2], [0, 1, 2, 3], [1, 2], [1, 3], [0, 1], [3, 0], []][m];
      for (let i = 0; i < S.length; i += 2){ path.moveTo(...e[S[i]]); path.lineTo(...e[S[i + 1]]); }
    }
  }
  let baseCv = null, hatch = null, maskCv = null, overCv = null, peak = null;
  function baseMap(){
    baseCv = Object.assign(document.createElement('canvas'), { width: W, height: H }); const b = baseCv.getContext('2d'), img = b.createImageData(W, H), d = img.data;
    const E = new Float32Array(W * H); let s = 7;
    const hash = (x, y) => { let h = (x * 374761393 + y * 668265263 + s) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const vn = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), tx = x - ix, ty = y - iy, u = tx * tx * (3 - 2 * tx), v = ty * ty * (3 - 2 * ty); return (hash(ix, iy) * (1 - u) + hash(ix + 1, iy) * u) * (1 - v) + (hash(ix, iy + 1) * (1 - u) + hash(ix + 1, iy + 1) * u) * v; };
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++){   // the grid heights, smoothly interpolated, with a little fine texture (drawing only)
      const fx = (px + 0.5) / W * NX - 0.5, fy = (py + 0.5) / H * NY - 0.5;
      E[py * W + px] = hAtC(fx, fy) + 8 * (vn(px / 26, py / 26) - 0.5) + 3 * (vn(px / 9, py / 9) - 0.5);
    }
    const LIGHT = [[315, 0.55], [270, 0.2], [0, 0.15], [225, 0.1]].map(([az, w]) => [az * Math.PI / 180, w]), ZEN = 48 * Math.PI / 180, Z = 2.4;
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++){
      const k = py * W + px, l = E[py * W + Math.max(0, px - 1)], r = E[py * W + Math.min(W - 1, px + 1)], u = E[Math.max(0, py - 1) * W + px], dn = E[Math.min(H - 1, py + 1) * W + px];
      const dzdx = (r - l) / (2 * PXM) * Z, dzdy = (dn - u) / (2 * PXM) * Z, slope = Math.atan(Math.hypot(dzdx, dzdy)), aspect = Math.atan2(dzdy, -dzdx);
      let sh = 0; for (const [az, w] of LIGHT){ const azm = Math.PI / 2 - az; sh += w * Math.max(0, Math.cos(ZEN) * Math.cos(slope) + Math.sin(ZEN) * Math.sin(slope) * Math.cos(azm - aspect)); }
      const c = tint(E[k]), f = 0.42 + 0.78 * sh;
      d[k * 4] = Math.min(255, c[0] * f); d[k * 4 + 1] = Math.min(255, c[1] * f); d[k * 4 + 2] = Math.min(255, c[2] * f); d[k * 4 + 3] = 255;
    }
    b.putImageData(img, 0, 0);
    const sx = W / NX, sy = H / NY;
    for (const [step, lw, al] of [[50, 0.7, 0.2], [250, 1.2, 0.42]]){   // contours: every 50 m, index contours every 250 m
      b.beginPath(); for (let lv = step; lv < 2800; lv += step) if (step === 250 || lv % 250) iso(Hm, lv, b); b.strokeStyle = `rgba(120,92,64,${al})`; b.lineWidth = lw; b.stroke();
    }
    b.beginPath(); for (let x = 0; x <= NX; x += 0.5){ const y = riverY(x); x ? b.lineTo(x * sx, (y + 0.5) * sy) : b.moveTo(0, (y + 0.5) * sy); }   // the river along the valley floor
    b.strokeStyle = 'rgba(74,116,150,0.95)'; b.lineWidth = 2.6; b.lineCap = 'round'; b.stroke(); b.strokeStyle = 'rgba(150,188,214,0.9)'; b.lineWidth = 1; b.stroke();
    let best = -1; for (let i = 0; i < Hm.length; i++) if (Hm[i] > best){ best = Hm[i]; peak = [i % NX, (i / NX) | 0, Hm[i]]; }   // the highest summit, labeled like a spot height
    const hx = (peak[0] + 0.5) * sx, hy = (peak[1] + 0.5) * sy; b.fillStyle = '#3a2c20'; b.beginPath(); b.moveTo(hx, hy - 6); b.lineTo(hx + 5.5, hy + 4); b.lineTo(hx - 5.5, hy + 4); b.closePath(); b.fill();
    b.font = '600 20px Inter, sans-serif'; b.textAlign = 'left'; b.lineWidth = 4; b.strokeStyle = 'rgba(250,247,240,0.8)'; const lab = Math.round(peak[2]).toLocaleString('en-US') + ' m'; b.strokeText(lab, hx + 9, hy + 4); b.fillText(lab, hx + 9, hy + 4);
    maskCv = Object.assign(document.createElement('canvas'), { width: NX, height: NY }); overCv = Object.assign(document.createElement('canvas'), { width: W, height: H });
    hatch = (() => { const p = Object.assign(document.createElement('canvas'), { width: 10, height: 10 }), q = p.getContext('2d'); q.fillStyle = 'rgba(40,52,86,0.46)'; q.fillRect(0, 0, 10, 10); return overCv.getContext('2d').createPattern(p, 'repeat'); })();   // hidden ground: a dark wash with fine hatching
  }
  function furniture(){   // scale bar and north arrow
    const km = 1000 / PXM, x0 = W - km * 10 - 52, y0 = H - 30;   // bottom right, clear of the marker's usual area
    g.fillStyle = 'rgba(250,247,240,0.88)'; g.fillRect(x0 - 14, y0 - 34, km * 10 + 58, 54);
    for (let i = 0; i < 4; i++){ g.fillStyle = i % 2 ? '#fff' : '#22252f'; g.fillRect(x0 + i * km * 2.5, y0, km * 2.5, 6); } g.strokeStyle = '#22252f'; g.lineWidth = 1; g.strokeRect(x0, y0, km * 10, 6);
    g.fillStyle = '#22252f'; g.font = '600 19px Inter, sans-serif'; g.textAlign = 'center'; ['0', '5', '10 km'].forEach((t, i) => g.fillText(t, x0 + i * km * 5 + (i === 2 ? 14 : 0), y0 - 10));
    const nx = W - 46, ny = 50; g.fillStyle = 'rgba(250,247,240,0.88)'; g.beginPath(); g.arc(nx, ny, 32, 0, 6.283); g.fill();
    g.fillStyle = '#22252f'; g.beginPath(); g.moveTo(nx, ny - 24); g.lineTo(nx + 8, ny + 4); g.lineTo(nx, ny - 1); g.closePath(); g.fill(); g.strokeStyle = '#22252f'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(nx, ny - 24); g.lineTo(nx - 8, ny + 4); g.lineTo(nx, ny - 1); g.closePath(); g.stroke();
    g.font = '700 16px Inter, sans-serif'; g.fillText('N', nx, ny + 23);
    g.textAlign = 'left';
  }
  /* the elevation profile along the longest line of sight, out to the edge of the map */
  function profile(r){
    const pc = $('#gProf'); if (!pc) return; const q = pc.getContext('2d'), w = pc.width, h = pc.height;
    const dx = r.fx - ox, dy = r.fy - oy, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    let tmax = 1e9; if (ux) tmax = Math.min(tmax, ux > 0 ? (NX - 1 - ox) / ux : -ox / ux); if (uy) tmax = Math.min(tmax, uy > 0 ? (NY - 1 - oy) / uy : -oy / uy);
    const N = 320, h0 = hAt(ox, oy) + eyeH, pts = []; let top = -1e9, lo = 1e9, hi = -1e9;
    for (let i = 0; i <= N; i++){ const t = i / N * tmax, z = hAt(ox + ux * t, oy + uy * t), dist = t * CELL; let seen = true; if (i){ const sl = (z - h0) / dist; seen = sl >= top; if (seen) top = sl; } pts.push([dist, z, seen]); lo = Math.min(lo, z); hi = Math.max(hi, z, h0); }
    const L = 92, R = 20, T = 34, B = 40, X = v => L + v / (tmax * CELL || 1) * (w - L - R), zl = lo - 60, zh = hi + 80, Y = z => T + (1 - (z - zl) / (zh - zl)) * (h - T - B);
    q.clearRect(0, 0, w, h); q.fillStyle = '#0d1322'; q.fillRect(0, 0, w, h);
    q.strokeStyle = 'rgba(151,162,184,0.18)'; q.lineWidth = 1; q.font = '500 17px Inter, sans-serif'; q.fillStyle = 'rgba(200,208,224,0.8)';
    const zstep = zh - zl > 1200 ? 500 : 250, zs = Math.ceil(zl / zstep) * zstep; for (let z = zs; z < zh; z += zstep){ q.beginPath(); q.moveTo(L, Y(z)); q.lineTo(w - R, Y(z)); q.stroke(); q.textAlign = 'right'; q.fillText(z.toLocaleString('en-US') + ' m', L - 10, Y(z) + 6); }
    q.textAlign = 'center'; for (let k = 0; k * 1000 <= tmax * CELL; k += 5) q.fillText(k + ' km', X(k * 1000), h - 12);
    const gr = q.createLinearGradient(0, Y(zh), 0, Y(zl)); gr.addColorStop(0, 'rgb(150,140,128)'); gr.addColorStop(1, 'rgb(84,104,82)');
    q.beginPath(); q.moveTo(X(0), Y(zl)); pts.forEach(p => q.lineTo(X(p[0]), Y(p[1]))); q.lineTo(X(pts[N][0]), Y(zl)); q.closePath(); q.fillStyle = gr; q.globalAlpha = 0.55; q.fill(); q.globalAlpha = 1;
    for (let i = 1; i <= N; i++){ q.beginPath(); q.moveTo(X(pts[i - 1][0]), Y(pts[i - 1][1])); q.lineTo(X(pts[i][0]), Y(pts[i][1])); q.strokeStyle = pts[i][2] ? '#ffd88a' : 'rgba(151,162,184,0.55)'; q.lineWidth = pts[i][2] ? 2.6 : 1.4; q.stroke(); }
    const farD = Math.hypot(r.fx - ox, r.fy - oy) * CELL; q.setLineDash([6, 5]); q.strokeStyle = 'rgba(255,244,214,0.85)'; q.lineWidth = 1.3; q.beginPath(); q.moveTo(X(0), Y(h0)); q.lineTo(X(farD), Y(hAt(r.fx, r.fy))); q.stroke(); q.setLineDash([]);
    q.fillStyle = '#fff'; q.strokeStyle = '#0d1322'; q.lineWidth = 2; q.beginPath(); q.arc(X(0), Y(h0), 7, 0, 6.283); q.fill(); q.stroke();
    q.textAlign = 'left'; q.fillStyle = 'rgba(232,236,246,0.9)'; q.font = '600 18px Inter, sans-serif'; q.fillText('Along your longest line of sight: gold ground is visible, grey is hidden', L, 22);
  }
  function draw(){
    if (!baseCv) baseMap();
    const r = viewshed(ox, oy, eyeH, 900, vis); vis[oy * NX + ox] = 1;
    const sx = W / NX, sy = H / NY, m = maskCv.getContext('2d'), mi = m.createImageData(NX, NY);
    let f = new Float32Array(NX * NY); for (let i = 0; i < f.length; i++) f[i] = vis[i];
    for (let pass = 0; pass < 2; pass++){ const t = new Float32Array(NX * NY); for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++){ let sum = 0, n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++){ const xx = x + i, yy = y + j; if (xx < 0 || yy < 0 || xx >= NX || yy >= NY) continue; sum += f[yy * NX + xx]; n++; } t[y * NX + x] = sum / n; } f = t; }   // smooth the cell-by-cell result so the edge reads as a shape, not a staircase
    for (let i = 0; i < NX * NY; i++) mi.data[i * 4 + 3] = Math.round(255 * A.clamp((0.62 - f[i]) / 0.24, 0, 1));   // the hidden ground
    m.putImageData(mi, 0, 0);
    const o = overCv.getContext('2d'); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, W, H); o.imageSmoothingEnabled = true; o.drawImage(maskCv, 0, 0, W, H);
    o.globalCompositeOperation = 'source-in'; o.fillStyle = hatch; o.fillRect(0, 0, W, H);
    g.drawImage(baseCv, 0, 0); g.drawImage(overCv, 0, 0);
    g.beginPath(); iso(f, 0.5, g); g.strokeStyle = 'rgba(28,34,58,0.85)'; g.lineWidth = 3.2; g.stroke(); g.strokeStyle = '#fffaf0'; g.lineWidth = 1.6; g.stroke();   // a crisp edge around what you can see
    const X0 = (ox + 0.5) * sx, Y0 = (oy + 0.5) * sy, X1 = (r.fx + 0.5) * sx, Y1 = (r.fy + 0.5) * sy;
    g.lineCap = 'round'; g.strokeStyle = 'rgba(16,20,38,0.55)'; g.lineWidth = 4; g.beginPath(); g.moveTo(X0, Y0); g.lineTo(X1, Y1); g.stroke(); g.strokeStyle = '#fff6de'; g.lineWidth = 1.6; g.stroke();
    g.fillStyle = '#fff6de'; g.beginPath(); g.arc(X1, Y1, 4, 0, 6.283); g.fill();
    g.font = '600 20px Inter, sans-serif'; g.lineWidth = 4.5; g.strokeStyle = 'rgba(16,20,38,0.7)'; const lab = r.far.toFixed(1) + ' km'; const lx = X1 + (X1 > W - 110 ? -96 : 10), ly = Y1 + (Y1 < 40 ? 26 : -10); g.strokeText(lab, lx, ly); g.fillStyle = '#fff6de'; g.fillText(lab, lx, ly);
    g.fillStyle = '#fff'; g.strokeStyle = '#141826'; g.lineWidth = 3; g.beginPath(); g.arc(X0, Y0, 12, 0, 6.283); g.fill(); g.stroke(); g.fillStyle = '#141826'; g.beginPath(); g.arc(X0, Y0, 4, 0, 6.283); g.fill();
    furniture(); profile(r);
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
    cv = $('#gCv'); cv.width = W; cv.height = H; g = cv.getContext('2d'); terrain(); vis = new Uint8Array(NX * NY);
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
