/* Evidence tab (the studies behind the module, AWE.evidence) and Glossary tab (AWE.terms plus the brain regions). */
(function(){
  'use strict';
  const A = window.AWE, { $, $$, esc } = A;
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  /* ---------- evidence ---------- */
  const TOPICS = [['', 'All'], ['awe', 'Awe'], ['pleasure', 'Pleasure'], ['wonder', 'Wonder'], ['fear', 'Fear'], ['amaze', 'Amazement'], ['amuse', 'Amusement'], ['space', 'Space and nature'], ['geo', 'Geography'], ['light', 'Light and the eye'], ['arch', 'Architecture'], ['sound', 'Sound and music'], ['theory', 'Theory'], ['method', 'Methods and critique'], ['pharm', 'Drugs and molecules'], ['culture', 'Culture and history'], ['ethics', 'Ethics'], ['apply', 'Health and use']];
  const KCLS = { 'human experiment': 't-exp', 'human correlational': 't-cor', 'animal experiment': 't-ani', 'review or theory': 't-rev', book: 't-rev', fact: '' };
  let topic = '', kind = '', q = '';
  function renderEv(){
    const nq = norm(q.trim());
    const rows = A.evidence.filter(e => (!topic || e.topics.includes(topic)) && (!kind || e.kind === kind) && (!nq || norm([e.authors, e.year, e.title, e.journal, e.design, e.finding, e.limits, e.kind].join(' ')).includes(nq)));
    $('#eTopics').innerHTML = TOPICS.map(([k, n]) => `<button type="button" class="chip" data-t="${k}" aria-pressed="${k === topic}">${esc(n)}</button>`).join('');
    $('#eCount').textContent = rows.length + ' of ' + A.evidence.length + ' records';
    $('#eList').innerHTML = rows.map(e => `<article class="panel-c e-rec" id="ev-${esc(e.id)}"><h3>${esc(e.authors)} (${e.year}). ${esc(e.title)}${/[.?!]$/.test(e.title) ? '' : '.'}</h3>`
      + `<p class="e-src"><i>${esc(e.journal)}</i>${e.volume_pages ? ', ' + esc(e.volume_pages) : ''}.${e.url ? ` <a href="${esc(e.url)}" target="_blank" rel="noopener">${e.doi ? 'doi:' + esc(e.doi) : 'source'}</a>` : ''}</p>`
      + `<p class="e-tags"><span class="tag ${KCLS[e.kind] || ''}">${esc(e.kind)}</span>${e.verified !== 'yes' ? '<span class="e-warn" title="Details confirmed from the abstract or from secondary sources, not from the full text">◐ check the full text</span>' : ''}</p>`
      + `<div class="e-cols"><div><b>${e.kind === 'fact' ? 'How it is known' : 'What they did'}</b>${esc(e.design)}</div><div><b>${e.kind === 'fact' ? 'The numbers' : 'What they found'}</b>${esc(e.finding)}</div><div><b>Read critically</b>${esc(e.limits)}</div></div></article>`).join('')
      || '<p class="e-none">No record matches. Try a shorter word or another topic.</p>';
  }
  function showRec(id){   // open one record: clear the filters if they hide it, scroll to it and mark it
    if (!A.evidence.some(e => e.id === id)) return;
    if (!document.getElementById('ev-' + id)){ topic = ''; kind = ''; q = ''; $('#eQ').value = ''; $('#eKind').value = ''; renderEv(); }
    const el = document.getElementById('ev-' + id); if (!el) return;
    $$('#eList .hit').forEach(x => x.classList.remove('hit')); el.classList.add('hit');
    setTimeout(() => el.scrollIntoView({ block: 'center', behavior: A.reduced ? 'auto' : 'smooth' }), 30);
  }
  function initEv(){
    renderEv();
    $('#eTopics').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b){ topic = b.dataset.t; renderEv(); } });
    $('#eKind').addEventListener('change', e => { kind = e.target.value; renderEv(); });
    $('#eQ').addEventListener('input', e => { q = e.target.value; renderEv(); });
    A.ev = { showRec, state: () => ({ topic, kind, q, shown: $$('#eList .e-rec').length }) };
  }
  A.onTab('evidence', initEv, showRec);

  /* ---------- glossary ---------- */
  const GROUPS = [['feel', 'Awe and its neighbors'], ['brain', 'Brain regions'], ['mol', 'Signals and molecules'], ['light', 'Light and the eye'], ['space', 'Space and architecture']];
  let gq = '', gg = '', all = null;
  function terms(){
    if (all) return all;
    const reg = Object.values(A.regions).map(r => ({ t: r.name, zh: r.zh, ipa: r.ipa, d: r.where, k: r.key, g: 'brain' }));
    all = A.terms.concat(reg).sort((a, b) => a.t.localeCompare(b.t, 'en', { sensitivity: 'base' })); return all;
  }
  function renderGl(){
    const nq = norm(gq.trim()), T = terms();
    const hit = x => !nq || norm([x.t, x.zh, x.d, x.k ? (x.k.p || []).map(p => p.join(' ')).join(' ') + ' ' + (x.k.lit || '') + ' ' + (x.k.tip || '') : ''].join(' ')).includes(nq);
    $('#gGroups').innerHTML = [['', 'All']].concat(GROUPS).map(([k, n]) => `<button type="button" class="chip" data-g="${k}" aria-pressed="${k === gg}">${esc(n)}</button>`).join('');
    let n = 0;
    $('#gList').innerHTML = GROUPS.filter(([k]) => !gg || k === gg).map(([k, name]) => { const rows = T.filter(x => x.g === k && hit(x)); n += rows.length; if (!rows.length) return '';
      return `<section class="g-group"><h3>${esc(name)}</h3><div class="g-grid">${rows.map(x => `<div class="panel-c g-term"><h4>${esc(x.t)}<span class="zh">${esc(x.zh)}</span><span class="ipa">${esc(x.ipa)}</span></h4><p>${esc(x.d)}</p>${A.nk(x.k)}</div>`).join('')}</div></section>`; }).join('')
      || '<p class="e-none">No term matches. Try a shorter word.</p>';
    $('#gCount').textContent = n + ' of ' + T.length + ' terms';
  }
  function initGl(){
    renderGl();
    $('#gQ').addEventListener('input', e => { gq = e.target.value; renderGl(); });
    $('#gGroups').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b){ gg = b.dataset.g; renderGl(); } });
    $('#gKeys').addEventListener('click', e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(on)); $('#glossary').classList.toggle('nk-off', !on); });
    A.gl = { state: () => ({ shown: $$('#gList .g-term').length, total: terms().length }) };
  }
  A.onTab('glossary', initGl);
})();
