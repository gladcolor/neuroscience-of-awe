/* The Lab: landmark studies of awe as things to do. Each experiment has four steps: take part (the real task, on yourself),
   run the study (draw simulated participants from the study's reported numbers and see how often the result appears),
   what was found (and what happened to the finding since), and argue. Content: data/66_lab.js. Tasks: js/66_lab_tasks.js.
   Shared here: the statistics, the two-group simulator, a class tally for the projector, and the page frame. */
(function(){
  'use strict';
  const A = window.AWE, { $, $$, esc, clamp } = A;
  const L = A.lab = { tasks: {}, sims: {} };
  /* ---------- statistics ---------- */
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const lgam = x => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5, s = 1.000000000190015; t -= (x + 0.5) * Math.log(t); for (let j = 0; j < 6; j++) s += c[j] / ++y; return -t + Math.log(2.5066282746310005 * s / x); };
  const betacf = (a, b, x) => { let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; let h = d; for (let m = 1; m <= 200; m++){ const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; h *= d * c; aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-7) break; } return h; };
  const betai = (a, b, x) => { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgam(a + b) - lgam(a) - lgam(b) + a * Math.log(x) + b * Math.log(1 - x)); return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; };
  L.pT = (t, df) => betai(df / 2, 0.5, df / (df + t * t));   // two-sided p of a t value
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length, sdev = a => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) * (v - m), 0) / Math.max(1, a.length - 1)); };
  L.paired = (x, y) => { const d = x.map((v, i) => v - y[i]), m = mean(d), se = (sdev(d) / Math.sqrt(d.length)) || 1e-9, t = m / se; return { mx: mean(x), my: mean(y), diff: m, se, t, df: d.length - 1, p: L.pT(t, d.length - 1), d: m / (sdev(d) || 1e-9) }; };
  L.welch = (x, y) => { const mx = mean(x), my = mean(y), vx = Math.pow(sdev(x), 2) / x.length, vy = Math.pow(sdev(y), 2) / y.length, se = Math.sqrt(vx + vy) || 1e-9, t = (mx - my) / se, df = Math.pow(vx + vy, 2) / ((vx * vx) / (x.length - 1) + (vy * vy) / (y.length - 1) || 1e-9); return { mx, my, diff: mx - my, se, t, df, p: L.pT(t, df), d: (mx - my) / Math.sqrt((Math.pow(sdev(x), 2) + Math.pow(sdev(y), 2)) / 2 || 1e-9) }; };
  L.draw = (g, n, k) => Array.from({ length: n }, () => { if (g.p != null) return Math.random() < g.p + (g.pShift || 0) * k ? 1 : 0;
    const m0 = g.mean + (g.shift || 0) * k; if (g.skew && m0 > 0){ const s2 = Math.log(1 + g.sd * g.sd / (m0 * m0)); let w = Math.exp(Math.log(m0) - s2 / 2 + Math.sqrt(s2) * gauss()); if (g.max != null) w = Math.min(g.max, w); return g.integer ? Math.round(w) : w; }
    let v = m0 + g.sd * gauss(); if (g.min != null) v = Math.max(g.min, v); if (g.max != null) v = Math.min(g.max, v); return g.integer ? Math.round(v) : v; });
  const fmt = (v, d) => (Math.abs(v) < 0.005 ? 0 : v).toFixed(d == null ? 2 : d), pTxt = p => p < 0.001 ? 'p < 0.001' : 'p = ' + p.toFixed(p < 0.1 ? 3 : 2);

  /* ---------- the two-group simulator ----------
     cfg: { unit, a: { name, mean, sd }, b: { name, mean, sd }, n, min, max, integer, presets: [[label, share of the published difference]], assumed }
     Group a is the awe group. Every dot is one simulated person. */
  L.sims.two = (host, cfg) => {
    let n = cfg.n, k = 1, last = null, runs = [], anim = 0, raf = 0;
    const bin = cfg.a.p != null; if (bin){ cfg.a.mean = cfg.a.p; cfg.b.mean = cfg.b.p; cfg.a.sd = Math.sqrt(cfg.a.p * (1 - cfg.a.p)) || 0.05; cfg.b.sd = Math.sqrt(cfg.b.p * (1 - cfg.b.p)) || 0.05; cfg.min = 0; cfg.max = 1; }
    const presets = cfg.presets || [['As published', 1], ['Half as large', 0.5], ['No effect at all', 0]], dPub = cfg.paired ? (cfg.a.mean - cfg.b.mean) / cfg.paired.sd : (cfg.a.mean - cfg.b.mean) / Math.sqrt((cfg.a.sd * cfg.a.sd + cfg.b.sd * cfg.b.sd) / 2);
    host.innerHTML = `<div class="lab-sim"><div class="lab-plot"><canvas class="lab-cv" width="760" height="420" aria-label="Each dot is one simulated participant; two groups side by side"></canvas><p class="lab-say" aria-live="polite"></p></div>
      <div class="lab-ctl"><p class="eyebrow">You are the experimenter</p>
        <label class="rng"><span>${cfg.paired ? 'People in the study (each measured twice)' : 'People in each group'} <output data-o="n"></output></span><input type="range" min="${cfg.nMin || 10}" max="${cfg.nMax || 400}" step="1" value="${n}" data-i="n"></label>
        <div><p class="lab-lab">Suppose the true effect is</p><div class="seg" data-i="k">${presets.map(([lab, v], i) => `<button type="button" data-k="${v}" aria-pressed="${v === 1}">${esc(lab)}</button>`).join('')}</div></div>
        <div class="lab-btns"><button type="button" class="btn primary" data-run="1">Run one study</button><button type="button" class="btn" data-run="100">Run it 100 times</button></div>
        <div class="lab-runs" hidden><p class="lab-lab">One square per study. <i class="sq s1"></i> found the effect <i class="sq s0"></i> found nothing clear <i class="sq s2"></i> found the opposite</p><div class="lab-grid"></div><p class="lab-tally" aria-live="polite"></p></div>
        ${cfg.assumed ? `<div class="lab-assumed"><b>What is assumed here.</b> ${A.rich(cfg.assumed)}</div>` : ''}</div></div>`;
    const cv = $('.lab-cv', host), g = cv.getContext('2d'), say = $('.lab-say', host), css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
    const lo = cfg.min != null ? cfg.min : Math.min(cfg.a.mean, cfg.b.mean) - 3.2 * Math.max(cfg.a.sd, cfg.b.sd), hi = cfg.max != null ? cfg.max : Math.max(cfg.a.mean, cfg.b.mean) + 3.2 * Math.max(cfg.a.sd, cfg.b.sd);
    const group = (base, shift) => Object.assign({}, base, { shift, min: cfg.min, max: cfg.max, integer: cfg.integer, skew: cfg.skew });
    const one = () => { const diff = cfg.a.mean - cfg.b.mean;
      if (bin){ const x = L.draw({ p: cfg.b.p, pShift: cfg.a.p - cfg.b.p }, n, k), y = L.draw({ p: cfg.b.p }, n, 1); return { x, y, st: L.welch(x, y) }; }
      if (cfg.paired){ const y = L.draw(group(cfg.b, 0), n, 1), x = y.map(v => { let w = v + diff * k + cfg.paired.sd * gauss(); if (cfg.min != null) w = Math.max(cfg.min, w); if (cfg.max != null) w = Math.min(cfg.max, w); return w; }); return { x, y, st: L.paired(x, y) }; }
      const x = L.draw(group({ mean: cfg.b.mean, sd: cfg.a.sd }, diff), n, k), y = L.draw(group(cfg.b, 0), n, 1); return { x, y, st: L.welch(x, y) }; };
    function paint(shown){
      const W = cv.width, H = cv.height, ink = css('--ink'), mut = css('--muted'), rule = css('--rule'), cA = css('--brand'), cB = css('--muted'), top = 26, bot = H - 54, yOf = v => bot - (v - lo) / (hi - lo) * (bot - top);
      g.clearRect(0, 0, W, H); g.font = '500 12px Inter, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle';
      for (let i = 0; i <= 4; i++){ const v = lo + (hi - lo) * i / 4, y = yOf(v); g.strokeStyle = rule; g.lineWidth = 1; g.beginPath(); g.moveTo(64, y); g.lineTo(W - 12, y); g.stroke(); g.fillStyle = mut; g.fillText(cfg.integer || hi - lo > 20 ? String(Math.round(v)) : v.toFixed(1), 56, y); }
      g.save(); g.translate(16, (top + bot) / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillText(cfg.unit, 0, 0); g.restore();
      if (!last) { g.textAlign = 'center'; g.fillStyle = mut; g.font = '500 15px Inter, sans-serif'; g.fillText('Press “Run one study”', W / 2 + 26, (top + bot) / 2); }
      [[last && last.x, cfg.a.name, cA, W * 0.36], [last && last.y, cfg.b.name, cB, W * 0.74]].forEach(([vals, name, col, cx]) => {
        g.textAlign = 'center'; g.fillStyle = ink; g.font = '650 13px Inter, sans-serif'; g.fillText(name, cx, H - 30);
        if (!vals) return; const m = Math.min(vals.length, Math.floor(shown)), r = vals.length > 220 ? 2.2 : vals.length > 90 ? 3 : 4.2, bins = {};
        g.globalAlpha = 0.85; g.fillStyle = col; for (let i = 0; i < m; i++){ const y = yOf(vals[i]), b = Math.round(y / (r * 2)), c = bins[b] = (bins[b] || 0) + 1, off = Math.ceil((c - 1) / 2) * (c % 2 ? 1 : -1) * r * 2.05; g.beginPath(); g.arc(cx + clamp(off, -W * 0.16, W * 0.16), y, r, 0, 6.283); g.fill(); } g.globalAlpha = 1;
        if (m >= vals.length){ const mu = mean(vals), se = sdev(vals) / Math.sqrt(vals.length); g.strokeStyle = ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx - W * 0.17, yOf(mu)); g.lineTo(cx + W * 0.17, yOf(mu)); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(cx + W * 0.17, yOf(mu - 1.96 * se)); g.lineTo(cx + W * 0.17, yOf(mu + 1.96 * se)); g.stroke(); g.fillStyle = ink; g.font = '650 12px Inter, sans-serif'; g.textAlign = 'center'; g.fillText(bin ? vals.filter(v => v === 1).length + ' of ' + vals.length + ' yes' : 'mean ' + fmt(mu, cfg.integer && hi - lo > 20 ? 1 : 2), cx, H - 12); } });
    }
    const verdict = st => st.p < 0.05 ? (st.diff > 0 === (cfg.a.mean >= cfg.b.mean) ? 1 : 2) : 0;
    function tell(){ if (!last) return; const st = last.st, v = verdict(st); say.innerHTML = `<b>${v === 1 ? 'This study found the effect.' : v === 2 ? 'This study found the opposite.' : 'This study found no clear difference.'}</b> ${esc(cfg.a.name)}: ${bin ? Math.round(st.mx * 100) + ' percent' : fmt(st.mx)}. ${esc(cfg.b.name)}: ${bin ? Math.round(st.my * 100) + ' percent' : fmt(st.my)}. Difference ${bin ? Math.round(st.diff * 100) + ' percentage points' : fmt(st.diff) + ' ' + esc(cfg.unit)} (${pTxt(st.p)}; by convention a result “counts” when p is under 0.05).`; }
    function runOne(){ cancelAnimationFrame(raf); last = one(); anim = 0; const step = () => { anim += Math.max(1, n / 40); paint(anim); if (anim < n) raf = requestAnimationFrame(step); else { paint(n); tell(); push(verdict(last.st)); } }; say.textContent = ''; step(); }
    function push(v){ runs.push(v); const box = $('.lab-runs', host); box.hidden = false; $('.lab-grid', host).innerHTML = runs.slice(-300).map(x => `<i class="sq s${x}"></i>`).join(''); const hit = runs.filter(x => x === 1).length; $('.lab-tally', host).innerHTML = `<b>${hit} of ${runs.length}</b> ${runs.length === 1 ? 'study' : 'studies'} found the effect${runs.length >= 20 ? `, with ${n} people ${cfg.paired ? 'measured twice' : 'in each group'} and a true effect “${esc((presets.find(p => p[1] === k) || presets[0])[0].toLowerCase())}”. ${k === 0 ? 'Every one of those is a false alarm.' : hit / runs.length < 0.5 ? 'A real effect, missed more often than found: this is what an underpowered study looks like.' : hit / runs.length < 0.8 ? 'A real effect, and still a fair chance of missing it.' : 'With this many people the study finds it nearly every time.'}` : '.'}`; }
    function reset(){ runs = []; $('.lab-runs', host).hidden = true; $('[data-o=n]', host).textContent = n; }
    host.addEventListener('input', e => { if (e.target.dataset.i === 'n'){ n = +e.target.value; reset(); } });
    host.addEventListener('click', e => { const kb = e.target.closest('[data-k]'); if (kb){ k = +kb.dataset.k; $$('[data-k]', host).forEach(b => b.setAttribute('aria-pressed', String(b === kb))); reset(); return; }
      const rb = e.target.closest('[data-run]'); if (!rb) return; if (rb.dataset.run === '1') runOne(); else { cancelAnimationFrame(raf); for (let i = 0; i < 100; i++){ last = one(); runs.push(verdict(last.st)); } runs.pop(); paint(n); tell(); push(verdict(last.st)); } });
    reset(); paint(0);
    return { state: () => ({ n, k, runs: runs.length, found: runs.filter(x => x === 1).length, dPublished: +dPub.toFixed(2) }) };
  };

  /* ---------- a class tally for the projector: click a number as each hand goes up; one or two groups ---------- */
  A.tally = (host, o) => {
    o = Object.assign({ options: [1, 2, 3, 4, 5, 6, 7], groups: ['Class'], label: 'Rating' }, o || {}); let counts = o.groups.map(() => o.options.map(() => 0)), act = 0;
    const draw = () => { const max = Math.max(1, ...counts.flat());
      host.innerHTML = `<div class="tally">${o.groups.length > 1 ? `<div class="seg">${o.groups.map((gname, i) => `<button type="button" data-tg="${i}" aria-pressed="${i === act}">${esc(gname)}</button>`).join('')}</div>` : ''}
        <div class="tally-bars">${o.options.map((opt, j) => `<button type="button" class="tally-col" data-tv="${j}" title="Add one"><span class="tally-stack">${o.groups.map((_, i) => `<i class="tb t${i}" style="height:${(counts[i][j] / max * 100).toFixed(1)}%"><b>${counts[i][j] || ''}</b></i>`).join('')}</span><span class="tally-lab">${esc(opt)}</span></button>`).join('')}</div>
        <p class="tally-sum">${o.groups.map((gname, i) => { const nn = counts[i].reduce((a, b) => a + b, 0), num = o.options.every(x => typeof x === 'number'); return `<span class="t${i}"><b>${esc(gname)}</b>: ${nn} ${nn === 1 ? 'answer' : 'answers'}${num && nn ? ', mean ' + (counts[i].reduce((s, c, j) => s + c * o.options[j], 0) / nn).toFixed(2) : ''}</span>`; }).join(' · ')} <button type="button" class="btn sm" data-tundo>Undo</button> <button type="button" class="btn sm" data-tclear>Clear</button></p>
        <p class="fine">Click a column once for each raised hand, or type the number on the keyboard while this box is selected. Nothing is stored or sent anywhere.</p></div>`; };
    let hist = [];
    host.tabIndex = 0; host.addEventListener('click', e => { const g2 = e.target.closest('[data-tg]'); if (g2){ act = +g2.dataset.tg; draw(); return; } const c = e.target.closest('[data-tv]'); if (c){ counts[act][+c.dataset.tv]++; hist.push([act, +c.dataset.tv]); draw(); return; } if (e.target.closest('[data-tundo]')){ const h = hist.pop(); if (h){ counts[h[0]][h[1]]--; draw(); } return; } if (e.target.closest('[data-tclear]')){ counts = o.groups.map(() => o.options.map(() => 0)); hist = []; draw(); } });
    host.addEventListener('keydown', e => { const j = o.options.findIndex(x => String(x) === e.key); if (j >= 0){ counts[act][j]++; hist.push([act, j]); draw(); } });
    draw(); return { counts: () => counts };
  };

  /* ---------- the page: a list of experiments, and one experiment in four steps ---------- */
  const STEPS = [['take', 'Take part'], ['run', 'Run the study'], ['found', 'What was found'], ['argue', 'Argue']], WORD = ['Did not hold up', 'Uncertain', 'Probably real', 'Well supported'];
  let cur = null, step = 'take', live = {};
  const done = () => A.store.get('lab', {});
  function list(){
    const D = A.labData || {}, keys = A.labOrder || Object.keys(D), dn = done();
    $('#lList').innerHTML = keys.filter(k => D[k]).map(k => { const x = D[k]; return `<button type="button" class="lab-card" data-lab="${esc(k)}">${x.img ? `<img src="${A.media(x.img + '_s')}" alt="" loading="lazy">` : '<span class="lab-noimg"></span>'}<span class="lab-meta"><span class="eyebrow">${esc(x.kicker || '')}${dn[k] ? ' · done' : ''}</span><b>${esc(x.title)}</b><span>${esc(x.question)}</span></span></button>`; }).join('');
  }
  function show(){
    const x = (A.labData || {})[cur], one = $('#lOne'), grid = $('#lHome'); if (!x){ one.hidden = true; grid.hidden = false; list(); return; }
    grid.hidden = true; one.hidden = false; const has = s => s === 'take' ? !!(x.take && x.take.kind && x.take.kind !== 'none') : s === 'run' ? !!x.sim : true, steps = STEPS.filter(([s]) => has(s)); if (!has(step)) step = has('run') ? 'run' : 'found';
    one.innerHTML = `<p><button type="button" class="btn sm" data-lab="">◀ All experiments</button></p><div class="lab-head">${x.img ? `<img src="${A.media(x.img)}" alt="" class="lab-hero">` : ''}<div><p class="kicker">${esc(x.kicker || 'Experiment')}</p><h2>${esc(x.title)}</h2><p class="small">${esc(x.question)}</p></div></div>
      <div class="lab-steps" role="tablist">${steps.map(([s, name], i) => `<button type="button" role="tab" data-step="${s}" aria-selected="${s === step}"><i>${i + 1}</i>${name}</button>`).join('')}</div><div class="lab-body" id="lBody"></div>`;
    const body = $('#lBody'); live = {};
    if (step === 'take'){ body.innerHTML = `<div class="lab-take"><div class="lab-task" id="lTask"></div></div>${x.take.cls ? `<details class="fold lab-class"><summary><span class="fold-t">With the whole class</span><span class="fold-d">${esc(x.take.cls)}</span></summary><div class="fold-b"><div id="lTally"></div></div></details>` : ''}`; const T = L.tasks[x.take.kind]; if (T) try { live.task = T($('#lTask'), x.take, x); } catch (e){ A.fail('lab task ' + cur, e); } if (x.take.cls) A.tally($('#lTally'), x.take.tally || {}); }
    else if (step === 'run'){ body.innerHTML = `<p class="lab-intro">${A.rich(x.sim.intro || '')}</p><div id="lSim"></div>${x.sim.try ? `<div class="callout lab-try"><b>Try this.</b> ${A.rich(x.sim.try)}</div>` : ''}`; const Sm = L.sims[x.sim.kind || 'two']; if (Sm) try { live.sim = Sm($('#lSim'), x.sim, x); } catch (e){ A.fail('lab sim ' + cur, e); } }
    else if (step === 'found'){ body.innerHTML = `<div class="prose"><h3>What the study did</h3>${(x.did || []).map(p => `<p>${A.rich(p)}</p>`).join('')}<h3>What it found</h3>${(x.found || []).map(p => `<p>${A.rich(p)}</p>`).join('')}<h3>What has happened since</h3>${(x.since || []).map(p => `<p>${A.rich(p)}</p>`).join('')}<p class="y-verd" style="--c:var(--${['bad', 'warm', 'c-wonder', 'good'][x.level]})">${A.meter(x.level)} <b>${WORD[x.level]}.</b> ${A.rich(x.verdict || '')}</p><p>${(x.ids || []).map(id => A.cite(id)).filter(Boolean).join(' · ')}</p></div>`; const d = done(); d[cur] = 1; A.store.set('lab', d); }
    else { body.innerHTML = `<div class="prose"><ol class="y-ask">${(x.discuss || []).map(q => `<li>${A.rich(q)}</li>`).join('')}</ol>${x.project ? `<p><b>Make it yours.</b> ${A.rich(x.project)} <button type="button" class="btn sm" data-go="course-projects">Open the project studio ▸</button></p>` : ''}</div>`; }
    const i = steps.findIndex(s => s[0] === step); body.insertAdjacentHTML('beforeend', `<p class="lab-next">${i > 0 ? `<button type="button" class="btn sm" data-step="${steps[i - 1][0]}">◀ ${steps[i - 1][1]}</button>` : '<span></span>'}${i < steps.length - 1 ? `<button type="button" class="btn primary" data-step="${steps[i + 1][0]}">${steps[i + 1][1]} ▶</button>` : '<button type="button" class="btn" data-lab="">All experiments</button>'}</p>`);
  }
  function open(k, s){ if (live.task && live.task.stop) try { live.task.stop(); } catch (e){ /* idle */ } cur = k && (A.labData || {})[k] ? k : null; step = s || 'take'; show(); try { history.replaceState(null, '', '#lab' + (cur ? '-' + cur : '')); } catch (e){ /* file pages */ } window.scrollTo(0, 0); }
  L.open = open; L.state = () => ({ cur, step, sim: live.sim && live.sim.state && live.sim.state(), task: live.task && live.task.state && live.task.state() }); L.live = () => live;
  A.onTab('lab', () => { list(); $('#lab').addEventListener('click', e => { const b = e.target.closest('[data-lab]'); if (b){ open(b.dataset.lab); return; } const s = e.target.closest('[data-step]'); if (s){ if (live.task && live.task.stop) try { live.task.stop(); } catch (x){ /* idle */ } step = s.dataset.step; show(); $('#lOne').scrollIntoView({ block: 'start' }); } }); }, k => open(k));
  window.addEventListener('awe:tab', e => { if (e.detail !== 'lab' && live.task && live.task.stop) try { live.task.stop(); } catch (x){ /* idle */ } });
})();
