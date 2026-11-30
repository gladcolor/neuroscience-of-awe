/* In you, Brain: a glass brain on which each of the six feelings lights up its regions and pathways.
   Regions and feelings come from AWE.regions and AWE.emotions; meshes from window.AWE_MESH (simplified BodyParts3D).
   Parts that BodyParts3D lacks are built here as simple shapes, placed from the meshes around them. */
(function(){
  'use strict';
  const A = window.AWE, T = window.THREE, { $, $$, esc } = A;
  const DIRS = { up: ['▲', 'more active'], down: ['▼', 'quieter'], in: ['●', 'carries the input'], mod: ['◆', 'changes how closely it works with other regions'] };
  const EVN = { h: 'measured in people', a: 'measured in animals', i: 'inferred' };
  const VIEWS = { left: { theta: Math.PI / 2, phi: 1.45 }, right: { theta: -Math.PI / 2, phi: 1.45 }, front: { theta: 0, phi: 1.45 }, top: { theta: Math.PI / 2, phi: 0.22 } };
  let cur = 'awe', sel = null, st = null, orbit = null, labels = null, showPaths = true, spin = false, three = null, allLbl = false;
  const R = {};   // region id -> { grp, mat, anchors }
  const E = () => A.EM(cur), RR = id => A.regions[id];
  const rowOf = id => E().regions.find(x => x.r === id);
  /* Awe has twelve regions, so its view starts with fewer labels: the quieter regions, then three others, those measured in people first. null means label every region. */
  const fewLbl = () => { if (cur !== 'awe' || allLbl) return null; const rs = E().regions, rest = rs.filter(x => x.dir !== 'down'); return new Set(rs.filter(x => x.dir === 'down').concat(rest.filter(x => x.ev === 'h').concat(rest.filter(x => x.ev !== 'h')).slice(0, 3)).map(x => x.r)); };
  const syncAll = () => { const b = $('#bAll'); if (b){ b.hidden = cur !== 'awe' || !three; b.setAttribute('aria-pressed', String(allLbl)); } };

  /* ---------- panels ---------- */
  function renderEmo(){
    $('#bEmo').innerHTML = A.emotions.map(e => `<button type="button" class="chip" role="tab" data-e="${e.id}" aria-selected="${e.id === cur}" style="--c:${e.color}"><i></i>${esc(e.name)}<span class="zh"> ${esc(e.zh)}</span></button>`).join('');
  }
  function renderIntro(){
    const e = E();
    $('#bIntro').className = 'panel-c pad b-intro';
    $('#bIntro').innerHTML = `<p class="eyebrow">Feeling</p><h3><i class="sw" style="--c:${e.color}"></i>${esc(e.name)}<span class="zh"> ${esc(e.zh)}</span></h3><p class="b-tag">“${esc(e.tag)}”</p>`
      + `<p>${A.rich(e.what)}</p><p><b>Body:</b> ${A.rich(e.body)}</p>`
      + (e.id === 'awe' ? `<p><b>What makes it awe:</b> ${A.rich(e.differ)}</p>` : `<p><b>Shared with awe:</b> ${A.rich(e.share)}</p><p><b>Different from awe:</b> ${A.rich(e.differ)}</p>`)
      + `<p class="b-links"><button type="button" class="btn sm primary" data-go="mol-${e.id}">See its molecules ▸</button></p>`;
  }
  function renderList(){
    const e = E();
    $('#bList').className = 'panel-c b-list';
    $('#bList').innerHTML = `<h4>Regions in ${esc(e.name.toLowerCase())}</h4><ul>` + e.regions.map(x => { const r = RR(x.r), d = DIRS[x.dir];
      return `<li class="${sel === x.r ? 'sel' : ''}" style="--c:${e.color}"><button type="button" data-r="${x.r}"><span class="b-dir" title="${d[1]}">${d[0]}</span><span>${esc(r.name)}</span><span class="b-ev">${EVN[x.ev]}</span></button></li>`; }).join('') + '</ul>';
  }
  function renderCard(){
    const e = E(), host = $('#bCard'); host.className = 'panel-c pad b-card';
    if (!sel || !rowOf(sel)){ host.innerHTML = '<p class="b-empty">Click a label on the brain, or a name in the list, to read about that region.</p>'; return; }
    const x = rowOf(sel), r = RR(sel), d = DIRS[x.dir], M = A.messengers;
    const sig = e.paths.filter(p => p.a === sel || p.b === sel).map(p => p.b === sel ? `← ${esc(M[p.m].name)} from the ${esc(RR(p.a).short.toLowerCase())}` : `→ ${esc(M[p.m].name)} to the ${esc(RR(p.b).short.toLowerCase())}`);
    const also = A.emotions.filter(o => o.id !== cur && o.regions.some(y => y.r === sel));
    host.innerHTML = `<p class="eyebrow" style="color:${e.color}">${esc(e.name)} · ${d[0]} ${d[1]}</p><h3>${esc(r.name)}<span class="zh"> ${esc(r.zh)}</span></h3><p class="ipa">${esc(r.ipa)}</p>`
      + `<p><b>Where:</b> ${esc(r.where)}</p><p><b>In ${esc(e.name.toLowerCase())}:</b> ${A.rich(x.role)} <span class="tag ${x.ev === 'h' ? 't-exp' : x.ev === 'a' ? 't-ani' : 't-hyp'}">${EVN[x.ev]}</span></p>`
      + (sig.length ? `<p><b>Signals here:</b> ${sig.join('; ')}.</p>` : '')
      + `<p><b>The name:</b></p>` + A.nk(r.key)
      + (also.length ? `<p class="b-also">Also takes part in: ${also.map(o => `<button type="button" class="chip" data-also="${o.id}" style="--c:${o.color}"><i></i>${esc(o.name)}</button>`).join('')}</p>` : '');
  }

  /* ---------- state ---------- */
  function setEmo(id, region){
    if (!A.EM(id)) return; cur = id; sel = region && rowOf(region) ? region : E().regions[0].r;
    renderEmo(); renderIntro(); renderList(); renderCard(); syncAll(); if (three) three.apply(true);
    try { history.replaceState(null, '', '#brain-' + id); } catch (e){ /* file pages may refuse */ }
  }
  function select(id){ sel = id; renderList(); renderCard(); if (three) three.apply(false); }

  /* ---------- 3D ---------- */
  function build(){
    const host = $('#bStage');
    st = A.Stage(host, { fov: 30, label: 'A see-through 3D brain. Regions that take part in the chosen feeling are colored and labeled. Drag to turn, scroll or pinch to zoom.' });
    $('#bLoading').hidden = true; if (!st) return null;
    const M = window.AWE_MESH, V3 = T.Vector3, geo = {}, G = n => geo[n] || (geo[n] = A.decodeMesh(M[n]));
    const C0 = M.hull.c, xc = C0[0];
    const world = new T.Group(); world.position.set(-C0[0], -C0[1], -C0[2]); st.scene.add(world);
    st.scene.add(new T.HemisphereLight(0xe6ecff, 0x161c2c, 0.85));
    const key = new T.DirectionalLight(0xffffff, 0.9); key.position.set(80, 140, 120); st.scene.add(key);
    const head = new T.DirectionalLight(0xffffff, 0.4); st.cam.add(head);
    const pts = n => { const p = G(n).attributes.position.array, o = []; for (let i = 0; i < p.length; i += 3) o.push([p[i], p[i + 1], p[i + 2]]); return o; };
    const gpts = g => { const p = g.attributes.position.array, o = []; if (g.userData.sub){ const seen = new Set(g.index.array); seen.forEach(i => o.push([p[i * 3], p[i * 3 + 1], p[i * 3 + 2]])); return o; }   // a patch: only the vertices it uses
      for (let i = 0; i < p.length; i += 3) o.push([p[i], p[i + 1], p[i + 2]]); return o; };
    const mean = a => { const s = [0, 0, 0]; a.forEach(p => { s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; }); return a.length ? s.map(v => v / a.length) : s; };
    const pct = (a, q) => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor((s.length - 1) * q)]; };
    const bb = a => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; a.forEach(p => { for (let k = 0; k < 3; k++){ lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); } }); return { lo, hi, c: lo.map((v, k) => (v + hi[k]) / 2), d: hi.map((v, k) => v - lo[k]) }; };
    const ell = (c, r, rotX) => { const g = new T.SphereGeometry(1, 24, 16); g.scale(r[0], r[1], r[2]); if (rotX) g.rotateX(rotX); g.translate(c[0], c[1], c[2]); return g; };
    const subMesh = (g, keep) => {   // the triangles of a geometry whose centroid passes the test; vertices and normals are shared with the source, so the patch stays smooth
      const P = g.attributes.position.array, I = g.index.array, out = [];
      for (let t = 0; t < I.length; t += 3){ const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, m = [(P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3];
        if (keep(m)) out.push(I[t], I[t + 1], I[t + 2]); }
      const ng = new T.BufferGeometry(); ng.setAttribute('position', g.attributes.position); ng.setAttribute('normal', g.attributes.normal); ng.setIndex(out); ng.userData.sub = true;
      return ng; };

    /* context: the glass hull, and a faint brainstem and cerebellum */
    const fres = (col, op, pw) => new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { col: { value: new T.Color(col) }, op: { value: op }, pw: { value: pw } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 col; uniform float op; uniform float pw; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), pw); gl_FragColor = vec4(col, f * op); }' });
    const hull = new T.Mesh(G('hull'), fres(0x9fb0ee, 0.24, 2.8)); hull.renderOrder = 5; world.add(hull);
    const ctxMat = fres(0x8ea0c8, 0.22, 2.0);
    ['mid', 'pons', 'med', 'cbl'].forEach(n => { const m = new T.Mesh(G(n), ctxMat); m.renderOrder = 4; m.userData.ctx = n; world.add(m); });

    /* shapes that BodyParts3D lacks, placed from the meshes around them */
    const str = pts('caud').concat(pts('put')), ylo = pct(str.map(p => p[1]), 0.25), zhi = pct(str.map(p => p[2]), 0.6);
    const NAC = [1, -1].map(s => mean(str.filter(p => s * (p[0] - xc) > 3 && p[1] < ylo && p[2] > zhi)));
    const midP = pts('mid'), mzs = midP.map(p => p[2]), mys = midP.map(p => p[1]), MB = bb(midP), PB = bb(pts('pons')), CH = bb(pts('chiasm'));
    const VTA = mean(midP.filter(p => Math.abs(p[0] - xc) < 8 && p[2] > pct(mzs, 0.7) && p[1] < pct(mys, 0.5)));
    const otP = pts('ot'), LGN = [1, -1].map(s => { const q = otP.filter(p => s * (p[0] - xc) > 2), z0 = pct(q.map(p => p[2]), 0.06), m = mean(q.filter(p => p[2] <= z0)); return [m[0] + s * 1.5, m[1] + 1.5, m[2] - 2.5]; });
    const cingP = pts('cingL').concat(pts('cingR')), CG = bb(cingP), occB = bb(pts('occL').concat(pts('occR'))), splB = bb(pts('splL').concat(pts('splR')));
    const backC = cingP.filter(p => p[2] < CG.c[2] - 18), yIsth = pct(backC.map(p => p[1]), 0.42), pcY = pct(cingP.filter(p => p[2] < CG.c[2]).map(p => p[1]), 0.85);
    const twoSides = f => [1, -1].map(f);
    const SH = {
      nac: NAC.map(c => ell(c, [4.5, 4.0, 6.2])),
      vp: NAC.map(c => ell([c[0], c[1] - 3.6, c[2] - 8], [5.4, 2.3, 4.4])),
      vta: [ell(VTA, [6.0, 2.6, 4.2])],
      lc: twoSides(s => ell([xc + s * 3.4, PB.hi[1] - PB.d[1] * 0.22, PB.lo[2] + PB.d[2] * 0.2], [1.5, 5.6, 1.5], -0.25)),
      pag: [ell([xc, MB.c[1] + 0.5, MB.lo[2] + MB.d[2] * 0.33], [3.2, 6.6, 3.2], -0.2)],
      scn: twoSides(s => ell([xc + s * 1.5, CH.hi[1] + 0.9, CH.c[2] + 0.6], [1.3, 1.2, 1.5])),
      lgn: LGN.map(c => ell(c, [3.3, 2.4, 3.3])),
      pcc: ['cingL', 'cingR'].map(n => subMesh(G(n), m => m[2] < CG.c[2] - 6 && m[1] >= yIsth)),
      rsc: ['cingL', 'cingR'].map(n => subMesh(G(n), m => m[2] < CG.c[2] - 18 && m[1] < yIsth)),
      prec: twoSides(s => subMesh(G('hull'), m => { const dx = s * (m[0] - xc); return dx > -0.5 && dx < 7 && m[1] > pcY && m[2] > occB.hi[2] - 6 && m[2] < splB.hi[2] + 2; }))
    };

    /* regions: one material each, so a feeling can recolor it; anchors are the centers of its left and right halves */
    const pick = [];
    Object.entries(A.regions).forEach(([id, r]) => {
      const geos = r.geo.m ? r.geo.m.map(G) : SH[r.geo.shape]; if (!geos){ A.fail('brain', 'no geometry for ' + id); return; }
      const mat = new T.MeshStandardMaterial({ color: 0x8892a6, roughness: 0.62, metalness: 0.04, emissive: 0x000000 });
      const grp = new T.Group(); grp.visible = false; geos.forEach(g => { const m = new T.Mesh(g, mat); m.userData.r = id; grp.add(m); pick.push(m); }); world.add(grp);
      const all = geos.flatMap(gpts), L = all.filter(p => p[0] - xc > 2), Rt = all.filter(p => p[0] - xc < -2);
      const two = L.length > all.length * 0.15 && Rt.length > all.length * 0.15, toV = c => new V3(c[0] - C0[0], c[1] - C0[1], c[2] - C0[2]);
      R[id] = { id, grp, mat, anchors: two ? [toV(mean(L)), toV(mean(Rt))] : [toV(mean(all))] };
    });

    /* camera */
    orbit = A.Orbit(st, { theta: 1.25, phi: 1.2, r: 360, minR: 150, maxR: 760, onTap: e => {
      const b = st.cv.getBoundingClientRect(), ray = new T.Raycaster(); ray.setFromCamera({ x: (e.clientX - b.left) / b.width * 2 - 1, y: -((e.clientY - b.top) / b.height) * 2 + 1 }, st.cam);
      const hit = ray.intersectObjects(pick.filter(m => m.parent.visible), false)[0]; if (hit) select(hit.object.userData.r);
    } });
    labels = A.Labels(host, st);

    /* pathways of the chosen feeling: a tube from region to region with pulses running along it */
    const pathGrp = new T.Group(); st.scene.add(pathGrp); let pulses = [];
    const anchorOf = id => R[id].anchors[0];
    function drawPaths(){
      while (pathGrp.children.length){ const c = pathGrp.children.pop(); if (c.geometry) c.geometry.dispose(); if (c.material && c.material.dispose) c.material.dispose(); }
      pulses = []; pathGrp.visible = showPaths;
      E().paths.forEach((p, i) => {
        if (!R[p.a] || !R[p.b]) return;
        const a = anchorOf(p.a), b = anchorOf(p.b), mid = a.clone().lerp(b, 0.5), d = a.distanceTo(b);
        const out = mid.clone(); out.x += 6; if (out.length() < 1) out.set(1, 0, 0); mid.add(out.normalize().multiplyScalar(Math.min(26, 6 + d * 0.22)));
        const curve = new T.CatmullRomCurve3([a, mid, b]), col = new T.Color(A.messengers[p.m].color).convertSRGBToLinear();
        pathGrp.add(new T.Mesh(new T.TubeGeometry(curve, 28, 0.75, 8), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55 })));
        const head = new T.Mesh(new T.ConeGeometry(2.2, 5.5, 12), new T.MeshBasicMaterial({ color: col })); const tip = curve.getPoint(0.94), tan = curve.getTangent(0.94);
        head.position.copy(tip); head.quaternion.setFromUnitVectors(new V3(0, 1, 0), tan.normalize()); pathGrp.add(head);
        for (let k = 0; k < 2; k++){ const s = A.glow(col, 11, 0.95); pathGrp.add(s); pulses.push({ s, curve, t: (k * 0.5 + i * 0.17) % 1, v: 0.38 + 0.08 * (i % 3) }); }
      });
    }

    /* show the chosen feeling: recolor its regions, hide the rest, relabel, redraw the pathways */
    const lin = hex => new T.Color(hex).convertSRGBToLinear();   // colors are written as screen (sRGB) values; the renderer works in linear light
    const tint = (hex, k) => new T.Color(hex).lerp(new T.Color(0xffffff), k).convertSRGBToLinear();
    function apply(newEmo){
      const e = E(), col = lin(e.color), few = fewLbl(); labels.clear();
      Object.values(R).forEach(o => { o.grp.visible = false; o.row = null; o.lbl = null; });
      e.regions.forEach((x, i) => {
        const o = R[x.r]; if (!o) return; o.grp.visible = true; o.row = x;
        const c = x.dir === 'down' ? lin(0x55617f) : x.dir === 'in' ? lin(0xb9c3d6) : x.dir === 'mod' ? tint(e.color, 0.42) : col.clone();
        c.offsetHSL(0, 0, ((i % 3) - 1) * 0.05);   // neighbors of the same kind differ a little in lightness, so their outlines stay readable
        o.mat.color.copy(c); o.mat.emissive.copy(c); o.base = x.dir === 'up' ? 0.03 : x.dir === 'down' ? 0.015 : 0.02; o.mat.emissiveIntensity = o.base;
        if (few && !few.has(x.r) && x.r !== sel) return;   // still drawn and still clickable, only without a label
        o.lbl = labels.add({ id: x.r, html: `<span class="dir">${DIRS[x.dir][0]}</span>${esc(RR(x.r).short)}`, color: '#' + c.clone().convertLinearToSRGB().getHexString(), at: o.anchors[0], cls: x.r === sel ? 'sel' : '', onClick: () => select(x.r) });
      });
      if (newEmo){ drawPaths(); const v = e.view; orbit.flyTo({ theta: v.theta, phi: v.phi, r: v.r }); $$('#bSide button').forEach(b => b.setAttribute('aria-pressed', 'false')); }
      else Object.values(R).forEach(o => { if (o.lbl) o.lbl.el.classList.toggle('sel', o.id === sel); });
      st.poke();
    }
    const camDir = new V3();
    st.onFrame((dt, now) => {
      if (spin){ orbit.theta += dt * 0.18; orbit.apply(); }
      for (const p of pulses){ p.t = (p.t + dt * p.v) % 1; p.s.position.copy(p.curve.getPoint(p.t)); p.s.material.opacity = Math.sin(p.t * Math.PI) * 0.95; }
      const k = 0.5 + 0.5 * Math.sin(now * 2.2);
      Object.values(R).forEach(o => { if (o.row && o.grp.visible){ o.mat.emissiveIntensity = o.row.dir === 'up' ? o.base + 0.15 * k : o.row.dir === 'down' ? o.base * (1 - 0.6 * k) : o.base + (o.id === sel ? 0.14 * k : 0);
        if (o.lbl && o.anchors.length > 1){ camDir.copy(st.cam.position); o.lbl.at = o.anchors[0].distanceToSquared(camDir) <= o.anchors[1].distanceToSquared(camDir) ? o.anchors[0] : o.anchors[1]; } } });
      return !A.reduced || spin;
    });
    st.after = () => labels.update();
    return { apply, drawPaths, pathGrp };
  }

  function init(){
    sel = E().regions[0].r; renderEmo(); renderIntro(); renderList(); renderCard();
    $('#bEmo').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (b) setEmo(b.dataset.e); });
    $('#bList').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) select(b.dataset.r); });
    $('#bCard').addEventListener('click', e => { const b = e.target.closest('[data-also]'); if (b) setEmo(b.dataset.also, sel); });
    $('#bSide').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b || !orbit) return; $$('#bSide button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); orbit.flyTo(Object.assign({ r: 420 }, VIEWS[b.dataset.v])); });
    $('#bPaths').addEventListener('click', e => { showPaths = !showPaths; e.currentTarget.setAttribute('aria-pressed', String(showPaths)); if (three){ three.pathGrp.visible = showPaths; st.poke(); } });
    $('#bSpin').addEventListener('click', e => { spin = !spin; e.currentTarget.setAttribute('aria-pressed', String(spin)); });
    if ($('#bAll')) $('#bAll').addEventListener('click', () => { allLbl = !allLbl; syncAll(); if (three) three.apply(false); });
    if (A.no3d || !window.AWE_MESH){ $('#bLoading').textContent = 'The 3D library did not load, so the brain cannot be drawn. The lists on the right still work.'; return; }
    try { three = build(); if (three){ three.apply(true); syncAll(); } } catch (e){ A.fail('brain 3D', e); $('#bLoading').hidden = false; $('#bLoading').textContent = 'The 3D brain could not be drawn in this browser.'; }
    A.brain = { setEmo, select, state: () => ({ cur, sel }), R };
  }
  A.onTab('brain', init, sub => setEmo(sub));
})();
