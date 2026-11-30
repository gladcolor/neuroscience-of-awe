/* The Neuroscience of Awe: the six feelings side by side (shown in Molecules), other awe scenes (Around you, Seven other places),
   and the learning goals and self-check questions (What awe is). Text may hold citations as {id}. */
window.AWE = window.AWE || {};
window.AWE.compareRows = [['trigger', 'What sets it off'], ['regions', 'Main brain regions'], ['msg', 'Main messengers'], ['relay', 'Receptor and relay inside the cell'], ['speed', 'How fast'], ['body', 'What you can see in the body'], ['awe', 'Its part in awe'], ['ev', 'Start reading here']];
window.AWE.compare = {
  awe: { trigger: 'Something vast that does not fit your picture of the world.', regions: 'The default mode network quiets (medial prefrontal cortex, posterior cingulate, angular gyrus), and so does the middle temporal gyrus.',
    msg: 'No measurement in the brain was found. Candidates: norepinephrine, dopamine, opioid peptides.', relay: 'In the skin: α1 receptor → Gq → IP₃ → Ca²⁺ → the hair muscle contracts (goosebumps).',
    speed: 'Seconds to minutes. Most effects were measured within minutes; one trial followed people for eight weeks.', body: 'Wide eyes, an open mouth, stillness. People often report chills; cameras rarely see real goosebumps.', awe: 'The feeling itself: the other five are its neighbors.', ev: '{vanelk2019,takano2022,keltner2003}' },
  pleasure: { trigger: 'Something good for you: a taste, warmth, beauty.', regions: 'Hotspots in the nucleus accumbens and ventral pallidum; orbitofrontal cortex; insula.',
    msg: 'Opioid peptides and endocannabinoids (“liking”); dopamine (“wanting”).', relay: 'μ-opioid and CB1 receptors → Gi: cAMP falls, K⁺ channels open. D1 receptor → Gs: cAMP rises.',
    speed: 'Within seconds.', body: 'A relaxed face, a smile; with music, chills.', awe: 'The beauty in awe is enjoyed through this system.', ev: '{pecina2005,berridge2015,mallik2017}' },
  wonder: { trigger: 'Something new or unexplained.', regions: 'Hippocampus, the dopamine midbrain (VTA), nucleus accumbens, caudate, prefrontal cortex.',
    msg: 'Glutamate, and dopamine (shown in rodents; inferred in people from brain scans).', relay: 'NMDA receptor → Ca²⁺ → CaMKII strengthens the synapse. D1/D5 receptor → Gs → cAMP → PKA → CREB keeps it strong.',
    speed: 'Seconds to start; the memory change builds over hours.', body: 'Leaning in, a fixed gaze, raised brows.', awe: 'The lasting, exploring part of awe.', ev: '{gruber2014,bunzeck2006,lisman2011}' },
  fear: { trigger: 'A threat.', regions: 'Amygdala, hypothalamus, periaqueductal gray, locus coeruleus; the prefrontal cortex can calm it.',
    msg: 'Glutamate and norepinephrine in the brain; adrenaline and cortisol in the blood.', relay: 'AMPA and NMDA receptors → Ca²⁺ → CaMKII. β receptor → Gs → cAMP → PKA → CREB.',
    speed: 'Fractions of a second for the body’s response; cortisol peaks after tens of minutes.', body: 'A pounding heart, freezing, sweating, wide eyes.', awe: 'The dark side of awe: storms, cliffs, the sea. A minority of awe experiences.', ev: '{ledoux2000,johansen2011,feinstein2011}' },
  amaze: { trigger: 'An event your brain did not predict.', regions: 'Anterior cingulate cortex, locus coeruleus, temporoparietal junction, superior colliculus.',
    msg: 'Norepinephrine (and, in one theory, acetylcholine for expected uncertainty).', relay: 'α1 receptor → Gq → phospholipase C, and β receptor → Gs → cAMP: K⁺ channels close and, by one theory, gain rises. α2 receptor → Gi ends the burst.',
    speed: 'A fraction of a second; over within seconds.', body: 'Raised brows, a gasp, pupils that widen.', awe: 'The opening jolt of awe.', ev: '{astonjones2005,bouret2005,preuschoff2011}' },
  amuse: { trigger: 'An expectation broken in a harmless way.', regions: 'Temporoparietal junction and inferior frontal gyrus (getting the joke); nucleus accumbens (reward); periaqueductal gray and pons (the laugh).',
    msg: 'Opioid peptides after laughing together (measured with PET). Dopamine is inferred from activity in reward regions.', relay: 'D1 receptor → Gs: cAMP rises. μ-opioid receptor → Gi: cAMP falls.',
    speed: 'A second to “get it”; minutes of laughter.', body: 'A smile that reaches the eyes, laughter in bursts.', awe: 'Accommodation that succeeds at once. In awe it does not.', ev: '{mobbs2003,manninen2017,vrticka2013}' }
};

