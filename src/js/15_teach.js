/* Parts that make the module ready to teach: the self-check quiz (Course, Semester, fold "Check yourself"), the six feelings
   side by side (In you, Molecules) and the other awe scenes (Around you, Seven other places). Data: data/25_compare.js. */
(function(){
  'use strict';
  const A = window.AWE, { $, $$, esc } = A;

  /* ---- self-check quiz (Course, Semester). The host is looked up inside the Course section first, so the quiz still lands there if an older copy of the fold is left on another page. ---- */
  let ans = [];
  const quizHost = () => $('#course #oQuiz') || $('#oQuiz');
  function renderQuiz(){
    const host = quizHost(); if (!host) return;
    const done = ans.filter(x => x != null).length, right = A.quiz.filter((q, i) => ans[i] === q.a).length;
    host.innerHTML = A.quiz.map((q, i) => { const picked = ans[i], open = picked == null;
      return `<fieldset class="q-item${open ? '' : picked === q.a ? ' q-ok' : ' q-no'}"><legend>${i + 1}. ${esc(q.q)}</legend><div class="q-opts">`
        + q.o.map((o, k) => `<button type="button" class="q-opt${!open && k === q.a ? ' is-right' : ''}${!open && k === picked && k !== q.a ? ' is-wrong' : ''}" data-q="${i}" data-k="${k}" ${open ? '' : 'disabled'} aria-pressed="${picked === k}">${esc(o)}</button>`).join('') + '</div>'
        + (open ? '' : `<p class="q-why"><b>${picked === q.a ? '✓ Right.' : '✗ Not quite.'}</b> ${A.rich(q.why)} <button type="button" class="btn sm" data-go="${q.go[0]}">${esc(q.go[1])} ▸</button></p>`) + '</fieldset>'; }).join('')
      + `<p class="q-score" aria-live="polite"><b>${right} of ${A.quiz.length}</b> right${done < A.quiz.length ? ` · ${A.quiz.length - done} to go` : right === A.quiz.length ? ' · all correct' : ' · reopen the pages named above and try again'} <button type="button" class="btn sm" id="oQuizReset" ${done ? '' : 'disabled'}>Start over</button></p>`;
  }
  function initQuiz(){
    if (initQuiz.done) return; if (!ans.length) ans = A.quiz.map(() => null);
    const host = quizHost(); if (!host) return; initQuiz.done = true; renderQuiz();
    host.addEventListener('click', e => { const b = e.target.closest('.q-opt'); if (b && !b.disabled){ ans[+b.dataset.q] = +b.dataset.k; renderQuiz(); return; } if (e.target.closest('#oQuizReset')){ ans = A.quiz.map(() => null); renderQuiz(); } });
  }
  /* for tests and for other pages: works before the Course page has been opened, because it builds the quiz on first use */
  A.quizApi = { answer: (i, k) => { initQuiz(); ans[i] = k; renderQuiz(); }, state: () => ({ done: ans.filter(x => x != null).length, right: A.quiz.filter((q, i) => ans[i] === q.a).length, total: A.quiz.length }) };
  window.addEventListener('awe:tab', e => { if (e.detail === 'course' && !initQuiz.done){ try { initQuiz(); } catch (x){ A.fail('quiz', x); } } });

  /* ---- the six feelings side by side (In you, Molecules) ---- */
  function renderCompare(){
    const host = $('#mCmp'); if (!host) return;
    host.innerHTML = `<div class="m-scroll"><table class="m-cmp"><thead><tr><th scope="col"></th>${A.emotions.map(e => `<th scope="col" style="--c:${e.color}"><button type="button" class="m-cmp-h" data-go="mol-${e.id}" title="Open this synapse"><i class="sw" style="--c:${e.color}"></i>${esc(e.name)}</button></th>`).join('')}</tr></thead><tbody>`
      + A.compareRows.map(([k, label]) => `<tr><th scope="row">${esc(label)}</th>${A.emotions.map(e => `<td>${k === 'ev' ? A.compare[e.id][k].slice(1, -1).split(',').map(id => A.cite(id)).join('<br>') : A.rich(A.compare[e.id][k])}</td>`).join('')}</tr>`).join('') + '</tbody></table></div>';
  }
  window.addEventListener('awe:tab', e => { if (e.detail === 'mol' && !renderCompare.done){ renderCompare.done = true; try { renderCompare(); } catch (x){ A.fail('compare', x); } } });

  /* ---- other awe scenes (Around you, Seven other places) ---- */
  A.space = A.space || {};
  A.space.scenes = { init(){
    /* a picture for each place (AI-generated; most are shared with the scenes in Experience and the Scale view) */
    const PIC = { 'The night sky': 'dawn_a', 'Tall trees': 'tree_a', 'A mountain overlook': 'hz_3000', 'The sea': 'hz_1', 'A thunderstorm': 'storm_b', 'Music in a great hall': 'place_hall', 'The Earth from orbit': 'hz_400k' };
    $('#scScenes').innerHTML = A.scenes.map(s => `<div class="panel-c s-scene">${PIC[s.name] ? `<div class="s-scene-img"><img src="${A.media(PIC[s.name])}" alt="" loading="lazy" decoding="async"><span>AI-generated</span></div>` : ''}<div class="s-scene-b"><h3>${esc(s.name)}</h3><p class="s-scene-vast"><b>What is vast.</b> ${A.rich(s.vast)}</p><details class="s-scene-more"><summary>Senses, brain and a number to measure</summary><dl><dt>How it reaches you</dt><dd>${A.rich(s.sense)}</dd><dt>What the brain does with it</dt><dd>${A.rich(s.brain)}</dd><dt>Put a number on it</dt><dd>${A.rich(s.measure)}</dd></dl></details><p class="s-scene-go"><button type="button" class="btn sm" data-go="${s.go[0]}">${esc(s.go[1])} ▸</button></p></div></div>`).join('');
  } };
})();
