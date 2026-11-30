/* Three additions that draw on the third round of research:
   - Ideas, History: every entry of the timeline gets a picture, the idea in plain words, an everyday example, a short quotation
     that the browser can read aloud, and a link to the page of this site where it can be experienced (data/28_history_media.js);
   - In you, What awe is: a map of the feelings next to awe, grouped by family (data/26_neighbors.js);
   - Course, Topic bank: up to 30 topics on environment, surroundings and awe to choose from (data/82_topics.js). */
(function(){
  'use strict';
  const A = window.AWE, { $, $$, esc } = A;
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const GO = { 'feel-dawn': 'The scene Dawn', 'feel-nave': 'The scene The nave', 'feel-storm': 'The scene The storm', 'feel-voices': 'The scene Many voices', 'feel-scale': 'The scene Scale', 'feel-orbit': 'The scene Orbit', faces: 'Face and body', brain: 'The 3D brain', mol: 'Molecules', 'ideas-power': 'Religion and sovereignty', 'ideas-lenses': 'Many lenses', 'ideas-theory': 'Theories', 'society-effects': 'What awe does', 'society-health': 'Health and therapy', 'space-church': 'Build a cathedral', 'space-sun': 'One sunrise', 'space-geo': 'The geography of awe' };

  /* ---------- reading aloud: the browser's own voice, no recording ---------- */
  const synth = window.speechSynthesis; let speaking = null;
  A.say = (text, btn) => { if (!synth) return false; synth.cancel(); if (speaking === btn){ speaking = null; if (btn) btn.setAttribute('aria-pressed', 'false'); return true; }
    const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.94; const done = () => { if (speaking === btn){ speaking = null; if (btn) btn.setAttribute('aria-pressed', 'false'); } }; u.onend = done; u.onerror = done;
    $$('[data-say][aria-pressed="true"]').forEach(b => b.setAttribute('aria-pressed', 'false')); speaking = btn; if (btn) btn.setAttribute('aria-pressed', 'true'); synth.speak(u); return true; };
  A.hush = () => { if (synth) synth.cancel(); speaking = null; };
  window.addEventListener('awe:tab', () => A.hush());

  /* ---------- the illustrated history ---------- */
  let hi = 0, H = null;
  function histList(){
    if (H) return H; const media = A.historyMedia || [], find = (when, who) => media.find(m => !m.extra && norm(m.who) === norm(who) && norm(m.when) === norm(when)) || media.find(m => !m.extra && norm(m.who) === norm(who)) || {};
    const year = w => { const m = /(\d{1,4})/.exec(w || ''); const y = m ? +m[1] : 0; return /bce/i.test(w) ? -y : /century/i.test(w) ? (y - 1) * 100 + 50 : y; };
    H = A.history.map(([when, who, what, kind]) => Object.assign({ when, who, what, kind }, find(when, who), { when, who }));
    media.filter(m => m.extra && m.img).forEach(m => H.push(Object.assign({ kind: 'image' }, m)));
    H.sort((a, b) => year(a.when) - year(b.when)); return H;
  }
  function histDraw(){
    const L = histList(), e = L[hi], host = $('#iHistView'); if (!host) return;
    $('#iHistList').innerHTML = L.map((x, i) => `<button type="button" class="hv-item h-${esc(x.kind)}" data-hi="${i}" aria-current="${i === hi}">${x.img ? `<img src="${A.media(x.img.file + '_s')}" alt="" loading="lazy">` : '<span class="hv-noimg"></span>'}<span><b>${esc(x.who)}</b><i>${esc(x.when)}</i></span></button>`).join('');
    const sayText = [e.who + ', ' + e.when + '.', e.plain || '', e.quote ? 'In their words: ' + e.quote.text : (e.said || ''), e.example ? 'For example: ' + e.example : ''].filter(Boolean).join(' ');
    host.innerHTML = `${e.img ? `<figure class="hv-fig"><img src="${A.media(e.img.file)}" alt="${e.img.own ? '' : esc(e.who)}" width="${e.img.w}" height="${e.img.h}"><figcaption>${esc(e.img.credit)}${e.img.page ? ` · <a href="${esc(e.img.page)}" target="_blank" rel="noopener">source</a>` : ''}</figcaption></figure>` : ''}
      <div class="hv-text"><p class="eyebrow">${esc(e.when)} · ${e.kind === 'data' ? 'Data' : e.kind === 'theory' ? 'Theory' : e.kind === 'image' ? 'Picture' : 'Idea'}</p><h3>${esc(e.who)}</h3>
      <p class="hv-what">${A.rich(e.what || '')}</p>
      ${e.plain ? `<p><b>In plain words.</b> ${esc(e.plain)}</p>` : ''}${e.example ? `<p><b>For example.</b> ${esc(e.example)}</p>` : ''}
      ${e.quote ? `<blockquote class="hv-q">“${esc(e.quote.text)}”<cite>${esc(e.quote.source)}${e.quote.url ? ` · <a href="${esc(e.quote.url)}" target="_blank" rel="noopener">read it</a>` : ''}</cite></blockquote>` : e.said ? `<p class="hv-said">${esc(e.said)}</p>` : ''}
      <p class="hv-row">${synth ? `<button type="button" class="btn sm" data-say="${esc(sayText)}" aria-pressed="false">🔊 Read this aloud</button>` : ''}${e.tryIt && GO[e.tryIt] ? `<button type="button" class="btn sm primary" data-go="${esc(e.tryIt)}">Experience it: ${esc(GO[e.tryIt])} ▸</button>` : ''}</p>
      <p class="hv-nav"><button type="button" class="btn sm" data-hi="${Math.max(0, hi - 1)}" ${hi === 0 ? 'disabled' : ''}>◀ Earlier</button><span class="note">${hi + 1} of ${L.length}</span><button type="button" class="btn sm" data-hi="${Math.min(L.length - 1, hi + 1)}" ${hi === L.length - 1 ? 'disabled' : ''}>Later ▶</button></p></div>`;
  }
  function histInit(){
    if (histInit.done || !$('#iHistView')) return; histInit.done = true; histDraw();
    $('#iHistory').addEventListener('click', e => { const b = e.target.closest('[data-hi]'); if (b && !b.disabled){ A.hush(); hi = +b.dataset.hi; histDraw(); const cur = $('#iHistList [aria-current="true"]'); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest', inline: 'nearest' }); if (window.innerWidth < 900) $('#iHistView').scrollIntoView({ block: 'start' }); return; }
      const s = e.target.closest('[data-say]'); if (s) A.say(s.dataset.say, s); });
    $('#iHistory').addEventListener('keydown', e => { if (e.target.closest('#iHistList') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')){ e.preventDefault(); hi = A.clamp(hi + (e.key === 'ArrowDown' ? 1 : -1), 0, histList().length - 1); histDraw(); const c = $('#iHistList [aria-current="true"]'); if (c) c.focus(); } });
  }

  /* ---------- the neighbors of awe ---------- */
  let nsel = null;
  const FAMC = ['var(--c-wonder)', 'var(--c-awe)', 'var(--c-pleasure)', 'var(--c-fear)', 'var(--c-amuse)', 'var(--c-amaze)'];
  function nbDraw(){
    const N = A.neighbors, host = $('#oNb'); if (!N || !host) return; const fams = N.families || [], col = id => FAMC[Math.max(0, fams.findIndex(f => f.id === id)) % FAMC.length];
    if (!nsel) nsel = (N.neighbors.find(n => n.id === 'wonder') || N.neighbors[0]).id;
    const n = N.neighbors.find(x => x.id === nsel);
    host.innerHTML = `<div class="nb-map">${fams.map(f => `<div class="nb-fam" style="--c:${col(f.id)}"><p class="nb-fam-h"><b>${esc(f.name)}</b><span>${esc(f.oneLine || '')}</span></p><div class="chips">${N.neighbors.filter(x => x.family === f.id).sort((a, b) => b.closeness - a.closeness).map(x => `<button type="button" class="chip nb-chip nb-c${x.closeness}" data-nb="${esc(x.id)}" aria-pressed="${x.id === nsel}" style="--c:${col(f.id)}"><i></i>${esc(x.name)}${x.inBlurb ? '<sup title="One of the five words in the course description">●</sup>' : ''}</button>`).join('')}</div></div>`).join('')}<p class="note"><sup>●</sup> one of the five words in the course description. A bolder chip sits closer to awe in the literature.</p></div>
      <div class="panel-c pad nb-card" style="--c:${col(n.family)}" aria-live="polite"><p class="eyebrow">${esc((fams.find(f => f.id === n.family) || {}).name || '')}</p><h3>${esc(n.name)}<span class="zh"> ${esc(n.zh || '')}</span></h3><p class="nb-one">${esc(n.oneLine)}</p>
      <dl class="x-dl"><dt>What it shares with awe</dt><dd>${esc(n.shares)}</dd><dt>What sets it apart</dt><dd>${esc(n.differs)}</dd><dt>How to tell them apart in the moment</dt><dd>${esc(n.tell)}</dd><dt>What studies found</dt><dd>${esc(n.evidence)} ${A.paren(...(n.ids || []))}</dd></dl>
      ${n.inBlurb && A.EM && A.emotions.some(e => norm(e.name) === norm(n.name) || (n.id === 'amazement' && e.id === 'amaze') || (n.id === 'amusement' && e.id === 'amuse')) ? (() => { const e = A.emotions.find(e => norm(e.name) === norm(n.name) || (n.id === 'amazement' && e.id === 'amaze') || (n.id === 'amusement' && e.id === 'amuse')); return `<p class="hv-row"><button type="button" class="btn sm" data-go="brain-${e.id}">Its regions in the 3D brain ▸</button><button type="button" class="btn sm" data-go="mol-${e.id}">Its molecules ▸</button></p>`; })() : ''}</div>`;
  }
  function nbInit(){
    if (nbInit.done || !$('#oNb')) return; nbInit.done = true; defFill(); if (!A.neighbors){ const w = $('#oNbWrap'); if (w) w.hidden = true; return; }
    nbDraw(); $('#oNb').addEventListener('click', e => { const b = e.target.closest('[data-nb]'); if (b){ nsel = b.dataset.nb; nbDraw(); } });
    const bl = $('#oBlurb'), B = A.neighbors.blurb; if (bl && B) bl.innerHTML = `<dl class="i-dl">${['pleasure', 'wonder', 'fear', 'amazement', 'amusement'].filter(k => B[k]).map(k => `<dt>${k[0].toUpperCase() + k.slice(1)}</dt><dd>${esc(B[k])}</dd>`).join('')}</dl>`;
  }

  /* ---------- the topic bank ---------- */
  let tg = '', picked = A.store.get('topics', []);
  function tpDraw(){
    const T = A.envTopics || [], host = $('#cTopics'); if (!host) return; const groups = [...new Set(T.map(t => t.group))];
    $('#cTopicGroups').innerHTML = `<button type="button" class="chip" data-tg="" aria-pressed="${tg === ''}">All ${T.length}</button>` + groups.map(g => `<button type="button" class="chip" data-tg="${esc(g)}" aria-pressed="${g === tg}">${esc(g)}</button>`).join('') + `<button type="button" class="chip" data-tg="*" aria-pressed="${tg === '*'}">My shortlist · ${picked.length}</button>`;
    const list = T.filter(t => tg === '*' ? picked.includes(t.id) : !tg || t.group === tg), W = ['No direct evidence for awe yet', 'One study, or indirect', 'Several studies', 'Well supported'];
    host.innerHTML = list.length ? list.map(t => `<details class="fold tp"><summary><span class="fold-t">${picked.includes(t.id) ? '★ ' : ''}${esc(t.title)} ${A.meter(t.strength)}</span><span class="fold-d">${esc(t.question)}</span></summary><div class="fold-b"><p class="eyebrow">${esc(t.group)} · evidence: ${W[t.strength]}</p><p>${A.rich(t.why)} ${A.paren(...t.evidence)}</p>
      <dl class="i-dl"><dt>What you could measure</dt><dd>${A.rich(t.measure)}</dd>${t.reading.length ? `<dt>Read</dt><dd>${t.reading.map(([id, q]) => `${A.cite(id) || esc(id)}: ${esc(q)}`).join('<br>')}</dd>` : ''}<dt>In class or in the field</dt><dd>${A.rich(t.activity)}</dd>${t.local ? `<dt>Near Atlanta</dt><dd>${A.rich(t.local)}</dd>` : ''}<dt>Be careful</dt><dd>${A.rich(t.caution)}</dd></dl>
      <p><button type="button" class="btn sm${picked.includes(t.id) ? ' primary' : ''}" data-pick="${esc(t.id)}">${picked.includes(t.id) ? '★ On my shortlist' : '☆ Add to my shortlist'}</button></p></div></details>`).join('') : '<p class="note">Nothing here yet. Open a topic and add it to your shortlist.</p>';
    const out = $('#cTopicOut'); if (out) out.hidden = !picked.length;
  }
  A.topicsText = () => (A.envTopics || []).filter(t => picked.includes(t.id)).map((t, i) => `${i + 1}. ${t.title}\n   ${t.question}\n   Read: ${t.reading.map(r => A.short(r[0])).join('; ')}\n   Activity: ${t.activity}`).join('\n\n');
  function tpInit(){
    if (tpInit.done || !$('#cTopics')) return; tpInit.done = true; tpDraw();
    $('#cTopicsPane').addEventListener('click', e => {
      const g = e.target.closest('[data-tg]'); if (g){ tg = g.dataset.tg; tpDraw(); return; }
      const p = e.target.closest('[data-pick]'); if (p){ const id = p.dataset.pick, open = $$('#cTopics details[open]').map(d => $('.fold-t', d).textContent.replace(/^★ /, '').trim()); picked = picked.includes(id) ? picked.filter(x => x !== id) : picked.concat(id); A.store.set('topics', picked); tpDraw(); $$('#cTopics details').forEach(d => { if (open.some(o => $('.fold-t', d).textContent.replace(/^★ /, '').trim().startsWith(o.slice(0, 30)))) d.open = true; }); return; }
      const c = e.target.closest('#cTopicCopy'); if (c){ const ok = () => { c.textContent = 'Copied'; setTimeout(() => { c.textContent = 'Copy my shortlist as text'; }, 1600); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(A.topicsText()).then(ok, () => { c.textContent = 'Could not copy'; }); else c.textContent = 'Could not copy'; }
    });
  }
  function defFill(){
    const el = $('#oDef'), S = A.defStatus; if (!el || !S) return; const dots = n => `<span class="r-str">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
    el.innerHTML = `<p class="o-verdict">${esc(S.verdict)}</p><div class="prose">${S.intro.map(p => `<p>${A.rich(p)}</p>`).join('')}</div>
      <div class="o-legs">${S.legs.map(l => `<div class="o-leg"><p class="eyebrow">${dots(l.mark)} ${esc(l.label)}</p><h4>${esc(l.name)}</h4><p>${A.rich(l.text)}</p></div>`).join('')}</div>
      <h4 class="o-h4">Four other ways to define awe</h4><div class="t-wrap"><table class="tbl"><tbody>${S.rivals.map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${A.rich(r[2])}</td></tr>`).join('')}</tbody></table></div>
      <div class="prose"><p>${A.rich(S.also)}</p><p>${A.rich(S.moved)}</p><p>${A.rich(S.scales)}</p><p>${A.rich(S.geo)}</p></div>
      <div class="callout"><b>For the seminar.</b><ol>${S.ask.map(q => `<li>${esc(q)}</li>`).join('')}</ol></div>`;
  }
  A.depth = { histInit, nbInit, tpInit, hist: () => ({ i: hi, n: histList().length, withPicture: histList().filter(x => x.img).length }), topics: () => ({ n: (A.envTopics || []).length, picked }) };
  window.addEventListener('awe:tab', e => { try { if (e.detail === 'ideas') histInit(); if (e.detail === 'awe') nbInit(); if (e.detail === 'course') tpInit(); } catch (x){ A.fail('depth ' + e.detail, x); } });
})();
