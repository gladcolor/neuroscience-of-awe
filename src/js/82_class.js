/* Course, Classroom: the four moves of a session, activity cards, a class tally and a timer for the projector.
   Course, Outdoors: field activities around Atlanta (data/86_atlanta.js, built by make_depth.py from checked entries). */
(function(){
  'use strict';
  const A = window.AWE, { $, $$, esc } = A; let move = '', tm = 0, left = 0, kind = '';
  const TALLY = { rate: { options: [1, 2, 3, 4, 5, 6, 7], groups: ['Class'] }, five: { options: ['Pleasure', 'Wonder', 'Fear', 'Amazement', 'Amusement', 'None of these'], groups: ['Class'] }, ab: { options: [1, 2, 3, 4, 5, 6, 7], groups: ['Group A', 'Group B'] }, claim: { options: ['Supported', 'Overstated', 'Not supported'], groups: ['Class'] } };
  const cards = () => { $('#clFilter').innerHTML = `<button type="button" class="chip" data-mv="" aria-pressed="${move === ''}">All activities</button>` + A.moves.map(m => `<button type="button" class="chip" data-mv="${m.id}" aria-pressed="${m.id === move}" style="--c:${m.c}"><i></i>${esc(m.name)}</button>`).join('');
    $('#clCards').innerHTML = A.activities.filter(a => !move || a.move === move).map(a => { const m = A.moves.find(x => x.id === a.move); return `<div class="card" style="--c:${m.c}"><p class="eyebrow">${esc(m.name)} · ${a.mins} min</p><h3>${esc(a.name)}</h3><ol>${a.how.map(h => `<li>${esc(h)}</li>`).join('')}</ol><p class="note">${esc(a.tip)}</p><p><button type="button" class="btn sm" data-go="${esc(a.go)}">Open the page it uses ▸</button></p></div>`; }).join(''); };
  const clock = () => { const el = $('#clClock'); if (!el) return; el.textContent = Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0'); el.classList.toggle('run', tm > 0 && left > 0); el.classList.toggle('done', tm > 0 && left <= 0); };
  function init(){
    $('#clMoves').innerHTML = A.moves.map((m, i) => `<div class="cl-move" style="--c:${m.c}"><i>${i + 1} · ${esc(m.mins)}</i><b>${esc(m.name)}</b><span>${esc(m.line)}</span></div>`).join('');
    cards(); A.tally($('#clTally'), TALLY.rate); left = 60; clock();
    $('#cClass').addEventListener('click', e => {
      const f = e.target.closest('[data-mv]'); if (f){ move = f.dataset.mv; cards(); return; }
      const k = e.target.closest('[data-tk]'); if (k){ $$('#clTallyKind [data-tk]').forEach(b => b.setAttribute('aria-pressed', String(b === k))); const host = $('#clTally'), fresh = host.cloneNode(false); host.replaceWith(fresh); A.tally(fresh, TALLY[k.dataset.tk]); return; }
      const t = e.target.closest('[data-tm]'); if (t){ clearInterval(tm); tm = 0; const s = +t.dataset.tm; if (!s){ clock(); return; } left = s; const end = Date.now() + s * 1000; tm = setInterval(() => { left = Math.max(0, (end - Date.now()) / 1000); clock(); if (left <= 0){ clearInterval(tm); if (A.audio && A.audio.on) try { A.audio.bell(A.audio.midi(74), { gain: 0.08, len: 5 }); } catch (x){ /* no sound */ } } }, 200); clock(); }
    });
  }
  function out(){
    const L = A.atlanta || [], kinds = [...new Set(L.map(x => x.kind))], LEV = { scale: 'scale', threshold: 'approach', light: 'light', sound: 'sound', together: 'together', ordeal: 'effort or risk' };
    if (!L.length){ $('#coList').innerHTML = '<p class="note">The list of outings is being checked and will appear here.</p>'; return; }
    $('#coKinds').innerHTML = `<button type="button" class="chip" data-ck="" aria-pressed="${kind === ''}">All ${L.length}</button>` + kinds.map(k => `<button type="button" class="chip" data-ck="${esc(k)}" aria-pressed="${k === kind}">${esc(k[0].toUpperCase() + k.slice(1))}</button>`).join('');
    $('#coList').innerHTML = L.filter(x => !kind || x.kind === kind).map(x => `<div class="co-card"><p class="eyebrow">${esc(x.area || '')}${x.minutes ? ' · about ' + x.minutes + ' min by car' : ''}${x.top ? ' · a first choice' : ''}</p><h3>${esc(x.name)}</h3><div class="co-tags">${(x.levers || []).map(l => `<span class="tag">${esc(LEV[l] || l)}</span>`).join('')}</div><p>${esc(x.what)}</p><p><b>Why here.</b> ${esc(x.why)}</p>
      <details class="fold"><summary><span class="fold-t">The outing as an experiment</span><span class="fold-d">What to measure, the steps, and what to compare with.</span></summary><div class="fold-b"><p><b>Measure.</b> ${esc(x.measure)}</p><ol>${(x.protocol || []).map(p => `<li>${esc(String(p).replace(/^\d+[.)]\s*/, ''))}</li>`).join('')}</ol><p><b>Compare with.</b> ${esc(x.compare)}</p>${(x.numbers || []).length ? `<ul>${x.numbers.map(n => `<li>${esc(n.text)}${n.url ? ` <a href="${esc(n.url)}" target="_blank" rel="noopener">source</a>` : ''}</li>`).join('')}</ul>` : ''}</div></details>
      <details class="fold"><summary><span class="fold-t">Practical</span><span class="fold-d">${esc(x.best || '')}</span></summary><div class="fold-b"><p>${esc(x.practical)}</p><p><b>Risks.</b> ${esc(x.risks)}</p>${x.confidence && x.confidence !== 'high' ? '<p class="note">Some details here could not be confirmed on an official page. Call or check the links before you plan a date.</p>' : ''}<p>${(x.sources || []).slice(0, 4).map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener">Official page ${i + 1} ↗</a>`).join(' · ')}</p></div></details>
      ${x.sitePage ? `<p><button type="button" class="btn sm" data-go="${esc(x.sitePage)}">The matching page of this site ▸</button></p>` : ''}</div>`).join('');
  }
  function outInit(){ out(); $('#cOut').addEventListener('click', e => { const k = e.target.closest('[data-ck]'); if (k){ kind = k.dataset.ck; out(); } }); }
  A.classroom = { init, outInit };
  window.addEventListener('awe:tab', e => { if (e.detail !== 'course'){ clearInterval(tm); tm = 0; } });
})();