/* other awe scenes: what is vast, how it reaches you, what the brain does with it, and how to put a number on it */
window.AWE.scenes = [
  { name: 'The night sky', c: 'var(--c-awe)', vast: 'Thousands of stars, and the band of a galaxy about 100,000 light-years across. Nothing in view gives you a scale.',
    sense: 'Mostly rods. After about half an hour in the dark they are at their most sensitive, and a single rod can answer a single photon {baylor1979}. Faint stars are colorless and show best a little off-center, where the rods are; the brightest stars still reach the cones and show a tint.',
    brain: 'A space too large to walk is suddenly one view: geographical space turned into a vista {montello1993}.', measure: 'Faintest star you can see; sky brightness; number of stars above the horizon.', go: ['space-scale', 'Around you, Scale'] },
  { name: 'Tall trees', c: 'var(--c-amuse)', vast: 'Trunks 60 to 100 m tall. To see the tops you tilt your head back.',
    sense: 'The upper visual field, the neck muscles and the balance organs all report “up”.',
    brain: 'One minute of looking up at tall eucalyptus trees made people more helpful than looking up at a plain tall building, the comparison view {piff2015}. A virtual forest of tall trees raised awe as well {chirico2018}.', measure: 'Canopy height; the angle you look up; the share of sky you can still see.', go: ['space-church', 'Compare with a cathedral'] },
  { name: 'A mountain overlook', c: 'var(--c-amaze)', vast: 'A view of 100 km and a drop below your feet.',
    sense: 'Depth from haze, shrinking texture and the way near things slide past far ones as you move; a height signal from balance and posture.',
    brain: 'People agree on which scenes look vast: very open ones, or moderately open ones with rugged relief {klatzky2017}. A cliff edge adds a trace of fear {gordon2017}.', measure: 'Viewshed area, relief, distance to the horizon.', go: ['space-scale', 'Horizon calculator'] },
  { name: 'The sea', c: 'var(--c-wonder)', vast: 'A flat horizon about 5 km away in every direction, and waves that never repeat.',
    sense: 'Vision, the low sound of surf, wind and salt on the skin.',
    brain: 'A wide view with nowhere to hide: prospect without refuge {appleton1975}. Its extent and gentle motion hold attention without effort, which Kaplan calls fascination {kaplan1995}.', measure: 'Distance to the horizon; wave height and period.', go: ['space-scale', 'Horizon calculator'] },
  { name: 'A thunderstorm', c: 'var(--c-fear)', vast: 'Vast, powerful and dangerous: the threat-based kind of awe.',
    sense: 'A flash, then thunder about three seconds later for every kilometer of distance; the thunder is felt in the chest as well as heard.',
    brain: 'In threat-based awe the activity of the middle temporal gyrus and the amygdala rises and falls together more closely {takano2022}; the heart and skin respond more than in positive awe {gordon2017}.', measure: 'Distance from the delay between flash and thunder; loudness.', go: ['brain-fear', 'Brain, Fear'] },
  { name: 'Music in a great hall', c: 'var(--c-pleasure)', vast: 'Vast in sound and number: a hundred voices, and each note ringing on for seconds.',
    sense: 'Hearing; the lowest notes are also felt through the body.',
    brain: 'PET showed dopamine release in the caudate and the nucleus accumbens while people heard music that gives them chills {salimpoor2011}, and blood flow in reward regions rises with the chills {blood2001}.', measure: 'Reverberation time, loudness, number of voices.', go: ['mol-pleasure', 'Molecules, Pleasure'] },
  { name: 'The Earth from orbit', c: 'var(--c-awe)', vast: 'From 400 km up, about 3 percent of the planet is in view at once, with the black of space behind it.',
    sense: 'Vision alone, with no up or down from gravity.',
    brain: 'Astronauts describe awe and a lasting change of outlook, the overview effect {yaden2016}. A virtual Earth seen from space raised awe in the lab {chirico2018}.', measure: 'Eye height, horizon distance, share of the Earth’s surface in view.', go: ['space-scale', 'Horizon calculator'] }
];

