/* The Neuroscience of Awe: the six emotions of the module. For each: what it is, how it relates to awe, the brain
   regions it involves (shown in Brain) and one synapse to follow step by step (shown in Molecules).
   regions: r = id in AWE.regions; dir = up (more active), down (less active), in (carries the input), mod (changes how it talks to other regions);
            ev = h (measured in people during this emotion), a (measured in animals), i (inferred from related states).
   paths:   a -> b along which a messenger (m, a key of AWE.messengers) travels.
   Text may hold citations as {id}: ids of AWE.evidence. */
window.AWE = window.AWE || {};
window.AWE.emotions = [
  { id: 'awe', name: 'Awe', zh: '敬畏', color: '#9b8cff', tag: 'vast, and it does not fit',
    what: 'The feeling of meeting something so vast that your current picture of the world cannot hold it.',
    share: 'Awe borrows from all five of its neighbors: the pleasure of beauty, the pull of wonder, a trace of fear, the jolt of amazement and, at times, a laugh of disbelief.',
    differ: 'What sets awe apart is the pair of appraisals behind it: perceived vastness and a need for accommodation, the work of stretching your mental picture to fit {keltner2003}.',
    body: 'A dropped jaw, wide eyes, a held breath, often a report of chills; the sense that the self gets small.',
    view: { theta: 1.25, phi: 1.2, r: 360 },
    regions: [
      { r: 'mpfc', dir: 'down', ev: 'h', role: 'Part of the default mode network, which carries self-focused thought. Watching awe videos lowered activity in this network compared with other videos {vanelk2019}. One reading: the self takes up less room.' },
      { r: 'pcc', dir: 'down', ev: 'h', role: 'A second hub of the default mode network; it also quiets during awe videos {vanelk2019}. The same hubs quiet under psilocybin {carhart2012}.' },
      { r: 'ang', dir: 'down', ev: 'h', role: 'The third default mode hub that quiets during awe videos {vanelk2019}.' },
      { r: 'mtg', dir: 'down', ev: 'h', role: 'Stores what you expect things to be. Its activity fell during positive awe (compared with amusement) and during threat-based awe (compared with fear) {takano2022}, as if the usual expectations were set aside.' },
      { r: 'vis', dir: 'in', ev: 'i', role: 'Carries the scene. In awe attention turns outward, to what is in front of you.' },
      { r: 'ppa', dir: 'in', ev: 'i', role: 'Reads the layout of the scene: how open, how far, how big. This is where “vast” starts to be measured (see Around you, Scale).' },
      { r: 'acc', dir: 'mod', ev: 'h', role: 'Flags that the scene does not fit your expectations. During positive awe its activity and that of the middle temporal gyrus rose and fell together more closely {takano2022}.' },
      { r: 'tpj', dir: 'mod', ev: 'h', role: 'Turns attention to what is unexpected. During awe its activity rose and fell more closely together with that of the middle temporal gyrus and, in threat-based awe, with that of the amygdala {takano2022}.' },
      { r: 'amy', dir: 'mod', ev: 'h', role: 'In threat-based awe (a storm, a volcano) the activity of the middle temporal gyrus and the amygdala rose and fell together more closely {takano2022}. A minority of awe experiences, reported as roughly one in eight to one in four depending on the sample, has this fearful color {gordon2017,monroy2023}.' },
      { r: 'lc', dir: 'up', ev: 'i', role: 'Not yet measured during awe. Surprise makes it fire and release norepinephrine in the brain. Wide pupils and goosebumps come from sympathetic nerves that fire at the same moment, not from this nucleus itself.' },
      { r: 'nac', dir: 'up', ev: 'i', role: 'Not yet measured during awe. Music that gives people chills releases dopamine here {salimpoor2011}.' },
      { r: 'ins', dir: 'up', ev: 'h', role: 'Reads the body: chills, heartbeat, a lump in the throat. In one study it responded more to awe videos than to other videos, but only in a control task in which viewers counted changes of camera viewpoint instead of simply watching {vanelk2019}.' }
    ],
    paths: [{ a: 'vis', b: 'ppa', m: 'sig' }, { a: 'ppa', b: 'pcc', m: 'sig' }, { a: 'acc', b: 'lc', m: 'sig' }, { a: 'lc', b: 'vis', m: 'ne' }, { a: 'amy', b: 'mtg', m: 'sig' }],
    mol: {
      site: 'A hair follicle in the skin: the goosebump synapse',
      lead: 'The search for this course (November 2026) found no study that measured a transmitter in the human brain during awe. One drug trial comes close from another side: ketamine raised scores on an awe scale in patients {aepfelbacher2024}. The bodily sign people report most often is chills or goosebumps. Cameras show that real goosebumps are much rarer than the reports {mcphetres2021}, but when a hair does stand up, this is the synapse that does it.',
      pre: [{ id: 'sym', label: 'Sympathetic nerve ending', nt: 'ne', x: 0.3 }],
      post: 'Arrector pili: the tiny smooth muscle on each hair',
      rec: [{ id: 'a1', name: 'α1-adrenergic receptor', type: 'gq', for: 'ne', x: 0.3 }],
      chain: [{ id: 'plc', label: 'PLC', sub: 'phospholipase C', x: 0.3, y: 0.34 }, { id: 'ip3', label: 'IP₃', sub: 'second messenger', x: 0.48, y: 0.5 }, { id: 'ca', label: 'Ca²⁺ ↑', sub: 'let out of the cell’s store', x: 0.64, y: 0.34 }, { id: 'mlck', label: 'MLCK', sub: 'myosin light-chain kinase', x: 0.8, y: 0.5 }],
      links: [['a1', 'plc'], ['plc', 'ip3'], ['ip3', 'ca'], ['ca', 'mlck'], ['mlck', 'out']],
      out: 'The muscle shortens: the hair stands up',
      steps: [
        { t: 'Something vast does not fit', x: 'A sunrise over a canyon, the ceiling of a cathedral, a choir. The brain cannot file it at once. When awe gives you goosebumps, sympathetic nerves to the skin have fired. That is only part of the body’s response: in positive awe, heart measures point to the calming parasympathetic side, and strong sympathetic arousal was found mainly in threat-based awe {gordon2017,chirico2017}.', on: [] },
        { t: 'Norepinephrine is released in the skin', x: 'Sympathetic nerve endings sit on the arrector pili, a tiny muscle attached to every hair. They release norepinephrine {shwartz2020}.', rel: ['sym'], on: [] },
        { t: 'It binds α1 receptors', x: 'Smooth muscle carries adrenergic receptors of the α1 type; drugs that stimulate them raise goosebumps. An α1 receptor is a G-protein-coupled receptor, and its partner is the G protein Gq {fact_adrenergic}.', rel: ['sym'], on: ['a1'] },
        { t: 'Gq starts a relay inside the cell', x: 'Gq switches on the enzyme phospholipase C, which cuts a membrane lipid into two messengers. One of them is IP₃.', on: ['a1', 'plc', 'ip3'] },
        { t: 'Calcium floods the cell', x: 'IP₃ opens channels on the cell’s internal calcium store. Calcium joins calmodulin and switches on myosin light-chain kinase.', on: ['ip3', 'ca', 'mlck'] },
        { t: 'Goosebumps', x: 'The muscle shortens and pulls the hair upright. By people’s own reports, awe is the second most common trigger of goosebumps, after cold {schurtz2012}. With a camera on the skin, awe videos did not raise real goosebumps in 210 people {mcphetres2021}: the report and the skin often disagree.', on: ['ca', 'mlck', 'out'] }
      ],
      cast: ['norepinephrine', 'ip3'],
      candidates: [
        ['Norepinephrine', 'Surprise and “need for accommodation”; goosebumps, wide pupils', 'i', 'Inferred from surprise research; not measured during awe'],
        ['Dopamine', 'The pull toward the thing; peak moments', 'i', 'Released while people hear music that gives them chills {salimpoor2011}; not measured during awe'],
        ['Opioid peptides', 'The pleasure of beauty', 'i', 'Blocking opioid receptors dulled music pleasure in one study {mallik2017} and left it unchanged in two later ones {laeng2021,masherrero2023}; not measured during awe'],
        ['Glutamate (NMDA receptor)', 'Awe-like experience under ketamine', 'rct', 'Ketamine, which blocks this receptor, gave awe-scale scores of 104.6 against 46.2 after salt water, on a scale from 30 to 210, in patients with depression {aepfelbacher2024}. A drug state, not a canyon'],
        ['Serotonin (5-HT2A receptor)', 'Awe under classic psychedelics', 'hyp', 'These receptors are needed for the effects of psilocybin {vollenweider1998}; that awe is how the drug helps is a hypothesis {hendricks2018}'],
        ['Oxytocin', 'Feeling connected to others', 'hyp', 'A hypothesis in reviews {monroy2023}. Blood oxytocin during “moral elevation”, a related state, gave mixed results {parkitny2022}. Most nasal-spray oxytocin findings are probably not true effects {walum2016}'],
        ['Interleukin-6 (lower)', 'Less inflammation in people who feel awe often', 'cor', 'A correlation in students, from an exploratory analysis {stellar2015}; cause unknown, and no repeat was found']
      ]
    } },

  { id: 'pleasure', name: 'Pleasure', zh: '愉悦', color: '#ff6fa8', tag: 'this is good',
    what: 'The “liking” of something good: a taste, warmth on the skin, a beautiful chord, a view.',
    share: 'Most awe feels good. The beauty of the scene is enjoyed through the same “liking” system as a sweet taste.',
    differ: 'Pleasure says “more of this, for me”. Awe turns attention away from the self, and it can be uncomfortable.',
    body: 'A relaxed face, a smile, slower breathing; with music, sometimes chills.',
    view: { theta: 0.95, phi: 1.5, r: 297 },
    regions: [
      { r: 'nac', dir: 'up', ev: 'a', role: 'Holds a “hedonic hotspot” of about one cubic millimeter in the rat: the size of a pinhead, and a small part of the accumbens. Opioid or anandamide signals there make a sweet taste more “liked” {pecina2005,mahler2007}.' },
      { r: 'vp', dir: 'up', ev: 'a', role: 'A second hotspot sits at its back: opioid signals there also raise “liking” {smith2005}.' },
      { r: 'ofc', dir: 'up', ev: 'h', role: 'In people, its activity follows how pleasant something feels right now, not just what it is {kringelbach2005}.' },
      { r: 'ins', dir: 'up', ev: 'h', role: 'Brings the body’s state into the feeling: taste, warmth, chills. Its blood flow changed with the chills people get from music {blood2001}.' },
      { r: 'vta', dir: 'up', ev: 'a', role: 'Its dopamine drives “wanting”: the pull toward a reward. In rats that can be separated from “liking” the reward {berridge2015}.' },
      { r: 'caud', dir: 'up', ev: 'h', role: 'A PET scan showed dopamine release here and in the nucleus accumbens while people heard music that gives them chills, but PET cannot say when in the music. A separate scan of brain activity (fMRI), which does not show dopamine, suggested the caudate is busier during the wait and the accumbens at the peak {salimpoor2011}.' }
    ],
    paths: [{ a: 'vta', b: 'nac', m: 'da' }, { a: 'nac', b: 'vp', m: 'op' }, { a: 'vp', b: 'ofc', m: 'sig' }, { a: 'ins', b: 'ofc', m: 'sig' }, { a: 'vta', b: 'caud', m: 'da' }],
    mol: {
      site: 'Nucleus accumbens, medial shell: a hedonic hotspot',
      lead: 'What we call pleasure has two parts with different chemistries. “Liking”, the enjoyment itself, runs on the brain’s own opioids and cannabinoids in tiny hotspots. “Wanting”, the pull toward the good thing, runs on dopamine. The split is clearest in rats.',
      pre: [{ id: 'enk', label: 'Enkephalin terminal', nt: 'op', x: 0.2 }, { id: 'dax', label: 'Dopamine axon from the VTA', nt: 'da', x: 0.52 }, { id: 'inp', label: 'Input terminal', nt: 'glu', x: 0.84, quiet: true }],
      post: 'Medium spiny neuron of the hotspot',
      rec: [{ id: 'mor', name: 'μ-opioid receptor', type: 'gi', for: 'op', x: 0.2 }, { id: 'd1', name: 'D1 receptor', type: 'gs', for: 'da', x: 0.52 }, { id: 'cb1', name: 'CB1 receptor', type: 'gi', for: 'ecb', on: 'inp', x: 0.84 }],
      chain: [{ id: 'camp', label: 'cAMP ↓', sub: 'adenylyl cyclase slowed', x: 0.14, y: 0.4 }, { id: 'k', label: 'K⁺ channels open', sub: 'the cell quiets', x: 0.3, y: 0.62 }, { id: 'pka', label: 'cAMP ↑ → PKA', sub: 'adenylyl cyclase sped up', x: 0.54, y: 0.4 }, { id: 'aea', label: 'Anandamide', sub: 'made on demand from membrane lipid', x: 0.8, y: 0.56 }],
      links: [['mor', 'camp'], ['mor', 'k'], ['d1', 'pka'], ['aea', 'cb1']],
      out: '“Liking” rises (opioid, anandamide). “Wanting” rises (dopamine).',
      steps: [
        { t: 'Something good arrives', x: 'A sweet taste, a warm sun on the face, a view that opens up. The signal reaches the nucleus accumbens.', on: [] },
        { t: 'Enkephalin binds μ-opioid receptors', x: 'Enkephalin is one of the brain’s own opioids, a chain of only five amino acids. The μ receptor works through the G protein Gi.', rel: ['enk'], on: ['mor'] },
        { t: 'Gi turns the cell down', x: 'Gi slows the enzyme that makes cAMP and opens potassium channels. Potassium leaves and the neuron becomes harder to fire.', rel: ['enk'], on: ['mor', 'camp', 'k'] },
        { t: 'In the hotspot, this opioid signal raises “liking”', x: 'How the quieter cell leads to more “liking” is not settled. What was seen is the behavior: a drug that mimics enkephalin, placed in this cubic millimeter, made a rat lick its lips more at sugar, the face of “liking”. Outside the hotspot it made the rat eat more without “liking” more {pecina2005}.', on: ['mor', 'camp', 'k', 'out'] },
        { t: 'The cell’s own cannabinoids', x: 'The receiving cell makes endocannabinoids on demand from its membrane. They act on CB1 receptors, which sit mostly on input terminals, and turn those inputs down {fact_cb1}. Anandamide (from the Sanskrit ananda, “bliss”) placed in this hotspot raised “liking” as well {mahler2007}.', retro: 'aea', on: ['aea', 'cb1', 'out'] },
        { t: 'Dopamine is “wanting”', x: 'Dopamine reaches the same cell by another route: D1 receptors and the G protein Gs, so cAMP rises. Raising dopamine makes animals work harder for a reward, yet their faces show no more “liking”. It changes “wanting” {berridge2015}.', rel: ['dax'], on: ['d1', 'pka'] },
        { t: 'And in people?', x: 'Blocking opioid receptors with naltrexone dulled people’s reactions to music, happy and sad alike {mallik2017}. Raising or lowering dopamine with drugs changed music pleasure as well {ferreri2019}. In people the two systems are hard to pull apart.', on: ['mor', 'd1', 'out'] }
      ],
      cast: ['enkephalin', 'anandamide', 'dopamine', 'camp']
    } },

  { id: 'wonder', name: 'Wonder', zh: '惊奇与好奇', color: '#35c6d6', tag: 'I want to understand',
    what: 'The pull to explore and understand something new: curiosity with feeling.',
    share: 'Wonder is the lasting part of awe. After the first jolt, you keep looking and asking how this can be.',
    differ: 'Wonder can be small: a puzzle, a trivia question. Awe needs vastness.',
    body: 'Leaning in, a fixed gaze, raised brows; you stay with the thing.',
    view: { theta: 1.5, phi: 1.5, r: 315 },
    regions: [
      { r: 'hip', dir: 'up', ev: 'h', role: 'Notices that something is new, and stores what you learn. It learns better while you are curious {gruber2014}.' },
      { r: 'vta', dir: 'up', ev: 'h', role: 'The dopamine midbrain (VTA and substantia nigra) responds to novelty itself {bunzeck2006} and is more active in a curious state {gruber2014}.' },
      { r: 'nac', dir: 'up', ev: 'h', role: 'More active while you wait for an answer you are curious about {gruber2014}.' },
      { r: 'caud', dir: 'up', ev: 'h', role: 'Active when a question makes you curious, as it is when you expect a reward {kang2009}.' },
      { r: 'ifg', dir: 'up', ev: 'h', role: 'Reported active with curiosity about trivia questions {kang2009,kidd2015}; it helps search memory for a possible answer.' },
      { r: 'lpfc', dir: 'up', ev: 'i', role: 'Holds the open question in mind while you explore.' },
      { r: 'acc', dir: 'up', ev: 'i', role: 'Signals the gap between what you know and what you want to know.' }
    ],
    paths: [{ a: 'hip', b: 'nac', m: 'sig' }, { a: 'nac', b: 'vta', m: 'sig' }, { a: 'vta', b: 'hip', m: 'da' }, { a: 'vta', b: 'caud', m: 'da' }, { a: 'lpfc', b: 'caud', m: 'sig' }],
    mol: {
      site: 'Hippocampus (area CA1): where something new becomes a memory',
      lead: 'Wonder opens a gate to memory. In the leading model, built mostly on rodent experiments, the hippocampus flags what is new, the dopamine midbrain answers, and dopamine tells the synapse to keep the change {lisman2005}.',
      pre: [{ id: 'glu', label: 'Input carrying the new fact', nt: 'glu', x: 0.26 }, { id: 'dax', label: 'Dopamine axon from the brainstem', nt: 'da', x: 0.7 }],
      post: 'A spine (a tiny knob) on a hippocampal neuron',
      rec: [{ id: 'ampa', name: 'AMPA receptor', type: 'ion', ion: 'Na⁺', for: 'glu', x: 0.18 }, { id: 'nmda', name: 'NMDA receptor', type: 'ion', ion: 'Ca²⁺', for: 'glu', x: 0.36 }, { id: 'd1', name: 'D1/D5 receptor', type: 'gs', for: 'da', x: 0.7 }],
      chain: [{ id: 'camk', label: 'CaMKII', sub: 'kinase switched on by Ca²⁺', x: 0.3, y: 0.42 }, { id: 'more', label: 'More AMPA receptors', sub: 'first strengthening: fades in hours', x: 0.16, y: 0.66 }, { id: 'pka', label: 'cAMP ↑ → PKA', sub: 'through Gs', x: 0.68, y: 0.4 }, { id: 'creb', label: 'CREB', sub: 'switches genes on', x: 0.6, y: 0.64 }, { id: 'prot', label: 'New proteins', sub: 'late strengthening: days', x: 0.84, y: 0.64 }],
      links: [['nmda', 'camk'], ['camk', 'more'], ['d1', 'pka'], ['pka', 'creb'], ['creb', 'prot'], ['prot', 'out']],
      out: 'The synapse stays stronger: you remember',
      steps: [
        { t: 'Something new', x: 'A question you cannot answer yet, or a scene unlike any you have filed. The hippocampus compares it with memory and signals “new”.', on: [] },
        { t: 'Glutamate opens AMPA receptors', x: 'The input releases glutamate. AMPA receptors are channels: they open and sodium flows in. The voltage rises in the spine, the tiny knob on the receiving neuron where this synapse sits.', rel: ['glu'], on: ['ampa'] },
        { t: 'NMDA receptors let calcium in', x: 'The NMDA channel is normally plugged by a magnesium ion. Once the spine is excited the plug is pushed out and calcium enters. Calcium switches on CaMKII, a kinase (an enzyme that switches other proteins on).', rel: ['glu'], on: ['ampa', 'nmda', 'camk'] },
        { t: 'The synapse strengthens, for now', x: 'CaMKII adds AMPA receptors to the synapse, so the next signal has more effect. This first strengthening is early long-term potentiation; it fades within hours unless something tells the cell to keep it.', on: ['camk', 'more'] },
        { t: 'Dopamine arrives', x: 'In a curious state, brain scans show more activity in the midbrain region that makes dopamine {gruber2014}; dopamine itself was not measured. In the model, dopamine binds D1 and D5 receptors, which work through Gs: cAMP rises and switches on PKA. In newer mouse work the memory boost after novelty came from axons of the locus coeruleus and was removed by a drug that blocks D1 and D5 receptors. This suggests that these axons, known for norepinephrine, release dopamine as well {takeuchi2016}.', rel: ['dax'], on: ['d1', 'pka'] },
        { t: 'Keep it', x: 'PKA reaches the cell’s own nucleus, where the genes are, and activates CREB, a protein that switches genes on. New proteins make the stronger synapse last for days: late long-term potentiation {lisman2011}.', on: ['pka', 'creb', 'prot', 'out'] },
        { t: 'What you notice', x: 'People recalled 71 percent of the answers they had been curious about, against 54 percent of the others. Unrelated faces shown while they waited were remembered slightly better too {gruber2014}.', on: ['out'] }
      ],
      cast: ['glutamate', 'dopamine', 'camp']
    } },

  { id: 'fear', name: 'Fear', zh: '恐惧', color: '#ff6b4a', tag: 'this could hurt me',
    what: 'The response to a threat: the body prepares to freeze, flee or fight, and you feel afraid.',
    share: 'Vast things are often dangerous: storms, cliffs, the sea. Early writers on the sublime put terror at its core.',
    differ: 'In awe you usually feel safe enough to keep looking. When the threat is real and near, fear takes over and the wonder goes.',
    body: 'A pounding heart, fast breathing, sweating, freezing in place, wide eyes.',
    view: { theta: 1.1, phi: 1.55, r: 297 },
    regions: [
      { r: 'thal', dir: 'in', ev: 'a', role: 'Passes a fast, rough version of a sight or sound straight to the amygdala, before the cortex has worked out what it is {ledoux2000}.' },
      { r: 'vis', dir: 'in', ev: 'a', role: 'Sends the slower, detailed version: is that really a snake?' },
      { r: 'amy', dir: 'up', ev: 'a', role: 'Links a cue to danger (lateral part) and launches the defensive response (central part) {ledoux2000}. A patient without amygdalae did not report fear of snakes, spiders or a haunted house {feinstein2011}.' },
      { r: 'hyp', dir: 'up', ev: 'a', role: 'On a signal from the central amygdala it switches on the sympathetic nervous system within seconds and releases its own hormone, CRH, to the pituitary: the start of the chain that ends in cortisol, which peaks after tens of minutes {fact_hpa}.' },
      { r: 'pag', dir: 'up', ev: 'a', role: 'Runs the freezing response on command from the central amygdala {tovote2015}.' },
      { r: 'lc', dir: 'up', ev: 'a', role: 'Floods the brain with norepinephrine: alert, vigilant, ready.' },
      { r: 'hip', dir: 'in', ev: 'a', role: 'Supplies the context: where and when did this happen before?' },
      { r: 'mpfc', dir: 'mod', ev: 'a', role: 'Can quiet the amygdala when the danger has passed: its axons release glutamate onto inhibitory (GABA) cells inside the amygdala, and those cells hold back its output. It also takes part in the conscious feeling of being afraid {ledoux2016}.' },
      { r: 'ins', dir: 'up', ev: 'i', role: 'Reads the pounding heart and tight chest and adds them to the feeling.' }
    ],
    paths: [{ a: 'thal', b: 'amy', m: 'glu' }, { a: 'vis', b: 'amy', m: 'glu' }, { a: 'hip', b: 'amy', m: 'sig' }, { a: 'amy', b: 'hyp', m: 'sig' }, { a: 'amy', b: 'pag', m: 'sig' }, { a: 'amy', b: 'lc', m: 'sig' }, { a: 'mpfc', b: 'amy', m: 'glu' }],
    mol: {
      site: 'Lateral amygdala: where a sight or sound gets linked to danger',
      lead: 'Fear learning is one of the best understood changes in the brain. One strong experience can rewire a synapse for life.',
      pre: [{ id: 'glu', label: 'Sensory input (thalamus or cortex)', nt: 'glu', x: 0.26 }, { id: 'nex', label: 'Norepinephrine axon from the locus coeruleus', nt: 'ne', x: 0.7 }],
      post: 'Neuron of the lateral amygdala',
      rec: [{ id: 'ampa', name: 'AMPA receptor', type: 'ion', ion: 'Na⁺', for: 'glu', x: 0.18 }, { id: 'nmda', name: 'NMDA receptor', type: 'ion', ion: 'Ca²⁺', for: 'glu', x: 0.36 }, { id: 'beta', name: 'β-adrenergic receptor', type: 'gs', for: 'ne', x: 0.7 }],
      chain: [{ id: 'camk', label: 'CaMKII', sub: 'kinase switched on by Ca²⁺', x: 0.3, y: 0.42 }, { id: 'pka', label: 'cAMP ↑ → PKA', sub: 'through Gs', x: 0.68, y: 0.4 }, { id: 'creb', label: 'MAPK → CREB', sub: 'switches genes on', x: 0.56, y: 0.64 }, { id: 'more', label: 'More AMPA receptors', sub: 'the synapse is stronger', x: 0.2, y: 0.66 }],
      links: [['nmda', 'camk'], ['beta', 'pka'], ['camk', 'creb'], ['pka', 'creb'], ['camk', 'more'], ['creb', 'more'], ['more', 'out']],
      out: 'Next time the cue alone sets off the alarm',
      body: [['Central amygdala', 'output'], ['Periaqueductal gray', 'freeze: at once'], ['Sympathetic nerves → adrenal medulla', 'adrenaline: seconds'], ['Hypothalamus → pituitary → adrenal cortex (a chain of three hormones)', 'cortisol: peaks after tens of minutes']],
      steps: [
        { t: 'A cue and a danger arrive together', x: 'A rustle in the grass, then pain. Signals for both reach the same neurons in the lateral amygdala, by a fast road from the thalamus and a slower one from the cortex {ledoux2000}.', on: [] },
        { t: 'Glutamate opens the channels', x: 'AMPA receptors let sodium in. Because the neuron is strongly excited, NMDA receptors open too and calcium enters.', rel: ['glu'], on: ['ampa', 'nmda'] },
        { t: 'Calcium starts the kinases', x: 'Calcium switches on CaMKII, the first of several kinases (enzymes that switch other proteins on) that mark this synapse as important {johansen2011}.', rel: ['glu'], on: ['nmda', 'camk'] },
        { t: 'Norepinephrine says: this matters', x: 'The locus coeruleus fires in an emergency. Norepinephrine binds β-adrenergic receptors (Gs): cAMP rises and PKA joins in. Arousal makes the learning stronger {johansen2011}.', rel: ['nex'], on: ['beta', 'pka'] },
        { t: 'The synapse is rebuilt', x: 'The kinases reach CREB, genes switch on, and more AMPA receptors are put into the synapse: long-term potentiation, recorded in the amygdala after fear learning {rogan1997}.', on: ['camk', 'pka', 'creb', 'more', 'out'] },
        { t: 'Then the body', x: 'The central amygdala calls the periaqueductal gray (freeze) and the hypothalamus. Adrenaline arrives within seconds; cortisol rises over minutes and peaks after tens of minutes {tovote2015,fact_hpa}.', on: ['out'], body: true },
        { t: 'Circuit or feeling?', x: 'This circuit detects threat and moves the body. The conscious feeling of fear also needs the cortex, so the two should not be confused {ledoux2016}.', on: ['out'] }
      ],
      cast: ['glutamate', 'norepinephrine', 'adrenaline', 'cortisol', 'camp']
    } },

  { id: 'amaze', name: 'Amazement', zh: '惊叹', color: '#ffc247', tag: 'I did not expect that',
    what: 'Strong surprise: the world just did something your brain had not predicted.',
    share: 'Awe begins with a jolt of this kind. “Need for accommodation” is surprise that will not go away quickly.',
    differ: 'Amazement is brief, and it is over once you have an explanation. In awe the explanation does not come easily, so the feeling lasts.',
    body: 'Raised brows, wide eyes, an open mouth, a gasp; the pupils widen; you stop what you were doing.',
    view: { theta: 2.2, phi: 1.35, r: 342 },
    regions: [
      { r: 'acc', dir: 'up', ev: 'i', role: 'In studies of errors and conflict it responds when an outcome breaks an expectation, and calls for more attention. It is a main source of input to the locus coeruleus {astonjones2005}.' },
      { r: 'lc', dir: 'up', ev: 'a', role: 'Fires a short burst and releases norepinephrine across the brain. By one theory this raises the “volume” of whatever is important right now {astonjones2005}. In monkeys, pupil size rises and falls with its activity {joshi2016}.' },
      { r: 'tpj', dir: 'up', ev: 'i', role: 'In studies of attention it pulls attention away from what you were doing, toward an unexpected thing.' },
      { r: 'sc', dir: 'up', ev: 'a', role: 'Turns the eyes and head toward the event.' },
      { r: 'thal', dir: 'up', ev: 'i', role: 'Relays the event to the cortex with higher priority.' },
      { r: 'vis', dir: 'up', ev: 'i', role: 'Under norepinephrine the sensory cortex answers its inputs more strongly: you take in more detail.' },
      { r: 'mtg', dir: 'mod', ev: 'i', role: 'Holds the expectation that just failed. It has to be revised: this is the “accommodation” {meyer1997}.' },
      { r: 'eye', dir: 'up', ev: 'h', role: 'The pupil widens within a second of a surprise {preuschoff2011}.' }
    ],
    paths: [{ a: 'vis', b: 'acc', m: 'sig' }, { a: 'acc', b: 'lc', m: 'sig' }, { a: 'lc', b: 'vis', m: 'ne' }, { a: 'lc', b: 'tpj', m: 'ne' }, { a: 'lc', b: 'thal', m: 'ne' }, { a: 'lc', b: 'mtg', m: 'ne' }, { a: 'sc', b: 'eye', m: 'sig' }],
    mol: {
      site: 'A neuron in the cortex, under an axon from the locus coeruleus',
      lead: 'One small nucleus, the locus coeruleus, sends axons to almost the whole brain. When a prediction fails it fires and, by a leading theory, a wave of norepinephrine tells the cortex: stop, look, update {bouret2005}.',
      pre: [{ id: 'glu', label: 'Sensory input', nt: 'glu', x: 0.2 }, { id: 'nex', label: 'Norepinephrine axon from the locus coeruleus', nt: 'ne', x: 0.62 }],
      post: 'Pyramidal neuron of the cortex',
      rec: [{ id: 'ampa', name: 'AMPA receptor', type: 'ion', ion: 'Na⁺', for: 'glu', x: 0.2 }, { id: 'a1', name: 'α1 receptor', type: 'gq', for: 'ne', x: 0.5 }, { id: 'beta', name: 'β receptor', type: 'gs', for: 'ne', x: 0.72 }, { id: 'a2', name: 'α2 autoreceptor', type: 'gi', for: 'ne', on: 'nex', x: 0.62 }],
      chain: [{ id: 'plc', label: 'PLC', sub: 'through Gq: uses up a membrane lipid that K⁺ channels need', x: 0.46, y: 0.42 }, { id: 'pka', label: 'cAMP ↑ → PKA', sub: 'through Gs', x: 0.76, y: 0.42 }, { id: 'k', label: 'K⁺ channels close', sub: 'less current leaks away', x: 0.62, y: 0.66 }, { id: 'gain', label: 'Gain up', sub: 'the same input now gives a bigger answer', x: 0.3, y: 0.66 }],
      links: [['a1', 'plc'], ['beta', 'pka'], ['plc', 'k'], ['pka', 'k'], ['k', 'gain'], ['ampa', 'gain'], ['gain', 'out']],
      out: 'Ongoing activity is interrupted; the new event gets the brain’s full attention',
      steps: [
        { t: 'A prediction fails', x: 'Your brain predicts what comes next, all the time. When the world does something else, the anterior cingulate cortex signals the locus coeruleus.', on: [] },
        { t: 'A burst of norepinephrine', x: 'Locus coeruleus axons release norepinephrine from bead-like swellings along their length. It spreads through the tissue and reaches many neurons at once.', rel: ['nex'], on: [] },
        { t: 'α1 receptors: Gq', x: 'On α1 receptors the partner is Gq. As in goosebumps, it switches on phospholipase C, which cuts up a lipid of the membrane (PIP₂). Here what matters is the lipid that is used up: some potassium channels need it to stay open, so they close.', rel: ['nex'], on: ['a1', 'plc'] },
        { t: 'β receptors: Gs', x: 'On β receptors the partner is Gs: cAMP rises and PKA is switched on, which closes another kind of potassium channel. With these channels closed, less current leaks out of the cell.', rel: ['nex'], on: ['beta', 'pka', 'k'] },
        { t: 'Gain goes up', x: 'With fewer leaks, the same glutamate input produces a bigger response. By one theory this is the point of the burst: strong, relevant signals stand out and weak ones are left behind {astonjones2005}.', rel: ['glu'], on: ['ampa', 'k', 'gain'] },
        { t: 'Network reset', x: 'By another theory the burst interrupts what was going on across the cortex, so that networks can reorganize around the new event {bouret2005}. Both theories are inferred from recordings of the locus coeruleus in monkeys and rats. This is the moment you gasp and stare.', on: ['gain', 'out'] },
        { t: 'The brake, and what you can see', x: 'α2 receptors on the axon itself (Gi) switch the release off. From outside, the pupil widens after a surprise {preuschoff2011}; it is an indirect sign of this nucleus at best {joshi2016}. By one theory the burst also shows as a brief wave in the electrical activity recorded at the scalp, the P3 wave {nieuwenhuis2005}.', on: ['a2', 'out'] }
      ],
      cast: ['norepinephrine', 'glutamate', 'acetylcholine', 'camp']
    } },

  { id: 'amuse', name: 'Amusement', zh: '愉快与好笑', color: '#5fd38a', tag: 'that is absurd, and safe',
    what: 'Finding something funny: an expectation is broken in a harmless way, and you laugh.',
    share: 'Humor and awe both start when an expectation breaks. People often laugh in disbelief at a view or a magic trick.',
    differ: 'In humor you “get it” within a second and the tension is gone. In awe you do not get it, and you stay with the feeling.',
    body: 'A smile that reaches the eyes, laughter in bursts, relaxed muscles.',
    view: { theta: 1.35, phi: 1.3, r: 351 },
    regions: [
      { r: 'tpj', dir: 'up', ev: 'h', role: 'Detects that the punchline does not fit the set-up {vrticka2013}.' },
      { r: 'ifg', dir: 'up', ev: 'i', role: 'Thought to help find the second meaning a joke needs: a language area doing extra work.' },
      { r: 'mtg', dir: 'up', ev: 'i', role: 'Holds the meanings and expectations the joke plays with.' },
      { r: 'vta', dir: 'up', ev: 'h', role: 'Funny cartoons switched on the brain’s reward system, which this dopamine source feeds {mobbs2003}: “getting it” is rewarding.' },
      { r: 'nac', dir: 'up', ev: 'h', role: 'The funnier people found a cartoon, the more active it was {mobbs2003}.' },
      { r: 'amy', dir: 'up', ev: 'h', role: 'Part of the emotional side of humor in reviews of brain imaging {vrticka2013}.' },
      { r: 'sma', dir: 'up', ev: 'i', role: 'Prepares the movements of a smile and a laugh.' },
      { r: 'pag', dir: 'up', ev: 'h', role: 'Part of the emotional laughter pathway, mapped mostly from patients with brain lesions: it helps set off the laugh {wild2003}.' },
      { r: 'pons', dir: 'up', ev: 'h', role: 'Coordinates breathing, voice and face into the rhythm of laughter, as cases of brain lesions show {wild2003}.' },
      { r: 'thal', dir: 'up', ev: 'h', role: 'After 30 minutes of laughing with friends, the brain’s own opioids were released here, in the caudate and in the insula {manninen2017}.' }
    ],
    paths: [{ a: 'mtg', b: 'tpj', m: 'sig' }, { a: 'tpj', b: 'ifg', m: 'sig' }, { a: 'ifg', b: 'vta', m: 'sig' }, { a: 'vta', b: 'nac', m: 'da' }, { a: 'amy', b: 'pag', m: 'sig' }, { a: 'pag', b: 'pons', m: 'sig' }, { a: 'sma', b: 'pons', m: 'sig' }],
    mol: {
      site: 'Striatum and thalamus: the reward of “getting it”, then the glow of laughing together',
      lead: 'A joke pays twice. The reward system marks the instant you get it; the brain’s own opioids follow the laughter.',
      pre: [{ id: 'dax', label: 'Dopamine axon from the VTA', nt: 'da', x: 0.28 }, { id: 'opx', label: 'Opioid terminal (β-endorphin, enkephalin)', nt: 'op', x: 0.72 }],
      post: 'Neuron of the striatum (caudate and nucleus accumbens)',
      rec: [{ id: 'd1', name: 'D1 receptor', type: 'gs', for: 'da', x: 0.28 }, { id: 'mor', name: 'μ-opioid receptor', type: 'gi', for: 'op', x: 0.72 }],
      chain: [{ id: 'pka', label: 'cAMP ↑ → PKA', sub: 'through Gs', x: 0.26, y: 0.42 }, { id: 'rew', label: '“Do that again”', sub: 'the brain marks it as worth seeking', x: 0.34, y: 0.66 }, { id: 'camp', label: 'cAMP ↓, K⁺ channels open', sub: 'through Gi', x: 0.74, y: 0.42 }, { id: 'calm', label: 'Ease and closeness', sub: 'people can stand more pain', x: 0.68, y: 0.66 }],
      links: [['d1', 'pka'], ['pka', 'rew'], ['mor', 'camp'], ['camp', 'calm'], ['rew', 'out'], ['calm', 'out']],
      out: 'You want more of this company',
      steps: [
        { t: 'The set-up builds an expectation', x: 'The first lines of a joke make your brain predict how the story will go.', on: [] },
        { t: 'The punchline breaks it', x: 'Regions where the temporal, occipital and parietal lobes meet detect that the ending does not fit {vrticka2013}; language areas of the frontal lobe help find a second reading under which it does.', on: [] },
        { t: 'Getting it: the reward system', x: 'Solving the puzzle switches on the reward system: activity in the nucleus accumbens, seen with fMRI, rose with how funny the cartoon was {mobbs2003}. This region receives dopamine from the VTA, as drawn here, but dopamine itself was not measured.', rel: ['dax'], on: ['d1', 'pka', 'rew'] },
        { t: 'Laughing', x: 'An emotional pathway through the amygdala, hypothalamus and periaqueductal gray sets off the laugh; the pons sets its rhythm {wild2003}.', on: ['rew'] },
        { t: 'Laughing together: opioids', x: 'After half an hour of shared laughter, a PET scan showed opioid release in the thalamus, caudate and insula {manninen2017}. People can also stand more pain afterwards {dunbar2012}.', rel: ['opx'], on: ['mor', 'camp', 'calm', 'out'] },
        { t: 'Why this belongs next to awe', x: 'Humor is accommodation that succeeds in a second: surprise, then “oh, I see”, then relief. Awe is the case where “I see” does not come.', on: ['out'] }
      ],
      cast: ['dopamine', 'endorphin', 'enkephalin', 'camp']
    } }
];
