/* The Neuroscience of Awe: shared helpers, the two-level menu, teacher mode, citations, name keys and media.
   Content lives in window.AWE (data/*.js). */
(function(){
  'use strict';
  const A = window.AWE = window.AWE || {};
  A.$ = (s, r) => (r || document).querySelector(s);
  A.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  A.esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  A.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  A.lerp = (a, b, t) => a + (b - a) * t;
  A.smooth = (a, b, x) => { const t = A.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  A.reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  A.EM = id => A.emotions.find(e => e.id === id);
  A.fail = (where, e) => { console.error(where, e); (window.__e = window.__e || []).push(where + ': ' + (e && e.message || e)); };
  A.media = name => 'awe_media/' + name + '.webp';   // pictures live in a folder next to the page
  A.store = { get(k, d){ try { const v = localStorage.getItem('awe.' + k); return v == null ? d : JSON.parse(v); } catch (e){ return d; } }, set(k, v){ try { localStorage.setItem('awe.' + k, JSON.stringify(v)); } catch (e){ /* private window */ } } };
  const { $, $$, esc } = A;

  /* The menu: seven parts, each with a few views. A view is a section (#brain) or a view inside a section (#space-sun).
     tip: what the part holds, shown when the pointer rests on its button. */
  A.nav = [
    { id: 'feel', label: 'Experience', tip: 'Thirteen scenes with sound', items: [['feel', 'Scenes']] },
    { id: 'you', label: 'In you', tip: 'Body, brain and molecules', items: [['awe', 'What awe is'], ['faces', 'Face and body'], ['brain', 'Brain'], ['mol', 'Molecules']] },
    { id: 'world', label: 'Around you', tip: 'Light, buildings, landscapes', items: [['space-percept', 'Perception to awe'], ['space-sun', 'Sunrise'], ['space-church', 'Cathedral'], ['space-scale', 'Scale'], ['space-geo', 'Geography'], ['space-scenes', 'Seven other places']] },
    { id: 'ideas', label: 'Ideas', tip: 'History, other disciplines, theories', items: [['ideas-history', 'History'], ['ideas-lenses', 'Many lenses'], ['ideas-power', 'Religion and sovereignty'], ['ideas-theory', 'Theories']] },
    { id: 'society', label: 'Society', tip: 'Effects, health, ethics', items: [['society-effects', 'What awe does'], ['society-health', 'Health and therapy'], ['society-ethics', 'Ethics']] },
    { id: 'lab', label: 'Lab', tip: 'Run the landmark studies yourself', items: [['lab', 'Experiments']] },
    { id: 'course', label: 'Course', tip: 'Semester plan and projects', items: [['course-map', 'Semester'], ['course-class', 'Classroom'], ['course-out', 'Outdoors'], ['course-topics', 'Topic bank'], ['course-projects', 'Projects']] },
    { id: 'library', label: 'Library', tip: 'Sources, glossary, things to watch', items: [['evidence', 'Evidence'], ['glossary', 'Glossary'], ['watch', 'Watch and listen']] }
  ];
  const SECTIONS = ['home'], groupOf = {}, firstView = {}, viewsOf = {};
  A.nav.forEach(g => g.items.forEach(([go]) => { const [t, s] = go.split('-'); if (!SECTIONS.includes(t)) SECTIONS.push(t); groupOf[t] = g; if (s){ (viewsOf[t] = viewsOf[t] || []).push(s); if (!firstView[t]) firstView[t] = s; } }));
  const inits = {}, subs = {}, ready = {}, lastSub = {}, lastIn = {}, leftAt = {};   // leftAt: the address a section had when a click took the reader away from it, until the section is shown again
  let cur = null, curSub = null, byClick = false, quiet = false, seenHash = null, seenAt = 0;   // byClick: the reader clicked a menu button, a link to a view or a citation; quiet: the browser's Back or Forward button is at work; seenHash: the address A.go last left behind
  const HASH = /^#([a-z]+)(?:-([a-z0-9_]+))?$/;
  A.cameFrom = null;   // where the reader was when they clicked a citation: { tab, sub, y }. The Evidence view offers the way back.
  A.jumpTo = y => { try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); } catch (e){ window.scrollTo(0, y); } };
  A.onTab = (t, init, onSub) => { inits[t] = init; subs[t] = onSub; };
  A.tab = () => cur; A.sub = () => curSub;

  /* --top: the height of the header that stays stuck. On a phone the first row (name and the eight parts) scrolls away and only the row of views stays, so --bar holds the height that leaves */
  function setTop(){ const st = document.documentElement.style, b = matchMedia('(max-width:640px)').matches ? $('.bar').offsetHeight : 0; st.setProperty('--bar', b + 'px'); st.setProperty('--top', ($('.top').offsetHeight - b) + 'px'); }
  function drawNav(){
    const g = groupOf[cur];
    $('#nav').innerHTML = A.nav.map(x => `<button type="button" role="tab" data-group="${x.id}" aria-selected="${x === g}" tabindex="${x === g ? 0 : -1}"${x.tip ? ` title="${esc(x.tip)}"` : ''}>${esc(x.label)}</button>`).join('');
    const wrap = $('#subnavWrap'), show = !!g && g.items.length > 1; wrap.hidden = !show;
    if (show) $('#subnav').innerHTML = g.items.map(([go, label]) => { const [t, s] = go.split('-'), on = t === cur && (!s || s === curSub); return `<button type="button" role="tab" data-go="${go}" aria-selected="${on}">${esc(label)}</button>`; }).join('');
    setTop();
    const sn = $('#subnav'), on = show && $('[aria-selected="true"]', sn); if (on) sn.scrollLeft = on.offsetLeft - (sn.clientWidth - on.offsetWidth) / 2;   // on a phone the row scrolls sideways: keep the selected view in sight
  }
  /* at the end of the heading of the page on screen: the weeks of the semester plan that use it, as a link to the plan */
  const NOWEEK = ['home', 'feel', 'course', 'evidence', 'glossary', 'watch'];
  function usedIn(){
    const sec = document.getElementById(cur), head = sec && $$('.sec-h', sec).find(el => !el.closest('[hidden]')); if (!head) return;
    const key = cur + (curSub ? '-' + curSub : ''), ns = NOWEEK.includes(cur) ? [] : (A.weeks || []).filter(w => (w.see || []).some(s => s[0] === cur || s[0] === key || (!viewsOf[cur] && s[0].split('-')[0] === cur))).map(w => w.n);
    let el = $('.wk-used', head); if (!ns.length){ if (el) el.remove(); return; }
    if (!el){ el = document.createElement('span'); el.className = 'wk-used'; head.appendChild(el); }
    el.innerHTML = `<button type="button" class="cite" data-go="course-map" title="Open the semester plan">Used in ${ns.length > 1 ? 'weeks' : 'week'} ${esc(ns.length > 1 ? ns.slice(0, -1).join(', ') + ' and ' + ns[ns.length - 1] : ns[0])}</button>`;
  }
  A.go = (t, sub, keepScroll) => {
    if (!SECTIONS.includes(t)) t = 'home';
    if (viewsOf[t] && !(sub && viewsOf[t].includes(sub))) sub = lastSub[t] || firstView[t];
    /* leaving Experience with a scene still filling the window (the browser's Back button): close the scene first, or its sound goes on and the page stays locked against scrolling */
    if (cur === 'feel' && t !== 'feel' && A.feel && A.feel.cur) try { A.feel.close(); } catch (e){ A.fail('close scene', e); }
    const changed = cur !== t || (viewsOf[t] && curSub !== sub), h = '#' + t + (sub ? '-' + sub : ''), push = byClick; byClick = false;
    /* a click by the reader adds a step to the browser history, so the browser's Back button returns to the page they left, at the place they left it.
       This comes before the view is built, because views write their own state into the current step with replaceState. */
    if (push && (changed || sub) && location.hash !== h) try { if (cur) leftAt[cur] = location.hash; history.replaceState({ y: window.scrollY }, ''); history.pushState(null, '', h); } catch (e){ /* file pages may refuse: the page still works */ }
    /* Back to a section that has not been shown since the reader left it at this address: it still holds that state (the step of a story, a search), so it is shown as it was left and not set up again */
    const asLeft = quiet && leftAt[t] === h && ready[t] && !viewsOf[t]; delete leftAt[t];
    cur = t; curSub = sub || null; if (t !== 'evidence') A.cameFrom = null;
    if (viewsOf[t]) lastSub[t] = sub; if (groupOf[t]) lastIn[groupOf[t].id] = t + (viewsOf[t] ? '-' + sub : '');
    $$('main > section').forEach(s => { s.hidden = s.id !== t; });
    document.body.dataset.tab = t; document.body.dataset.view = sub || '';
    drawNav();
    if (!ready[t]){ ready[t] = true; if (inits[t]) try { inits[t](); } catch (e){ A.fail('init ' + t, e); } }
    if (sub && subs[t] && !asLeft) try { subs[t](sub); } catch (e){ A.fail('view ' + t + '-' + sub, e); }
    if (location.hash !== h) try { history.replaceState(null, '', h); } catch (e){ /* file pages may refuse: the page still works */ }
    try { usedIn(); } catch (e){ A.fail('weeks line', e); }
    if (changed && !keepScroll) window.scrollTo(0, 0);
    seenHash = location.hash; seenAt = Date.now();
    window.dispatchEvent(new CustomEvent('awe:tab', { detail: t }));
  };
  /* switches the panes of a section that has several views; each pane is built when first shown */
  A.viewer = (tab, panes) => { const done = {}; return s => { if (!panes[s]) return; Object.entries(panes).forEach(([k, p]) => { const el = $(p.el); if (el) el.hidden = k !== s; }); if (!done[s]){ done[s] = true; if (panes[s].init) try { panes[s].init(); } catch (e){ A.fail(tab + ' ' + s, e); } } if (panes[s].show) panes[s].show(); }; };
  /* Back and Forward fire popstate and then hashchange for the same address: the second call finds the address already handled and stops */
  const fromHash = () => { if (cur && location.hash === seenHash && Date.now() - seenAt < 400) return; const m = HASH.exec(location.hash || ''); A.go(m ? m[1] : 'home', m && m[2]); };
  /* set on the way down, so that A.go also knows about the click when an element's own listener calls it before the handler below */
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#nav [data-group], [data-go], [data-cite]')){ byClick = true; setTimeout(() => { byClick = false; }, 0); } }, true);
  document.addEventListener('click', e => {
    const gb = e.target.closest && e.target.closest('#nav [data-group]'); if (gb){ const g = A.nav.find(x => x.id === gb.dataset.group), [t, s] = (lastIn[g.id] || g.items[0][0]).split('-'); A.go(t, s); return; }
    const g = e.target.closest && e.target.closest('[data-go]'); if (g){ e.preventDefault(); const [t, s] = g.dataset.go.split('-'); A.go(t, s); return; }
    const c = e.target.closest && e.target.closest('[data-cite]'); if (c){ e.preventDefault(); if (cur !== 'evidence'){ A.cameFrom = { tab: cur, sub: viewsOf[cur] ? curSub : null, y: window.scrollY }; } A.go('evidence', c.dataset.cite); }
  });
  $('#nav').addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = A.nav.indexOf(groupOf[cur]), n = A.nav[(i + (e.key === 'ArrowRight' ? 1 : A.nav.length - 1)) % A.nav.length], [t, s] = (lastIn[n.id] || n.items[0][0]).split('-'); A.go(t, s); const b = $('#nav [data-group="' + n.id + '"]'); if (b) b.focus();
  });
  window.addEventListener('hashchange', fromHash);
  window.addEventListener('popstate', e => { quiet = true; try { fromHash(); } finally { quiet = false; } const y = e.state && e.state.y; if (y > 0) A.jumpTo(y); });
  window.addEventListener('resize', setTop);
  if (window.ResizeObserver) new ResizeObserver(setTop).observe($('.top'));   // the header also changes height when the web fonts arrive or a row of it wraps

  /* teacher mode: a teaching note for the instructor on every page */
  const tt = $('#teachTog');
  const setTeach = on => { document.body.classList.toggle('teacher', on); tt.checked = on; try { localStorage.setItem('awe.teacher', on ? '1' : ''); } catch (e){ /* private window */ } };
  tt.addEventListener('change', () => setTeach(tt.checked));
  try { if (localStorage.getItem('awe.teacher')) setTeach(true); } catch (e){ /* private window */ }

  /* the sound switch in the header: sound can only start from a click */
  const sb = $('#sndTog');
  if (sb) sb.addEventListener('click', () => { if (A.audio) A.audio.setOn(!A.audio.on); });
  A.soundUI = on => { if (!sb) return; sb.setAttribute('aria-pressed', String(on)); $('.snd-t', sb).textContent = on ? 'Sound on' : 'Sound off'; };

  /* a citation: the short form of a study in the Evidence view, as a button that opens it there */
  const EV = () => (A.evIndex = A.evIndex || Object.fromEntries((A.evidence || []).map(e => [e.id, e])));
  A.short = id => { const e = EV()[id]; if (!e) return id; if (e.label) return e.label; const names = e.authors.replace(/,? et al\.?$/, '').split(/,\s*/).map(n => n.replace(/\s+[A-Z]{1,3}$/, '')), etal = /et al/.test(e.authors) || names.length > 2;
    return (etal ? names[0] + ' et al.' : names.join(' and ')) + ', ' + e.year; };
  A.cite = (...ids) => ids.map(id => EV()[id] ? `<button type="button" class="cite" data-cite="${esc(id)}" title="Open this source in the Library">${esc(A.short(id))}</button>` : '').filter(Boolean).join('; ');
  /* text with citations written as {id} or {id1,id2} */
  /* citations in brackets: each one is kept on a line with its bracket or semicolon, so a line never ends in a lone "(" */
  A.paren = (...ids) => { const p = ids.map(id => A.cite(id)).filter(Boolean); return p.map((c, i) => `<span class="nw">${i ? '' : '('}${c}${i < p.length - 1 ? ';' : ')'}</span>`).join(' '); };
  A.rich = s => esc(s).replace(/ ?\{([a-z0-9_,]+)\}/g, (m, ids) => { const c = A.paren(...ids.split(',')); return c ? ' ' + c : ''; });
  /* the same, for a line that is only a list of sources: no brackets around the citations */
  A.bare = s => esc(s).replace(/ ?\{([a-z0-9_,]+)\}/g, (m, ids) => { const p = ids.split(',').map(id => A.cite(id)).filter(Boolean); return p.length ? ' ' + p.map((c, i) => `<span class="nw">${c}${i < p.length - 1 ? ';' : ''}</span>`).join(' ') : ''; }).trim();

  /* a name key: the words of a name with their meanings and sources, the name put together, and one memory line */
  A.nk = (k, opts) => {
    if (!k) return ''; const o = opts || {};
    const parts = (k.p || []).map(([w, m, src]) => `<dt>${esc(w)}</dt><dd>${esc(m)}${src ? ` <i>${esc(src)}</i>` : ''}</dd>`).join('');
    return `<div class="nk">${parts ? `<dl class="nk-parts">${parts}</dl>` : ''}${k.lit ? `<p class="nk-lit">${esc(k.lit)}</p>` : ''}${o.tip !== false && k.tip ? `<p class="nk-tip">${esc(k.tip)}</p>` : ''}</div>`;
  };
  /* a folded section: a title, one line saying what is inside, and the body */
  A.fold = (title, line, body, open) => `<details class="fold"${open ? ' open' : ''}><summary><span class="fold-t">${esc(title)}</span>${line ? `<span class="fold-d">${esc(line)}</span>` : ''}</summary><div class="fold-b">${body}</div></details>`;

  A.start = () => { if (A.audio) A.audio.onChange(A.soundUI); fromHash(); };   // called by the last script (99_start.js), once every view has registered itself
})();
