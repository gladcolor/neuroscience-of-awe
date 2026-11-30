/* First page: a strip of real rituals and ceremonies (data/09_rituals.js, built by make_rituals.py). A card opens a panel with
   the photograph, what happens, which levers of awe the ritual uses, a sound recording and an official video where there is one,
   and the credit and license of every file. Only one recording plays at a time, and it stops when the panel closes. */
(function(){
  'use strict';
  const A = window.AWE, { $, $$, esc } = A;
  const LEV = [['scale', 'Scale and height'], ['threshold', 'Approach and threshold'], ['light', 'Staged light'], ['sound', 'Sound that fills the space'], ['together', 'Many acting together'], ['ordeal', 'Ordeal or risk']];
  let cur = null, last = null;
  const R = () => A.rituals || [];
  const lic = m => m.licenseUrl ? `<a href="${esc(m.licenseUrl)}" target="_blank" rel="noopener">${esc(m.license)}</a>` : esc(m.license);
  const credit = (m, what) => `<li><b>${what}:</b> ${esc(m.credit)}${m.page ? ` · <a href="${esc(m.page)}" target="_blank" rel="noopener">source</a>` : ''}</li>`;
  function close(){ const b = $('#rBox'); if (!b || b.hidden) return; const au = $('audio', b); if (au) try { au.pause(); } catch (e){ /* not started */ } b.hidden = true; $('#rBody').innerHTML = ''; document.body.classList.remove('immersed'); cur = null; if (last && last.focus) last.focus(); }
  function open(id){
    const r = R().find(x => x.id === id); if (!r) return; cur = id; const b = $('#rBox'), http = /^https?:/.test(location.protocol), i = R().indexOf(r), n = R().length;
    $('#rBody').innerHTML = `<figure class="r-fig"><img src="${A.media('rit_' + r.id)}" alt="${esc(r.name)}, ${esc(r.place)}" width="${r.image.w}" height="${r.image.h}"></figure>
      <div class="r-text"><p class="eyebrow">${esc([r.tradition, r.place, r.when].filter(Boolean).join(' · '))}</p><h3 id="rTitle">${esc(r.name)}</h3>
      <p>${esc(r.what)}</p><p class="r-how"><b>How it produces awe:</b> ${esc(r.how)}</p>
      <dl class="r-lev">${LEV.map(([k, n2]) => `<dt>${n2}</dt><dd>${A.meter(r.levers[k] || 0)}</dd>`).join('')}</dl>
      ${r.audio ? `<div class="r-av"><p class="eyebrow">Listen${r.audio.secs ? ' · ' + (r.audio.secs >= 90 ? Math.round(r.audio.secs / 60) + ' min' : r.audio.secs + ' s') : ''}</p><audio controls preload="none" src="${A.media('x').replace('x.webp', r.audio.file)}"></audio>${r.audio.shows ? `<p class="note">${esc(r.audio.shows)}</p>` : ''}</div>` : ''}
      ${r.video ? `<div class="r-av"><p class="eyebrow">Watch</p><div class="r-vid" id="rVid">${http ? `<button type="button" class="btn" data-yt="${esc(r.video.yt)}">▶ ${esc(r.video.title || 'Official video')}</button>` : `<a class="btn" href="https://www.youtube.com/watch?v=${esc(r.video.yt)}" target="_blank" rel="noopener">▶ ${esc(r.video.title || 'Official video')} ↗</a>`}<p class="note">${esc(r.video.by || '')}${http ? ' · plays here from YouTube' : ' · opens on YouTube'}</p></div></div>` : ''}
      <details class="r-cred"><summary>Credits and sources</summary><ul>${credit(r.image, 'Photograph') + ' ' + `<li>License: ${lic(r.image)}</li>`}${r.audio ? credit(r.audio, 'Recording') + `<li>License: ${lic(r.audio)}</li>` : ''}${r.video ? `<li><b>Video:</b> ${esc(r.video.by || 'official channel')}, on YouTube; not copied.</li>` : ''}${(r.sources || []).length ? `<li><b>Facts checked against:</b> ${r.sources.map((u, k) => `<a href="${esc(u)}" target="_blank" rel="noopener">${k + 1}</a>`).join(', ')}</li>` : ''}</ul></details>
      <p class="r-nav"><button type="button" class="btn sm" data-rit="${esc(R()[(i + n - 1) % n].id)}">◀ ${esc(R()[(i + n - 1) % n].name)}</button><button type="button" class="btn sm" data-rit="${esc(R()[(i + 1) % n].id)}">${esc(R()[(i + 1) % n].name)} ▶</button></p></div>`;
    b.hidden = false; document.body.classList.add('immersed'); $('#rBody').scrollTop = 0; const x = $('#rClose'); if (x) x.focus();
  }
  function init(){
    const host = $('#hRit'); if (!host) return; const list = R(); if (!list.length){ const w = host.closest('.h-rit'); if (w) w.hidden = true; return; }
    host.innerHTML = list.map(r => `<button type="button" class="r-card" data-rit="${esc(r.id)}"><img src="${A.media('rit_' + r.id + '_s')}" alt="" loading="lazy"><span class="r-meta"><b>${esc(r.name)}</b><span>${esc(r.place)}</span></span>${r.audio || r.video ? `<span class="r-tags">${r.audio ? '<i title="Sound recording">♪</i>' : ''}${r.video ? '<i title="Video">▶</i>' : ''}</span>` : ''}</button>`).join('');
    const count = $('#hRitN'); if (count) count.textContent = String(list.length);
    document.addEventListener('click', e => {
      const c = e.target.closest && e.target.closest('[data-rit]'); if (c){ if (!cur) last = c; open(c.dataset.rit); return; }
      if (e.target.closest && (e.target.closest('#rClose') || e.target === $('#rBox'))){ close(); return; }
      const y = e.target.closest && e.target.closest('[data-yt]'); if (y){ const au = $('#rBox audio'); if (au) try { au.pause(); } catch (x){ /* idle */ } $('#rVid').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${esc(y.dataset.yt)}?autoplay=1&rel=0" title="Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>`; }
      if (cur && e.target.closest && e.target.closest('[data-go], [data-cite]')) close();
    });
    document.addEventListener('keydown', e => { if (!cur) return; if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft'){ const i = R().findIndex(x => x.id === cur), n = R().length; open(R()[(i + (e.key === 'ArrowRight' ? 1 : n - 1)) % n].id); } });
    const RN = A.ritualNotes || {}, dots = n => `<span class="r-str" title="${['none', 'weak', 'moderate', 'strong'][n]}">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
    $$('#hRitFold [data-fill]').forEach(el => { const k = el.dataset.fill;
      if (k === 'why' && RN.why) el.innerHTML = RN.why.map(p => `<p>${A.rich(p).replace(/&lt;(\/?)b&gt;/g, '<$1b>')}</p>`).join('');
      if (k === 'levers' && RN.levers) el.innerHTML = `<table class="tbl r-lev"><thead><tr><th>Lever</th><th>What is claimed</th><th>Best evidence</th><th>How strong</th></tr></thead><tbody>${RN.levers.map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${A.rich(r[2])}</td><td>${dots(r[3])} ${esc(r[4])}</td></tr>`).join('')}</tbody></table>`;
      if (k === 'wrong' && RN.wrong) el.innerHTML = RN.wrong.map(r => `<p><b>${esc(r[0])}</b> ${A.rich(r[1])}</p>`).join(''); });
  }
  A.ritualApi = { open, close, state: () => ({ cur, n: R().length }) };
  window.addEventListener('awe:tab', e => { if (e.detail === 'home' && !init.done){ init.done = true; try { init(); } catch (x){ A.fail('rituals', x); } } else if (e.detail !== 'home' && cur) close(); });
})();
