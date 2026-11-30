/* The Neuroscience of Awe: the cast of molecules for the Molecules tab.
   skel: a skeletal formula. atoms = [x, y, label]; a corner without a label is a carbon. bonds = [from, to, order].
   Coordinates are in bond lengths, y downward. pep: a peptide as its sequence in one-letter code. */
window.AWE = window.AWE || {};
(function(){
  const S = 0.866;
  // a zigzag carbon chain of n atoms starting at (x, y); up says whether the first step goes up
  const chain = (n, x, y) => Array.from({ length: n }, (_, i) => [x + i * S, y - (i % 2) * 0.5, '']);
  const catechol = extra => ({ atoms: [[0, -1], [S, -0.5], [S, 0.5], [0, 1], [-S, 0.5], [-S, -0.5], [2 * S, -1], [3 * S, -0.5], [4 * S, -1, 'NH₂'], [0, 2, 'OH'], [-2 * S, 1, 'HO']].concat(extra.atoms || []),
    bonds: [[0, 1, 2], [1, 2], [2, 3, 2], [3, 4], [4, 5, 2], [5, 0], [1, 6], [6, 7], [7, 8], [3, 9], [4, 10]].concat(extra.bonds || []) });
  const aea = (() => { const c = chain(20, 0, 0), atoms = c.concat([[19 * S, -1.5, 'O'], [20 * S, 0, 'NH'], [21 * S, -0.5], [22 * S, 0], [23 * S, -0.5, 'OH']]), bonds = [];
    for (let i = 0; i < 19; i++) bonds.push([i, i + 1, [5, 8, 11, 14].includes(i) ? 2 : 1]); bonds.push([19, 20, 2], [19, 21], [21, 22], [22, 23], [23, 24]); return { atoms, bonds }; })();
  window.AWE.molecules = {
    dopamine: { name: 'Dopamine', zh: '多巴胺', kind: 'monoamine', formula: 'C₈H₁₁NO₂', made: 'From the amino acid tyrosine, in two steps, in neurons of the VTA and substantia nigra.', acts: 'D1-type receptors (Gs) and D2-type receptors (Gi).',
      line: 'Marks what is worth going after and worth remembering. In rats it drives “wanting” and leaves “liking” unchanged; in people the split is less clean, since a drug that raised dopamine also raised the pleasure of music.', skel: catechol({}) },
    norepinephrine: { name: 'Norepinephrine', zh: '去甲肾上腺素', kind: 'monoamine', formula: 'C₈H₁₁NO₃', made: 'From dopamine, by adding one –OH group. The locus coeruleus supplies nearly all the norepinephrine of the cortex; in the body, sympathetic nerves release it.', acts: 'α1 (Gq), α2 (Gi) and β (Gs) adrenergic receptors.',
      line: 'The alerting signal: something important and unexpected just happened.', skel: catechol({ atoms: [[2 * S, -2, 'OH']], bonds: [[6, 11]] }) },
    adrenaline: { name: 'Adrenaline (epinephrine)', zh: '肾上腺素', kind: 'hormone', formula: 'C₉H₁₃NO₃', made: 'From norepinephrine, by adding one methyl group, in the core of the adrenal gland.', acts: 'The same α and β receptors, all over the body.',
      line: 'Reaches the heart, lungs and muscles through the blood within seconds.', skel: (() => { const m = catechol({ atoms: [[2 * S, -2, 'OH'], [5 * S, -0.5, 'CH₃']], bonds: [[6, 11], [8, 12]] }); m.atoms[8] = [4 * S, -1, 'NH']; return m; })() },
    glutamate: { name: 'Glutamate', zh: '谷氨酸', kind: 'amino acid', formula: 'C₅H₈NO₄⁻', made: 'An amino acid found in every cell; neurons also recycle it through glutamine.', acts: 'AMPA and NMDA receptors (ion channels), and slower G-protein receptors.',
      line: 'The brain’s main “go” signal, and the one that rewires synapses.', skel: { atoms: [[0, 0], [S, -0.5], [2 * S, 0], [3 * S, -0.5], [4 * S, 0], [-S, -0.5, 'O⁻'], [0, 1, 'O'], [S, -1.5, 'NH₃⁺'], [4 * S, 1, 'O'], [5 * S, -0.5, 'O⁻']], bonds: [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [0, 6, 2], [1, 7], [4, 8, 2], [4, 9]] } },
    acetylcholine: { name: 'Acetylcholine', zh: '乙酰胆碱', kind: 'small transmitter', formula: 'C₇H₁₆NO₂⁺', made: 'From choline and an acetyl group, in neurons of the basal forebrain and brainstem.', acts: 'Nicotinic receptors (ion channels) and muscarinic receptors (G-protein receptors).',
      line: 'Sharpens attention when you know the situation is uncertain; norepinephrine answers the surprise you did not see coming (a proposal by Yu and Dayan).', skel: { atoms: [[0, 0], [S, -0.5], [S, -1.5, 'O'], [2 * S, 0, 'O'], [3 * S, -0.5], [4 * S, 0], [5 * S, -0.5, 'N⁺'], [6 * S, 0], [5 * S, -1.5], [6 * S, -1]], bonds: [[0, 1], [1, 2, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8], [6, 9]] } },
    enkephalin: { name: 'Met-enkephalin', zh: '甲硫氨酸脑啡肽', kind: 'opioid peptide', formula: '5 amino acids', made: 'Cut from a larger protein, proenkephalin, and stored in vesicles.', acts: 'δ- and μ-opioid receptors (Gi).',
      line: 'One of the brain’s own opioids. The first four amino acids are the “key” that opioid drugs imitate.', pep: 'YGGFM' },
    endorphin: { name: 'β-Endorphin', zh: 'β-内啡肽', kind: 'opioid peptide', formula: '31 amino acids', made: 'Cut from the protein POMC in the hypothalamus and pituitary gland.', acts: 'μ-opioid receptors (Gi).',
      line: 'Starts with the same four amino acids as enkephalin. Its name means “the morphine from inside”.', pep: 'YGGFMTSEKSQTPLVTLFKNAIIKNAYKKGE' },
    anandamide: { name: 'Anandamide', zh: '花生四烯酸乙醇胺（大麻素）', kind: 'endocannabinoid (a lipid)', formula: 'C₂₂H₃₇NO₂', made: 'On demand, from a lipid of the cell membrane; it is not stored in vesicles.', acts: 'CB1 receptors (Gi), the receptors that THC from cannabis also uses.',
      line: 'Named after the Sanskrit ananda, “bliss”. Placed in the accumbens hotspot it raises “liking”. Its cousin 2-AG is the better-established backward messenger at synapses.', skel: aea },
    cortisol: { name: 'Cortisol', zh: '皮质醇', kind: 'steroid hormone', formula: 'C₂₁H₃₀O₅', made: 'From cholesterol, in the outer layer (cortex) of the adrenal gland, on a signal from the pituitary gland.', acts: 'Receptors inside cells, where it changes which genes are read.',
      line: 'The slow stress hormone: it rises over minutes and peaks after tens of minutes.', skel: { atoms: [[-S, 0.5], [0, 1], [S, 0.5], [S, -0.5], [0, -1], [-S, -0.5], [2 * S, 1], [3 * S, 0.5], [3 * S, -0.5], [2 * S, -1], [2 * S, -2], [3 * S, -2.5], [4 * S, -2], [4 * S, -1], [4.415, -0.691], [5.003, -1.5], [4.415, -2.309],
        [-2 * S, 1, 'O'], [S, -1.5], [S, -2.5, 'HO'], [4 * S, -3], [4.415, -3.309], [3.549, -3.809, 'O'], [5.281, -3.809], [5.281, -4.809, 'OH'], [5.45, -2.45, 'OH']],
        bonds: [[0, 1], [1, 2, 2], [2, 3], [3, 4], [4, 5], [5, 0], [2, 6], [6, 7], [7, 8], [8, 9], [9, 3], [9, 10], [10, 11], [11, 12], [12, 13], [13, 8], [13, 14], [14, 15], [15, 16], [16, 12], [0, 17, 2], [3, 18], [10, 19], [12, 20], [16, 21], [21, 22, 2], [21, 23], [23, 24], [16, 25]] } },
    camp: { name: 'cAMP', zh: '环磷酸腺苷', kind: 'second messenger', formula: 'C₁₀H₁₂N₅O₆P', made: 'From ATP, by the enzyme adenylyl cyclase, when a Gs-coupled receptor is switched on.', acts: 'Protein kinase A (PKA), which then changes channels, enzymes and genes.',
      line: 'The messenger inside the cell: the transmitter itself never enters.' },
    ip3: { name: 'IP₃', zh: '三磷酸肌醇', kind: 'second messenger', formula: 'C₆H₁₅O₁₅P₃', made: 'Cut from a membrane lipid by phospholipase C, when a Gq-coupled receptor is switched on.', acts: 'Channels on the cell’s internal calcium store.',
      line: 'It tells the cell to let its stored calcium out.' }
  };
  /* amino acids by one-letter code, for the peptide drawings */
  window.AWE.aa = { Y: 'Tyr', G: 'Gly', F: 'Phe', M: 'Met', T: 'Thr', S: 'Ser', E: 'Glu', K: 'Lys', Q: 'Gln', P: 'Pro', L: 'Leu', V: 'Val', N: 'Asn', A: 'Ala', I: 'Ile' };
})();
