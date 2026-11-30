/* Course: the semester week by week, the project studio, and the list of outside works to watch and listen to. */
(function(){
  'use strict';
  const A = window.AWE, { $, $$, esc } = A;
  /* ---- semester ---- */
  let wk = A.store.get('week', 1), done = A.store.get('weeksDone', {});
  function week(){
    const W = A.weeks.find(w => w.n === wk) || A.weeks[0], sc = W.open && A.feel.get(W.open);
    let last = '';
    $('#cWeeks').innerHTML = A.weeks.map(w => { const head = w.part !== last ? `<p class="c-part">${esc(w.part)}</p>` : ''; last = w.part; return head + `<button type="button" class="c-wk" data-wk="${w.n}" aria-current="${w.n === wk}"><span class="c-n">${done[w.n] ? '✓' : w.n}</span><span>${esc(w.title)}</span></button>`; }).join('');
    const labs = ((A.weekLab || {})[W.n] || []).filter(k => (A.labData || {})[k]), sum = (A.weekSum || {})[W.n], M = (id, body) => { const m = (A.moves || []).find(x => x.id === id) || { name: id, mins: '', c: 'var(--rule)' }; return `<div class="c-move" style="--c:${m.c}"><h4><b>${esc(m.name)}</b><span>${esc(m.mins)}</span></h4><div>${body}</div></div>`; };
    $('#cWeek').innerHTML = `<p class="eyebrow">Week ${W.n} · ${esc(W.part)}</p><h3 class="c-title">${esc(W.title)}</h3><p class="c-q">${esc(W.q)}</p>
      ${W.before ? `<p class="c-before"><b>Before class.</b> ${esc(W.before.replace(/^Before class:\s*/, ''))}</p>` : ''}
      <div class="c-moves">
      ${M('feel', sc ? `<p><button type="button" class="btn primary" data-go="feel-${sc.id}">▶ ${esc(sc.name)}</button> <span class="note">about ${sc.mins} minutes. Lights down, no commentary, then one silent minute and a private rating.</span></p>` : '<p class="note">No new scene this week. Open with the best doubt from last week, or replay a scene and rate it again.</p>')}
      ${M('analyze', `<div class="c-btns">${W.see.map(([go, t]) => `<button type="button" class="btn sm" data-go="${go}">${esc(t)} ▸</button>`).join('')}</div><ul>${W.discuss.map(d => `<li>${esc(d)}</li>`).join('')}</ul>`)}
      ${M('test', `${labs.length ? `<div class="c-btns">${labs.map(k => `<button type="button" class="btn sm primary" data-go="lab-${esc(k)}">Lab: ${esc(A.labData[k].title)} ▸</button>`).join('')}</div>` : ''}<p>${esc(W.do)}</p>`)}
      ${M('sum', `${sum ? `<p class="c-exit">${esc(sum)}</p>` : ''}<p class="note">One sentence and one doubt from each student. <button type="button" class="cite" data-go="course-class">Classroom activities</button></p>`)}
      </div>
      ${W.read.length ? `<details class="fold c-deep"><summary><span class="fold-t">Go deeper: the primary sources</span><span class="fold-d">${W.read.length} ${W.read.length === 1 ? 'reading' : 'readings'}, each with one guiding question. Read after class, not before.</span></summary><div class="fold-b"><ul class="c-read">${W.read.map(([id, q]) => `<li>${A.cite(id) || esc(id)}<span>${esc(q)}</span></li>`).join('')}</ul></div></details>` : ''}
      <p class="c-proj"><b>Project.</b> ${esc(W.due)}</p>
      ${W.tn ? `<div class="tn"><b>Teaching note</b>${esc(W.tn)}</div>` : ''}
      <p class="c-foot"><label class="toggle"><input type="checkbox" id="cDone" ${done[W.n] ? 'checked' : ''}> Done</label><span><button type="button" class="btn sm" data-wk="${Math.max(1, wk - 1)}" ${wk === 1 ? 'disabled' : ''}>◀ Week ${Math.max(1, wk - 1)}</button> <button type="button" class="btn sm" data-wk="${Math.min(A.weeks.length, wk + 1)}" ${wk === A.weeks.length ? 'disabled' : ''}>Week ${Math.min(A.weeks.length, wk + 1)} ▶</button></span></p>`;
  }
  function initMap(){
    week();
    $('#cMap').addEventListener('click', e => { const b = e.target.closest('[data-wk]'); if (b && !b.disabled){ wk = +b.dataset.wk; A.store.set('week', wk); week(); if (window.innerWidth < 900) $('#cWeek').scrollIntoView({ block: 'start' }); } });
    $('#cMap').addEventListener('change', e => { if (e.target.id === 'cDone'){ done[wk] = e.target.checked; A.store.set('weeksDone', done); week(); } });
    $('#cGoals').innerHTML = A.courseGoals.map(g => `<li>${esc(g)}</li>`).join('');
    $('#cCover').innerHTML = A.table(['The course description asks for', 'Where it is taught', 'With'], [
      ['“Have you experienced awe? Is it pleasure, wonder, fear, amazement, amusement?”', 'Weeks 1, 3, 5, 6, 7', 'Experience, Face and body, Molecules'],
      ['“Historical context for the academic study of awe”', 'Weeks 2 and 11', 'History, Many lenses, Religion and sovereignty'],
      ['“A multidisciplinary approach”', 'Every week; weeks 2, 8, 9, 11 most', 'Many lenses: twelve disciplines on five scenes'],
      ['“A primarily neuroscientific examination”', 'Weeks 4 to 7 and 10', 'Brain, Molecules, Theories'],
      ['“Explore primary literature and critically appraise”', 'Every week: two to four papers with guiding questions', 'Library: about 260 sources with design, finding and limits'],
      ['“Review and propose projects”', 'A milestone every week from week 2', 'Project studio'],
      ['“Therapeutic effects, prosocial behavior, flourishing and thriving”', 'Weeks 10, 12, 13', 'What awe does, Health and therapy, Ethics']
    ]);
  }
  /* ---- project studio ---- */
  let draft = A.store.get('proposal', {}), area = '';
  const text = () => A.proposal.map(([k, label]) => label.toUpperCase() + '\n' + (draft[k] || '').trim()).join('\n\n');
  function ideas(){
    const areas = [...new Set(A.ideas.map(i => i[0]))];
    $('#cAreas').innerHTML = `<button type="button" class="chip" data-area="" aria-pressed="${area === ''}">All</button>` + areas.map(a => `<button type="button" class="chip" data-area="${esc(a)}" aria-pressed="${a === area}">${esc(a)}</button>`).join('');
    $('#cIdeas').innerHTML = A.ideas.map((x, i) => ({ x, i })).filter(o => !area || o.x[0] === area).map(({ x, i }) => `<div class="c-idea"><p class="eyebrow">${esc(x[0])}</p><h4>${esc(x[1])}</h4><p>${esc(x[2])}</p><p class="note">Main threat: ${esc(x[3])}</p><button type="button" class="btn sm" data-idea="${i}">Start from this</button></div>`).join('');
  }
  function initProjects(){
    $('#cForm').innerHTML = A.proposal.map(([k, label, hint, rows]) => `<label class="c-f"><span>${esc(label)}</span><textarea rows="${rows}" data-f="${k}" placeholder="${esc(hint)}">${esc(draft[k] || '')}</textarea></label>`).join('') + `<p class="c-foot"><span class="note" id="cSaved">Saved in this browser as you type.</span><span><button type="button" class="btn sm" id="cCopy">Copy as text</button> <button type="button" class="btn sm" id="cClear">Clear</button></span></p>`;
    ideas();
    $('#cForm').addEventListener('input', e => { const k = e.target.dataset.f; if (k){ draft[k] = e.target.value; A.store.set('proposal', draft); } });
    $('#cForm').addEventListener('click', e => {
      if (e.target.closest('#cCopy')){ const b = e.target.closest('#cCopy'), ok = () => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy as text'; }, 1600); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text()).then(ok, () => { b.textContent = 'Select and copy by hand'; }); else b.textContent = 'Select and copy by hand'; }
      if (e.target.closest('#cClear')){ draft = {}; A.store.set('proposal', draft); $$('#cForm [data-f]').forEach(t => { t.value = ''; }); }
    });
    $('#cProjects').addEventListener('click', e => {
      const a = e.target.closest('[data-area]'); if (a){ area = a.dataset.area; ideas(); return; }
      const b = e.target.closest('[data-idea]'); if (b){ const x = A.ideas[+b.dataset.idea]; draft.title = x[1].replace(/\?$/, ''); draft.q = x[1]; draft.design = x[2]; draft.threat = x[3]; A.store.set('proposal', draft); $$('#cForm [data-f]').forEach(t => { t.value = draft[t.dataset.f] || ''; }); $('#cForm').scrollIntoView({ block: 'start', behavior: A.reduced ? 'auto' : 'smooth' }); }
    });
  }
  A.courseApi = { text, setWeek: n => { wk = n; week(); } };
  const show = A.viewer('course', { map: { el: '#cMap', init: initMap }, class: { el: '#cClass', init: () => A.classroom && A.classroom.init() }, out: { el: '#cOut', init: () => A.classroom && A.classroom.outInit() }, topics: { el: '#cTopicsPane', init: () => A.depth && A.depth.tpInit() }, projects: { el: '#cProjects', init: initProjects } });
  A.onTab('course', null, show);

  /* ---- watch and listen: official pages only; nothing is copied ---- */
  const WATCH = [
    ['The Earth', 'Earthrise', 'NASA photograph, Apollo 8, 1968: the Earth above the Moon’s horizon.', 'A reversal of scale: home is small and colored above a dead gray foreground.', 'https://www.nasa.gov/image-article/apollo-8-earthrise/', 'NASA; free to use with credit.'],
    ['The Earth', 'Pale Blue Dot', 'The Earth as a point of light, photographed by Voyager 1 in 1990 from about 6 billion kilometers.', 'Home is less than one pixel, in near darkness.', 'https://science.nasa.gov/resource/voyager-1s-pale-blue-dot/', 'NASA/JPL-Caltech. Carl Sagan’s text is a separate, copyrighted work.'],
    ['The Earth', 'Overview', 'Short film (19 minutes, 2012) in which astronauts describe seeing the Earth whole.', 'Testimony over footage from orbit; slow pace.', 'https://vimeo.com/55073825', '© Planetary Collective. Stream only.'],
    ['The Earth', 'NASA’s Eyes', 'Free 3D apps in the browser, built on real mission data.', 'Real positions in real time; you fly.', 'https://science.nasa.gov/eyes/', 'NASA.'],
    ['Scale', 'Powers of Ten', 'Film by Charles and Ray Eames, 1977: nine minutes from a picnic to the edge of the universe and back into a hand.', 'Starts at human scale; one steady zoom; calm narration.', 'https://www.youtube.com/watch?v=0fKBhvDjuy0', '© Eames Office. Show the official upload; do not copy.'],
    ['Scale', 'The Scale of the Universe 2', 'Interactive zoom from the smallest to the largest known things, by Cary Huang.', 'You drive the zoom; familiar objects are the rulers.', 'https://htwins.net/scale2/', 'Link only.'],
    ['Scale', 'If the Moon Were Only 1 Pixel', 'A true-scale map of the solar system that you scroll through, by Josh Worth.', 'Emptiness is the content; your own scrolling carries the scale.', 'https://joshworth.com/dev/pixelspace/pixelspace_solarsystem.html', 'Link only.'],
    ['Scale', '100,000 Stars', 'A 3D map of the stars near the Sun that runs in the browser.', 'A continuous zoom from the Sun to the galaxy.', 'https://stars.chromeexperiments.com/', 'Link only.'],
    ['Deep sky', 'Hubble Ultra Deep Field', 'One long exposure of a patch of dark sky, showing nearly 10,000 galaxies.', 'Every smudge is a galaxy.', 'https://esahubble.org/images/heic0611b/', 'ESA/Hubble, CC BY 4.0: credit NASA, ESA, S. Beckwith (STScI) and the HUDF Team.'],
    ['Deep sky', 'Webb’s First Deep Field', 'The first released image from the James Webb Space Telescope, 2022.', 'Depth, with light bent by gravity into arcs.', 'https://science.nasa.gov/asset/webb/webbs-first-deep-field-nircam-image', 'Credit NASA, ESA, CSA, STScI.'],
    ['Film and art', 'Koyaanisqatsi', 'Feature film by Godfrey Reggio, 1982, music by Philip Glass. No words.', 'Time-lapse and slow motion set to repeating music.', 'https://philipglass.com/films/koyaanisqatsi/', 'Commercial film: show licensed clips only.'],
    ['Film and art', 'Our Planet', 'Nature documentary series (Netflix, WWF, Silverback Films).', 'Aerial and long-lens photography, slow reveals. Clips like these are the standard awe stimulus in laboratories.', 'https://www.ourplanet.com/en/', 'Commercial: short clips under your institution’s license.'],
    ['Film and art', 'The weather project', 'Olafur Eliasson’s indoor sun at Tate Modern, 2003: lamps of one color, a mirrored ceiling, and haze.', 'The mirror doubles the hall; one color of light removes all others; haze makes the air visible.', 'https://olafureliasson.net/artwork/the-weather-project-2003/', 'Photographs belong to their photographers.'],
    ['Film and art', 'Roden Crater', 'James Turrell’s reshaping of a volcanic cone in Arizona into chambers for watching the sky.', 'A framed opening to the sky; very slow change of natural light.', 'https://rodencrater.com/', '© James Turrell.'],
    ['Practice', 'Awe walk', 'Instructions for a 15-minute weekly walk, from the Greater Good Science Center, Berkeley.', 'Short and concrete. The practice tested in the trial with older adults.', 'https://ggia.berkeley.edu/practice/awe_walk', '© Greater Good Science Center.'],
    ['Practice', 'Awe video', 'A four to five minute video practice from the same center.', 'Watch full screen, then write.', 'https://ggia.berkeley.edu/practice/awe_video', '© Greater Good Science Center.'],
    ['Practice', 'Awe, by Dacher Keltner', 'A book for general readers by the leading researcher (2023).', 'A wide range of sources of awe beyond nature.', 'https://www.penguinrandomhouse.com/books/622175/awe-by-dacher-keltner/', 'Copyrighted book.'],
    ['For research', 'ChillsDB', 'A tested set of videos that give people chills: 204 found, the best 50 tested on more than 600 people.', 'Ready-made stimuli to compare with your own.', 'https://doi.org/10.1038/s41597-023-02064-8', 'The article is CC BY; the videos belong to others.'],
    ['For research', 'Scenic-Or-Not', 'Crowd ratings of the beauty of one photograph for every square kilometer of Great Britain.', 'The data behind the “geography of beauty” studies.', 'https://scenicornot.datasciencelab.co.uk/', 'See the site for terms.'],
    ['For research', 'Google Earth VR', 'Free app for flying over the whole planet in a headset.', 'Self-directed flight over real terrain; the stimulus in two awe studies.', 'https://store.steampowered.com/app/348250/Google_Earth_VR/', 'Free; Google terms apply.']
  ];
  const OPEN = [
    ['NASA images, video and sound', 'Generally not copyrighted in the United States. Credit NASA; no logo, no implied endorsement.', 'https://www.nasa.gov/nasa-brand-center/images-and-media/'],
    ['NASA Deep Star Maps', 'All-sky star maps made to be used as sky textures. Credit NASA/Goddard Space Flight Center Scientific Visualization Studio.', 'https://svs.gsfc.nasa.gov/4851'],
    ['ESA/Hubble and ESO', 'CC BY 4.0: free to use with the full credit shown.', 'https://esahubble.org/copyright/'],
    ['Wikimedia Commons', 'Each file has its own license on its page: public domain, CC BY or CC BY-SA.', 'https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia'],
    ['US National Park Service, Yellowstone Sound Library', 'Public domain: wolves, elk, geysers, thunder, bird chorus.', 'https://www.nps.gov/yell/learn/photosmultimedia/soundlibrary.htm'],
    ['Freesound', 'Field recordings, each marked CC0, CC BY or CC BY-NC.', 'https://freesound.org/help/faq/'],
    ['Poly Haven', 'Sky panoramas and textures, CC0.', 'https://polyhaven.com/license'],
    ['Mutopia Project', 'Scores of older music, public domain or Creative Commons, with MIDI files that a browser synthesizer can play.', 'https://www.mutopiaproject.org/'],
    ['Natural Earth', 'Public-domain map data: the coastlines in the Scale scene.', 'https://www.naturalearthdata.com/about/terms-of-use/']
  ];
  let kind = '';
  function watch(){
    const kinds = [...new Set(WATCH.map(w => w[0]))];
    $('#wKinds').innerHTML = `<button type="button" class="chip" data-kind="" aria-pressed="${kind === ''}">All</button>` + kinds.map(k => `<button type="button" class="chip" data-kind="${esc(k)}" aria-pressed="${k === kind}">${esc(k)}</button>`).join('');
    $('#wCards').innerHTML = WATCH.filter(w => !kind || w[0] === kind).map(w => `<div class="card"><p class="eyebrow">${esc(w[0])}</p><h3>${esc(w[1])}</h3><p>${esc(w[2])}</p><p><b>Why it works:</b> ${esc(w[3])}</p><p class="note">${esc(w[5])}</p><p><a class="btn sm" href="${esc(w[4])}" target="_blank" rel="noopener">Open the official page ↗</a></p></div>`).join('');
  }
  A.onTab('watch', () => { watch(); $('#wKinds').addEventListener('click', e => { const b = e.target.closest('[data-kind]'); if (b){ kind = b.dataset.kind; watch(); } });
    $('#wOpen').innerHTML = `<table class="t"><thead><tr><th>Source</th><th>Terms</th><th>Policy page</th></tr></thead><tbody>${OPEN.map(o => `<tr><th>${esc(o[0])}</th><td>${esc(o[1])}</td><td><a href="${esc(o[2])}" target="_blank" rel="noopener">open ↗</a></td></tr>`).join('')}</tbody></table>`; });
})();
