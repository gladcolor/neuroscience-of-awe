/* Experience: a player that lets one scene fill the window, with sound, a single control and a few words; then a debrief
   that first asks what you felt and only afterwards explains. Scenes register themselves with AWE.feel.add (js/09_*.js);
   the texts of the debriefs are in data/08_feel.js. */
(function(){
  'use strict';
  const A = window.AWE, { $, $$, esc } = A, S = A.audio;
  const F = A.feel = { scenes: [], cur: null };
  /* the scenes in four groups, in the order they are shown */
  const GROUPS = [['Sky', ['dawn', 'eclipse', 'aurora', 'orbit']], ['Land and water', ['storm', 'trees', 'whale']], ['People and their works', ['nave', 'voices', 'launch']], ['Scale and pattern', ['scale', 'deeptime', 'murmuration']]], ORDER = GROUPS.flatMap(g => g[1]);
  F.GROUPS = GROUPS;
  F.add = sc => { F.scenes.push(sc); F.scenes.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)); };
  F.get = id => F.scenes.find(s => s.id === id);

  /* stacked pictures that dissolve into one another: x = 1.4 shows picture 1 with picture 2 at 40 percent on top */
  F.layers = (stage, names) => {
    const imgs = names.map((n, i) => { const im = document.createElement('img'); im.className = 'f-layer'; im.alt = ''; im.decoding = 'async'; im.src = A.media(n); im.style.zIndex = String(i); im.style.opacity = i ? '0' : '1'; stage.appendChild(im); return im; });
    return { imgs, set(x){ const k = Math.floor(A.clamp(x, 0, names.length - 1)), f = A.clamp(x, 0, names.length - 1) - k; imgs.forEach((im, i) => { im.style.opacity = i <= k ? '1' : i === k + 1 ? f.toFixed(3) : '0'; im.style.visibility = i === k || (i === k + 1 && f > 0) ? 'visible' : 'hidden'; }); } };
  };
  F.canvas = stage => { const cv = document.createElement('canvas'); stage.appendChild(cv); const g = cv.getContext('2d'); const o = { cv, g, w: 1, h: 1, dpr: 1 };
    o.fit = () => { const w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1); if (w !== o.w || h !== o.h || dpr !== o.dpr){ o.w = w; o.h = h; o.dpr = dpr; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); } g.setTransform(dpr, 0, 0, dpr, 0, 0); return o; };
    return o; };

  const RATE = [['awe', 'I felt awe', 'not at all', 'intensely'], ['vast', 'I was in the presence of something far larger than me', 'no', 'completely'], ['accom', 'I struggled to take it all in', 'no', 'completely'],
    ['small', 'I felt small', 'no', 'very'], ['conn', 'I felt connected to what was around me', 'no', 'deeply'], ['time', 'Time seemed to slow down', 'no', 'very much'], ['fear', 'I felt uneasy or afraid', 'not at all', 'very'], ['pleasure', 'It was pleasant', 'not at all', 'very']];
  const BODY = [['chills', 'chills or goosebumps'], ['breath', 'held my breath'], ['jaw', 'mouth fell open'], ['tears', 'tears'], ['still', 'went very still'], ['none', 'nothing in the body']];
  F.RATE = RATE;
  /* ratings are kept per scene: { awe, vast, ..., body, at } is the latest; a scene rated again also carries the original under "first" (never nested deeper) */
  const mine = () => A.store.get('feel', {});

  let inst = null, raf = 0, last = 0, fails = 0, idleT = 0, words = true, capEl = null, capKey = null, savedSig = null;   // savedSig: the values last saved from the open debrief, so pressing Save twice by accident does not count as a second rating
  const P = () => $('#fPlayer');
  function caption(text, key){ if (key === capKey) return; capKey = key; const host = $('#fCap'); if (capEl){ const old = capEl; old.classList.remove('on'); setTimeout(() => old.remove(), 1700); capEl = null; } if (!text || !words) return; const p = document.createElement('p'); p.textContent = text; host.appendChild(p); capEl = p; requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add('on'))); }
  const api = {
    caption, readout: html => { $('#fRead').innerHTML = html || ''; },
    range(o){ const w = document.createElement('label'); w.className = 'f-rng'; w.innerHTML = `<span class="f-lab">${esc(o.label)}</span><input type="range" min="${o.min}" max="${o.max}" step="${o.step || 1}" value="${o.value}" aria-label="${esc(o.label)}">${o.marks ? `<span class="f-marks${o.marks.length > 5 ? ' many' : ''}">${o.marks.map(m => `<span>${esc(m)}</span>`).join('')}</span>` : ''}`; $('#fCtl').appendChild(w); const inp = $('input', w); inp.addEventListener('input', () => o.onInput(+inp.value)); return { set: v => { inp.value = v; }, el: inp }; },
    button(label, fn, o){ const b = document.createElement('button'); b.type = 'button'; b.className = 'f-btn'; b.textContent = label; if (o && o.id) b.id = o.id; b.addEventListener('click', () => fn(b)); $('#fCtl').appendChild(b); return b; },
    flash(){ let f = $('.f-flash', P()); if (!f){ f = document.createElement('div'); f.className = 'f-flash'; $('#fStage').appendChild(f); } return f; }
  };
  function loop(now){
    raf = requestAnimationFrame(loop); const dt = Math.max(0, Math.min(0.06, (now - last) / 1000)); last = now;
    if (inst && inst.frame && $('#fDebrief').hidden) try { inst.frame(dt, now / 1000); fails = 0; } catch (e){ if (!fails) A.fail('scene ' + F.cur.id, e); if (++fails > 90) cancelAnimationFrame(raf); }   // a single bad frame (often a sound value) must not freeze the scene
    if (now - idleT > 6000) P().classList.add('idle');
  }
  const barSize = () => { const p = P(); if (p && !p.hidden) p.style.setProperty('--barH', $('#fBar').offsetHeight + 'px'); };
  window.addEventListener('resize', barSize);
  const wake = () => { idleT = performance.now(); P().classList.remove('idle'); };
  function soundState(){ const b = $('#fSnd'); b.setAttribute('aria-pressed', String(S.on)); b.textContent = S.on ? 'Sound on' : 'Sound off'; if (inst){ try { if (S.on && !inst.sounding && inst.soundOn){ inst.sounding = true; inst.soundOn(); } else if (!S.on && inst.sounding){ inst.sounding = false; if (inst.soundOff) inst.soundOff(); } } catch (e){ A.fail('scene sound', e); } } }
  S.onChange(() => { if (F.cur) soundState(); });

  F.open = id => {
    const sc = F.get(id); if (!sc) return; if (F.cur) F.close(true);
    F.cur = sc; const pl = P(); pl.hidden = false; document.body.classList.add('immersed');
    $('#fStage').innerHTML = ''; $('#fCtl').innerHTML = ''; $('#fRead').innerHTML = ''; $('#fCap').innerHTML = ''; capEl = null; capKey = null; $('#fDebrief').hidden = true; $('#fTitle').textContent = sc.name;
    try { inst = sc.build($('#fStage'), api) || {}; } catch (e){ A.fail('build scene ' + id, e); inst = {}; }
    const v = document.createElement('div'); v.className = 'f-vig'; $('#fStage').appendChild(v);
    const ask = $('#fAsk');
    if (!S.on && S.ok){ ask.hidden = false; ask.innerHTML = `<div><h3>${esc(sc.name)}</h3><p>This scene is made to be heard. The sound is synthesized in your browser; headphones give the best result.</p><p class="f-turn">On a phone, turn it sideways.</p><button type="button" class="f-btn f-done" id="fAskOn">Turn sound on</button><button type="button" class="f-btn" id="fAskOff">Continue in silence</button></div>`; }
    else ask.hidden = true;
    soundState(); barSize(); last = performance.now(); fails = 0; wake(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    try { history.replaceState(null, '', '#feel-' + id); } catch (e){ /* file pages may refuse */ }
  };
  F.close = keep => {
    cancelAnimationFrame(raf); if (inst){ try { if (inst.sounding && inst.soundOff) inst.soundOff(); if (inst.stop) inst.stop(); } catch (e){ A.fail('stop scene', e); } } inst = null; F.cur = null;
    try { S.cut(); } catch (e){ A.fail('cut sound', e); }   // nothing of a scene may be heard after it is left: not a scheduled chord, not an echo
    if (document.fullscreenElement) try { document.exitFullscreen(); } catch (e){ /* not allowed */ }
    if (!keep){ P().hidden = true; document.body.classList.remove('immersed'); $('#fStage').innerHTML = ''; drawGrid(); drawMine(); try { history.replaceState(null, '', '#feel'); } catch (e){ /* file pages may refuse */ } }
  };

  /* ---- debrief ---- */
  function debrief(){
    const sc = F.cur, saved = mine()[sc.id], D = (A.feelText || {})[sc.id] || {}, host = $('#fDebrief'); host.hidden = false; savedSig = null;
    if (inst && inst.pause) inst.pause();
    const form = `<div class="f-q">${RATE.map(([k, q, lo, hi]) => `<label>${esc(q)}<input type="range" min="1" max="7" step="1" value="${saved ? saved[k] : 4}" data-k="${k}"><output>${saved ? saved[k] : 4}</output><span class="f-ends"><span>${esc(lo)}</span><span>${esc(hi)}</span></span></label>`).join('')}</div>
      <h4>In the body</h4><div class="f-checks">${BODY.map(([k, t]) => `<label><input type="checkbox" data-b="${k}" ${saved && saved.body && saved.body.includes(k) ? 'checked' : ''}> ${esc(t)}</label>`).join('')}</div>`;
    host.innerHTML = `<div class="f-deb-in"><h3>What did you feel?</h3><p>Answer before you read any explanation: once you know what you were supposed to feel, your report is no longer clean. Psychologists call that a demand effect.</p>${saved ? '<p>You rated this scene before. If you save again, your first rating is kept and this one is stored as the latest.</p>' : ''}${form}
      <div class="f-row"><button type="button" class="f-btn f-done" id="fSave">Save and see what happened ▸</button><button type="button" class="f-btn" id="fBack">Back to the scene</button><button type="button" class="f-btn" id="fLeave">Leave</button></div>
      <div id="fAfter" ${saved ? '' : 'hidden'}>${after(sc, D)}</div></div>`;
    host.scrollTop = 0;
  }
  function after(sc, D){
    const li = a => (a || []).map(x => `<li>${A.rich(x)}</li>`).join('');
    return `<h4>What probably happened</h4>` + [
      D.you && A.fold('In you', 'The likely chain from senses to feeling, and how sure anyone is.', `<ol>${li(D.you)}</ol>${D.youGo ? `<div class="f-row">${D.youGo.map(([go, t]) => `<button type="button" class="f-btn" data-go="${go}">${esc(t)} ▸</button>`).join('')}</div>` : ''}`, true),
      D.vast && A.fold('What was vast, in numbers', 'The scene measured.', `<ul>${li(D.vast)}</ul>${D.vastGo ? `<div class="f-row">${D.vastGo.map(([go, t]) => `<button type="button" class="f-btn" data-go="${go}">${esc(t)} ▸</button>`).join('')}</div>` : ''}`),
      D.lens && A.fold('Other ways to read this scene', 'A philosopher, a historian, a sociologist.', `<ul>${li(D.lens)}</ul><div class="f-row"><button type="button" class="f-btn" data-go="ideas-lenses">Many lenses ▸</button></div>`),
      D.made && A.fold('How the scene was built to do this', 'The design choices, each with its source.', `<ul>${li(D.made)}</ul>`),
      D.ask && A.fold('For the seminar', 'Questions to argue about.', `<ol>${li(D.ask)}</ol>`)
    ].filter(Boolean).join('');
  }
  function drawGrid(){
    const m = mine();
    const card = (s, i) => `<button type="button" class="f-card" data-scene="${s.id}">${s.thumb ? `<img src="${A.media(s.thumb + '_s')}" alt="" loading="lazy">` : `<canvas data-thumb="${s.id}" width="560" height="373"></canvas>`}${s.thumb ? '<span class="badge-ai" style="top:10px; bottom:auto; right:auto; left:10px">AI-generated image</span>' : ''}${m[s.id] ? `<span class="f-done-mark">rated · awe ${m[s.id].awe}/7</span>` : ''}<span class="f-meta"><span class="f-n">Scene ${i + 1} · about ${s.mins} min</span><b>${esc(s.name)}</b><span class="f-l">${esc(s.line)}</span></span></button>`;
    $('#fGrid').innerHTML = GROUPS.map(([name, ids]) => { const list = ids.map(id => F.get(id)).filter(Boolean); return list.length ? `<h3 class="f-group">${esc(name)}</h3><div class="f-row">${list.map(s => card(s, F.scenes.indexOf(s))).join('')}</div>` : ''; }).join('');
    F.scenes.forEach(s => { if (!s.thumb && s.paintThumb){ const c = $(`canvas[data-thumb="${s.id}"]`); if (c) try { s.paintThumb(c); } catch (e){ A.fail('thumb ' + s.id, e); } } });
  }
  function drawMine(){
    const m = mine(), ids = F.scenes.filter(s => m[s.id]).map(s => s.id), host = $('#fMine');
    if (!ids.length){ host.innerHTML = '<p class="note">Nothing yet. Open a scene, and rate it when you leave.</p>'; return; }
    const dots = v => `<span class="f-dots" title="${v} of 7">${[1, 2, 3, 4, 5, 6, 7].map(i => `<i class="${i <= v ? 'on' : ''}"></i>`).join('')}</span>`;
    const bodyT = r => (r.body || []).map(b => (BODY.find(x => x[0] === b) || [0, b])[1]).join(', ') || 'not recorded', twice = ids.some(id => m[id].first);
    const cell = (r, k) => r.first && r.first[k] != null ? `<span class="f-chg" title="first ${r.first[k]} of 7, latest ${r[k]} of 7">${r.first[k]} → ${r[k]}</span> ${dots(r[k])}` : dots(r[k]);
    host.innerHTML = `<div class="t-wrap f-mine"><table class="t"><thead><tr><th></th>${ids.map(id => `<th>${esc(F.get(id).name)}${m[id].first ? '<span class="f-twice">first → latest</span>' : ''}</th>`).join('')}</tr></thead><tbody>${RATE.map(([k, q]) => `<tr><th>${esc(q)}</th>${ids.map(id => `<td>${cell(m[id], k)}</td>`).join('')}</tr>`).join('')}<tr><th>In the body</th>${ids.map(id => { const now = bodyT(m[id]), was = m[id].first && bodyT(m[id].first); return `<td>${was && was !== now ? `<span class="f-twice">first</span>${esc(was)}<span class="f-twice">latest</span>${esc(now)}` : esc(now)}</td>`; }).join('')}</tr></tbody></table></div>
      ${twice ? '<p class="note">You rated at least one scene twice. Those columns show the first rating, then the latest; the bars show the latest. Did the feeling fade the second time?</p>' : ''}
      <p class="note">Compare the columns. Did the scene with the most fear also have the most awe? Did “small” and “connected” rise together? Those are live research questions: see <button type="button" class="cite" data-go="ideas-theory">Theories</button>.</p>
      <div class="f-row" style="display:flex; gap:10px"><button type="button" class="btn sm" id="fCopy">Copy my ratings as text</button><button type="button" class="btn sm" id="fWipe">Clear my ratings</button></div>`;
  }
  /* one line per rating; a scene rated twice gives two lines, marked first and latest in the second column */
  F.ratingsText = () => { const m = mine(), row = (id, which, r) => id + '\t' + which + '\t' + RATE.map(x => r[x[0]]).join('\t') + '\t' + (r.body || []).join(',');
    return 'scene\trating\t' + RATE.map(r => r[0]).join('\t') + '\tbody\n' + Object.keys(m).map(id => m[id].first ? row(id, 'first', m[id].first) + '\n' + row(id, 'latest', m[id]) : row(id, 'only', m[id])).join('\n'); };

  function init(){
    drawGrid(); drawMine();
    const made = A.feelMade; if (made) $('#fMade').innerHTML = `<div class="prose">${made.map(p => `<p>${A.rich(p)}</p>`).join('')}</div>`;
    $('#fGrid').addEventListener('click', e => { const b = e.target.closest('[data-scene]'); if (b) F.open(b.dataset.scene); });
    const pl = P();
    ['pointermove', 'pointerdown', 'keydown', 'touchstart'].forEach(n => pl.addEventListener(n, wake, { passive: true }));
    pl.addEventListener('click', e => {
      const t = e.target;
      if (t.closest('#fClose') || t.closest('#fLeave')){ F.close(); return; }
      if (t.closest('#fAskOn')){ S.setOn(true); $('#fAsk').hidden = true; return; }
      if (t.closest('#fAskOff')){ $('#fAsk').hidden = true; return; }
      if (t.closest('#fSnd')){ S.setOn(!S.on); return; }
      if (t.closest('#fWords')){ words = !words; $('#fWords').setAttribute('aria-pressed', String(words)); if (!words) caption(null, '_off'); else capKey = null; return; }
      if (t.closest('#fFull')){ try { if (document.fullscreenElement) document.exitFullscreen(); else pl.requestFullscreen(); } catch (x){ /* not available */ } return; }
      if (t.closest('#fDone')){ debrief(); return; }
      if (t.closest('#fBack')){ $('#fDebrief').hidden = true; if (inst && inst.resume) inst.resume(); return; }
      if (t.closest('#fSave')){ const r = {}; $$('#fDebrief [data-k]').forEach(i => { r[i.dataset.k] = +i.value; }); r.body = $$('#fDebrief [data-b]').filter(i => i.checked).map(i => i.dataset.b); r.at = Date.now(); if (inst && inst.report) Object.assign(r, inst.report()); const m = mine(), old = m[F.cur.id], sig = JSON.stringify([RATE.map(x => r[x[0]]), r.body]); if (old){ const { first, ...rest } = old; if (sig === savedSig){ if (first) r.first = first; } else r.first = first || rest; } savedSig = sig; m[F.cur.id] = r; A.store.set('feel', m); $('#fAfter').hidden = false; $('#fAfter').scrollIntoView({ behavior: A.reduced ? 'auto' : 'smooth', block: 'start' }); return; }
      if (t.closest('.f-debrief [data-go]') || t.closest('.f-debrief [data-cite]')){ F.close(); }   // the global handler then opens the view
    }, true);
    pl.addEventListener('input', e => { const i = e.target; if (i.dataset && i.dataset.k && i.nextElementSibling) i.nextElementSibling.textContent = i.value; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && F.cur){ if (!$('#fDebrief').hidden){ $('#fDebrief').hidden = true; if (inst && inst.resume) inst.resume(); } else F.close(); } });
    $('#fMine').addEventListener('click', e => {
      if (e.target.closest('#fWipe')){ A.store.set('feel', {}); drawGrid(); drawMine(); }
      if (e.target.closest('#fCopy')){ const t = F.ratingsText(), b = e.target.closest('#fCopy'); const ok = () => { b.textContent = 'Copied'; }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, () => { b.textContent = 'Could not copy'; }); else b.textContent = 'Could not copy'; }
    });
  }
  A.onTab('feel', init, id => { if (F.get(id)) F.open(id); });
  A.onTab('home', () => {
    $$('#home img[data-m]').forEach(im => { im.src = A.media(im.dataset.m); });
    $('#hBegin').addEventListener('click', () => { S.setOn(true); A.go('feel'); });
  });
  /* for tests: render the sound of a scene offline and measure it. script: t -> the state the scene's sound expects */
  F.soundTest = (id, secs, script) => S.offline(secs, () => { const snd = F.get(id).sound(); snd.start(0); for (let t = 0; t < secs; t += 0.25){ snd.update(script(t), t); if (snd.tick) snd.tick(t, t + 0.25); } });
})();
