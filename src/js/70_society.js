/* Society: the evidence board with an effect-size explorer, awe as a health intervention, and the ethics of engineered awe. */
(function(){
  'use strict';
  const A = window.AWE, { $, $$, esc } = A, WORD = ['Not supported', 'Single or weak', 'Probably real', 'Well supported'];
  const phi = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
  function es(){
    const d = +$('#yD').value / 100, ovl = 2 * phi(-d / 2), sup = phi(d / Math.SQRT2), n = d > 0.02 ? Math.ceil(15.7 / (d * d)) : null, W = 640, H = 220, k = 78, x0 = W / 2 - d * k / 2;
    const curve = mu => { let p = ''; for (let i = 0; i <= 120; i++){ const z = -3.6 + i * 0.06 + (mu ? 0 : 0), x = x0 + (z + (mu ? d : 0)) * k, y = H - 30 - Math.exp(-z * z / 2) * 150; p += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return p + `L${(x0 + (3.6 + (mu ? d : 0)) * k).toFixed(1)} ${H - 30} L${(x0 + (-3.6 + (mu ? d : 0)) * k).toFixed(1)} ${H - 30} Z`; };
    $('#yEsSvg').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Two overlapping bell curves: the comparison group and the awe group"><path d="${curve(0)}" fill="color-mix(in srgb, var(--muted) 30%, transparent)" stroke="var(--muted)" stroke-width="1.5"/><path d="${curve(1)}" fill="color-mix(in srgb, var(--c-awe) 34%, transparent)" stroke="var(--c-awe)" stroke-width="1.5"/><line x1="20" y1="${H - 30}" x2="${W - 20}" y2="${H - 30}" stroke="var(--rule)"/><text x="${x0}" y="${H - 10}" text-anchor="middle" font-size="12" fill="var(--muted)">comparison group</text><text x="${x0 + d * k + (d < 0.5 ? 70 : 0)}" y="${H - 10}" text-anchor="${d < 0.5 ? 'start' : 'middle'}" font-size="12" fill="var(--c-awe)">after awe</text></svg>`;
    $('#yDo').textContent = d.toFixed(2);
    $('#yEsRead').innerHTML = `<dt>The two groups overlap by</dt><dd>${Math.round(ovl * 100)} percent</dd><dt>Pick one person from each group: the awe person scores higher</dt><dd>${Math.round(sup * 100)} times in 100 (50 would be chance)</dd><dt>People needed in each group for a study to find this effect 4 times out of 5</dt><dd>${n ? n.toLocaleString('en-US') : 'no study could'}</dd>`;
    $$('#yEs [data-d]').forEach(b => b.setAttribute('aria-pressed', String(Math.abs(+b.dataset.d - d) < 0.006)));
  }
  function effects(){
    $('#yBoard').innerHTML = A.effects.map(e => `<details class="fold y-eff"><summary><span class="fold-t">${esc(e.name)}</span><span class="fold-d">Open for the verdict</span></summary><div class="fold-b"><p class="y-verd" style="--c:var(--${['bad', 'warm', 'c-wonder', 'good'][e.level]})">${A.meter(e.level)} <b>${WORD[e.level]}.</b> ${esc(e.short)}</p><dl class="i-dl"><dt>The first study</dt><dd>${A.rich(e.first)}</dd><dt>What came later</dt><dd>${A.rich(e.later)}</dd><dt>Ask</dt><dd>${esc(e.ask)}</dd></dl></div></details>`).join('');
    $('#yEs').innerHTML = `<p class="y-es-what">The size of an effect (written d or g) says how far apart two groups are. 0 means no difference. 1 means the averages differ by one full spread of scores. By convention 0.2 is small, 0.5 medium and 0.8 large.</p><div class="y-es-view" id="yEsSvg"></div><div class="y-es-side"><label class="rng"><span>Size of the effect (d or g) <output id="yDo"></output></span><input type="range" id="yD" min="0" max="120" step="1" value="34"></label><div class="chips"><button type="button" class="chip" data-d="0.59">Helping, in experiments · 0.59</button><button type="button" class="chip" data-d="0.34">Helping, observed in the field · 0.34</button><button type="button" class="chip" data-d="0.78">Awe course and depression · 0.78</button><button type="button" class="chip" data-d="0.2">A “small” effect · 0.20</button></div><dl class="s-read" id="yEsRead"></dl><p class="fine">The curves assume bell-shaped scores with equal spread. The sample size is for a simple comparison of two groups at the usual 5 percent threshold. The first three sizes are from ${A.cite('lin2025')} and ${A.cite('monroy2025')}; an effect from a small first trial usually shrinks when the study is repeated.</p></div>`;
    $('#yD').addEventListener('input', es); $('#yEs').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b){ $('#yD').value = Math.round(+b.dataset.d * 100); es(); } }); es();
  }
  function health(){
    $('#yCards').innerHTML = A.health.map(h => `<div class="card"><p class="eyebrow">${A.meter(h.level)} ${WORD[h.level]}</p><h3>${esc(h.name)}</h3><p>${esc(h.what)}</p><p><b>Found:</b> ${A.rich(h.found)}</p><p><b>Be careful:</b> ${A.rich(h.care)}</p></div>`).join('');
    $('#yTrial').innerHTML = A.trial.map(([t, x]) => `<dt>${esc(t)}</dt><dd>${A.rich(x)}</dd>`).join('');
  }
  const CASES = ['A Gothic cathedral', 'An imperial palace', 'A mass party rally', 'A megachurch service', 'A rocket launch', 'A national park overlook', 'An advertisement that uses awe', 'The scenes in this course'];
  let tc = 0, ans = A.store.get('ethics', {});
  function test(){
    const a = ans[tc] || [null, null, null], n = a.filter(x => x === 1).length, done = a.every(x => x != null);
    $('#yTest').innerHTML = `<p class="eyebrow">A working test</p><div class="chips">${CASES.map((c, i) => `<button type="button" class="chip" data-case="${i}" aria-pressed="${i === tc}">${esc(c)}${ans[i] && ans[i].every(x => x != null) ? ' ✓' : ''}</button>`).join('')}</div><ol class="y-q">${A.power.test.map((q, i) => `<li><span>${esc(q)}</span><span class="seg"><button type="button" data-q="${i}" data-v="1" aria-pressed="${a[i] === 1}">Yes</button><button type="button" data-q="${i}" data-v="0" aria-pressed="${a[i] === 0}">No</button></span></li>`).join('')}</ol>`
      + (done ? `<p class="y-verd" style="--c:var(--${n === 3 ? 'good' : n === 0 ? 'bad' : 'warm'})"><b>${n} of 3.</b> ${n === 3 ? 'By this test, a fair use of awe. Now look for what the test misses: who paid, and who was left out?' : n === 0 ? 'By this test, awe used against the person who feels it.' : 'A mixed case. Which of the three answers would your neighbor dispute?'}</p>` : '<p class="note">Answer the three questions for this case. There is no answer key: the point is where you and your neighbor differ.</p>');
  }
  function ethics(){
    test();
    $('#yTest').addEventListener('click', e => { const c = e.target.closest('[data-case]'); if (c){ tc = +c.dataset.case; test(); return; } const b = e.target.closest('[data-q]'); if (b){ const a = ans[tc] || [null, null, null]; a[+b.dataset.q] = +b.dataset.v; ans[tc] = a; A.store.set('ethics', ans); test(); } });
    const E = A.ethics;
    $('#yBody').innerHTML = E.body.map(([t, x, line]) => A.fold(t, line, `<div class="prose"><p>${A.rich(x)}</p></div>`)).join('');
    $('#yDesigners').innerHTML = E.designers.map(([t, x]) => `<dt>${esc(t)}</dt><dd>${A.rich(x)}</dd>`).join('');
    $('#yAsk').innerHTML = E.ask.map(x => `<li>${A.rich(x)}</li>`).join('');
    A.claimCheck($('#yCheck'), A.claims.culture);
  }
  const show = A.viewer('society', { effects: { el: '#yEffects', init: effects }, health: { el: '#yHealth', init: health }, ethics: { el: '#yEthics', init: ethics } });
  A.onTab('society', null, show);
})();
