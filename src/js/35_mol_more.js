/* Molecules, the graduate layer: what drug and PET studies in people show, molecule by molecule; a claim check; and four
   designs for a molecular study of awe that the search for this course did not find. Also the gallery of eight sources of awe (What awe is). */
(function(){
  'use strict';
  const A = window.AWE, { $, esc } = A;
  const HUMAN = [
    ['Dopamine', 'Pleasure from music and chills {salimpoor2011,ferreri2019}; novelty and curiosity {bunzeck2006,gruber2014}', 'PET; one drug to raise it, one to lower it; brain imaging', 2, 'That awe releases dopamine. The search for this course found no study that paired an awe stimulus with a dopamine tracer or drug.'],
    ['The brain’s opioids', 'Music {goldstein1980,mallik2017,laeng2021,masherrero2023,putkinen2025}; laughing together {manninen2017}; running {boecker2008,siebers2021}', 'Blocking drugs; PET', 2, 'That chills “are endorphins”. Blocking left rated pleasure unchanged in two of three music studies.'],
    ['Serotonin 2A receptor', 'Psychedelic and mystical-type states {griffiths2006,griffiths2011,vollenweider1998,madsen2019,carhartharris2016}', 'Drug; blocking the drug; a scan showing how many receptors the drug sits on', 3, 'That awe from a scene uses this receptor. Awe was not measured on its own in the key studies.'],
    ['Glutamate NMDA receptor', 'Scores on the Awe Experience Scale, which runs from 30 to 210, after ketamine: 104.6 against 46.2 after salt water {aepfelbacher2024}', 'A randomized trial with salt water as control', 2, 'Which step after the receptor produces the reports. Patients only; they can tell drug from salt water.'],
    ['Oxytocin', 'Spirituality after a nasal spray {vancappellen2016}; blood levels during moral elevation {parkitny2022}', 'Nasal spray; blood', 1, 'Awe was one item of four and never analyzed alone. Such studies had too few people to find a real effect {walum2016}.'],
    ['Norepinephrine', 'Surprise and the pupil {preuschoff2011,joshi2016}; emotional memory {cahill1994}', 'Pupil size; a beta blocker', 1, 'The pupil is not a specific norepinephrine signal. The search for this course found no beta-blocker study that used an awe stimulus.'],
    ['Serotonin 1A receptor', 'A first study linked this receptor to a spirituality score {borg2003}. A larger study did not find it {griffioen2018}.', 'PET against a questionnaire', 0, 'Nothing can be concluded. The finding did not repeat.'],
    ['Endocannabinoids', 'Euphoria after running {siebers2021}; mice {fuss2015}', 'Blood; opioid blockade', 2, 'The search for this course found no human study of euphoria that blocked cannabinoid receptors.'],
    ['Cortisol', 'After white-water rafting {anderson2018b}', 'Hormone level in the field', 1, 'A null result: cortisol went with fear sounds, not awe sounds.'],
    ['Interleukin-6', 'People who feel awe often {stellar2015}', 'A correlation', 1, 'The direction of cause. No repeat found.']
  ];
  const OTHER = [   // not molecules, but relevant: shown as a second small table under the first
    ['Genes', 'Proneness to chills {bignardi2022}', 'A twin study', 2, 'Which gene or transmitter. The search for this course found no twin or genome-wide study of awe.'],
    ['Anterior insula (a place in the brain)', 'Ecstatic seizures {picard2009,bartolomei2019}', 'Seizure cases; electrical stimulation', 2, 'The chemistry. An ecstatic aura is also not the same as awe.']
  ];
  const HEADS = ['What was studied in people (a related feeling, not awe itself)', 'Kind of study', 'How strong, 0 to 3', 'What it does not show'];
  const human = (first, rows) => `<table class="t"><thead><tr>${[first].concat(HEADS).map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><th>${esc(r[0])}</th><td>${A.rich(r[1])}</td><td>${esc(r[2])}</td><td>${A.meter(r[3])}<span class="m-lv">${r[3]}</span></td><td>${A.rich(r[4])}</td></tr>`).join('')}</tbody></table>`;
  const DESIGNS = [
    ['Block the opioids, in virtual reality', 'The cheapest causal test', 'Naltrexone against placebo, double-blind, each person tested twice a week apart. Vast and neutral scenes in a headset. Outcomes: an awe scale, pupil, sweat, a chill button, and a camera for real goosebumps {laeng2021,mcphetres2021}.', 'The music studies predict no change in ratings, only in the body. It needs 60 to 100 people and a registered plan, so that “no effect” means something.'],
    ['PET during sustained awe', 'The direct look', 'A tracer for opioid receptors or for dopamine receptors, as in the music studies {putkinen2025,salimpoor2011}. A personal sequence of awe films, changed every few minutes; a second scan with neutral films.', 'Time: awe is brief and fades with repetition, but the scan needs it for most of 50 minutes with the head still.'],
    ['Push dopamine both ways', 'Borrowed from music research', 'Three sessions: a drug that raises dopamine, a drug that blocks it, and a placebo, as was done for music pleasure {ferreri2019}. Outcomes: the awe scale, how long people choose to keep looking, and memory for the scenes a day later.', 'Dopamine blockers also block serotonin receptors and sedate. And awe may not be a reward state at all.'],
    ['Add one questionnaire', 'The cheapest step of all', 'Ask a drug trial that is already running to add the Awe Experience Scale, as one ketamine trial did {aepfelbacher2024}. A psilocybin study with a blocking arm would show within a year whether drug-induced awe needs the serotonin 2A receptor.', 'It tests drug-induced awe, not the awe of a canyon.']
  ];
  const EIGHT = [['w_moral', 'Moral beauty', 'Other people’s courage, kindness and strength. The most common source in the stories.'], ['w_collective', 'Collective effervescence', 'Moving and feeling as one with many others: a stadium, a ritual, a march.'], ['w_nature', 'Nature', 'Mountains, storms, old trees, the night sky.'], ['w_music', 'Music', 'A choir, an orchestra, a single voice.'], ['w_design', 'Visual design', 'Buildings, paintings, patterns: made things of great skill or scale.'], ['w_spirit', 'Spirituality and religion', 'Prayer, pilgrimage, the sense of the sacred.'], ['w_life', 'Life and death', 'A birth, a death, the turning of generations.'], ['w_idea', 'Big ideas', 'An epiphany: the moment a large idea falls into place.']];
  function mol(){
    if (mol.done) return; mol.done = true;
    $('#mHuman').innerHTML = human('Molecule or system', HUMAN); if ($('#mHuman2')) $('#mHuman2').innerHTML = human('Not a molecule', OTHER);
    A.claimCheck($('#mCheck'), A.claims.mol);
    $('#mDesigns').innerHTML = DESIGNS.map(d => `<div class="card"><p class="eyebrow">${esc(d[1])}</p><h3>${esc(d[0])}</h3><p>${A.rich(d[2])}</p><p><b>Biggest obstacle:</b> ${esc(d[3])}</p></div>`).join('');
  }
  function eight(){
    if (eight.done || !$('#oEight')) return; eight.done = true;
    $('#oEight').innerHTML = EIGHT.map(([m, t, x]) => `<figure class="o-e"><img src="${A.media(m + '_s')}" alt="" loading="lazy"><figcaption><b>${esc(t)}</b><span>${esc(x)}</span></figcaption></figure>`).join('');
  }
  window.addEventListener('awe:tab', e => { try { if (e.detail === 'mol') mol(); if (e.detail === 'awe') eight(); } catch (x){ A.fail('more ' + e.detail, x); } });
})();
