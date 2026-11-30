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

  /* The menu: seven parts, each with a few views. A view is a section (#brain) or a view inside a section (#space-sun). */
  A.nav = [
    { id: 'feel', label: 'Experience', items: [['feel', 'Scenes']] },
    { id: 'you', label: 'In you', items: [['awe', 'What awe is'], ['faces', 'Face and body'], ['brain', 'Brain'], ['mol', 'Molecules']] },
    { id: 'world', label: 'Around you', items: [['space-sun', 'Sunrise'], ['space-church', 'Cathedral'], ['space-scale', 'Scale'], ['space-geo', 'Geography'], ['space-scenes', 'More scenes']] },
    { id: 'ideas', label: 'Ideas', items: [['ideas-history', 'History'], ['ideas-lenses', 'Many lenses'], ['ideas-power', 'Religion and power'], ['ideas-theory', 'Theories']] },
    { id: 'society', label: 'Society', items: [['society-effects', 'What awe does'], ['society-health', 'Health and therapy'], ['society-ethics', 'Ethics']] },
    { id: 'course', label: 'Course', items: [['course-map', 'Semester'], ['course-projects', 'Projects']] },
    { id: 'library', label: 'Library', items: [['evidence', 'Evidence'], ['glossary', 'Glossary'], ['watch', 'Watch and listen']] }
  ];
  const SECTIONS = ['home'], groupOf = {}, firstView = {}, viewsOf = {};
  A.nav.forEach(g => g.items.forEach(([go]) => { const [t, s] = go.split('-'); if (!SECTIONS.includes(t)) SECTIONS.push(t); groupOf[t] = g; if (s){ (viewsOf[t] = viewsOf[t] || []).push(s); if (!firstView[t]) firstView[t] = s; } }));
  const inits = {}, subs = {}, ready = {}, lastSub = {}, lastIn = {};
  let cur = null, curSub = null;
  A.onTab = (t, init, onSub) => { inits[t] = init; subs[t] = onSub; };
  A.tab = () => cur; A.sub = () => curSub;

  function drawNav(){
    const g = groupOf[cur];
    $('#nav').innerHTML = A.nav.map(x => `<button type="button" role="tab" data-group="${x.id}" aria-selected="${x === g}" tabindex="${x === g ? 0 : -1}">${esc(x.label)}</button>`).join('');
    const wrap = $('#subnavWrap'), show = !!g && g.items.length > 1; wrap.hidden = !show;
    if (show) $('#subnav').innerHTML = g.items.map(([go, label]) => { const [t, s] = go.split('-'), on = t === cur && (!s || s === curSub); return `<button type="button" role="tab" data-go="${go}" aria-selected="${on}">${esc(label)}</button>`; }).join('');
    document.documentElement.style.setProperty('--top', $('.top').offsetHeight + 'px');
  }
  A.go = (t, sub, keepScroll) => {
    if (!SECTIONS.includes(t)) t = 'home';
    if (viewsOf[t] && !(sub && viewsOf[t].includes(sub))) sub = lastSub[t] || firstView[t];
    const changed = cur !== t || (viewsOf[t] && curSub !== sub); cur = t; curSub = sub || null;
    if (viewsOf[t]) lastSub[t] = sub; if (groupOf[t]) lastIn[groupOf[t].id] = t + (viewsOf[t] ? '-' + sub : '');
    $$('main > section').forEach(s => { s.hidden = s.id !== t; });
    document.body.dataset.tab = t; document.body.dataset.view = sub || '';
    drawNav();
    if (!ready[t]){ ready[t] = true; if (inits[t]) try { inits[t](); } catch (e){ A.fail('init ' + t, e); } }
    if (sub && subs[t]) try { subs[t](sub); } catch (e){ A.fail('view ' + t + '-' + sub, e); }
    const h = '#' + t + (sub ? '-' + sub : '');
    if (location.hash !== h) try { history.replaceState(null, '', h); } catch (e){ /* file pages may refuse: the page still works */ }
    if (changed && !keepScroll) window.scrollTo(0, 0);
    window.dispatchEvent(new CustomEvent('awe:tab', { detail: t }));
  };
  /* switches the panes of a section that has several views; each pane is built when first shown */
  A.viewer = (tab, panes) => { const done = {}; return s => { if (!panes[s]) return; Object.entries(panes).forEach(([k, p]) => { const el = $(p.el); if (el) el.hidden = k !== s; }); if (!done[s]){ done[s] = true; if (panes[s].init) try { panes[s].init(); } catch (e){ A.fail(tab + ' ' + s, e); } } if (panes[s].show) panes[s].show(); }; };
  const fromHash = () => { const m = /^#([a-z]+)(?:-([a-z0-9_]+))?$/.exec(location.hash || ''); A.go(m ? m[1] : 'home', m && m[2]); };
  document.addEventListener('click', e => {
    const gb = e.target.closest && e.target.closest('#nav [data-group]'); if (gb){ const g = A.nav.find(x => x.id === gb.dataset.group), [t, s] = (lastIn[g.id] || g.items[0][0]).split('-'); A.go(t, s); return; }
    const g = e.target.closest && e.target.closest('[data-go]'); if (g){ e.preventDefault(); const [t, s] = g.dataset.go.split('-'); A.go(t, s); return; }
    const c = e.target.closest && e.target.closest('[data-cite]'); if (c){ e.preventDefault(); A.go('evidence', c.dataset.cite); }
  });
  $('#nav').addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = A.nav.indexOf(groupOf[cur]), n = A.nav[(i + (e.key === 'ArrowRight' ? 1 : A.nav.length - 1)) % A.nav.length], [t, s] = (lastIn[n.id] || n.items[0][0]).split('-'); A.go(t, s); const b = $('#nav [data-group="' + n.id + '"]'); if (b) b.focus();
  });
  window.addEventListener('hashchange', fromHash);
  window.addEventListener('resize', () => document.documentElement.style.setProperty('--top', $('.top').offsetHeight + 'px'));

  /* teacher mode: Chinese teaching notes and Chinese names next to key terms */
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
  A.rich = s => esc(s).replace(/ ?\{([a-z0-9_,]+)\}/g, (m, ids) => { const c = A.cite(...ids.split(',')); return c ? ' (' + c + ')' : ''; });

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
