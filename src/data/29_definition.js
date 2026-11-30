/* How well accepted is "awe = vastness + need for accommodation"? Condensed from research2/notes_K.md (checked 30 November 2026).
   Ids in braces are Library records. Numbers from the awe scale paper were read in its full text. */
window.AWE = window.AWE || {};
window.AWE.defStatus = {
  verdict: 'The standard working definition: widely used, rarely tested, with one better supported leg and one weaker, little tested leg.',
  intro: [
    'Most researchers start from Keltner and Haidt (2003): awe arises when something seems vast, far beyond our usual frame of reference, and does not fit what we already know, so that the mind has to stretch {keltner2003}. A 2026 review of 168 publications on awe found that most of them rest on this approach without putting it to the test {katz2026}.',
    'The authors never offered it as settled. They called it a prototype approach, written “with some trepidation, in the absence of empirical evidence” {keltner2003}. The paper behind the main awe scale calls the definition widespread and, in the same sentence, says that “a more robust definition may be necessary” {yaden2019}.'
  ],
  legs: [
    { name: 'Vastness', mark: 2, label: 'measured, supported, but elastic', text: 'Where the two parts are measured, vastness is the one most tied to awe {goclowska2023}. But the word has been stretched from physical size to fame and authority (already in 2003), then to ideas, skill and moral courage {chirico2018b} {gottlieb2018}. If anything that awes can be called vast “in some sense”, the claim can no longer fail. In one study of building interiors, ornament was reported to predict awe separately from sheer size {negami2021}, and people close to us can evoke awe {graziosi2021}.' },
    { name: 'Need for accommodation', mark: 1, label: 'rarely measured, weaker support', text: 'This half “has only rarely been investigated” {chirico2016}. Among 1,137 people describing an intense awe memory, their awe rating correlated .41 with the vastness questions and .09 with the accommodation questions {yaden2019}. (All of them were describing awe, so this shows what rises with more awe; it does not compare awe with other feelings. On the paper’s two other measures the gap was smaller: .36 against .25, and .30 against .19.) The felt need to rethink was present in awe but stronger in horror, so it does not set awe apart {taylor2019}. And awe followed expectations that were exceeded, not contradicted {goclowska2023}.' }
  ],
  rivals: [
    ['Awe as self-transcendence', 'The core is a quieter self and a stronger sense of connection; vastness is only one way to get there.', '{stellar2017} {chirico2018b} {yaden2017}'],
    ['Awe as a knowledge emotion', 'Awe marks a gap between what we meet and what we know, and moves people to explain. This reading leans on the less tested half.', '{valdesolo2017} {gottlieb2018} {mcphetres2019}'],
    ['Awe as a mixed emotion', 'Awe is pleasure and fear felt together, in proportions that vary with the trigger and the culture.', '{stellar2024} {chaudhury2022} {arcangeli2020}'],
    ['Awe as the response to the sublime', 'Awe is what earlier writers called the experience of the sublime: overwhelmed and uplifted at once.', '{clewis2021} {brady2013} {burke1757} {kant1790}']
  ],
  also: 'A fifth position questions the question. Barrett argued that anger, sadness and fear are not categories carved in nature {barrett2006}. If the same holds for awe (an extension she did not make herself), then “what awe is” depends partly on how a language community uses the word. Two researchers who studied their own experience of awe and wonder concluded that vastness and the need to adjust are possible, not necessary, features of either {weger2021}. Japanese awe words carry fear and respect toward beings beyond the human scale {nakayama2020}, and Chinese participants reported more fear during awe than Americans {stellar2024}.',
  moved: 'The center of the concept has moved twice. In 2003 the model case was a subordinate facing a powerful leader, and a response to great virtue without vastness was to be called elevation, not awe {keltner2003}. By 2007 the typical triggers were nature and information, with other people out of the center {shiota2007}. By 2023 the same research group reported other people’s moral beauty as the most common source of awe {keltner2023book}.',
  scales: 'Questionnaires do not rescue the formula. One awe scale found six parts (altered time, smaller self, connectedness, vastness, bodily sensations, need for accommodation), and a one-part model fitted badly {yaden2019}. A second scale by another team found four parts, with neither of the two ingredients as a part of its own {krenzer2020}.',
  ask: [
    'If every trigger of awe can be redescribed as “vast in some sense”, what observation would count against the definition? Design one study that could fail: for example a small, intricate object against a large, plain one, matched for novelty, with no use of the word “awe”.',
    'In 2003 a response to great virtue was called elevation. In 2023 moral beauty is reported as the most common source of awe. Did the emotion change, the word, or the definition?'
  ],
  geo: 'For a map maker: vastness can be defined exactly, for example as the area visible from a point. The need for accommodation cannot, because it depends on what the observer already knows. A map of awe potential is therefore a map of the better supported half of the definition.'
};