window.AWE.goals = [
  'Define awe by its two ingredients, and tell it apart from pleasure, wonder, fear, amazement and amusement.',
  'Name the main brain regions each of the six feelings engages, and say what happens during awe to the default mode network, the set of regions that is busy when you think about yourself.',
  'Follow one synapse for each feeling: the transmitter, the receptor, the G protein or ion, and the result.',
  'Trace a scene from light or sound to feeling, and put numbers on vastness: horizon distance, isovist area, reverberation time.',
  'Judge a study by its design, its sample and its limits, and say which claims about awe are measured and which are inferred.'
];
/* self-check: q = question, o = options, a = index of the right one, why = feedback, go = where to look */
window.AWE.quiz = [
  { q: 'Which two ingredients define awe in the account of Keltner and Haidt?', o: ['Vastness and a need for accommodation', 'Pleasure and surprise', 'Fear and beauty', 'Novelty and reward'], a: 0, why: 'Something vast that does not fit your current picture of the world {keltner2003}.', go: ['awe', 'What awe is'] },
  { q: 'In the one imaging study so far (32 people), volunteers watched awe videos in a scanner. Activity in the default mode network (the regions that are busy when you think about yourself)…', o: ['rose', 'did not change', 'fell', 'was not measured'], a: 2, why: 'It was lower than during positive and neutral videos {vanelk2019}. One reading is that attention turns outward and the self takes up less room. The result has not been repeated. Being moved by a painting showed the opposite pattern: the network was quieter for most paintings and came back to its resting level for the most moving ones {vessel2012}.', go: ['brain-awe', 'Brain, Awe'] },
  { q: 'In the “liking” hotspot of the nucleus accumbens, which signals raise “liking”?', o: ['Dopamine on D1 receptors', 'Opioid and endocannabinoid signals', 'Glutamate on NMDA receptors', 'Cortisol'], a: 1, why: 'Opioid and endocannabinoid signals raise “liking”; dopamine drives “wanting” {pecina2005,mahler2007,berridge2015}.', go: ['mol-pleasure', 'Molecules, Pleasure'] },
  { q: 'According to the leading model, built mostly on rodent experiments, how could curiosity help memory?', o: ['Dopamine opens AMPA channels directly', 'Dopamine blocks NMDA receptors', 'Dopamine lowers calcium in the spine', 'Dopamine acts on D1/D5 receptors, raising cAMP, so the stronger synapse is kept'], a: 3, why: 'Through Gs, cAMP, PKA and CREB, new proteins make the strengthening last {lisman2011,gruber2014}.', go: ['mol-wonder', 'Molecules, Wonder'] },
  { q: 'A burst of the locus coeruleus releases which transmitter across the cortex?', o: ['Norepinephrine', 'Dopamine', 'Serotonin', 'GABA'], a: 0, why: 'Norepinephrine. By one theory it raises the gain of cortical neurons {astonjones2005}; the pupil also widens after a surprise {preuschoff2011}.', go: ['mol-amaze', 'Molecules, Amazement'] },
  { q: 'One strong frightening experience can rewire a synapse in the lateral amygdala. Which receptor lets in the calcium that starts it?', o: ['The AMPA receptor', 'The β-adrenergic receptor', 'The NMDA receptor', 'The μ-opioid receptor'], a: 2, why: 'NMDA receptors open when the neuron is already excited and let calcium in; calcium switches on CaMKII {johansen2011}.', go: ['mol-fear', 'Molecules, Fear'] },
  { q: 'After 30 minutes of laughing with friends, a PET scan showed the release of…', o: ['cortisol', 'the brain’s own opioids', 'melatonin', 'glutamate'], a: 1, why: 'Opioid release in the thalamus, caudate and insula {manninen2017}.', go: ['mol-amuse', 'Molecules, Amusement'] },
  { q: 'With the sun on the horizon, its light crosses about how much air, compared with the sun overhead?', o: ['The same amount', 'Twice as much', 'About 38 times as much', 'A thousand times as much'], a: 2, why: 'About 38 times. Most of the blue is scattered out on the way, so the sun looks red.', go: ['space-sun', 'Around you, Sunrise'] },
  { q: 'From an eye height of 300 m, how far away is the horizon?', o: ['About 6 km', 'About 300 km', 'About 2,300 km', 'About 62 km'], a: 3, why: 'Distance = √(2Rh + h²), with R = 6,371 km and h = 0.3 km (both in kilometers): about 62 km. From the space station at 400 km it is about 2,300 km.', go: ['space-scale', 'Around you, Scale'] },
  { q: 'When students rated 60 photos of building interiors, awe was predicted by…', o: ['ceiling height alone', 'immensity, adornment and a sense of sanctity', 'curved walls only', 'the area of the windows'], a: 1, why: 'Three groups of features: immensity, adornment and sanctity {negami2021}.', go: ['space-church', 'Around you, Cathedral'] },
  { q: 'Has any study measured a transmitter in the human brain during awe?', o: ['Yes, dopamine with PET', 'Yes, opioids with PET', 'None that the search for this course could find', 'Yes, serotonin in spinal fluid'], a: 2, why: 'The search for this course (November 2026) found none. The molecular account of awe is inferred from related states, which is a good reason to read it critically {parkitny2022}.', go: ['mol-awe', 'Molecules, Awe'] },
  { q: 'Goosebumps: norepinephrine acts on α1 receptors of the hair muscle. Which G protein carries the message?', o: ['Gq', 'Gs', 'Gi'], a: 0, why: 'Gq: phospholipase C makes IP₃, calcium is released and the muscle contracts {fact_adrenergic}.', go: ['mol-awe', 'Molecules, Awe'] }
];
