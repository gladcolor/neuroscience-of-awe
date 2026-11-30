/* Evidence tab (the studies behind the module, AWE.evidence) and Glossary tab (AWE.terms plus the brain regions). */
(function(){
  'use strict';
  const A = window.AWE, { $, $$, esc } = A;
  const labOf = id => (A.labOrder || []).find(k => k === id || ((A.labData[k] || {}).ids || [])[0] === id);
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  /* ---------- evidence ---------- */
  const TOPICS = [['', 'All'], ['awe', 'Awe'], ['pleasure', 'Pleasure'], ['wonder', 'Wonder'], ['fear', 'Fear'], ['amaze', 'Amazement'], ['amuse', 'Amusement'], ['space', 'Space and nature'], ['geo', 'Geography'], ['light', 'Light and the eye'], ['arch', 'Architecture'], ['sound', 'Sound and music'], ['theory', 'Theory'], ['method', 'Methods and critique'], ['pharm', 'Drugs and molecules'], ['culture', 'Culture and history'], ['ethics', 'Ethics'], ['apply', 'Health and use']];
  const KCLS = { 'human experiment': 't-exp', 'human correlational': 't-cor', 'animal experiment': 't-ani', 'review or theory': 't-rev', book: 't-rev', fact: '' };
  const FIRST = 12;   // the list starts with this many records; the rest wait behind the "Show all" button
  let topic = '', kind = '', q = '', whole = false, pin = null;   // whole: the reader asked for the whole list. pin: the record opened from a citation or an address, kept first in the list
  const hits = () => { const nq = norm(q.trim()); return A.evidence.filter(e => (!topic || e.topics.includes(topic)) && (!kind || e.kind === kind) && (!nq || norm([e.authors, e.year, e.title, e.journal, e.design, e.finding, e.limits, e.kind].join(' ')).includes(nq))); };
  function renderEv(){
    const rows = hits(), first = pin && rows.find(e => e.id === pin), order = first ? [first].concat(rows.filter(e => e !== first)) : rows, shown = whole ? order : order.slice(0, FIRST);
    $('#eTopics').innerHTML = TOPICS.map(([k, n]) => `<button type="button" class="chip" data-t="${k}" aria-pressed="${k === topic}">${esc(n)}</button>`).join('');
    $('#eCount').textContent = shown.length < rows.length ? 'Showing ' + shown.length + ' of ' + rows.length + (rows.length < A.evidence.length ? ' matching records' : ' records') : rows.length + ' of ' + A.evidence.length + ' records';
    $('#eList').innerHTML = (shown.map(e => `<article class="panel-c e-rec${e === first ? ' hit' : ''}" id="ev-${esc(e.id)}">${e === first ? '<p class="e-pin">The source you opened</p>' : ''}<h3>${esc(e.authors)} (${e.year}). ${esc(e.title)}${/[.?!]$/.test(e.title) ? '' : '.'}</h3>`
      + `<p class="e-src"><i>${esc(e.journal)}</i>${e.volume_pages ? ', ' + esc(e.volume_pages) : ''}.${e.url ? ` <a href="${esc(e.url)}" target="_blank" rel="noopener">${e.doi ? 'doi:' + esc(e.doi) : 'source'}</a>` : ''}</p>`
      + `<p class="e-tags"><span class="tag ${KCLS[e.kind] || ''}">${esc(e.kind)}</span>${e.verified !== 'yes' ? '<span class="e-warn" title="Details confirmed from the abstract or from secondary sources, not from the full text">◐ check the full text</span>' : ''}${labOf(e.id) ? `<button type="button" class="btn sm primary e-run" data-go="lab-${esc(labOf(e.id))}">▶ Run this study in the Lab</button>` : ''}</p>`
      + `<div class="e-cols"><div><b>${e.kind === 'fact' ? 'How it is known' : 'What they did'}</b>${esc(e.design)}</div><div><b>${e.kind === 'fact' ? 'The numbers' : 'What they found'}</b>${esc(e.finding)}</div><div><b>Read critically</b>${esc(e.limits)}</div></div></article>`).join('')
      || '<p class="e-none">No record matches. Try a shorter word or another topic.</p>')
      + (shown.length < rows.length ? `<p class="e-more"><button type="button" class="btn" id="eMore">Show all ${rows.length}</button><span class="note">Or narrow the list with the search box and the topics above.</span></p>` : '');
  }
  const filter = () => { whole = false; pin = null; renderEv(); };   // a new search, topic or kind starts again from the short list
  function showAll(){ const n = $$('#eList .e-rec').length; whole = true; renderEv(); const el = $$('#eList .e-rec')[n]; if (el){ el.tabIndex = -1; el.focus({ preventScroll: true }); } }
  function showRec(id){   // open one record: clear the filters if they hide it, put it first in the list, mark it and scroll to it
    if (!A.evidence.some(e => e.id === id)) return;
    if (!hits().some(e => e.id === id)){ topic = ''; kind = ''; q = ''; $('#eQ').value = ''; $('#eKind').value = ''; }
    pin = id; whole = false; renderEv();
    const el = document.getElementById('ev-' + id); if (!el) return;
    setTimeout(() => {   // stop with the record just below the search tools, which stay at the top of the window on wide screens
      const tools = $('#evidence .e-tools'), cs = getComputedStyle(tools), back = $('#eBack'), top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top')) || $('.top').offsetHeight;   // the part of the header that stays stuck (on a phone only the row of views)
      const cover = cs.position === 'sticky' ? (parseFloat(cs.top) || top) + tools.offsetHeight : top + (back && !back.hidden ? back.offsetHeight + 8 : 0);
      window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - cover - 14), behavior: A.reduced ? 'auto' : 'smooth' });
    }, 30);
  }
  /* the way back for a reader who came here by clicking a citation (A.cameFrom, set in 00_core.js) */
  function drawBack(){ const w = $('#eBack'); if (!w) return; w.hidden = !A.cameFrom; $('#evidence').classList.toggle('has-back', !!A.cameFrom); }
  function goBack(){ const f = A.cameFrom; if (!f) return; A.cameFrom = null; drawBack(); A.go(f.tab, f.sub || undefined, true); A.jumpTo(f.y || 0); }
  window.addEventListener('awe:tab', e => { if (e.detail !== 'evidence') return; drawBack(); if (pin && !A.sub() && A.ev){ pin = null; renderEv(); } });   // opened from the menu, with no record asked for: the list is back in its usual order
  function initEv(){
    renderEv();
    $('#eTopics').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b){ topic = b.dataset.t; filter(); } });
    $('#eKind').addEventListener('change', e => { kind = e.target.value; filter(); });
    $('#eQ').addEventListener('input', e => { q = e.target.value; filter(); });
    $('#eList').addEventListener('click', e => { if (e.target.closest('#eMore')) showAll(); });
    const back = $('#eBack'); if (back) back.addEventListener('click', e => { if (e.target.closest('button')) goBack(); });
    A.ev = { showRec, showAll, goBack, state: () => ({ topic, kind, q, all: whole, pin, matches: hits().length, shown: $$('#eList .e-rec').length }) };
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
