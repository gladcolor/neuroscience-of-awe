/* The Neuroscience of Awe: a short history of the study of awe, and the three directions the course names
   (therapeutic effects, prosocial behavior, flourishing). Text may hold citations as {id}. The works before 2003 are
   classics; those with a record in the Library carry a citation. The dates and wording of the early rows were checked in the second literature review. */
window.AWE = window.AWE || {};
window.AWE.history = [
  ['about 370 to 330 BCE', 'Plato and Aristotle', 'Wonder is where philosophy begins: “It is through wonder that men now begin and originally began to philosophize” (Aristotle, Metaphysics).', 'idea'],
  ['1st century CE', 'Author unknown (“Longinus”)', 'On the Sublime: great writing carries the listener out of himself.', 'idea'],
  ['about 1072', 'Guo Xi', 'Early Spring: a Chinese landscape that joins high, deep and level distance in one picture, with people as small figures inside it {guo1072}.', 'idea'],
  ['1649', 'René Descartes', 'Wonder is “the first of all the passions”: it marks a thing as new before we judge it good or bad. Too much of it is a fault {descartes1649}.', 'idea'],
  ['1651', 'Thomas Hobbes', 'Leviathan: peace needs “a common power to keep them all in awe”. Here awe still means fear {hobbes1651}.', 'idea'],
  ['1757', 'Edmund Burke', 'The sublime comes from what is vast, powerful and obscure. It is rooted in terror, felt from a safe distance {burke1757}.', 'idea'],
  ['1790', 'Immanuel Kant', 'A sublime of size too great to take in, and a sublime of power watched from safety. In both, the mind feels the reach of its own reason: the sublime is in us, not in the mountain {kant1790}.', 'idea'],
  ['1795', 'Adam Smith', 'Wonder, surprise and admiration are three different feelings. Science begins when wonder disturbs the imagination, and a good theory calms it {smith1795}.', 'idea'],
  ['1872', 'Charles Darwin', 'The Expression of the Emotions: the face of astonishment, with raised brows, wide eyes and an open mouth.', 'idea'],
  ['1902', 'William James', 'The Varieties of Religious Experience: individual religious feeling becomes a subject for psychology {james1902}.', 'idea'],
  ['1912', 'Émile Durkheim', 'Collective effervescence: the force a gathered group feels and credits to something sacred {durkheim1912}.', 'idea'],
  ['1917', 'Rudolf Otto', 'The “numinous”: a mystery that makes one tremble and draws one in at the same moment {otto1917}.', 'idea'],
  ['1948', 'Barnett Newman', '“The Sublime Is Now”: painters can make “cathedrals” out of “our own feelings” {newman1948}.', 'idea'],
  ['1959 to 1964', 'Abraham Maslow', 'Peak experiences: moments of wonder and awe as part of a healthy life.', 'idea'],
  ['1996', 'Ullman and Wade', '“Shock and awe” becomes the name of a military strategy: awe as a weapon {ullman1996}.', 'idea'],
  ['2003', 'Keltner and Haidt', 'The first modern theory: perceived vastness and a need for accommodation {keltner2003}.', 'theory'],
  ['2007', 'Shiota, Keltner and Mossman', 'The first experiments on what elicits awe and how it changes the sense of self {shiota2007}.', 'data'],
  ['2012 to 2015', 'Rudd; Piff; Stellar', 'Awe is linked to a fuller sense of time, to generosity and to lower inflammation {rudd2012,piff2015,stellar2015}.', 'data'],
  ['2017', 'Gordon; Bai; Yaden', 'A threat-based kind of awe; the small self in two cultures; awe placed in a family of self-transcendent experiences {gordon2017,bai2017,yaden2017}.', 'data'],
  ['2019', 'Yaden; van Elk', 'A six-part scale to measure awe, and one of the first brain-scan (fMRI) studies of awe itself {yaden2019,vanelk2019}.', 'data'],
  ['2021 to 2024', 'McPhetres; Stellar; Aepfelbacher', 'Goosebumps turn out to be a poor marker of awe; awe carries more fear in China than in the United States; a drug, ketamine, raises scores on an awe scale {mcphetres2021,stellar2024,aepfelbacher2024}.', 'data'],
  ['2025 to 2026', 'Lin; Monroy; Graziosi', 'A meta-analysis finds a moderate effect on helping; a first small trial of awe as a treatment; direct replications of three classic experiments mostly fail {lin2025,monroy2025,graziosi2026}.', 'data']
];
window.AWE.matters = [
  { name: 'Therapeutic effects', c: 'var(--c-wonder)',
    known: 'In one small trial with healthy older adults, a weekly 15-minute walk on which they were asked to look for awe (an “awe walk”) raised day-to-day positive emotions over eight weeks, but anxiety, depression and life satisfaction did not change {sturm2022}. Awe felt on a rafting trip predicted better well-being a week later in veterans and in young people, in a study without a comparison group {anderson2018}. Immersive video and virtual reality can produce awe on demand {chirico2017,chirico2018}, and one proposal is that therapy with psilocybin, the psychedelic compound of “magic” mushrooms, helps by producing awe {hendricks2018}.',
    strength: 'One small trial in healthy older adults, one small waiting-list trial in long COVID, and one uncontrolled follow-up of a week.', open: 'For whom does it work, at what dose, and for how long?' },
  { name: 'Prosocial behavior', c: 'var(--c-amuse)',
    known: 'After awe, people were more generous and more helpful {piff2015}, and they described themselves as part of something larger than themselves {bai2017,shiota2007}.',
    strength: 'Several experiments, mostly with students, awe brought on by a short video or a memory, and measures taken minutes later.', open: 'Does it change what people do a month later? Does threat-based awe have the same effect?' },
  { name: 'Flourishing and thriving', c: 'var(--c-pleasure)',
    known: 'Awe goes with a sense that time is plentiful {rudd2012} and with lower levels of an inflammation marker {stellar2015}. Time in nature, a common source of awe, lowered rumination (going over the same worries again and again) {bratman2015}. One model joins such findings into five pathways from awe to mental and physical health {monroy2023}.',
    strength: 'Mostly correlations and short-term effects.', open: 'Is awe the cause, or do healthy and curious people simply feel more of it?' }
];
