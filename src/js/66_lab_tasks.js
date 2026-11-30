/* The Lab, part 2: the tasks a student does on themselves (step "Take part") and three special simulators.
   Each task: L.tasks[kind](host, cfg, experiment) -> { state(), stop() }. Results stay in the page; nothing is sent anywhere. */
(function(){
  'use strict';
  const A = window.AWE, L = A.lab, { $, $$, esc, clamp } = A;
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* show a picture for some seconds, with a quiet countdown bar, then go on */
  function view(host, img, secs, say, then){
    host.innerHTML = `<figure class="lt-view"><img src="${A.media(img)}" alt=""><figcaption>${esc(say || 'Just look.')}</figcaption><i class="lt-bar"><b></b></i></figure>`;
    const bar = $('.lt-bar b', host), t0 = performance.now(); let raf = 0, dead = false;
    const tick = now => { if (dead) return; const k = clamp((now - t0) / (secs * 1000), 0, 1); bar.style.width = (k * 100).toFixed(1) + '%'; if (k >= 1) then(); else raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick);
    return () => { dead = true; cancelAnimationFrame(raf); };
  }
  const start = (host, html, label, go) => { host.innerHTML = `<div class="lt-intro"><div class="prose">${html}</div><p><button type="button" class="btn primary" data-go-task>${esc(label || 'Start')}</button></p></div>`; $('[data-go-task]', host).addEventListener('click', go, { once: true }); };

  /* ---- which circle is you? (the small self) ---- */
  L.tasks.circle = (host, cfg) => {
    let kill = null, res = {}; const order = shuffle(['awe', 'neutral']);
    const ask = (which, next) => { host.innerHTML = `<div class="lt-q"><p class="lt-big">Which circle is you?</p><div class="lt-circles">${[1, 2, 3, 4, 5, 6, 7].map(i => `<button type="button" data-c="${i}" aria-label="Circle ${i} of 7" style="--s:${10 + i * 11}px"><i></i></button>`).join('')}</div><p class="note">Choose quickly, without thinking it over.</p></div>`; host.onclick = e => { const b = e.target.closest('[data-c]'); if (b){ res[which] = +b.dataset.c; host.onclick = null; next(); } }; };
    const end = () => { const d = res.neutral - res.awe; host.innerHTML = `<div class="lt-res"><p class="lt-big">${d > 0 ? 'You chose a smaller circle after the vast scene.' : d < 0 ? 'You chose a larger circle after the vast scene.' : 'You chose the same circle both times.'}</p><div class="lt-pair"><figure><span class="lt-dot" style="--s:${10 + res.awe * 11}px"></span><figcaption>after the vast scene: ${res.awe} of 7</figcaption></figure><figure><span class="lt-dot" style="--s:${10 + res.neutral * 11}px"></span><figcaption>after the ordinary one: ${res.neutral} of 7</figcaption></figure></div><p>${A.rich(cfg.outro || '')}</p><p class="note">One person, one try, and you knew what was being tested: this is a demonstration, not data. That is the point of the next step.</p></div>`; };
    const run = i => { if (i >= order.length) return end(); const w = order[i]; kill = view(host, cfg[w], cfg.secs || 15, 'Just look.', () => ask(w, () => run(i + 1))); };
    start(host, A.rich(cfg.intro || ''), 'Start', () => run(0));
    return { state: () => res, stop(){ if (kill) kill(); } };
  };
  /* ---- produce a length of time by feel ---- */
  L.tasks.time = (host, cfg) => {
    let kill = null, res = {}, t0 = 0; const order = shuffle(['awe', 'neutral']), target = cfg.target || 10;
    const ask = (which, next) => { host.innerHTML = `<div class="lt-q"><p class="lt-big">Hold the button for what feels like ${target} seconds.</p><p class="note">Do not count. Go by feel.</p><button type="button" class="lt-hold" data-hold>Press and hold</button></div>`; const b = $('[data-hold]', host);
      const down = e => { e.preventDefault(); t0 = performance.now(); b.classList.add('on'); b.textContent = 'Holding…'; }, up = () => { if (!t0) return; res[which] = (performance.now() - t0) / 1000; t0 = 0; next(); };
      b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !t0) down(e); }); b.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') up(); }); };
    const end = () => { const d = res.awe - res.neutral; host.innerHTML = `<div class="lt-res"><p class="lt-big">${Math.abs(d) < 0.5 ? 'About the same both times.' : d > 0 ? 'Your ' + target + ' seconds were longer after the vast scene.' : 'Your ' + target + ' seconds were shorter after the vast scene.'}</p><p class="lt-nums"><b>${res.awe.toFixed(1)} s</b> after the vast scene · <b>${res.neutral.toFixed(1)} s</b> after the ordinary one</p><p>${A.rich(cfg.outro || '')}</p></div>`; };
    const run = i => { if (i >= order.length) return end(); const w = order[i]; kill = view(host, cfg[w], cfg.secs || 20, 'Just look.', () => ask(w, () => run(i + 1))); };
    start(host, A.rich(cfg.intro || ''), 'Start', () => run(0));
    return { state: () => res, stop(){ if (kill) kill(); } };
  };
  /* ---- random strings: made by a person, or by chance? You are put in one of two groups at random. ---- */
  L.tasks.digits = (host, cfg) => {
    let kill = null; const cond = Math.random() < 0.5 ? 'awe' : 'neutral', n = cfg.strings || 12, strs = Array.from({ length: n }, () => Array.from({ length: cfg.len || 12 }, () => Math.floor(Math.random() * 10)).join(' ')); let i = 0, yes = 0;
    const ask = () => { if (i >= n){ host.innerHTML = `<div class="lt-res"><p class="lt-big">You saw a person’s hand in ${yes} of ${n} strings.</p><p>Every string was made by chance. You were in <b>group ${cond === 'awe' ? 'A (the vast scene)' : 'B (the ordinary scene)'}</b>; the page chose at random.</p><p>${A.rich(cfg.outro || '')}</p></div>`; return; }
      host.innerHTML = `<div class="lt-q"><p class="eyebrow">String ${i + 1} of ${n}</p><p class="lt-digits">${strs[i]}</p><p class="lt-big">Who made this?</p><div class="lt-two"><button type="button" class="btn" data-a="1">A person, on purpose</button><button type="button" class="btn" data-a="0">A computer, at random</button></div></div>`; host.onclick = e => { const b = e.target.closest('[data-a]'); if (b){ yes += +b.dataset.a; i++; ask(); } }; };
    start(host, A.rich(cfg.intro || ''), 'Start', () => { kill = view(host, cfg[cond], cfg.secs || 25, 'Just look.', ask); });
    return { state: () => ({ cond, yes, done: i }), stop(){ if (kill) kill(); host.onclick = null; } };
  };
  /* ---- the same place under several skies: rate each one ---- */
  L.tasks.skies = (host, cfg) => {
    const order = shuffle(cfg.images), res = {}; let i = 0;
    const end = () => { const rows = cfg.images.map(x => [x, res[x.img]]).sort((a, b) => b[1] - a[1]);
      host.innerHTML = `<div class="lt-res"><p class="lt-big">Your ranking of the same place</p><div class="lt-bars">${rows.map(([x, v]) => `<div class="lt-row"><img src="${A.media(x.img + '_s')}" alt=""><span>${esc(x.name)}</span><i style="width:${v / 7 * 100}%"></i><b>${v}</b></div>`).join('')}</div><p>${A.rich(cfg.outro || '')}</p></div>`; };
    const ask = () => { if (i >= order.length) return end(); const x = order[i];
      host.innerHTML = `<figure class="lt-view"><img src="${A.media(x.img)}" alt=""><figcaption>Picture ${i + 1} of ${order.length}. How much awe does this view give you?</figcaption></figure><div class="lt-rate">${[1, 2, 3, 4, 5, 6, 7].map(v => `<button type="button" class="btn" data-r="${v}">${v}</button>`).join('')}<span class="note">1 none · 7 a great deal</span></div>`;
      host.onclick = e => { const b = e.target.closest('[data-r]'); if (b){ res[x.img] = +b.dataset.r; i++; ask(); } }; };
    start(host, A.rich(cfg.intro || ''), 'Start', ask);
    return { state: () => res, stop(){ host.onclick = null; } };
  };
  /* ---- guess a number, then see it ---- */
  L.tasks.guess = (host, cfg) => {
    let g = 50;
    host.innerHTML = `<div class="lt-q"><div class="prose">${A.rich(cfg.intro || '')}</div><p class="lt-big">${esc(cfg.question)}</p><label class="rng lt-guess"><span>Your guess <output>${g} of ${cfg.total}</output></span><input type="range" min="0" max="${cfg.total}" value="${g}"></label><p><button type="button" class="btn primary" data-reveal>Show me</button></p><div class="lt-reveal" hidden></div></div>`;
    $('input', host).addEventListener('input', e => { g = +e.target.value; $('output', host).textContent = g + ' of ' + cfg.total; });
    $('[data-reveal]', host).addEventListener('click', () => { const box = $('.lt-reveal', host), on = shuffle(Array.from({ length: cfg.total }, (_, i) => i < Math.round(cfg.answer))); box.hidden = false;
      box.innerHTML = `<div class="lt-people">${on.map(v => `<i class="${v ? 'on' : ''}"></i>`).join('')}</div><p class="lt-big">${A.rich(cfg.reveal)}</p><p>You guessed ${g}. ${Math.abs(g - cfg.answer) <= cfg.total * 0.08 ? 'Close.' : g > cfg.answer ? 'Most people guess too high.' : 'You guessed low.'}</p><p>${A.rich(cfg.outro || '')}</p>`; $('[data-reveal]', host).disabled = true; });
    return { state: () => ({ guess: g }) };
  };
  /* ---- the card game: bet first, then two cards. The page computes the model's uncertainty and surprise for each round. ---- */
  L.tasks.cards = (host, cfg) => {
    const N = cfg.rounds || 10; let r = 0, log = [], bet = null, c1 = 0, c2 = 0, timers = [];
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    const card = (v, lab) => `<div class="lt-card${v ? '' : ' back'}"><span>${v || ''}</span><i>${lab}</i></div>`;
    const end = () => { const xs = log.map(x => x.re), ys = log.map(x => x.s), mx = xs.reduce((a, b) => a + b, 0) / N, my = ys.reduce((a, b) => a + b, 0) / N, sxy = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0), sxx = xs.reduce((s, x) => s + (x - mx) * (x - mx), 0), syy = ys.reduce((s, y) => s + (y - my) * (y - my), 0), cor = sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0, w = log.filter(x => x.win), l = log.filter(x => !x.win), avg = a => a.length ? (a.reduce((s, x) => s + x.s, 0) / a.length).toFixed(1) : 'none';
      const W = 420, H = 240, X = v => 44 + (v + 0.6) / 3.5 * (W - 60), Y = v => H - 34 - (v - 1) / 6 * (H - 54);
      host.innerHTML = `<div class="lt-res"><p class="lt-big">Your surprise against the model’s</p><svg viewBox="0 0 ${W} ${H}" class="lt-scatter" role="img" aria-label="Your surprise ratings plotted against the model’s surprise for each round"><line x1="44" y1="${H - 34}" x2="${W - 12}" y2="${H - 34}" stroke="currentColor" opacity="0.3"/><line x1="44" y1="14" x2="44" y2="${H - 34}" stroke="currentColor" opacity="0.3"/><text x="${W / 2}" y="${H - 8}" text-anchor="middle" font-size="12" fill="currentColor" opacity="0.7">surprise by the model (risk prediction error)</text><text x="12" y="${H / 2}" text-anchor="middle" font-size="12" fill="currentColor" opacity="0.7" transform="rotate(-90 12 ${H / 2})">your rating</text>${log.map(x => `<circle cx="${X(x.re).toFixed(1)}" cy="${Y(x.s).toFixed(1)}" r="6" fill="${x.win ? 'var(--good)' : 'var(--bad)'}" opacity="0.75"/>`).join('')}</svg>
        <p class="lt-nums">Your ratings follow the model with a correlation of <b>${cor.toFixed(2)}</b>. Mean surprise after a win: <b>${avg(w)}</b>; after a loss: <b>${avg(l)}</b>.</p><p>${A.rich(cfg.outro || '')}</p></div>`; };
    const round = () => { if (r >= N) return end(); bet = null; c1 = 1 + Math.floor(Math.random() * 10); do { c2 = 1 + Math.floor(Math.random() * 10); } while (c2 === c1);
      host.innerHTML = `<div class="lt-q lt-game"><p class="eyebrow">Round ${r + 1} of ${N} · two cards from a deck numbered 1 to 10</p><div class="lt-cards">${card(0, 'first card')}${card(0, 'second card')}</div><p class="lt-big">Bet before you see anything: will the second card be higher or lower than the first?</p><div class="lt-two"><button type="button" class="btn" data-b="hi">Higher</button><button type="button" class="btn" data-b="lo">Lower</button></div><div class="lt-model" id="ltModel"></div></div>`;
      host.onclick = e => { const b = e.target.closest('[data-b]'); if (b && !bet){ bet = b.dataset.b; $$('[data-b]', host).forEach(x => { x.disabled = true; x.setAttribute('aria-pressed', String(x === b)); });
          later(() => { const cs = bet === 'lo' ? c1 : 11 - c1, p = (cs - 1) / 9, risk = 4 * p - 4 * p * p; $('.lt-cards', host).innerHTML = card(c1, 'first card') + card(0, 'second card');
            $('#ltModel').innerHTML = `<p>Your chance to win is now <b>${Math.round(p * 100)} percent</b>.</p><div class="lt-meter"><span>Uncertainty of the outcome</span><i><b style="width:${(risk * 100).toFixed(0)}%"></b></i></div><p><button type="button" class="btn primary" data-next2>Turn the second card</button></p>`; }, 600); return; }
        if (e.target.closest('[data-next2]')){ const cs = bet === 'lo' ? c1 : 11 - c1, p = (cs - 1) / 9, win = bet === 'hi' ? c2 > c1 : c2 < c1, re = win ? 4 - 12 * p + 8 * p * p : -4 * p + 8 * p * p; $('.lt-cards', host).innerHTML = card(c1, 'first card') + card(c2, 'second card');
          $('#ltModel').innerHTML = `<p class="lt-big" style="color:var(--${win ? 'good' : 'bad'})">${win ? 'You win.' : 'You lose.'}</p><p>How surprised are you?</p><div class="lt-rate">${[1, 2, 3, 4, 5, 6, 7].map(v => `<button type="button" class="btn" data-s="${v}">${v}</button>`).join('')}<span class="note">1 not at all · 7 very</span></div>`; host.dataset.re = re; host.dataset.win = win ? 1 : 0; return; }
        const s = e.target.closest('[data-s]'); if (s){ const re = +host.dataset.re, win = host.dataset.win === '1'; log.push({ re, win, s: +s.dataset.s });
          $('#ltModel').innerHTML = `<div class="lt-pupil"><span class="lt-eye"><i style="--p:${(0.36 + 0.2 * clamp((re + 0.5) / 3.3, 0, 1)).toFixed(3)}"></i></span><div><div class="lt-meter"><span>Surprise, by the model</span><i><b style="width:${(clamp((re + 0.5) / 3.3, 0.02, 1) * 100).toFixed(0)}%"></b></i></div><p class="note">The pupil shown is simulated: in the study the real pupil was larger about one second after a surprising card, whether the bet was won or lost. The study does not report by how much, so the size here is an assumption.</p></div></div><p><button type="button" class="btn primary" data-nextr>${r + 1 < N ? 'Next round' : 'See my results'}</button></p>`; return; }
        if (e.target.closest('[data-nextr]')){ r++; round(); } }; };
    start(host, A.rich(cfg.intro || ''), 'Deal', round);
    return { state: () => ({ round: r, log }), stop(){ timers.forEach(clearTimeout); host.onclick = null; } };
  };
  /* ---- run a few participants by hand, one click each ---- */
  L.tasks.hand = (host, cfg, x) => {
    const S = x.sim, rows = []; let i = 0; const N = cfg.n || 12;
    const draw = () => { const a = rows.filter(r => r[0] === 'a').map(r => r[1]), b = rows.filter(r => r[0] === 'b').map(r => r[1]), m = v => v.length ? (v.reduce((s, q) => s + q, 0) / v.length).toFixed(2) : 'none yet';
      host.innerHTML = `<div class="lt-q"><div class="prose">${A.rich(cfg.intro || '')}</div><div class="lt-hand"><div><p class="eyebrow">${esc(S.a.name)} · mean ${m(a)}</p><div class="lt-chips">${a.map(v => `<i>${v}</i>`).join('')}</div></div><div><p class="eyebrow">${esc(S.b.name)} · mean ${m(b)}</p><div class="lt-chips g">${b.map(v => `<i>${v}</i>`).join('')}</div></div></div>
        ${i < N ? `<p><button type="button" class="btn primary" data-p>Participant ${i + 1}: ${esc(i % 2 ? S.b.name : S.a.name).toLowerCase()} ▸</button></p>` : `<p class="lt-big">${N} people. Can you tell the groups apart?</p><p>${A.rich(cfg.outro || '')}</p>`}</div>`; };
    host.onclick = e => { if (e.target.closest('[data-p]')){ const which = i % 2 ? 'b' : 'a', gr = Object.assign({}, S[which], { min: S.min, max: S.max, integer: S.integer }); rows.push([which, L.draw(gr, 1, 1)[0]]); i++; draw(); } };
    draw(); return { state: () => ({ rows }), stop(){ host.onclick = null; } };
  };

  /* ---------- simulator: a forest plot. cfg.rows: [{ name, g, lo, hi, k, note }] ---------- */
  L.sims.forest = (host, cfg) => {
    let sel = 0; const rows = cfg.rows, max = Math.max(...rows.map(r => r.hi != null ? r.hi : r.g)) * 1.1, W = 720, rowH = 38, H = rows.length * rowH + 50, X = v => 250 + (v / max) * (W - 290);
    const draw = () => { host.innerHTML = `<div class="lab-sim"><div class="lab-plot"><svg viewBox="0 0 ${W} ${H}" class="lab-forest" role="img" aria-label="Pooled effects with their intervals"><line x1="${X(0)}" y1="10" x2="${X(0)}" y2="${H - 30}" stroke="var(--ink)" stroke-width="1.5"/>${[0.2, 0.5, 0.8].filter(v => v < max).map(v => `<line x1="${X(v)}" y1="10" x2="${X(v)}" y2="${H - 30}" stroke="var(--rule)"/><text x="${X(v)}" y="${H - 12}" text-anchor="middle" font-size="11" fill="var(--muted)">${v}${v === 0.2 ? ' small' : v === 0.5 ? ' medium' : ' large'}</text>`).join('')}<text x="${X(0)}" y="${H - 12}" text-anchor="middle" font-size="11" fill="var(--muted)">0 no effect</text>
      ${rows.map((r, i) => { const y = 22 + i * rowH; return `<g class="lf-row${i === sel ? ' on' : ''}" data-row="${i}" tabindex="0"><rect x="0" y="${y - 15}" width="${W}" height="${rowH - 4}" rx="6"/><text x="12" y="${y + 4}" font-size="13" font-weight="${r.main ? 700 : 500}">${esc(r.name)}</text>${r.lo != null ? `<line x1="${X(Math.max(0 - max * 0.05, r.lo))}" y1="${y}" x2="${X(Math.min(max, r.hi))}" y2="${y}" stroke="var(--c-awe)" stroke-width="2.5"/>` : ''}<circle cx="${X(r.g)}" cy="${y}" r="${r.main ? 8 : 6}" fill="var(--c-awe)"/><text x="${W - 8}" y="${y + 4}" text-anchor="end" font-size="12" fill="var(--muted)">${r.g.toFixed(2)}${r.k ? ' · ' + r.k + ' effects' : ''}</text></g>`; }).join('')}</svg></div>
      <div class="lab-ctl"><p class="eyebrow">${esc(rows[sel].name)}</p><p class="lt-big">${rows[sel].g.toFixed(2)}${rows[sel].lo != null ? ` <small>(${rows[sel].lo.toFixed(2)} to ${rows[sel].hi.toFixed(2)})</small>` : ''}</p><p>${A.rich(rows[sel].note || '')}</p>${cfg.assumed ? `<div class="lab-assumed"><b>What is assumed here.</b> ${A.rich(cfg.assumed)}</div>` : ''}</div></div>`; };
    host.addEventListener('click', e => { const r = e.target.closest('[data-row]'); if (r){ sel = +r.dataset.row; draw(); } }); host.addEventListener('keydown', e => { const r = e.target.closest && e.target.closest('[data-row]'); if (r && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); sel = +r.dataset.row; draw(); } });
    draw(); return { state: () => ({ sel }) };
  };
  /* ---------- simulator: three hearts at a ritual. Which spectator is the relative? ---------- */
  L.sims.hearts = (host, cfg) => {
    let data = null, guess = null, score = [0, 0];
    const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const make = () => { const n = 240, walk = 0.5 + Math.random() * 0.25, shared = [], w = [], rel = [], str = []; let a = 0, b = 0, c = 0, d = 0;
      for (let i = 0; i < n; i++){ const t = i / n; a = a * 0.96 + gauss() * 0.9; b = b * 0.9 + gauss() * 1.6; c = c * 0.9 + gauss() * 1.6; d = d * 0.93 + gauss() * 2.4; const build = 18 * Math.exp(-Math.pow((t - walk) / 0.22, 2)), peak = Math.exp(-Math.pow((t - walk) / 0.035, 2)); shared.push(a * 3 + build);
        w.push((cfg.walkerBase || 100) + shared[i] * 1.2 + peak * ((cfg.walkerPeak || 190) - (cfg.walkerBase || 100) - 20) + b); rel.push((cfg.relBase || 95) + shared[i] * 1.0 + peak * (cfg.relPeakRise || 35) + c); str.push((cfg.strBase || 85) + d * 1.6 + a * 0.4 + peak * 4); }
      const relLeft = Math.random() < 0.5; data = { w, A: relLeft ? rel : str, B: relLeft ? str : rel, answer: relLeft ? 'A' : 'B', walk }; guess = null; };
    const cor = (x, y) => { const mx = x.reduce((a, b) => a + b, 0) / x.length, my = y.reduce((a, b) => a + b, 0) / y.length; let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < x.length; i++){ sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) * (x[i] - mx); syy += (y[i] - my) * (y[i] - my); } return sxy / Math.sqrt(sxx * syy); };
    const line = (v, lo, hi, W, H, col) => `<polyline fill="none" stroke="${col}" stroke-width="2" points="${v.map((y, i) => (i / (v.length - 1) * W).toFixed(1) + ',' + (H - (y - lo) / (hi - lo) * H).toFixed(1)).join(' ')}"/>`;
    const draw = () => { const W = 720, H = 110, tr = (name, v, col, lab) => `<div class="lh-row"><p class="eyebrow">${name}</p><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${line(v, 60, 200, W, H, col)}<line x1="${data.walk * W}" y1="0" x2="${data.walk * W}" y2="${H}" stroke="var(--warm)" stroke-dasharray="4 4"/></svg>${lab || ''}</div>`;
      host.innerHTML = `<div class="lab-sim lab-hearts"><div class="lab-plot">${tr('The fire-walker', data.w, 'var(--bad)')}${tr('Spectator A', data.A, 'var(--c-awe)', guess ? `<span class="note">moves with the walker: ${cor(data.w, data.A).toFixed(2)}</span>` : '')}${tr('Spectator B', data.B, 'var(--c-wonder)', guess ? `<span class="note">moves with the walker: ${cor(data.w, data.B).toFixed(2)}</span>` : '')}<p class="note">Heart rate over about half an hour. The dashed line marks this walker’s own crossing of the coals.</p></div>
        <div class="lab-ctl"><p class="eyebrow">Which spectator is the walker’s relative?</p>${guess ? `<p class="lt-big" style="color:var(--${guess === data.answer ? 'good' : 'bad'})">${guess === data.answer ? 'Yes.' : 'No.'} Spectator ${data.answer} is the relative.</p><p>You have ${score[0]} of ${score[1]} right.</p><p><button type="button" class="btn primary" data-new>Another walker</button></p>` : `<div class="lt-two"><button type="button" class="btn" data-g="A">Spectator A</button><button type="button" class="btn" data-g="B">Spectator B</button></div><p class="note">The relative is sitting in the crowd, not moving. Look for a heart that rises and falls with the walker’s.</p>`}${cfg.assumed ? `<div class="lab-assumed"><b>What is assumed here.</b> ${A.rich(cfg.assumed)}</div>` : ''}</div></div>`; };
    host.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b && !guess){ guess = b.dataset.g; score[1]++; if (guess === data.answer) score[0]++; draw(); return; } if (e.target.closest('[data-new]')){ make(); draw(); } });
    make(); draw(); return { state: () => ({ score, answer: data.answer }) };
  };
})();
