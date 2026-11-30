/* The Lab: ten studies as experiments. Numbers come from research2/lab/*.json (each number there carries its source and a
   confidence); anything the paper does not report is marked as an assumption on the page.
   take: the task a student does (kind: circle, time, digits, skies, guess, cards, hand, none).
   sim: the study as a simulation (kind: two, forest, hearts). level: 0 did not hold up, 1 uncertain, 2 probably real, 3 well supported. */
window.AWE = window.AWE || {};
window.AWE.labOrder = ["smalley2023b", "bai2017", "piff2015", "rudd2012", "valdesolo2014", "mcphetres2021", "preuschoff2011", "opioid-music", "konvalinka2011", "lin2025"];
window.AWE.labData = {
 "smalley2023b": {
  "title": "Six skies over the same view",
  "kicker": "Awe · 2,509 online participants, 2023",
  "question": "How does changing the sky affect the awe people feel when they look at the same place?",
  "ids": [
   "smalley2023b"
  ],
  "take": {
   "kind": "skies",
   "images": [
    {
     "img": "dawn_e",
     "name": "Sunrise"
    },
    {
     "img": "dawn_d",
     "name": "Twilight colors"
    },
    {
     "img": "dawn_blue",
     "name": "Blue sky at midday"
    },
    {
     "img": "dawn_storm",
     "name": "Storm"
    },
    {
     "img": "dawn_rainbow",
     "name": "Rainbow"
    },
    {
     "img": "dawn_a",
     "name": "Night with stars"
    }
   ],
   "intro": "You will see the same mountain view under six skies. Rate how much awe or wonder each picture gives you, from 1 for very little to 7 for a great deal.",
   "outro": "In the study, sunrise and sunset were the most valued skies. A later paper says the night scene drew some of the lowest awe scores {smalley2023b}. The course could not read the average rating for each sky, so there is no published number to set beside yours. The study differed from this page: other pictures, a computer-made city or nature view, and a 0 to 10 scale (known only from a news report). You are one person, rating once, who knows the idea: a demonstration, not data.",
   "cls": "Use the class tally to compare favorite skies, then ask students who chose different skies what caught their eye.",
   "tally": {
    "label": "Which sky gave you the most awe?",
    "options": [
     "Sunrise",
     "Twilight",
     "Blue sky",
     "Storm",
     "Rainbow",
     "Stars"
    ],
    "groups": [
     "Class"
    ]
   }
  },
  "sim": {
   "kind": "two",
   "unit": "awe rating (0 to 10)",
   "a": {
    "name": "Sunrise or sunset",
    "mean": 7,
    "sd": 2
   },
   "b": {
    "name": "Blue sky",
    "mean": 6,
    "sd": 2
   },
   "n": 30,
   "nMin": 20,
   "nMax": 600,
   "min": 0,
   "max": 10,
   "integer": true,
   "intro": "Each dot is one simulated person's awe rating, a whole number from 0 to 10. The averages behind the dots are invented for teaching: the course could not read the paper's numbers.",
   "try": "The study had 2,509 people; this simulator stops at 600 per group. Run it 100 times with 30 per group, then 100 times with 600. Count how often sunrise or sunset comes out clearly ahead. No expected count is given, because the true averages are not known here.",
   "assumed": "Every number here is invented for teaching and is not from the paper: averages of 7 and 6, a spread of 2 points (how far ratings usually fall from the average), and a starting group of 30. The 0 to 10 scale comes from a news report and was not checked against the paper {smalley2023b}. In the study the same person rated every sky; the simulator draws two separate groups, a simpler design."
  },
  "did": [
   "Each of 2,509 people online was placed at random with a city view or a nature view. Both were made on a computer with the same layout {smalley2023b}.",
   "Each person saw that view under six skies: sunrise, midday blue sky, thunderstorm, rainbow, sunset, and night with moon and stars. For each picture they rated beauty, rated awe and wonder with one question, and said what they would pay to visit {smalley2023b}."
  ],
  "found": [
   "The nature view got higher ratings overall. A rainbow, a storm or nightfall each made the gap between city and nature smaller {smalley2023b}.",
   "Sunrise and sunset were the most valued skies in both settings, in what people said they would pay. Higher beauty and awe ratings explained part of that value {smalley2023b}.",
   "News reports, not checked against the paper, add that people would pay almost 10 percent more to visit the nature view at sunrise than at midday, and that in the city view the rainbow drew the most awe {smalley2023b}."
  ],
  "since": [
   "The search for this course found no direct repeat of the six-sky design. It did not cover every paper that cites the study.",
   "A related 2026 study by Martens and colleagues showed real photographs to 99 people. On a scale from 1 to 7, awe averaged 3.97 for star photographs against 2.63 for city photographs. That contrasts with the low awe for the computer-made night scene, but the pictures and the comparison differ, so it is not a repeat.",
   "The course read only the abstract, news reports and that later paper. A 2026 paper on skies by the same group was not read."
  ],
  "level": 2,
  "verdict": "One large study shows a clear pattern, but no independent repeat was found: treat the order of the skies as promising and the sizes as unknown here {smalley2023b}.",
  "discuss": [
   "The sky changed and the land stayed the same. Is awe about the place or the moment, and what should a map of awe-inspiring places show?",
   "How could you tell whether people rated sunset high because they guessed what the researchers expected?",
   "The computer-made night scene scored low on awe, yet real star photographs scored high elsewhere. What does a screen image of the night leave out?"
  ],
  "project": "Show students a photograph and a computer image of the same night sky, vary which comes first, and compare their awe ratings.",
  "img": "dawn_rainbow"
 },
 "bai2017": {
  "title": "Draw yourself at Yosemite",
  "kicker": "Awe · 1,178 adult tourists, 2017",
  "question": "Did visitors at Yosemite draw themselves smaller than visitors at Fisherman's Wharf?",
  "ids": [
   "bai2017",
   "piff2015",
   "sturm2022",
   "graziosi2026",
   "perlin2020"
  ],
  "take": {
   "kind": "circle",
   "awe": "dawn_d",
   "neutral": "neutral_street",
   "secs": 15,
   "intro": "At Yosemite and at Fisherman's Wharf, each tourist picked the one circle of seven that best stood for the self {bai2017}. Here you see two pictures, a twilight view from a summit and an ordinary street, for 15 seconds each, and pick a circle after each. The real tourists stood in a real place and saw only one site. This is a taste of the measure, not a copy of the study.",
   "outro": "The average pick was 3.96 at Yosemite and 5.20 at Fisherman's Wharf, where 1 is the smallest circle {bai2017}. Each of those 1,078 tourists was asked once, at one site. You saw both pictures and knew the idea: a demonstration, not data."
  },
  "sim": {
   "kind": "two",
   "skew": true,
   "unit": "size of the self drawing (grid squares)",
   "a": {
    "name": "Tunnel View, Yosemite",
    "mean": 43.0,
    "sd": 51.7
   },
   "b": {
    "name": "Fisherman's Wharf, San Francisco",
    "mean": 64.54,
    "sd": 50.5
   },
   "n": 50,
   "nMin": 20,
   "nMax": 600,
   "min": 0,
   "max": 920,
   "integer": true,
   "intro": "This simulator uses the drawings, not the circles. Each dot is one simulated tourist, placed at the number of grid squares the drawn figure covers. The real study counted 1,107 drawings, roughly 550 per site.",
   "try": "Start with 50 per group and press “Run it 100 times”. If the published averages were the truth, about 61 of 100 repeats find the difference. With 20 per group, about 36 do. With 550, close to the real study, almost all do. Then choose “No effect at all” and count the false alarms.",
   "assumed": "The averages are from the paper. It gives no spread for the drawings, only standard errors (how precisely each average is known). The spreads here were rebuilt from those with a guessed split into 595 and 512 drawings, so they are rough. The skewed shape, many small figures and a few very large ones, is an assumption. The figures 61, 36 and almost 100 of 100 were computed for this course, not taken from the paper."
  },
  "did": [
   "Research assistants stopped 1,178 adult tourists: 633 at Tunnel View, a famous overlook of Yosemite Valley, and 545 at Fisherman's Wharf, a busy waterfront in San Francisco. Nobody was assigned to a site or measured before arriving {bai2017}.",
   "Each tourist rated felt awe, picked one of seven circles to stand for the self, then drew themselves at that place on graph paper and wrote “Me” next to the figure. Assistants counted the squares each figure covered {bai2017}."
  ],
  "found": [
   "Awe was higher at Yosemite: 5.38 against 3.21 on a scale from 1 to 7. The circle pick was smaller there: 3.96 against 5.20 {bai2017}.",
   "Across 1,107 drawings, the figure covered 43.00 squares on average at Yosemite and 64.54 at the Wharf, about 33 percent smaller. The written “Me” was smaller too. But Yosemite tourists were also younger, less tired and more often on a first visit {bai2017}."
  ],
  "since": [
   "The search for this course found no repeat of the two-site drawing study. In a related study, 52 older adults took weekly walks. Those asked to look for awe filled less and less of their selfies with themselves {sturm2022}.",
   "Edwards and colleagues (2025) measured self-size before and after in four experiments. It fell after a Northern Lights video (228 students). It fell slightly after a nature video (403 adults), but not clearly more than after a funny video. Writing about awe (603 adults) and pleasant awe pictures (397 adults) did not shrink it; fearful pictures did.",
   "In a direct repeat of a writing experiment from another paper {piff2015}, with 188 people, awe writers agreed more with a small-self statement than pride writers {graziosi2026}. van Elk and colleagues (2016) reported smaller estimates of one's own body size with awe; only the summary was read."
  ],
  "level": 2,
  "verdict": "Feeling smaller during awe shows up in circles, drawings, selfies and ratings, but the Yosemite study had no random assignment and no before measure, and newer experiments find a smaller, less steady effect.",
  "discuss": [
   "The tourists chose their own site, and the Yosemite group was younger, less tired and more often on a first visit. What besides awe could make them draw themselves smaller?",
   "On a page of fixed size, a mountain in your picture leaves less room for your own figure. Is a small drawing a small self, or only a big scene?",
   "In the simulator, 20 tourists per site often missed the gap and 550 per site almost never did. What does a large sample solve, and what does it leave unsolved when people choose their own site?"
  ],
  "project": "Randomly assign students to a grand view or an ordinary view, take the circle pick before and after, and ask each student what guided the choice.",
  "img": "dawn_d"
 },
 "piff2015": {
  "title": "Tall trees and spilled pens",
  "kicker": "Awe · 90 undergraduates, 2015",
  "question": "Do students pick up more spilled pens after looking up at tall trees than after looking up at a building?",
  "ids": [
   "piff2015",
   "graziosi2026",
   "lin2025"
  ],
  "take": {
   "kind": "hand",
   "n": 12,
   "intro": "In the real study, each student looked up at tall trees or at a building for one minute. Then the experimenter spilled 11 pens and counted how many the student picked up {piff2015}. A web page cannot spill pens, so here you are the experimenter. Each click brings one simulated student, drawn from the published averages.",
   "outro": "With 90 real students, the averages were 7.70 pens after the trees and 7.02 after the building {piff2015}. With 12 simulated students, yours can land far from those, or in the opposite order. This is a demonstration, not data."
  },
  "sim": {
   "kind": "two",
   "unit": "pens picked up (0 to 11)",
   "a": {
    "name": "Looked up at tall trees",
    "mean": 7.7,
    "sd": 0.71
   },
   "b": {
    "name": "Looked up at a building",
    "mean": 7.02,
    "sd": 1.98
   },
   "n": 45,
   "nMin": 10,
   "nMax": 300,
   "min": 0,
   "max": 11,
   "integer": true,
   "intro": "The real study had 90 students. The paper gives no group sizes, so the simulator starts with 45 per group. Each dot is one simulated student, placed at the number of pens picked up.",
   "try": "Keep 45 per group and press “Run it 100 times”. If the published averages were the truth, about 58 of 100 repeats find the difference. With “Half as large”, expect about 20. With “No effect at all”, about 5 still show a clear difference, in either direction: each is a false alarm.",
   "assumed": "Averages and spreads are from the paper. The group size of 45 is an assumption (the overall average suggests about 42 and 48). Single pen counts were not published, so the bell shape, rounded to whole pens, is also an assumption. The figures 58, 20 and 5 of 100 were computed for this course, not taken from the paper."
  },
  "did": [
   "Each student met an experimenter in a grove of eucalyptus trees more than 200 feet tall and was told the study was about vision. By chance, the student looked up for one minute at the trees or at a tall, ordinary building next to them. The experimenter, who knew where the student had looked, then spilled 11 pens as if by accident and counted how many the student picked up {piff2015}."
  ],
  "found": [
   "The tree group picked up 7.70 pens on average and the building group 7.02, a difference of 0.68 pens. If the view made no difference, a gap this large would appear by chance in about 4 of 100 studies. Counts varied much more in the building group: a spread (standard deviation) of 1.98 pens against 0.71 {piff2015}.",
   "In a separate test with 49 people, the trees gave more awe than the building (5.40 against 2.42 of 7) but also more happiness (5.12 against 3.88) {piff2015}."
  ],
  "since": [
   "The search for this course found no direct repeat of the grove study. A virtual reality version of the pen spill, with 91 people, found more awe after a zoom-out view of Earth than after a white room, but no clear difference in helping {graziosi2026}.",
   "The same team repeated another experiment from the 2015 paper with 188 people: writing about awe had no clear effect on ethical choices. In two more studies, with 625 and 570 people, awe did not change self-reported helpfulness {graziosi2026}. An unpublished student poster (Nguyen and Quinn, 2019) reports a failed repeat, without numbers. Prade and Saroglou (2016) reportedly found more intention to help after awe; that paper was not read.",
   "A meta-analysis, a study that pools many studies, found that awe raised helping on average. Only 15 of its results came from real-world settings, and their range includes no effect {lin2025}."
  ],
  "level": 1,
  "verdict": "The grove study has no direct repeat so far, later tests found no clear effect of awe on helping or ethical choices, and pooled evidence from real-world settings is weak: plausible, not secure.",
  "discuss": [
   "The spread was 1.98 pens in the building group and 0.71 in the tree group. Did the trees change everyone a little, or a few people a lot? What single counts would show it?",
   "With 45 per group, the simulator found the published difference in about 58 of 100 repeats. What does that say about one study of 90 students with no direct repeat?",
   "The trees also gave more happiness, and the experimenter knew where the student had looked. What would you change so that you could say it was awe?"
  ],
  "project": "Propose a direct repeat in which the person who spills the pens does not know where the student looked, and every pen count is published.",
  "img": "tree_a"
 },
 "rudd2012": {
  "title": "Feeling you have time to spare",
  "kicker": "Awe · 63 students, 2012",
  "question": "Do students feel they have more time after watching an awe video than after watching a happy video?",
  "ids": [
   "rudd2012",
   "vanelk2020",
   "graziosi2026"
  ],
  "take": {
   "kind": "time",
   "awe": "aur_c",
   "neutral": "neutral_room",
   "secs": 20,
   "target": 10,
   "intro": "The original study did not use this task. It used a questionnaire about how much time people felt they had, after an awe video or a happy video {rudd2012}. Here you look at an aurora and a plain room for 20 seconds each, then hold a button for what feels like 10 seconds. That tests how long seconds seem to last, which is a different thing.",
   "outro": "The original study measured no button holds. On its questionnaire, the awe group scored 3.38 of 7 and the happy group 2.44 {rudd2012}. A later lab study, closer to your task, found no change in judged duration after awe videos {vanelk2020}. One person, once, knowing the idea: a demonstration, not data."
  },
  "sim": {
   "kind": "two",
   "unit": "felt time available (1 to 7)",
   "a": {
    "name": "Awe video",
    "mean": 3.38,
    "sd": 1.49
   },
   "b": {
    "name": "Happiness video",
    "mean": 2.44,
    "sd": 1.2
   },
   "n": 32,
   "nMin": 10,
   "nMax": 400,
   "min": 1,
   "max": 7,
   "presets": [
    [
     "As published",
     1
    ],
    [
     "Half as large",
     0.5
    ],
    [
     "No effect at all",
     0
    ]
   ],
   "intro": "The real study had 63 students. The paper gives no group sizes, so the simulator starts with 32 per group. Each dot is one simulated student's score on the time questionnaire. Higher means more time.",
   "try": "Leave the group size at 32 and press “Run it 100 times”. If the published averages were the truth, about 80 of 100 repeats find the difference. Then choose “Half as large” and count how many find it. Last, choose “No effect at all” and count the false alarms.",
   "assumed": "Averages and spreads are from the paper. The split of the 63 students is an assumption: 32 per group makes 64, one more than the real study. The bell shape, cut off at 1 and 7, is also an assumption. The 80 of 100 was computed for this course, not taken from the paper."
  },
  "did": [
   "Sixty-three students first unscrambled sets of words, half of them about time being short, to make everyone feel short of time. Each then watched one 60-second television commercial: people meeting either vast, lifelike images such as waterfalls and whales, or rainbow confetti and a joyful parade {rudd2012}.",
   "Then they rated four statements from 1 to 7, such as “I have lots of time in which I can get things done”. The average is the score for felt time available {rudd2012}."
  ],
  "found": [
   "Felt time available averaged 3.38 after the awe commercial and 2.44 after the happiness commercial. If the commercials made no difference, a gap this large would appear by chance in about 1 of 100 studies. The awe group did feel more awe: 6.06 against 3.84 {rudd2012}.",
   "In another experiment, 105 online adults who read a story about seeing Paris from the Eiffel Tower felt they had more time than readers of a plain tower story (3.83 against 3.09). The story raised awe only a little: 2.98 against 2.25 {rudd2012}."
  ],
  "since": [
   "A direct repeat of the tower story with 263 people found no clear difference in felt time: 3.29 after the Eiffel Tower story and 3.45 after the plain one. The story also failed to raise awe clearly (2.76 against 2.48), so the authors call the test inconclusive {graziosi2026}.",
   "Two small lab studies, with 18 and 29 people, used a different measure. Awe videos did not change how long people judged short vibrations on a fingertip to last, or, in the second study, how long the videos seemed {vanelk2020}.",
   "Three further studies, with 1,286 people in total, found no clear effect of awe on satisfaction with life, another claim of the 2012 paper. None measured felt time {graziosi2026}. The search for this course found no repeat of the commercial experiment."
  ],
  "level": 1,
  "verdict": "The original samples were small, the one direct repeat was inconclusive because its story did not raise awe, and a lab extension found no change in judged duration, so the claim is still untested.",
  "discuss": [
   "The questionnaire asks whether people feel they have time. The button, like the vibration study, asks how long a duration seems. Which should count as a test of the claim that awe expands time?",
   "In the 2026 repeat the tower story raised awe to only 2.76 of 7, and in the original to 2.98. Is that repeat a failure, an uninformative test, or a sign that the original story was too weak?",
   "If the true effect were half the published size, in how many of 100 simulated repeats did a study of this size find it?"
  ],
  "project": "Show each student an awe clip or a happy clip, then measure the time questionnaire, a button hold and felt awe in the same people.",
  "img": "aur_c"
 },
 "valdesolo2014": {
  "title": "Seeing a human hand in random digits",
  "kicker": "Awe · 120 people on a college campus, 2014",
  "question": "After feeling awe, are people more likely to see a plan behind events or a human hand in a string of digits?",
  "ids": [
   "valdesolo2014",
   "graziosi2026"
  ],
  "take": {
   "kind": "digits",
   "awe": "aur_b",
   "neutral": "neutral_room",
   "secs": 25,
   "strings": 10,
   "len": 12,
   "intro": "You will see one of two pictures, chosen at random, for 25 seconds. Then come 10 strings of digits. As in the study, you are told that a person made some and a computer made the others. Decide for each.",
   "outro": "A computer made every string at random. In the original studies, people rated such strings as more human-made after a nature video {valdesolo2014}. A 2026 repeat with 625 people found no such difference {graziosi2026}. This page differs from the study: a still picture, not a five-minute video; a choice, not a rating from 1 to 10; and a number and length of strings that we chose. You are one person, tested once, who knows the idea: a demonstration, not data.",
   "cls": "Compare the two groups on the average number of strings each student called human-made.",
   "tally": {
    "label": "How many of the 10 strings did you say a person made?",
    "options": [
     0,
     1,
     2,
     3,
     4,
     5,
     6,
     7,
     8,
     9,
     10
    ],
    "groups": [
     "Saw the aurora",
     "Saw the plain room"
    ]
   }
  },
  "sim": {
   "kind": "two",
   "unit": "belief that a higher power controls events (1 to 10)",
   "a": {
    "name": "Awe video",
    "mean": 6.2,
    "sd": 2.4
   },
   "b": {
    "name": "Neutral video",
    "mean": 5.1,
    "sd": 2.4
   },
   "n": 40,
   "nMin": 10,
   "nMax": 400,
   "min": 1,
   "max": 10,
   "presets": [
    [
     "As first reported",
     1
    ],
    [
     "As in the 2026 repeat",
     0.69
    ],
    [
     "No effect at all",
     0
    ]
   ],
   "intro": "The first study had 120 people in three video groups. Each dot is one simulated person's belief rating, from 1 to 10. Each run draws two fresh groups and tests the gap between them.",
   "try": "Set the group size to 40 and run 'As first reported' 100 times: expect a clear difference, one that chance alone rarely produces, in about 5 of every 10 runs. Then try 'As in the 2026 repeat' and 'No effect at all', and count for yourself.",
   "assumed": "This world is rebuilt, not taken from the 2014 paper, which could not be opened. The averages of 6.2 and 5.1 come from one blog summary {valdesolo2014}. The spread of 2.4 points (how far ratings usually fall from the average) is borrowed from the 2026 repeat, and 40 per group is a guess. The repeat preset shrinks the gap to 0.69 of its size: 0.76 points (4.75 against 3.99) divided by 1.1 {graziosi2026}. The 5 in 10 figure was computed for this course."
  },
  "did": [
   "In the first study, 120 people each watched one five-minute video: nature scenes, funny animals, or a 1959 news interview. They then rated their awe, their belief in God, and how likely it is that God or another non-human being controls events, from 1 to 10 {valdesolo2014}.",
   "In other studies, people rated strings of random digits from 1, definitely random, to 10, definitely human {valdesolo2014}."
  ],
  "found": [
   "Belief that a higher power controls events was stronger after the nature video than after the comparison videos. A later replication plan puts the gap at about half the usual spread between people {valdesolo2014}.",
   "A blog summary, not checked against the paper, gives 6.2 after nature against 5.1 after the interview, and 5.7 against 5.1 for the digit strings.",
   "The authors' explanation: awe makes not knowing less comfortable, so people look for someone behind events {valdesolo2014}."
  ],
  "since": [
   "A 2026 repeat of the first study had 300 adults online. Awe rose again. Belief in a controlling higher power averaged 4.75 after nature, 4.39 after funny animals and 3.99 after the interview. Only the gap between nature and the interview was larger than chance would easily explain. The test across all three videos found no clear difference, and belief in God did not differ {graziosi2026}.",
   "With different clips, 625 people showed no difference in belief or digit ratings. Writing and virtual reality studies raised awe but not belief {graziosi2026}.",
   "A repeat registered in advance with the original first author tested about 296 students. The 2026 paper reports that awe rose and belief did not {graziosi2026}.",
   "A correction to the 2014 paper exists. Its text was not read for this course."
  ],
  "level": 0,
  "verdict": "The videos reliably produce awe, but the claim that awe raises belief in a higher power or makes people see design in noise did not hold up in larger repeats {graziosi2026}.",
  "discuss": [
   "In the 2026 repeat, nature beat the news interview on belief but not the funny animals. What does each comparison video rule out?",
   "At 40 per group, how often did 'As in the 2026 repeat' give a clear difference, and what does that say about trusting one study?",
   "Which patterns in the digits made you say that a person made a string?"
  ],
  "project": "Assign the three videos at random to groups large enough to find a small effect, and measure belief again one week later.",
  "img": "aur_b"
 },
 "mcphetres2021": {
  "title": "Watching for goosebumps during the northern lights",
  "kicker": "Awe · 210 undergraduates, 2021",
  "question": "When a video makes people feel more awe, does a camera see more goosebumps?",
  "ids": [
   "mcphetres2021",
   "mcphetres2024",
   "quesnel2018",
   "benedek2011"
  ],
  "take": {
   "kind": "guess",
   "question": "Out of 100 times the cameras saw goosebumps, about how many had a matching button press?",
   "total": 100,
   "answer": 32,
   "reveal": "In the preprint's results, 31.8 percent of the goosebump episodes the cameras saw had a button press inside a 16-second window {mcphetres2024}.",
   "intro": "This is a guess, not a test: a browser cannot film your skin. In a 2024 follow-up, 90 people watched emotional videos and pressed a button whenever they felt goosebumps, the small bumps that rise when body hair stands up. Cameras filmed their skin {mcphetres2024}.",
   "outro": "The sources disagree on what this number means. The preprint's results count camera episodes that had a button press. The journal summary counts button presses that had a camera episode. With 1,447 presses and 1,012 episodes, both cannot be 31.8 percent {mcphetres2024}. This page follows the preprint. Your guess is a demonstration, not data."
  },
  "sim": {
   "kind": "two",
   "unit": "people with goosebumps seen by the camera",
   "a": {
    "name": "Awe video",
    "p": 0.038
   },
   "b": {
    "name": "Control video",
    "p": 0.008
   },
   "n": 133,
   "nMin": 20,
   "nMax": 600,
   "intro": "The first group in 2021 had 133 students. Each dot is one simulated student: yes if the camera saw goosebumps during the video, no if not.",
   "try": "Set the group size to 133 and run it 100 times. Count how often the awe video shows clearly more goosebumps; the real counts were 5 people against 1. For self-report the picture differs: average goosebump ratings were 3.07 after the northern lights and 1.6 after the funny clip, on a scale from 1 to 7 {mcphetres2021}.",
   "assumed": "The supplement prints counts: goosebumps on camera in 5 people during the northern lights and 1 during the funny clip {mcphetres2021}. It prints no group size. The shares used here, 3.8 and 0.8 percent, assume 133 people; another table in the supplement fits about 115. The same students watched both videos, but the simulator draws two separate groups, because the paper does not show who had goosebumps in both."
  },
  "did": [
   "In the first group, 133 students wore a small camera on one forearm. They watched a funny animal clip, then an advert with a surprise ending and a northern lights video in a headset. After each they rated awe, goosebumps and chills, a shiver that can come without raised hairs {mcphetres2021}.",
   "A second group of 77 students watched physics clips and a Planet Earth montage. Assistants who did not know which video was which scored the skin footage {mcphetres2021}."
  ],
  "found": [
   "The northern lights raised awe: 5.24 on average, on a scale from 1 to 7, against 2.9 for the funny clip {mcphetres2021}.",
   "The camera saw goosebumps in 3 percent of viewings: 1 person during the funny clip, 6 during the advert and 5 during the northern lights. Yet 59 percent of the goosebump ratings were above 'not at all' {mcphetres2021}.",
   "In neither group did students who felt more awe show more goosebumps on camera {mcphetres2021}."
  ],
  "since": [
   "The search for this course found no repeat of the awe experiment by an independent lab.",
   "Two earlier studies saw goosebumps more often: in 7 of 16 people during four virtual reality scenes, with no comparison condition {quesnel2018}, and in 40 percent of 50 people who heard music and film sound, a study not about awe {benedek2011}.",
   "Later work from the same lab agrees that reports and cameras match poorly. In 2024, filming four body sites instead of one did not clearly improve the match {mcphetres2024}. Another paper from the lab saw goosebumps in half of 80 people; emotion ratings mostly did not predict them. The authors also cite a 2020 study with similarly low rates; it was not read here."
  ],
  "level": 2,
  "verdict": "In these lab videos, goosebumps on camera did not clearly rise with awe, and the same lab later found that reports and cameras match poorly; no independent lab has repeated the experiment {mcphetres2021} {mcphetres2024}.",
  "discuss": [
   "The northern lights raised goosebump ratings, yet the camera saw goosebumps in 5 people. Were students misreporting, feeling chills, or having goosebumps where the forearm camera could not see?",
   "What study could separate 'awe does not cause goosebumps' from 'these videos were not strong enough'?",
   "The 31.8 percent can mean the share of button presses with a visible episode, or the reverse. Which matters to a researcher who uses a goosebumps questionnaire?"
  ],
  "project": "Let students choose a place to visit in virtual reality, and compare their awe ratings and filmed goosebumps with classmates assigned the same place.",
  "img": "body_goose"
 },
 "preuschoff2011": {
  "title": "The card game that widens your pupil",
  "kicker": "Amazement · 12 people, 2011",
  "question": "Does the pupil track how surprising an outcome is, and not whether you won?",
  "img": "lab_cards",
  "ids": [
   "preuschoff2011",
   "joshi2016"
  ],
  "take": {
   "kind": "cards",
   "rounds": 10,
   "intro": "This is the game twelve people played in a dark room in Marburg while a camera watched their pupils. You bet one dollar that the second of two cards will be higher or lower than the first, before you see either. Then the cards are turned one at a time. After each round, say how surprised you were.",
   "outro": "In the study, the pupil was larger about one second after a surprising second card, and it made no difference whether the bet was won or lost {preuschoff2011}. If your own ratings follow the model’s surprise more closely than they follow winning and losing, you have felt the same thing from the inside."
  },
  "sim": {
   "kind": "two",
   "unit": "pupil change after the second card (percent, assumed scale)",
   "a": {
    "name": "Surprising cards",
    "mean": 3,
    "sd": 4
   },
   "b": {
    "name": "Expected cards",
    "mean": 0,
    "sd": 4
   },
   "n": 12,
   "nMin": 6,
   "nMax": 120,
   "intro": "The study had 12 people. Each dot below is one simulated person’s average pupil change. Run the study many times and see how often 12 people are enough.",
   "try": "Set the group to 12 and run it 100 times. Then set the true effect to “none” and run it again: how many of those false alarms would have been published?",
   "assumed": "The paper reports when the pupils differed and how strongly pupil size followed surprise (r = 0.76 across card and outcome pairs), but not the size of the difference in plain units or its spread. Both numbers here are assumptions, chosen to show the logic."
  },
  "did": [
   "Twelve volunteers sat in a dark, sound-proof room and looked at a dot. A voice read out two cards from a deck of ten, five seconds apart. Nothing on the screen changed, so any change in the pupil could not come from light."
  ],
  "found": [
   "About one second after the second card, pupils were larger when the outcome was surprising than when it was expected. Whether the dollar was won or lost made no difference {preuschoff2011}.",
   "After the first card, pupils were larger for the cards that settle the bet at once (a 1 or a 10) than for the cards that leave it open."
  ],
  "since": [
   "Later studies with other games also found that the pupil widens with surprise. No direct repeat of this twelve-person card game was found.",
   "The step from pupil to norepinephrine remains an assumption: in monkeys the pupil follows the locus coeruleus, but it follows other brain areas too {joshi2016}."
  ],
  "level": 2,
  "verdict": "The idea has held up across different tasks; the size of the effect was never reported in plain units.",
  "discuss": [
   "After the first card the pupil was larger for the sure cards, where nothing is uncertain. Does that fit “the pupil tracks uncertainty” or “the pupil tracks surprise”?",
   "The model’s surprise correlates 0.96 with the plain size of the error in expected reward. What new game would pull the two apart?",
   "The title of the paper names noradrenaline, yet only pupil size was measured. What would you need before saying that the wide eyes of awe are a locus coeruleus signal?"
  ],
  "project": "Wide eyes are part of the awe face. Nobody has tracked the pupil during an awe scene while holding the brightness of the picture constant."
 },
 "opioid-music": {
  "title": "A favourite song after an opioid blocker",
  "kicker": "Musical pleasure · 15 listeners, 2017",
  "question": "Does blocking the brain’s opioid signals make a favourite song feel less pleasurable?",
  "ids": [
   "mallik2017",
   "laeng2021",
   "masherrero2023",
   "ferreri2019",
   "goldstein1980",
   "putkinen2025"
  ],
  "take": {
   "kind": "guess",
   "question": "If the reported drop in pleasure is real, how many of 100 repeats with 15 listeners would detect it?",
   "total": 100,
   "answer": 36,
   "reveal": "About 36 of 100. This figure was calculated for this course. It is not printed in the paper {mallik2017}.",
   "intro": "In Montreal, 15 listeners heard favourite music after a pill that blocks opioid signals, the brain’s morphine-like messages, and again after a placebo, a pill with no drug {mallik2017}. You get no pill on this page. Guess how often a study of that size would detect a real drop in pleasure.",
   "outro": "The real listeners rated favourite music 6.33 out of 10 after placebo and 5.78 after the blocker {mallik2017}. Your guess is a demonstration, not data: it says nothing about the pill."
  },
  "sim": {
   "kind": "two",
   "paired": {
    "sd": 1.24
   },
   "unit": "rated pleasure (0 to 10)",
   "a": {
    "name": "Placebo",
    "mean": 6.33,
    "sd": 0.97
   },
   "b": {
    "name": "Opioid blocker",
    "mean": 5.78,
    "sd": 1.01
   },
   "n": 15,
   "nMin": 8,
   "nMax": 120,
   "min": 0,
   "max": 10,
   "presets": [
    [
     "As first reported (2017)",
     1
    ],
    [
     "Half as large",
     0.5
    ],
    [
     "No effect, as in the two later studies",
     0
    ]
   ],
   "intro": "Each dot is one simulated listener’s pleasure rating after one pill. Every listener is rated after both pills, and the test uses each listener’s own difference.",
   "try": "Set the group to 15 and run it 100 times: with the effect as first reported, expect a detected drop in about 36 runs. At 49, the Oslo size, expect about 86. Then choose no effect and count the runs that still detect a difference.",
   "assumed": "Only the averages, 6.33 and 5.78, are printed in the paper {mallik2017}. The spread of each listener’s own difference, 1.24 points, is an uncertain reconstruction from the reported test result, assuming each listener was compared with themselves. The spread between listeners, 0.97 and 1.01, was calculated from the paper’s error bars. The 36 and 86 were calculated for this course and come from no paper. The half and zero effects are teaching choices. The Oslo averages are unknown {laeng2021}."
  },
  "did": [
   "Listeners in Montreal brought music they loved. On two visits a week apart, each swallowed a capsule an hour before listening: 50 mg of naltrexone, which blocks opioid receptors, or a placebo. Neither they nor the researchers knew which {mallik2017}.",
   "They moved a slider to show their pleasure while sensors recorded smile and frown muscles. Of 21 volunteers, 4 withdrew after reacting to the blocker and equipment errors cost 2 more {mallik2017}."
  ],
  "found": [
   "Ratings of favourite music averaged 6.33 out of 10 after placebo and 5.78 after the blocker. Smile and frown muscles were both less active after the blocker {mallik2017}.",
   "The authors reported the drop as passing the usual cutoff: a result that chance would produce fewer than 5 times in 100 if the pill did nothing. Recalculated for this course from their printed test value, it is 5.4 in 100 if only a drop was tested and 10.7 if a change in either direction was tested. A second test in the paper, which redraws the data 2,000 times, did pass {mallik2017}."
  ],
  "since": [
   "In Oslo, about 49 listeners took the same blocker and dose. Rated pleasure did not change, but pupils were smaller during chills. Only the summary of that paper could be read {laeng2021} {masherrero2023}.",
   "In Barcelona, 21 listeners took the blocker, an opioid booster and a placebo. Neither drug changed rated pleasure or chills. Skin conductance, a sweat-based sign of arousal, was higher at peak moments after the booster than after the blocker {masherrero2023}.",
   "Later papers say a 1980 test of another blocker reduced music thrills in only some listeners {goldstein1980}. A 2025 scan study without drugs found more opioid tracer binding during favourite music {putkinen2025}. The search for this course found no direct repeat of the task’s dopamine version {ferreri2019}."
  ],
  "level": 0,
  "verdict": "Blocking opioids lowered rated pleasure in one study of 15 listeners. Two later studies did not find it again; only body signs of arousal changed there {laeng2021} {masherrero2023}.",
  "discuss": [
   "With 49 listeners, a real drop of that size shows up in about 86 of 100 runs. How much weight does that give the Oslo result?",
   "In both later studies the drug changed the body but not the rating {laeng2021} {masherrero2023}. Which would you trust to say what a listener felt?",
   "Four Montreal volunteers quit after reacting to the blocker {mallik2017}. How could side effects reveal which pill was taken, or lower pleasure on their own?"
  ],
  "project": "Record pupil size during the same songs while listeners rate both awe and pleasure, then compare the two kinds of moment.",
  "img": "w_music"
 },
 "konvalinka2011": {
  "title": "Watching a relative cross the coals",
  "kicker": "Shared heart rhythms · 38 walkers and spectators, 2011",
  "question": "Do the heart rates of spectators who know a fire-walker follow the walkers’ rises and falls more closely than those of visitors?",
  "ids": [
   "konvalinka2011",
   "fischer2014"
  ],
  "take": {
   "kind": "none"
  },
  "sim": {
   "kind": "hearts",
   "walkerBase": 125,
   "walkerPeak": 180,
   "relBase": 90,
   "relPeakRise": 40,
   "strBase": 70,
   "intro": "Each line is one person’s heart rate, one value every 5 seconds. One is a fire-walker; two are seated spectators. The names are hidden.",
   "try": "Run it and find the walker: his line jumps to about 180 beats per minute as he crosses the coals. Then decide which seated spectator is his wife and which is a visitor, from what each line does at that moment.",
   "assumed": "The lines are modelled on one published graph of a walker, his wife and a visitor. The values were read off that graph by eye, so they are approximate, and they show three people, not group averages. The walker’s 125 is his level during the ritual, not a resting rate. The wife’s rise of 40 is calculated: about 130 at his crossing minus a seated level of about 90. Picking the wife is practice in reading a graph, not a test of the finding {konvalinka2011}."
  },
  "did": [
   "At a midnight fire-walk in San Pedro Manrique, Spain, 28 people walked barefoot over 7 meters of coals, each in 4 to 5 seconds. Twelve of them wore a hidden chest belt that logged heart rate every 5 seconds {konvalinka2011}.",
   "So did 9 seated spectators who were relatives or friends of a walker, and 17 visitors with no local ties. The belts also recorded a resting period hours before the procession {konvalinka2011}.",
   "The researchers formed 6 pairs of each kind: a walker with his or her own relative or friend, that spectator with a different walker, and that walker with a visitor {konvalinka2011}."
  ],
  "found": [
   "In the published example, the walker reached about 180 beats per minute at his crossing and his seated wife spiked to about 130. The visitor’s line stayed near 70 {konvalinka2011}.",
   "The main analysis did not compare peaks. It looked for stretches in which two people’s heart rates moved through a similar sequence. Spectators who knew a walker shared more such stretches with walkers than visitors did, whether or not the walker in the pair was the one they knew {konvalinka2011}.",
   "Related pairs were already more alike in the resting period. Shared patterns were stronger overall during the ritual, but the test of whether the ritual raised them more for related pairs was not conclusive {konvalinka2011}."
  ],
  "since": [
   "At a fire-walk in Mauritius, the heart rates of 28 walkers rose most, and relatives in the procession rose no more than unrelated spectators. That study did not test whether pairs moved together, so it is not a repeat {fischer2014}.",
   "A companion paper restates the Spanish data with one more example graph. A later paper on the same ritual, read here in summary only, reports that walkers’ own ratings of arousal were far from their measured heart rates {xygalatas2013}.",
   "In 2022 the same group found heart rates more in step among 147 basketball fans in a stadium than among 35 watching on a screen. The search for this course found no repeat of the pair comparison at another fire-walk."
  ],
  "level": 1,
  "verdict": "Uncertain: the finding rests on one night and 6 pairs of each kind {konvalinka2011}. The other fire-walk study did not test pairs {fischer2014}, and the search for this course found no repeat.",
  "discuss": [
   "Related pairs were already more alike hours before the ritual. What would you measure to separate two explanations: the ritual brings hearts into step, or close people have similar heart rhythms all day?",
   "The study measured heart rate and did not ask about feeling. What would you ask spectators before calling this evidence about awe?",
   "The visitors were also outsiders to the village. What could you learn by adding villagers with no tie to any walker?"
  ],
  "project": "At another fire-walk, compare each spectator’s response when someone they know crosses with their response when a stranger crosses, and ask how they felt each time.",
  "img": "firewalk"
 },
 "lin2025": {
  "title": "Helping after a moment of awe",
  "kicker": "Awe and helping · 152 experiments pooled, 2025",
  "question": "How much does awe change what people say or do to help others?",
  "ids": [
   "lin2025",
   "perez2023",
   "piff2015",
   "bai2017",
   "goldy2022",
   "joye2015",
   "rudd2012",
   "sturm2022",
   "prade2023"
  ],
  "take": {
   "kind": "guess",
   "question": "Count the combined effect of awe on helping as 100 units. How many are left after the correction for missing studies?",
   "total": 100,
   "answer": 34,
   "reveal": "About 34. The combined effect was 0.59 before the correction and 0.20 after it. The division, 0.20 by 0.59, was done for this course {lin2025}.",
   "intro": "A meta-analysis combines many experiments into one number. Experiments that find little are reported less often, so that number can come out too large. The authors estimated the missing results and added them back {lin2025}. Guess how much of the effect was left.",
   "outro": "The correction cut the combined effect from 0.59 to 0.20, about a third of its first size {lin2025}. Your guess tested your intuition. It is a demonstration, not data."
  },
  "sim": {
   "kind": "forest",
   "rows": [
    {
     "name": "All experiments",
     "g": 0.59,
     "lo": 0.48,
     "hi": 0.69,
     "k": 459,
     "note": "459 results from 152 experiments.",
     "main": true
    },
    {
     "name": "After correction",
     "g": 0.2,
     "lo": 0.11,
     "hi": 0.28,
     "k": 602,
     "note": "Includes 143 estimated missing results, not real ones.",
     "main": false
    },
    {
     "name": "Questionnaires",
     "g": 0.6,
     "lo": 0.48,
     "hi": 0.72,
     "k": 219,
     "note": "Stated willingness to help.",
     "main": false
    },
    {
     "name": "Laboratory choices",
     "g": 0.61,
     "lo": 0.49,
     "hi": 0.73,
     "k": 196,
     "note": "For example, money given to a stranger.",
     "main": false
    },
    {
     "name": "Everyday actions",
     "g": 0.34,
     "lo": 0.11,
     "hi": 0.57,
     "k": 44,
     "note": "For example, picking up dropped pens.",
     "main": false
    },
    {
     "name": "Pictures",
     "g": 0.83,
     "lo": 0.54,
     "hi": 1.13,
     "k": 52,
     "note": "A set of awe pictures.",
     "main": false
    },
    {
     "name": "Videos",
     "g": 0.59,
     "lo": 0.44,
     "hi": 0.74,
     "k": 239,
     "note": "An awe video.",
     "main": false
    },
    {
     "name": "Personal memories",
     "g": 0.5,
     "lo": 0.31,
     "hi": 0.69,
     "k": 130,
     "note": "Writing about past awe.",
     "main": false
    },
    {
     "name": "Collectivist countries",
     "g": 0.75,
     "lo": 0.63,
     "hi": 0.87,
     "k": 274,
     "note": "Below 50 on an index of individualism.",
     "main": false
    },
    {
     "name": "Individualist countries",
     "g": 0.28,
     "lo": 0.12,
     "hi": 0.45,
     "k": 181,
     "note": "Above 50 on the same index.",
     "main": false
    }
   ],
   "intro": "Each dot is the combined result of one set of experiments, not one person. It shows how far the awe group led in helping, in units of the usual spread of scores between people. The line is the range of plausible values {lin2025}.",
   "try": "Compare the first two rows: 0.59 from 459 results, and 0.20 after the correction. Then compare Laboratory choices with Everyday actions (196 and 44 results): note which line is wider and whether they overlap.",
   "assumed": "Every row is copied from the paper. The 34 in the guess was worked out for this course: 0.20 divided by 0.59. The corrected row rests on estimated results. Music (0.43), text (0.49) and real settings (0.47) are left off because their lines cross zero {lin2025}."
  },
  "did": [
   "The review pooled 152 experiments. In a typical one, chance decided who got the awe task, most often a video. The comparison group got neutral content or another pleasant feeling {lin2025}.",
   "Then came a chance to help: a questionnaire, a lab choice such as how much money to give a stranger, or a real act such as picking up pens a researcher dropped {lin2025} {piff2015}.",
   "The review also pooled 69 surveys, which cannot show cause {lin2025}."
  ],
  "found": [
   "Across 459 results, people helped more after awe. The gap was 0.59 on a common scale, where 1 unit is the usual spread of scores between people {lin2025}.",
   "About half of the results (237) came from unpublished work, yet a test showed signs that weak results were missing. A correction that estimates and adds them (trim and fill) cut the gap to 0.20. The authors wrote that bias affected the result little {lin2025}.",
   "The gap was about 0.60 for questionnaires and lab choices and 0.34 for real acts, a difference that chance might explain. Pictures gave the largest estimate (0.83) and music the smallest (0.43), again with no reliable difference. Culture did matter: 0.75 in collectivist countries, 0.28 in individualist ones. Results varied widely between experiments {lin2025}."
  ],
  "since": [
   "A separate review pooled 84 awe experiments. Its summary, all this course could read, says awe changed feelings, judgments and behavior but gives no number for helping {perez2023}.",
   "One pooled study, by Ejova and colleagues, says in its title that the link depends on context. Its numbers were not read {lin2025}."
  ],
  "level": 2,
  "verdict": "Awe probably increases helping on average, but the size is uncertain: 0.59 before the correction for missing studies and 0.20 after it {lin2025}.",
  "discuss": [
   "The authors wrote that bias affected the result little, yet the correction cut the estimate from 0.59 to 0.20. Which number would you report, and why?",
   "Pictures gave the largest estimate and music the smallest, with no reliable difference. What would a fair head-to-head test look like?",
   "The gap was 0.34 for real acts and about 0.60 for questionnaires. Does awe change what people do, or mostly what they say?"
  ],
  "project": "Show students an awe video or a neutral video by chance, then compare stated willingness to help with whether they pick up dropped pens.",
  "img": "w_moral"
 }
};
