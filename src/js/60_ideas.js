/* Ideas: history and words, one scene through many disciplines, awe in religion and power (with a small geometry of the
   approach to a throne), and the competing theories. Also two shared pieces: an evidence meter and the claim checker. */
(function(){
  'use strict';
  const A = window.AWE, { $, $$, esc } = A;
  A.meter = (level, max) => `<span class="meter" title="${level} of ${max || 3}">${Array.from({ length: max || 3 }, (_, i) => `<i class="${i < level ? 'on' : ''}"></i>`).join('')}</span>`;
  const table = (heads, rows) => `<table class="t"><thead><tr>${heads.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i === 0 ? `<th>${A.rich(c)}</th>` : `<td>${A.rich(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  A.table = table;

  /* the claim checker: one statement at a time; decide, then see the evidence */
  const VERD = { yes: ['Supported', 'good'], part: ['Overstated', 'warm'], no: ['Not supported', 'bad'] };
  A.claimCheck = (host, list, key) => {
    let i = 0, picked = null, score = 0; const order = list.map((_, k) => k);
    const draw = () => {
      if (i >= order.length){ host.innerHTML = `<div class="cc"><p class="cc-q">You matched the verdict on ${score} of ${order.length}.</p><p class="note">The verdicts are judgments about the evidence found for this course, and some will change. For any you disagree with, open the sources and argue it.</p><p><button type="button" class="btn sm" data-cc="again">Go again</button></p></div>`; return; }
      const [text, v, why] = list[order[i]];
      host.innerHTML = `<div class="cc"><p class="eyebrow">${i + 1} of ${order.length}</p><p class="cc-q">“${esc(text)}”</p><div class="cc-opts">${Object.entries(VERD).map(([k, [label]]) => `<button type="button" class="btn${picked && k === v ? ' is-right' : ''}${picked === k && k !== v ? ' is-wrong' : ''}" data-cc="${k}" ${picked ? 'disabled' : ''}>${label}</button>`).join('')}</div>`
        + (picked ? `<p class="cc-why"><b style="color:var(--${VERD[v][1]})">${VERD[v][0]}.</b> ${A.rich(why)}</p><p><button type="button" class="btn primary sm" data-cc="next">${i + 1 < order.length ? 'Next ▸' : 'See my score ▸'}</button></p>` : '') + '</div>';
    };
    host.addEventListener('click', e => { const b = e.target.closest('[data-cc]'); if (!b) return; const k = b.dataset.cc;
      if (k === 'next'){ i++; picked = null; } else if (k === 'again'){ i = 0; score = 0; picked = null; } else if (!picked){ picked = k; if (k === list[order[i]][1]) score++; } draw(); });
    draw();
  };

  /* ---- history ---- */
  function history(){
    $('#oHist').innerHTML = A.history.map(([when, who, what, kind]) => `<li class="h-${kind}"><span class="h-when">${esc(when)}</span><span class="h-who">${esc(who)}</span><span class="h-what">${A.rich(what)}</span></li>`).join('');
    $('#iWords').innerHTML = table(['Language', 'Word', 'What it is made of', 'Does it mix fear and reverence?'], A.words);
  }
  /* ---- lenses ---- */
  let scene = 'nave', disc = null;
  function lenses(){
    const S = A.lensScenes.find(s => s.id === scene), D = id => A.lensDisc.find(d => d.id === id);
    if (!disc || !S.read.some(r => r[0] === disc)) disc = S.read[0][0];
    $('#iScenes').innerHTML = A.lensScenes.map(s => `<button type="button" class="i-scene" role="tab" data-scene="${s.id}" aria-selected="${s.id === scene}"><img src="${A.media(s.img + '_s')}" alt="" loading="lazy"><span>${esc(s.name)}</span></button>`).join('');
    $('#iDisc').innerHTML = S.read.map(([id]) => `<button type="button" class="chip" role="tab" data-disc="${id}" aria-selected="${id === disc}">${esc(D(id).name)}</button>`).join('');
    const d = D(disc), text = S.read.find(r => r[0] === disc)[1];
    $('#iRead').innerHTML = `<p class="eyebrow">${esc(d.name)} looks at ${esc(S.name.toLowerCase())}</p><p class="i-big">${A.rich(text)}</p><p><button type="button" class="btn sm" data-go="feel-${S.feel}">Open this scene ▸</button></p>`;
    $('#iCard').innerHTML = `<h3>${esc(d.name)}</h3><dl class="x-dl"><dt>Its question</dt><dd>${esc(d.q)}</dd><dt>How it works</dt><dd>${esc(d.how)}</dd><dt>Two of its terms</dt><dd>${d.terms.map(([t, m]) => `<b>${esc(t)}:</b> ${esc(m)}`).join('<br>')}</dd><dt>What it sees that a scan misses</dt><dd>${esc(d.sees)}</dd><dt>What it cannot settle</dt><dd>${esc(d.cannot)}</dd><dt>Start with</dt><dd>${A.bare(d.src)}</dd></dl>`;
  }
  function initLenses(){
    lenses();
    $('#iScenes').addEventListener('click', e => { const b = e.target.closest('[data-scene]'); if (b){ scene = b.dataset.scene; lenses(); } });
    $('#iDisc').addEventListener('click', e => { const b = e.target.closest('[data-disc]'); if (b){ disc = b.dataset.disc; lenses(); } });
    $('#iAll').innerHTML = table(['Discipline', 'Its question', 'What counts as evidence', 'What it cannot settle'], A.lensDisc.map(d => [d.name, d.q, d.how, d.cannot]));
  }
  /* ---- religion and power ---- */
  function approach(){
    const D = +$('#iD').value, H = +$('#iH').value, B = +$('#iB').value, eye = 1.6, deg = r => r * 180 / Math.PI, aFoot = Math.atan2(H - eye, D), aHead = Math.atan2(H + 1.7 - eye, D), aTop = Math.atan2(H + B - eye, D);
    const ruler = deg(aHead - aFoot), hall = deg(aTop - aFoot), up = deg(aHead), moons = ruler / 0.52;
    $('#iDo').textContent = D + ' m'; $('#iHo').textContent = H.toFixed(1) + ' m'; $('#iBo').textContent = B + ' m';
    $('#iAppRead').innerHTML = `<dt>How tall the ruler looks</dt><dd>${ruler.toFixed(2)}° · ${moons < 1.15 && moons > 0.85 ? 'the size of the full moon' : moons < 1 ? 'smaller than the full moon' : moons.toFixed(1) + ' full moons'}</dd><dt>How tall the hall looks</dt><dd>${hall.toFixed(1)}° · ${Math.round(hall / ruler)} times the ruler</dd><dt>You raise your eyes by</dt><dd>${up.toFixed(1)}°</dd><dt>What carries the effect</dt><dd>${hall / ruler > 12 ? 'The building. The person is a speck.' : hall / ruler > 5 ? 'Mostly the building.' : 'The person: you are close enough to see a face.'}</dd>`;
    /* left: the true side view. right: what the eye sees, in degrees, with the full moon for size */
    const W = 900, Hh = 380, gy = 300, k = Math.min(560 / (D + 46), 9), x0 = 40, tx = x0 + D * k, steps = Math.max(1, Math.round(H / 2.7));
    let terr = ''; for (let i = 0; i < steps; i++) terr += `<rect x="${(tx + i * 3 * k).toFixed(1)}" y="${(gy - (i + 1) * H / steps * k).toFixed(1)}" width="${((40 - i * 3) * k).toFixed(1)}" height="${(H / steps * k + 0.5).toFixed(1)}" fill="#d9d4c7"/>`;
    const hx = tx + 8 * k, hy = gy - H * k, hw = 30 * k, hh = B * k;
    const person = (x, y, s, c) => `<g fill="${c}"><rect x="${(x - 0.22 * s).toFixed(1)}" y="${(y - 1.45 * s).toFixed(1)}" width="${(0.44 * s).toFixed(1)}" height="${(1.45 * s).toFixed(1)}" rx="${(0.1 * s).toFixed(1)}"/><circle cx="${x.toFixed(1)}" cy="${(y - 1.58 * s).toFixed(1)}" r="${Math.max(0.9, 0.13 * s).toFixed(1)}"/></g>`;
    const vx = 640, vy = 28, vw = 232, vh = 300, kd = Math.min(8.5, 250 / Math.max(hall + 4, 12)), base = vy + vh - 30, yDeg = a => base - deg(a) * kd;
    const pic = `
      <rect width="${W}" height="${Hh}" fill="#070b16"/><text x="${x0}" y="24" fill="#97a2b8" font-size="12" font-weight="600" letter-spacing="1">FROM THE SIDE, TO SCALE</text>
      <rect x="0" y="${gy}" width="610" height="${Hh - gy}" fill="#151b2c"/><line x1="${x0}" y1="${gy - eye * k}" x2="${(hx + 2 * k).toFixed(1)}" y2="${(hy - 1.6 * k).toFixed(1)}" stroke="#ffd98a" stroke-width="1" stroke-dasharray="4 4" opacity="0.7"/>
      ${terr}<rect x="${hx.toFixed(1)}" y="${(hy - hh * 0.62).toFixed(1)}" width="${hw.toFixed(1)}" height="${(hh * 0.62).toFixed(1)}" fill="#a23b2e"/><path d="M${(hx - 4 * k).toFixed(1)} ${(hy - hh * 0.62).toFixed(1)} Q${(hx + hw / 2).toFixed(1)} ${(hy - hh * 1.12).toFixed(1)} ${(hx + hw + 4 * k).toFixed(1)} ${(hy - hh * 0.62).toFixed(1)} Z" fill="#d2a23c"/>
      ${person(hx + 2 * k, hy, k, '#ffe9c4')}${person(x0, gy, k, '#9b8cff')}<text x="${x0 - 4}" y="${gy + 18}" fill="#c9c2ff" font-size="12">you</text><text x="${Math.min(560, hx).toFixed(1)}" y="${gy + 18}" fill="#ffe9c4" font-size="12">the ruler</text>
      <text x="${(x0 + tx) / 2}" y="${gy + 40}" fill="#97a2b8" font-size="12" text-anchor="middle">${D} m of open courtyard</text>
      <rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" rx="10" fill="#0d1322" stroke="#1e2740"/><text x="${vx + 12}" y="${vy + 20}" fill="#97a2b8" font-size="12" font-weight="600" letter-spacing="1">WHAT YOU SEE</text>
      <clipPath id="iClip"><rect x="${vx}" y="${vy + 26}" width="${vw}" height="${vh - 26}" rx="10"/></clipPath><g clip-path="url(#iClip)">
      <rect x="${vx}" y="${yDeg(aFoot).toFixed(1)}" width="${vw}" height="80" fill="#d9d4c7" opacity="0.5"/>
      <rect x="${vx + 34}" y="${yDeg(Math.atan2(H + B * 0.62 - eye, D)).toFixed(1)}" width="${vw - 68}" height="${(deg(Math.atan2(H + B * 0.62 - eye, D) - aFoot) * kd).toFixed(1)}" fill="#a23b2e"/>
      <path d="M${vx + 18} ${yDeg(Math.atan2(H + B * 0.62 - eye, D)).toFixed(1)} Q${vx + vw / 2} ${(yDeg(aTop) - (yDeg(Math.atan2(H + B * 0.62 - eye, D)) - yDeg(aTop)) * 0.3).toFixed(1)} ${vx + vw - 18} ${yDeg(Math.atan2(H + B * 0.62 - eye, D)).toFixed(1)} Z" fill="#d2a23c"/>
      <rect x="${(vx + vw / 2 - Math.max(0.8, ruler * kd * 0.14)).toFixed(1)}" y="${yDeg(aHead).toFixed(1)}" width="${Math.max(1.6, ruler * kd * 0.28).toFixed(1)}" height="${Math.max(1.6, ruler * kd).toFixed(1)}" fill="#ffe9c4"/>
      <circle cx="${vx + vw - 34}" cy="${vy + 62}" r="${(0.26 * kd).toFixed(1)}" fill="#f4f1e6"/></g><text x="${vx + vw - 34}" y="${vy + 62 + 0.26 * kd + 14}" fill="#97a2b8" font-size="10.5" text-anchor="middle">full moon, 0.5°</text>
      <text x="${vx + 12}" y="${vy + vh + 22}" fill="#97a2b8" font-size="12">the ruler: ${ruler.toFixed(2)}° · the hall: ${hall.toFixed(1)}°</text>`;
    /* the same picture twice, cut at x = 625: side by side they read as one picture; on a phone the two halves stack, so the labels stay legible */
    $('#iAppSvg').innerHTML = `<svg viewBox="0 0 625 ${Hh}" role="img" aria-label="Side view of a courtyard, a terrace and a hall with a ruler on it, and the same scene as the eye sees it">${pic}</svg><svg viewBox="625 0 ${W - 625} ${Hh}" aria-hidden="true">${pic.replace(/iClip/g, 'iClip2')}</svg>`;
  }
  function initPower(){
    const P = A.power;
    $('#iIntro').innerHTML = P.intro.map(p => `<p>${A.rich(p)}</p>`).join(''); $('#iShape').innerHTML = P.shape.map(p => `<p>${A.rich(p)}</p>`).join('');
    $('#iCases').innerHTML = P.cases.map(c => `<div class="card"><h3>${esc(c.name)}</h3><p>${A.rich(c.text)}</p></div>`).join('');
    $('#iLevers').innerHTML = `<table class="t i-lev"><thead><tr><th></th>${P.machines.map(m => `<th>${esc(m.name)}</th>`).join('')}</tr></thead><tbody>${P.levers.map((l, i) => `<tr><th>${esc(l)}</th>${P.machines.map(m => `<td>${A.meter(m.v[i])}</td>`).join('')}</tr>`).join('')}<tr><th>Note</th>${P.machines.map(m => `<td>${A.rich(m.note)}</td>`).join('')}</tr></tbody></table>`;
    $('#iDiffer').innerHTML = P.differ.map(([t, x]) => `<dt>${esc(t)}</dt><dd>${A.rich(x)}</dd>`).join('');
    $('#iDebates').innerHTML = P.debates.map(([t, x]) => `<dt>${esc(t)}</dt><dd>${A.rich(x)}</dd>`).join('');
    $$('#iPower img[data-m]').forEach(im => { im.src = A.media(im.dataset.m); });
    ['iD', 'iH', 'iB'].forEach(id => $('#' + id).addEventListener('input', approach)); approach();
  }
  /* ---- theories ---- */
  const BRAIN = [
    ['{vanelk2019}', 'fMRI', '32', 'Awe videos, watched passively or while counting', 'Less default mode network activity during awe videos', 'Single study; not repeated'],
    ['{takano2022}', 'fMRI', '', 'Pleasant and threatening awe videos', 'Both lowered activity in the left middle temporal gyrus', 'A different region from the study above'],
    ['{guan2019}', 'Brain structure', '62', 'Trait awe from ratings of pictures', 'Pleasant awe: more gray matter in the precuneus. Fearful awe: less in the insula', 'Small for a whole-brain correlation'],
    ['{hu2017}', 'EEG', '20', 'Film clips', 'Awe could not be told apart from gratitude, hope, inspiration and pride', 'Central alpha and beta rhythms'],
    ['{reinermanjones2013}', 'EEG and others', '', 'A simulated space station with a view of Earth', 'Differences in theta and beta rhythms in people who reported awe', 'Groups were defined afterwards'],
    ['{vanlimptbroers2024}', 'EEG in VR', '', 'A virtual space flight', 'Lower beta and gamma power at the key moments', 'No matched control scene'],
    ['{yi2024}', 'EEG in VR', '43', '360-degree awe clips with moment-by-moment ratings', 'Mixed-feeling moments could be separated in each person’s EEG, and predicted awe', 'A preprint; a flexible method'],
    ['{vessel2012}', 'fMRI (neighbor)', '16', 'Paintings rated for how moving they are', 'Default mode regions were suppressed for most paintings and returned to their resting level only for the most moving ones', 'A different pattern from the awe study'],
    ['{lebedev2015}', 'fMRI (neighbor)', '15', 'Psilocybin against placebo', 'Loss of the sense of self went with changes in the salience network and the temporal lobe', 'A drug state'],
    ['{urgesi2010}', 'Brain lesions (neighbor)', '88', 'A trait questionnaire before and after surgery', 'Damage to the lower back part of the parietal lobe raised self-transcendence', 'A trait in patients, not awe']
  ];
  const MEAS = [
    ['Trait questionnaires', 'How often a person says they feel awe', 'Whether they do; overlaps with openness and good mood'],
    ['State scales {yaden2019}', 'The person’s label for what they just felt', 'People can guess the hypothesis after a mountain video; the items contain the theory, so the theory cannot fail'],
    ['Drawings of the self {bai2017}', 'A judgment of self-size without words', 'Still a self-report; may reflect the visual scale of the scene'],
    ['Reported chills {schurtz2012}', 'A felt sensation', 'Felt and filmed goosebumps matched in only 31.8 percent of cases {mcphetres2024}; shared with being moved'],
    ['Goosebumps on camera {mcphetres2021}', 'A real event in the skin', 'Rare in the laboratory; not raised by standard awe videos'],
    ['The face {campos2013}', 'A recognizable way to show awe', 'Mostly produced on request; overlaps with fear and surprise'],
    ['Words in stories {darbor2016}', 'How people tell awe: more words of perception', 'Told afterwards; “awe” and “wonder” are used loosely'],
    ['Diaries {bai2021}', 'How often, where and with what other feelings', 'People decide what counts as awe; culture changes the word'],
    ['Heart measures {stamkou2023}', 'The balance of the body’s nervous systems', 'The response differed by culture {stellar2024}; not specific to awe'],
    ['Sweat and pupil {takano2023}', 'Moment-to-moment arousal and attention', 'Averages hide the signal; brightness of the video moves the pupil'],
    ['EEG {hu2017}', 'Fast changes in activity at the scalp', 'No rhythm agreed across studies; headsets add movement artifacts'],
    ['Brain scans {vanelk2019}', 'Activity or anatomy linked to awe ratings', 'A scanner tube limits vastness; small samples; one region does many jobs']
  ];
  function initTheory(){
    $('#iAcc').innerHTML = A.accounts.map((a, i) => `<details class="fold i-a"${i === 0 ? ' open' : ''}><summary><span class="fold-t">${esc(a.name)}</span><span class="fold-d">${esc(a.core)}</span></summary><div class="fold-b"><dl class="i-dl"><dt>It predicts</dt><dd>${A.rich(a.predicts)}</dd><dt>Best evidence</dt><dd>${A.bare(a.best)}</dd><dt>Weakest point</dt><dd>${A.rich(a.weak)}</dd><dt>What would count against it</dt><dd>${A.rich(a.against)}</dd></dl></div></details>`).join('');
    A.claimCheck($('#iCheck'), A.claims.theory);
    $('#iBrainT').innerHTML = table(['Study', 'Method', 'People', 'How awe was produced', 'Main result', 'Caution'], BRAIN.map(r => [r[0].replace(/[{}]/g, m => m), r[1], r[2] || 'not confirmed', r[3], r[4], r[5]]));
    $('#iMeasT').innerHTML = table(['Measure', 'What it captures', 'What it misses'], MEAS);
  }
  const show = A.viewer('ideas', { history: { el: '#iHistory', init: history }, lenses: { el: '#iLenses', init: initLenses }, power: { el: '#iPower', init: initPower }, theory: { el: '#iTheory', init: initTheory } });
  A.onTab('ideas', null, show);
  A.ideasApi = { setScene: (s, d) => { scene = s; if (d) disc = d; lenses(); }, approach, state: () => ({ scene, disc }) };
})();
