/* Awe tab: the two ingredients of awe with examples, the wheel of its five neighbors, and what is known about how long its effects last. */
(function(){
  'use strict';
  const A = window.AWE, { $, $$, esc } = A;
  const EX = [
    { id: 'sun', name: 'A sunrise from a summit', vast: 'The horizon is 160 km away and the sky runs from deep blue to orange. You take in tens of thousands of square kilometers in one look.', fit: 'Your working sense of “here” covers a room or a street. This scene is thousands of times larger, and it changes by the second.' },
    { id: 'church', name: 'Inside a cathedral', vast: 'The arched ceiling is twenty times your height, and a clap rings for seven seconds.', fit: 'Your idea of “a room” has a ceiling you could almost touch. This room breaks every number in that idea.' },
    { id: 'sky', name: 'The night sky', vast: 'Starlight that set out centuries ago and, from the Andromeda galaxy, a glow that left 2.5 million years ago, before our species existed.', fit: 'You may know the numbers, but no experience matches them. The mind keeps reaching and does not arrive.' },
    { id: 'music', name: 'A choir at full voice', vast: 'Vast in sound and in number: a hundred voices moving as one and filling the space around you.', fit: 'There are more parts than you can follow at once, and they resolve in a way you did not predict.' },
    { id: 'moral', name: 'An act of great courage', vast: 'Vast in a social sense: someone does far more than people usually do.', fit: 'It stretches your picture of what a person can be. Keltner calls this moral beauty; it is a leading source of awe in his collection of stories from 26 countries {keltner2023book}.' },
    { id: 'idea', name: 'A big idea', vast: 'Vast in scope: one law for a falling apple and the orbit of the moon; four billion years of evolution.', fit: 'Things you had filed apart turn out to be one thing. Your categories have to be rebuilt.' }
  ];
  const TIME = [
    ['Seconds', 'var(--c-amaze)', [['Goosebumps and chills', 'In a diary study awe was the second most common cause of goosebumps, after cold {schurtz2012}. In a small virtual-reality study, 7 of 16 people got them {quesnel2018}. But with a camera on the skin, awe videos did not raise real goosebumps in 210 people {mcphetres2021}.', 'self-report against a camera', 'cor'],
      ['Attention turns outward', 'Half-minute awe videos were enough to lower activity in the default mode network, the set of regions that is busy when you think about yourself {vanelk2019}.', 'experiment', 'exp']]],
    ['Minutes', 'var(--c-awe)', [['Time feels longer?', 'After feeling awe, people said they had more time available and were less impatient {rudd2012}. When duration itself was measured, it did not change {vanelk2020}.', 'experiment · not confirmed', 'cor'],
      ['A smaller self', 'People rate and draw themselves as smaller, and their own worries as less pressing {bai2017}.', 'experiment', 'exp'],
      ['More generous and helpful', 'After looking up at tall trees for one minute, people helped a stranger more than after looking up at a plain tall building, the comparison view {piff2015}.', 'experiment', 'exp'],
      ['Looking for meaning', 'Awe made people less comfortable with uncertainty and readier to see purpose and pattern {valdesolo2014}.', 'experiment', 'exp'],
      ['A mixed body signal', 'Goosebumps come from the arousing (sympathetic) system, yet in one study a heart-rate sign of the calming (parasympathetic) system was also highest during an immersive awe video {chirico2017}.', 'experiment · one study', 'cor']]],
    ['Days to weeks', 'var(--c-amuse)', [['Well-being a week later', 'Awe felt during white-water rafting predicted better well-being and less stress one week later, in veterans and in young people {anderson2018}.', 'correlational', 'cor'],
      ['Awe walks', 'For eight weeks, older adults took a weekly 15-minute walk on which they were asked to look for awe (an “awe walk”). They reported more positive, prosocial emotions than those who simply walked; anxiety and depression scores did not change {sturm2022}.', 'randomized · 52 people', 'exp']]],
    ['Longer term: the weakest evidence', 'var(--c-pleasure)', [['Less inflammation?', 'Students who often feel awe had lower levels of the inflammation marker interleukin-6. It was measured once; nobody followed them over time {stellar2015}.', 'correlational', 'cor'],
      ['A changed outlook', 'Astronauts describe a lasting shift after seeing the Earth from orbit: the overview effect {yaden2016}.', 'personal reports', 'rev'],
      ['A route to health?', 'A model of how awe could improve mental and physical health {monroy2023}. Long-term trials are still missing.', 'theory', 'rev']]]
  ];
  let ex = 'sun', pick = 'awe';

  function renderEx(){
    const e = EX.find(x => x.id === ex);
    $('#oEx').innerHTML = EX.map(x => `<button type="button" class="chip" role="tab" data-x="${x.id}" aria-selected="${x.id === ex}">${esc(x.name)}</button>`).join('');
    $('#oEq').innerHTML = `<div class="o-box" style="--c:var(--c-amaze)"><h3>1. Vastness</h3><p class="o-def">Something far larger than your usual frame of reference: in size, number, time, skill or goodness.</p><p>${A.rich(e.vast)}</p></div>`
      + `<div class="o-op" aria-hidden="true">+</div>`
      + `<div class="o-box" style="--c:var(--c-wonder)"><h3>2. Need for accommodation</h3><p class="o-def">It does not fit your current picture of the world, so the picture has to be stretched or rebuilt.</p><p>${A.rich(e.fit)}</p></div>`
      + `<div class="o-op" aria-hidden="true">=</div>`
      + `<div class="o-box o-awe" style="--c:var(--c-awe)"><h3>Awe</h3><p>${A.rich('Take away either part and the feeling changes: vast but familiar is just big; new but small is just odd {keltner2003}.')}</p></div>`;
  }
  function renderWheel(){
    const cx = 230, cy = 205, R = 148, order = ['pleasure', 'wonder', 'amaze', 'fear', 'amuse'];
    const pos = order.map((id, k) => { const a = (-90 + k * 72) * Math.PI / 180; return [id, cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
    $('#oWheel').innerHTML = `<svg viewBox="0 0 460 410" role="group" aria-label="Awe in the middle, with pleasure, wonder, amazement, fear and amusement around it">`
      + pos.map(([id, x, y]) => `<line class="w-line${pick === id ? ' on' : ''}" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" style="--c:${A.EM(id).color}"/>`).join('')
      + pos.map(([id, x, y]) => { const e = A.EM(id); return `<g class="w-node" role="button" tabindex="0" data-e="${id}" aria-pressed="${pick === id}" aria-label="${esc(e.name)}" style="--c:${e.color}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="50"/><text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle">${esc(e.name)}</text></g>`; }).join('')
      + `<g class="w-node w-core" role="button" tabindex="0" data-e="awe" aria-pressed="${pick === 'awe'}" aria-label="Awe" style="--c:var(--c-awe)"><circle cx="${cx}" cy="${cy}" r="58"/><text x="${cx}" y="${cy + 2}" text-anchor="middle" style="font-size:18px">Awe</text><text class="w-tag" x="${cx}" y="${cy + 19}" text-anchor="middle">vast, and it does not fit</text></g></svg>`;
  }
  function renderCard(){
    const MARK = { up: '▲', down: '▼', mod: '◆' }, e = A.EM(pick), regs = e.regions.filter(x => x.dir !== 'in').slice(0, 5).map(x => MARK[x.dir] + ' ' + A.regions[x.r].short), mols = e.mol.cast.map(id => A.molecules[id] && A.molecules[id].name).filter(Boolean);
    $('#oCard').innerHTML = `<h3><i class="sw" style="--c:${e.color}"></i>${esc(e.name)}<span class="zh"> ${esc(e.zh)}</span></h3><p class="o-tagline">“${esc(e.tag)}”</p><dl>`
      + `<div><dt>What it is</dt><dd>${A.rich(e.what)}</dd></div>`
      + (pick === 'awe' ? `<div><dt>How it relates to the other five</dt><dd>${A.rich(e.share)}</dd></div><div><dt>What makes it awe</dt><dd>${A.rich(e.differ)}</dd></div>` : `<div><dt>Shared with awe</dt><dd>${A.rich(e.share)}</dd></div><div><dt>Different from awe</dt><dd>${A.rich(e.differ)}</dd></div>`)
      + `<div><dt>In the body</dt><dd>${A.rich(e.body)}</dd></div>`
      + `<div><dt>Main regions (▲ more active, ▼ quieter, ◆ works differently with others)</dt><dd class="chips">${regs.map(r => `<span class="chip" style="--c:${e.color}"><i></i>${esc(r)}</span>`).join('')}</dd></div>`
      + `<div><dt>${pick === 'awe' ? 'Molecules of goosebumps (no study measuring a molecule in the brain during awe was found)' : 'Main molecules'}</dt><dd class="chips">${mols.map(m => `<span class="chip">${esc(m)}</span>`).join('')}</dd></div></dl>`
      + `<p class="o-links"><button type="button" class="btn sm primary" data-go="brain-${e.id}">See it on the 3D brain ▸</button><button type="button" class="btn sm" data-go="mol-${e.id}">Follow its molecules ▸</button></p>`;
  }
  function renderTime(){
    const cls = { exp: 't-exp', cor: 't-cor', rev: 't-rev' };
    $('#oTime').innerHTML = `<div class="o-tl">${TIME.map(([when, c, items]) => `<div class="o-col"><div class="o-when" style="--c:${c}">${esc(when)}</div>${items.map(([b, x, tag, k]) => `<div class="o-item"><b>${esc(b)}</b>${A.rich(x)}<br><span class="tag ${cls[k]}">${esc(tag)}</span></div>`).join('')}</div>`).join('')}</div>`;
  }
  function init(){
    renderEx(); renderWheel(); renderCard(); renderTime();
    $('#oEx').addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b){ ex = b.dataset.x; renderEx(); } });
    const choose = t => { const g = t.closest && t.closest('.w-node'); if (!g) return false; pick = g.dataset.e; renderWheel(); renderCard(); const n = $('#oWheel [data-e="' + pick + '"]'); if (n) n.focus(); return true; };
    $('#oWheel').addEventListener('click', e => { choose(e.target); });
    $('#oWheel').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ if (choose(e.target)) e.preventDefault(); } });
    A.overview = { pick: id => { pick = id; renderWheel(); renderCard(); }, state: () => ({ ex, pick }) };
  }
  A.onTab('awe', init);
})();
