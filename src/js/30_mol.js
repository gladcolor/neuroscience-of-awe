/* Molecules: for each feeling, one synapse drawn as flat vector art and told step by step (AWE.emotions[].mol),
   plus the cast of molecules with their skeletal formulas (AWE.molecules).
   The scene is built from data: sending terminals at the top, receptors in the membrane of the receiving cell, and a
   chain of events inside it. Transmitter molecules are drawn as marbles that wander across the gap. */
(function(){
  'use strict';
  const A = window.AWE, { $, $$, esc } = A, NS = 'http://www.w3.org/2000/svg';
  const W = 960, H = 610, MEM = 262, PRE_BOT = 200;
  const RC = { ion: '#ffe08a', gs: '#5fd38a', gi: '#ff8a6a', gq: '#ffc247' }, GN = { gs: 'Gs', gi: 'Gi', gq: 'Gq' };
  let cur = 'pleasure', step = 0, auto = null, geo = null, marbles = [], ions = [], last = 0, emitAcc = 0, rafOn = false;
  const E = () => A.EM(cur), M = () => E().mol;
  const wrap = (s, n) => { const out = []; let line = ''; s.split(' ').forEach(w => { if ((line + ' ' + w).trim().length > n && line){ out.push(line); line = w; } else line = (line + ' ' + w).trim(); }); if (line) out.push(line); return out; };

  /* ---------- the scene ---------- */
  function sceneSvg(){
    const m = M(), e = E(), parts = []; geo = { pre: {}, rec: {}, node: {}, out: null };
    let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    parts.push(`<rect width="${W}" height="${H}" fill="#060d16"/>`);
    for (let i = 0; i < 70; i++) parts.push(`<circle cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * H).toFixed(0)}" r="${(0.6 + rnd() * 1.1).toFixed(1)}" fill="#8aa0c8" opacity="${(0.08 + rnd() * 0.14).toFixed(2)}"/>`);
    // sending terminals
    m.pre.forEach(p => {
      const x = p.x * W, q = p.quiet, rx = q ? 78 : 108;
      parts.push(`<path class="mx-pre" ${q ? 'opacity="0.75"' : ''} d="M${x - 30},-6 L${x - 30},26 C${x - rx - 8},38 ${x - rx - 12},${PRE_BOT} ${x},${PRE_BOT} C${x + rx + 12},${PRE_BOT} ${x + rx + 8},38 ${x + 30},26 L${x + 30},-6 Z"/>`);
      wrap(p.label, q ? 16 : 22).forEach((ln, i) => parts.push(`<text class="mx-lab" x="${x}" y="${50 + i * 15}" text-anchor="middle">${esc(ln)}</text>`));
      const col = A.messengers[p.nt].color, ves = [];
      (q ? [[-26, 132], [22, 140]] : [[-52, 118], [-10, 104], [36, 118], [-34, 156], [18, 150]]).forEach(([dx, y]) => { ves.push([x + dx, y]);
        parts.push(`<circle class="mx-ves" cx="${x + dx}" cy="${y}" r="15"/>` + [[-5, -3], [5, -2], [0, 6]].map(([a, b]) => `<circle cx="${x + dx + a}" cy="${y + b}" r="3.4" fill="${col}" ${q ? 'opacity="0.5"' : ''}/>`).join('')); });
      geo.pre[p.id] = { x, col, ves };
    });
    // receiving cell and its membrane
    parts.push(`<path class="mx-post" d="M30,${H + 10} L30,${MEM + 36} Q30,${MEM} 66,${MEM} L${W - 66},${MEM} Q${W - 30},${MEM} ${W - 30},${MEM + 36} L${W - 30},${H + 10} Z"/><path class="mx-mem" d="M62,${MEM} L${W - 62},${MEM}"/>`);
    parts.push(`<text class="mx-sub" x="${W - 46}" y="${H - 14}" text-anchor="end">${esc(m.post)}</text>`);
    // receptors
    m.rec.forEach(r => {
      const x = r.x * W, onPre = r.on && r.on !== 'post', y = onPre ? PRE_BOT : MEM, s = onPre ? -1 : 1, g = [`<g class="mx-rec" data-id="${r.id}" style="--rc:${RC[r.type]}">`];
      if (r.type === 'ion'){ g.push(`<rect class="mx-bar" x="${x - 17}" y="${y - 18}" width="12" height="36" rx="4"/><rect class="mx-bar" x="${x + 5}" y="${y - 18}" width="12" height="36" rx="4"/><text x="${x}" y="${y + 36}" text-anchor="middle">${esc(r.name)}</text>`); }
      else { for (let k = 0; k < 7; k++) g.push(`<rect class="mx-bar" x="${x - 27 + k * 8}" y="${y - 17}" width="6" height="34" rx="3"/>`);
        g.push(`<ellipse class="mx-g" cx="${x}" cy="${y + s * 31}" rx="21" ry="11.5"/><text class="mx-gt" x="${x}" y="${y + s * 31 + 4}" text-anchor="middle">${GN[r.type]}</text><text x="${x}" y="${onPre ? y + 34 : y + 62}" text-anchor="middle">${esc(r.name)}</text>`); }
      g.push('</g>'); parts.push(g.join(''));
      geo.rec[r.id] = { x, y, onPre, type: r.type, for: r.for, ion: r.ion, box: [x - 30, onPre ? y - 44 : y - 18, 60, r.type === 'ion' ? 60 : 84], port: [x, onPre ? y + 20 : y - 20], tail: [x, onPre ? y - 44 : y + (r.type === 'ion' ? 42 : 68)] };
    });
    // events inside the cell
    const yIn = v => MEM + 96 + (v - 0.3) / 0.4 * (H - MEM - 192);   // the data place events between 0.3 and 0.7; spread them over the inside of the cell
    m.chain.forEach(n => { const lines = [n.label].concat(n.sub ? wrap(n.sub, 26) : []), w = Math.max(n.label.length * 8.2, ...lines.slice(1).map(l => l.length * 6.1)) + 26, h = 22 + (lines.length - 1) * 14 + 8, x = n.x * W, y = yIn(n.y);
      parts.push(`<g class="mx-node" data-id="${n.id}"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="9"/><text class="mx-lab" x="${x}" y="${y - h / 2 + 19}" text-anchor="middle">${esc(n.label)}</text>${lines.slice(1).map((l, i) => `<text class="mx-sub" x="${x}" y="${y - h / 2 + 33 + i * 14}" text-anchor="middle">${esc(l)}</text>`).join('')}</g>`);
      geo.node[n.id] = { x, y, w, h }; });
    const ow = Math.min(W - 120, m.out.length * 7.6 + 40), oy = H - 34; geo.out = { x: W / 2, y: oy, w: ow, h: 34 };
    // arrows: from the edge of one box to the edge of the next
    const boxOf = id => id === 'out' ? geo.out : geo.node[id] || (geo.rec[id] && { x: geo.rec[id].x, y: geo.rec[id].tail[1] - (geo.rec[id].onPre ? -10 : 10), w: 56, h: 20 });
    const edgePt = (b, tx, ty) => { const dx = tx - b.x, dy = ty - b.y, k = Math.min(Math.abs(dx) > 0.01 ? (b.w / 2 + 4) / Math.abs(dx) : 99, Math.abs(dy) > 0.01 ? (b.h / 2 + 4) / Math.abs(dy) : 99); return [b.x + dx * k, b.y + dy * k]; };
    const links = m.links.map(([a, b]) => { const A0 = boxOf(a), B0 = boxOf(b); if (!A0 || !B0) return ''; const p = edgePt(A0, B0.x, B0.y), q = edgePt(B0, A0.x, A0.y); return `<path class="mx-link" data-a="${a}" data-b="${b}" d="M${p[0].toFixed(1)},${p[1].toFixed(1)} L${q[0].toFixed(1)},${q[1].toFixed(1)}" marker-end="url(#mxArr)"/>`; }).join('');
    parts.splice(parts.length - m.chain.length, 0, links);   // arrows go under the boxes
    parts.push(`<g class="mx-out" data-id="out"><rect x="${W / 2 - ow / 2}" y="${oy - 17}" width="${ow}" height="34" rx="17"/><text x="${W / 2}" y="${oy + 4.5}" text-anchor="middle">${esc(m.out)}</text></g>`);
    parts.push('<g id="mxIons"></g><g id="mxMarbles"></g>');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc('Diagram of a synapse: ' + m.site)}" style="--ec:${e.color}"><defs><marker id="mxArr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="context-stroke"/></marker></defs>${parts.join('')}</svg>`;
  }
  function paint(){   // light up what the current step names
    const s = M().steps[step], on = new Set(s.on || []);
    $$('#mScene .mx-rec, #mScene .mx-node, #mScene .mx-out').forEach(g => g.classList.toggle('on', on.has(g.dataset.id)));
    $$('#mScene .mx-link').forEach(p => p.classList.toggle('on', on.has(p.dataset.a) && on.has(p.dataset.b)));
    marbles.forEach(b => b.el.remove()); marbles = []; ions.forEach(b => b.el.remove()); ions = []; emitAcc = 1;
  }
  /* marbles: transmitter molecules that leave a terminal and wander to a matching receptor */
  function emit(){
    const m = M(), s = m.steps[step], L = $('#mxMarbles'); if (!L) return;
    (s.rel || []).forEach(pid => { const p = geo.pre[pid], nt = m.pre.find(x => x.id === pid).nt, on = new Set(s.on || []);
      let tg = m.rec.filter(r => r.for === nt && on.has(r.id)); if (!tg.length) tg = m.rec.filter(r => r.for === nt && !(r.on && r.on !== 'post'));
      const r = tg.length ? geo.rec[tg[Math.floor(Math.random() * tg.length)].id] : null, v = p.ves[Math.floor(Math.random() * p.ves.length)];
      add(L, p.col, p.x + (Math.random() - 0.5) * 60, PRE_BOT - 6, r ? r.port[0] + (Math.random() - 0.5) * 22 : p.x + (Math.random() - 0.5) * 200, r ? r.port[1] : MEM - 14, v); });
    if (s.retro){ const n = geo.node[s.retro], r = geo.rec[m.rec.find(x => x.for === 'ecb').id]; add(L, A.messengers.ecb.color, n.x + (Math.random() - 0.5) * 40, n.y - n.h / 2, r.port[0] + (Math.random() - 0.5) * 18, r.port[1]); }
    const I = $('#mxIons'); (s.on || []).forEach(id => { const r = geo.rec[id]; if (r && r.type === 'ion' && Math.random() < 0.7){ const el = document.createElementNS(NS, 'text'); el.setAttribute('class', 'mx-ion'); el.setAttribute('text-anchor', 'middle'); el.textContent = r.ion; I.appendChild(el); ions.push({ el, x: r.x, y: MEM - 26, t: 0 }); } });
  }
  function add(L, col, x, y, tx, ty){ const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', 4.4); el.setAttribute('fill', col); L.appendChild(el); marbles.push({ el, x, y, tx, ty, t: 0, ph: Math.random() * 6.28, hold: 0 }); }
  function tick(now){
    if (!rafOn) return; requestAnimationFrame(tick);
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; if ($('#mol').hidden || !geo) return;
    emitAcc += dt * (A.reduced ? 2 : 8); let burst = 0; while (emitAcc >= 1 && burst++ < 3){ emitAcc -= 1; if (marbles.length < 60) emit(); }
    marbles = marbles.filter(b => { b.t += dt; const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy);
      if (d < 5){ b.hold += dt; b.el.setAttribute('opacity', Math.max(0, 1 - b.hold / 0.7)); if (b.hold > 0.7){ b.el.remove(); return false; } }
      else { const sp = 70 * dt; b.x += dx / d * sp + Math.sin(b.t * 9 + b.ph) * 26 * dt; b.y += dy / d * sp + Math.cos(b.t * 7 + b.ph) * 20 * dt; }
      b.el.setAttribute('cx', b.x.toFixed(1)); b.el.setAttribute('cy', b.y.toFixed(1)); return true; });
    ions = ions.filter(b => { b.t += dt; b.y += 62 * dt; b.el.setAttribute('x', b.x); b.el.setAttribute('y', b.y.toFixed(1)); b.el.setAttribute('opacity', Math.max(0, 1 - b.t / 1.3)); if (b.t > 1.3){ b.el.remove(); return false; } return true; });
  }

  /* ---------- skeletal formulas and peptides ---------- */
  function skel(sk){
    const U = 27, xs = sk.atoms.map(a => a[0]), ys = sk.atoms.map(a => a[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), pad = 30, w = (Math.max(...xs) - x0) * U + pad * 2, h = (Math.max(...ys) - y0) * U + pad * 2;
    const P = i => [(sk.atoms[i][0] - x0) * U + pad, (sk.atoms[i][1] - y0) * U + pad], lab = i => sk.atoms[i][2] || '', nb = {};
    sk.bonds.forEach(([a, b]) => { (nb[a] = nb[a] || []).push(b); (nb[b] = nb[b] || []).push(a); });
    const lines = sk.bonds.map(([a, b, o]) => { let [x1, y1] = P(a), [x2, y2] = P(b); const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, ga = lab(a) ? 9 : 0, gb = lab(b) ? 9 : 0;
      x1 += ux * ga; y1 += uy * ga; x2 -= ux * gb; y2 -= uy * gb; let s = `<line class="sk-b" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
      if (o === 2){ const ox = -uy * 3.6, oy = ux * 3.6, k = lab(a) || lab(b) ? 0 : 3; s += `<line class="sk-b" x1="${(x1 + ox + ux * k).toFixed(1)}" y1="${(y1 + oy + uy * k).toFixed(1)}" x2="${(x2 + ox - ux * k).toFixed(1)}" y2="${(y2 + oy - uy * k).toFixed(1)}"/>`; } return s; }).join('');
    const texts = sk.atoms.map((a, i) => { if (!a[2]) return ''; const [x, y] = P(i), n = (nb[i] || [])[0], right = n != null && sk.atoms[n][0] > a[0] + 0.2, left = n != null && sk.atoms[n][0] < a[0] - 0.2, long = a[2].length > 1;
      return `<text class="sk-t" x="${(x + (long ? (right ? 5 : left ? -5 : 0) : 0)).toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${long ? (right ? 'end' : left ? 'start' : 'middle') : 'middle'}">${esc(a[2])}</text>`; }).join('');
    return `<svg viewBox="0 0 ${w.toFixed(0)} ${h.toFixed(0)}" width="${Math.min(w, 300).toFixed(0)}" role="img" aria-label="Skeletal formula">${lines}${texts}</svg>`;
  }
  function peptide(seq){
    const per = 8, R = 15, dx = 34, dy = 38, rows = Math.ceil(seq.length / per), w = Math.min(seq.length, per) * dx + 12, h = rows * dy + 4, pos = i => { const r = Math.floor(i / per), c = i % per; return [8 + R + (r % 2 ? (per - 1 - c) : c) * dx, R + 3 + r * dy]; };
    let s = ''; for (let i = 0; i < seq.length - 1; i++){ const a = pos(i), b = pos(i + 1); s += `<line class="pp-l" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`; }
    for (let i = 0; i < seq.length; i++){ const p = pos(i); s += `<circle class="pp-b${i < 4 ? ' pp-k' : ''}" cx="${p[0]}" cy="${p[1]}" r="${R}"/><text class="pp-t" x="${p[0]}" y="${p[1] + 3.2}">${A.aa[seq[i]] || seq[i]}</text>`; }
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="Chain of ${seq.length} amino acids">${s}</svg>`;
  }
  A.molFig = { skel, peptide };

  /* ---------- panels ---------- */
  function renderEmo(){ $('#mEmo').innerHTML = A.emotions.map(e => `<button type="button" class="chip" role="tab" data-e="${e.id}" aria-selected="${e.id === cur}" style="--c:${e.color}"><i></i>${esc(e.name)}<span class="zh"> ${esc(e.zh)}</span></button>`).join(''); }
  function renderStory(){
    const m = M(), e = E(), s = m.steps[step];
    $('#mSite').innerHTML = `<b>${esc(e.name)}.</b> ${esc(m.site)}`;
    $('#mDots').innerHTML = m.steps.map((x, i) => `<button type="button" data-i="${i}" aria-current="${i === step}" aria-label="Step ${i + 1}: ${esc(x.t)}" style="--c:${e.color}">${i + 1}</button>`).join('');
    $('#mPrev').disabled = step === 0; $('#mNext').disabled = step === m.steps.length - 1;
    $('#mStory').innerHTML = (step === 0 ? `<p class="m-lead">${A.rich(m.lead)}</p>` : '') + `<p class="eyebrow" style="color:${e.color}">Step ${step + 1} of ${m.steps.length}</p><h3>${esc(s.t)}</h3><p>${A.rich(s.x)}</p>`
      + (s.body && m.body ? `<ul class="m-body">${m.body.map(([a, b]) => `<li>${esc(a)}<span>${esc(b)}</span></li>`).join('')}</ul>` : '')
      + `<p class="b-links"><button type="button" class="btn sm" data-go="brain-${e.id}">See the regions on the 3D brain ▸</button></p>`;
  }
  function renderCast(){
    const m = M();
    $('#mCast').innerHTML = m.cast.map(id => { const x = A.molecules[id]; if (!x) return '';
      return `<div class="panel-c m-mol"><h4>${esc(x.name)}<span class="zh">${esc(x.zh)}</span><small>${esc(x.kind)} · ${esc(x.formula)}</small></h4>${x.skel || x.pep ? `<div class="m-fig">${x.skel ? skel(x.skel) : peptide(x.pep)}</div>` : ''}<p>${esc(x.line)}</p><dl><dt>Made</dt><dd>${esc(x.made)}</dd><dt>Acts on</dt><dd>${esc(x.acts)}</dd></dl></div>`; }).join('');
  }
  /* the candidates for awe itself: drawn once, at the top of the fold on studies in people, whatever feeling is chosen.
     The third field of a row is the kind of evidence: i (inferred), hyp (hypothesis), cor (correlation), rct (randomized trial, in patients). */
  const KIND = { i: ['t-rev', 'inferred'], hyp: ['t-hyp', 'hypothesis'], cor: ['t-cor', 'correlation'], rct: ['t-exp', 'randomized trial, in patients'] };
  function renderCand(){
    const c = (A.EM('awe') || {}).mol && A.EM('awe').mol.candidates, host = $('#mCand'); if (!c || !host) return;
    host.innerHTML = `<table class="t"><thead><tr><th>Molecule</th><th>What it would explain</th><th>Evidence so far</th><th>Kind of evidence</th></tr></thead><tbody>`
      + c.map(([a, b, k, d]) => { const [cls, label] = KIND[k] || KIND.i; return `<tr><th>${esc(a)}</th><td>${esc(b)}</td><td>${A.rich(d)}</td><td><span class="tag ${cls}">${label}</span></td></tr>`; }).join('') + '</tbody></table>';
  }
  function setStep(i){ step = A.clamp(i, 0, M().steps.length - 1); renderStory(); paint(); }
  function setEmo(id){ if (!A.EM(id)) return; cur = id; step = 0; renderEmo(); $('#mScene').innerHTML = sceneSvg(); renderStory(); renderCast(); paint(); try { history.replaceState(null, '', '#mol-' + id); } catch (e){ /* file pages may refuse */ } }
  function stopAuto(){ if (auto){ clearInterval(auto); auto = null; $('#mAuto').setAttribute('aria-pressed', 'false'); $('#mAuto').textContent = '▶ Play all'; } }
  function init(){
    setEmo(cur); renderCand();
    $('#mEmo').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (b){ stopAuto(); setEmo(b.dataset.e); } });
    $('#mDots').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b){ stopAuto(); setStep(+b.dataset.i); } });
    $('#mPrev').addEventListener('click', () => { stopAuto(); setStep(step - 1); }); $('#mNext').addEventListener('click', () => { stopAuto(); setStep(step + 1); });
    $('#mAuto').addEventListener('click', () => { if (auto) return stopAuto(); if (step >= M().steps.length - 1) setStep(0); $('#mAuto').setAttribute('aria-pressed', 'true'); $('#mAuto').textContent = '❚❚ Pause';
      auto = setInterval(() => { if (step >= M().steps.length - 1) stopAuto(); else setStep(step + 1); }, 6500); });
    rafOn = true; last = performance.now(); requestAnimationFrame(tick);
    A.mol = { setEmo, setStep, state: () => ({ cur, step, marbles: marbles.length }) };
  }
  A.onTab('mol', init, sub => { stopAuto(); setEmo(sub); });
})();
