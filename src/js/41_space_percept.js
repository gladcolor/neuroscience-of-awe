/* Around you: From perceiving a place to feeling awe. First three pairs of pictures to choose between (feel first), then the
   chain of five links from a place to the feeling, each with what can be measured, the best evidence, how strong it is and
   what is not known; then five theories, open questions, a claim check and a class activity. The text is in data/41_percept.js. */
(function(){
  'use strict';
  const A = window.AWE, { $, $$, esc } = A;
  const LEVEL = ['Not tested for awe', 'Suggestive', 'Supported, with limits', 'Well established'];
  const TESTED = ['Not tested for awe', 'Tested only indirectly'];
  let P = null, cur = 1, pi = 0;
  const picks = [];
  const meter = (n, max) => A.meter ? A.meter(n, max || 3) : '';
  const linkName = n => (P.links.find(l => l.n === n) || {}).name || '';

  /* ---- look first: one pair at a time, choose, then see what changed ---- */
  function look(){
    const host = $('#pcLook');
    if (pi >= P.pairs.length){
      const said = P.pairs.map((p, i) => { const k = picks[i]; return k === 'same' ? 'about the same' : (p[k] || p.a)[1].toLowerCase(); });
      host.innerHTML = `<div class="pc-look-h"><p class="eyebrow">Look first · done</p><h3>Your three choices: ${esc(said.join('; '))}.</h3></div>`
        + `<p class="pc-sum">Each pair changed a different part of the chain: the light (link 1), the extent of the view (link 3), and the height of a room (links 3 and 4). In a pair of pictures more than one thing always changes, which is why studies try to vary one thing at a time. The chain below follows a place all the way to the feeling.</p>`
        + `<p class="pc-acts"><button type="button" class="btn sm" data-pc="again">Look again</button><button type="button" class="btn primary sm" data-pc="chain">Follow the chain ▾</button></p>`;
      return;
    }
    const p = P.pairs[pi], k = picks[pi];
    const fig = (side, [img, cap]) => `<button type="button" class="pc-ph${k === side ? ' on' : ''}${k && k !== side ? ' off' : ''}" data-pick="${side}" aria-pressed="${k === side}"><img src="${A.media(img)}" alt="${esc(cap)}" decoding="async"><span class="pc-cap">${esc(cap)}</span><span class="badge-ai">AI-generated</span></button>`;
    let rev = '';
    if (k){
      const you = k === 'same' ? 'You felt little difference between them. That is a result too.' : `You chose <b>${esc(p[k][1].toLowerCase())}</b>.`;
      rev = `<div class="pc-rev"><p class="pc-you">${you}</p><dl class="pc-nums">${p.nums.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`
        + `<p><b>What changed.</b> ${A.rich(p.changed)}</p><p><b>What studies found.</b> ${A.rich(p.found)}</p>`
        + `<p class="pc-acts"><button type="button" class="chip" data-link="${p.link}">Link ${p.link}: ${esc(linkName(p.link))}</button><button type="button" class="btn primary sm" data-pc="next">${pi + 1 < P.pairs.length ? 'Next pair ▸' : 'See all three ▸'}</button></p></div>`;
    }
    host.innerHTML = `<div class="pc-look-h"><p class="eyebrow">Look first · pair ${pi + 1} of ${P.pairs.length}</p><h3>${esc(p.q)}</h3>${k ? '' : '<p class="pc-hint">Look at each for two seconds, then tap the one that moves you more, or <button type="button" class="btn sm" data-pick="same">About the same</button></p>'}</div>`
      + `<div class="pc-pair${k ? ' is-picked' : ''}">${fig('a', p.a)}${fig('b', p.b)}</div>` + rev;
  }

  /* ---- the chain ---- */
  function rail(){
    $('#pcRail').innerHTML = P.links.map(l => `<li><button type="button" role="tab" data-link="${l.n}" aria-selected="${l.n === cur}" aria-controls="pcLink"><span class="pc-n">${l.n}</span><span class="pc-name">${esc(l.name)}</span><span class="pc-short">${esc(l.short)}</span>${meter(l.level)}</button></li>`).join('');
  }
  function link(n){
    const l = P.links.find(x => x.n === n); if (!l) return; cur = n;
    $$('#pcRail [data-link]').forEach(b => b.setAttribute('aria-selected', String(+b.dataset.link === n)));
    const next = P.links.find(x => x.n === n + 1);
    $('#pcLink').innerHTML = `<div class="pc-main"><p class="eyebrow">Link ${l.n} of ${P.links.length} · ${esc(l.short)}</p><h3>${esc(l.name)}</h3><p>${A.rich(l.what)}</p><p class="pc-k">Measure it</p><p>${A.rich(l.measure)}</p></div>`
      + `<div class="pc-side"><p class="pc-k">How strong</p><p class="pc-lvl">${meter(l.level)}<span>${esc(l.levelText || LEVEL[l.level])}</span></p><p>${A.rich(l.best)}</p>`
      + `<p class="pc-k">Not known yet</p><p>${A.rich(l.gap)}</p>`
      + `<p class="pc-k">Try it</p><p class="pc-go">${l.go.map(([g, t]) => `<button type="button" class="btn sm" data-go="${esc(g)}">${esc(t)} ▸</button>`).join('')}</p>`
      + (next ? `<p class="pc-next"><button type="button" class="btn primary sm" data-link="${next.n}">Next: ${esc(next.name)} ▸</button></p>` : '') + `</div>`;
  }

  /* ---- theories, questions, the activity ---- */
  function theories(){
    $('#pcTheo').innerHTML = P.theories.map(t => `<details class="fold i-a pc-th"><summary><span class="fold-t">${esc(t.name)}<span class="pc-who">${esc(t.who)}</span></span><span class="fold-d">${meter(t.level, 2)} ${esc(TESTED[t.level])}</span></summary><div class="fold-b"><dl class="i-dl">`
      + `<dt>The idea</dt><dd>${A.rich(t.core)}</dd><dt>The bridge to awe</dt><dd>${A.rich(t.bridge)}</dd><dt>It predicts</dt><dd>${A.rich(t.predicts)}</dd>`
      + `<dt>Sources</dt><dd>${A.bare(t.best)}</dd><dt>Weakest point</dt><dd>${A.rich(t.weak)}</dd><dt>What would count against it</dt><dd>${A.rich(t.against)}</dd></dl></div></details>`).join('');
  }
  function questions(){
    $('#pcQs').innerHTML = P.questions.map(q => `<div class="pc-q"><p class="pc-ql">${q.links.map(n => `<button type="button" class="pc-tag" data-link="${n}" title="${esc(linkName(n))}">${n}</button>`).join('')}<span>link${q.links.length > 1 ? 's' : ''}</span></p><h4>${esc(q.q)}</h4><p>${A.rich(q.how)}</p></div>`).join('');
  }
  function activity(){
    $('#pcAct').innerHTML = P.activity.map(([t, m, how]) => `<li><b>${esc(t)}</b><span class="pc-min">${m} min</span><p>${A.rich(how)}</p></li>`).join('');
  }

  function toChain(n){ if (n) link(n); const el = $('#pcChain'); if (el) el.scrollIntoView({ behavior: A.reduced ? 'auto' : 'smooth', block: 'start' }); }
  function init(){
    P = A.percept; if (!P) return;
    look(); rail(); link(1); theories(); questions(); activity();
    $('#pcGap').innerHTML = `<p class="pc-k">What has not been measured</p><p>${A.rich(P.gap)}</p>`;
    if (A.claimCheck) A.claimCheck($('#pcCheck'), P.claims);
    $('#pcLook').addEventListener('click', e => {
      const b = e.target.closest('[data-pick], [data-pc], [data-link]'); if (!b) return;
      if (b.dataset.pick){ if (!picks[pi]){ picks[pi] = b.dataset.pick; look(); } return; }
      if (b.dataset.link){ toChain(+b.dataset.link); return; }
      const k = b.dataset.pc;
      if (k === 'next'){ pi++; look(); $('#pcLook').scrollIntoView({ behavior: 'auto', block: 'nearest' }); }
      else if (k === 'again'){ pi = 0; picks.length = 0; look(); }
      else if (k === 'chain') toChain();
    });
    $('#sPercept').addEventListener('click', e => { if (e.target.closest('#pcLook')) return; const b = e.target.closest('[data-link]'); if (!b) return; const n = +b.dataset.link; if (b.closest('#pcRail, #pcLink')) link(n); else toChain(n); });
    $('#pcRail').addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const n = A.clamp(cur + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1), 1, P.links.length); link(n); $(`#pcRail [data-link="${n}"]`).focus(); e.preventDefault();
    });
  }
  A.space = A.space || {}; A.space.percept = { init, link, state: () => ({ cur, pair: pi, picks: picks.slice() }) };
})();
