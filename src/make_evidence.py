"""Build data/30_evidence.js (window.AWE.evidence) from the three checked literature files in research/
(cluster_A.json: awe; cluster_B.json: the five related emotions; cluster_C.json: space, light and architecture).
Each record was checked against its source on the web in November 2026; `verified` says how far the check got.
This script renames a few ids, adds a topic list and a short label where the authors are an organization, and adds two
records that the checks pointed to. usage: python make_evidence.py"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
E = {}
for c in 'ABC':
    for x in json.load(open(os.path.join(D, 'research', f'cluster_{c}.json'), encoding='utf-8')): E[x['id']] = x
RENAME = {'stancato-keltner or other': 'parkitny2022', 'cortisol awakening': 'scheer1999', 'horizon': 'fact_horizon', 'visualfield': 'fact_visualfield', 'phototransduction': 'fact_phototransduction',
          'illuminance': 'fact_illuminance', 'colortemp': 'fact_colortemp', 'heights': 'fact_heights', 'reverb': 'fact_reverb', 'sabine': 'fact_sabine'}
E = {RENAME.get(k, k): dict(v, id=RENAME.get(k, k)) for k, v in E.items()}
E['gordon2017']['limits'] = E['gordon2017']['limits'].rstrip() + ' Secondary reports quote 12 to 24 percent for the share of threat-based awe; not confirmed from the full text.'
E['parkitny2022']['kind'] = 'human experiment'
E['parkitny2022'].update(design='30 women watched a moral elevation video or a control video, with repeated blood draws for oxytocin.',
    finding='A small, inconsistent rise in blood oxytocin in some women, unrelated to what they said they felt. Separately, a literature search for this module (November 2026) found no study that measured a transmitter in the brain during awe.',
    limits='Blood oxytocin says little about the brain; moral elevation is related to awe but is not the same; the search was limited, not systematic.')
ADD = [
 {'id': 'lisman2011', 'authors': 'Lisman J, Grace AA, Duzel E', 'year': 2011, 'title': 'A neoHebbian framework for episodic memory; role of dopamine-dependent late LTP', 'journal': 'Trends in Neurosciences', 'volume_pages': '34(10):536-547',
  'doi': '10.1016/j.tins.2011.07.006', 'kind': 'review or theory', 'design': 'Theory paper that joins rodent work on synaptic plasticity with human memory studies.',
  'finding': 'When the hippocampus detects something new, dopamine from the midbrain acts on D1 and D5 receptors there and, through cAMP and new protein synthesis, makes long-term potentiation last.',
  'limits': 'A framework built mostly on rodent slice and behavior experiments; the human evidence is indirect.', 'verified': 'partly', 'claim_check': 'Citation given by the literature check for cluster B; the summary is from memory of the paper and was not re-read.'},
 {'id': 'shwartz2020', 'authors': 'Shwartz Y, Gonzalez-Celeiro M, Chen CL, Pasolli HA, Sheu SH, Fan SM, et al.', 'year': 2020, 'title': 'Cell types promoting goosebumps form a niche to regulate hair follicle stem cells', 'journal': 'Cell', 'volume_pages': '182(3):578-593',
  'doi': '10.1016/j.cell.2020.06.031', 'kind': 'animal experiment', 'design': 'Mice; imaging and genetic tools to study the sympathetic nerve, the arrector pili muscle and the hair follicle in the cold.',
  'finding': 'The sympathetic nerve and the small muscle it contracts to raise goosebumps form one unit with the hair follicle; the nerve releases norepinephrine, which also acts on the follicle’s stem cells.',
  'limits': 'Mice and cold, not emotion. Which receptor on the muscle carries the signal was not the question of the paper.', 'verified': 'partly', 'claim_check': 'Title and journal confirmed on PubMed; the summary is from memory of the paper and was not re-read.'}]
ADD += [
 {'id': 'takeuchi2016', 'authors': 'Takeuchi T, Duszkiewicz AJ, Sonneborn A, Spooner PA, Yamasaki M, Watanabe M, et al.', 'year': 2016, 'title': 'Locus coeruleus and dopaminergic consolidation of everyday memory', 'journal': 'Nature', 'volume_pages': '537(7620):357-362',
  'doi': '10.1038/nature19325', 'kind': 'animal experiment', 'design': 'Mice in an everyday spatial memory task; a novel experience after learning, light activation of locus coeruleus or VTA neurons, and a drug to switch off the VTA.',
  'finding': 'Novelty after learning improved memory a day later. Activating locus coeruleus neurons with light did the same; activating the VTA did not, and switching off the VTA did not remove the novelty effect. A D1/D5 blocker in the hippocampus removed the effect; blockers of norepinephrine receptors did not.',
  'limits': 'Dopamine release from these axons was not measured, only inferred from the blockers. Mice; whether human curiosity works this way is not known.', 'verified': 'yes', 'claim_check': 'Design and finding checked against the author manuscript by the instructor review (second pass).'},
 {'id': 'ishizu2014', 'authors': 'Ishizu T, Zeki S', 'year': 2014, 'title': 'A neurobiological enquiry into the origins of our experience of the sublime and beautiful', 'journal': 'Frontiers in Human Neuroscience', 'volume_pages': '8:891',
  'doi': '10.3389/fnhum.2014.00891', 'kind': 'human experiment', 'design': 'fMRI; 21 adults viewed 175 photographs of natural scenes (mountains, waterfalls, volcanoes, storms) and rated in the scanner how sublime each was.',
  'finding': 'Activity that rose with sublimity ratings lay in the hippocampus, inferior temporal cortex, caudate and putamen; medial prefrontal and anterior cingulate cortex were less active. None of these areas overlapped with those the authors had earlier linked to beauty.',
  'limits': 'The beauty pattern comes from the authors’ 2011 study, not from this experiment; photographs and ratings of the sublime, not awe as later defined.', 'verified': 'yes', 'claim_check': 'Design and finding checked against the open-access article by the instructor review (second pass).'}]
for a in ADD: a.setdefault('url', 'https://doi.org/' + a['doi']); E[a['id']] = a
TOPIC = {
 'awe': 'keltner2003 shiota2007 vanelk2019 takano2022 guan2018 stellar2015 piff2015 bai2017 rudd2012 sturm2022 gordon2017 yaden2019 yaden2016 monroy2023 hendricks2018 chirico2017 chirico2018 shiota2011 schurtz2012 benedek2011 anderson2018 carhart2012 bratman2015 valdesolo2014 keltner2023book quesnel2018 parkitny2022 shwartz2020 ishizu2014 fact_5ht2a',
 'pleasure': 'berridge2015 pecina2005 smith2005 mahler2007 kringelbach2005 blood2001 salimpoor2011 ferreri2019 mallik2017 fact_mor fact_cb1 fact_opioid_peptides fact_dopamine_receptors',
 'wonder': 'gruber2014 kang2009 bunzeck2006 lisman2005 lisman2011 takeuchi2016 kidd2015 valdesolo2014 fact_dopamine_receptors',
 'fear': 'ledoux2000 johansen2011 rogan1997 tovote2015 ledoux2016 feinstein2011 fact_hpa gordon2017',
 'amaze': 'astonjones2005 bouret2005 yu2005 preuschoff2011 joshi2016 nieuwenhuis2005 meyer1997 noordewier2013 fact_adrenergic',
 'amuse': 'mobbs2003 manninen2017 dunbar2012 vrticka2013 wild2003 fact_mor',
 'space': 'montello1993 appleton1975 benedikt1979 klatzky2017 epstein1998 epstein2008 kravitz2011 park2011 okeefe1971 hafting2005 solstad2008 doeller2010 fact_horizon fact_visualfield yaden2016 kaplan1995 ulrich1984 hagerhall2008 ballew2018 bratman2015 chirico2018 quesnel2018',
 'light': 'berson2002 hattar2002 brainard2001 walmsley2015 fernandez2018 legates2014 baylor1979 curcio1990 fact_phototransduction fact_illuminance fact_colortemp scheer1999',
 'arch': 'vartanian2015 vartanian2013 meyerslevy2007 negami2021 joye2016 bermudez2017 coburn2020 fact_heights fact_reverb fact_sabine suger'}
LABEL = {'fact_heights': 'cathedral records', 'fact_illuminance': 'photometric tables; Kyba et al., 2017', 'fact_reverb': 'acoustic measurements; Foteinou et al., 2025', 'fact_sabine': 'Sabine’s formula',
         'fact_horizon': 'horizon geometry; Young', 'fact_visualfield': 'Carroll and Johnson, 2013', 'fact_colortemp': 'Hernández-Andrés et al., 1999', 'fact_phototransduction': 'Fu, Webvision', 'suger': 'Suger, 1140s; trans. Panofsky'}
topics = {}
for t, ids in TOPIC.items():
    for i in ids.split(): assert i in E, ('unknown id in TOPIC', i); topics.setdefault(i, []).append(t)
miss = [i for i in E if i not in topics]; assert not miss, ('records without a topic', miss)
# version 2: the second literature review (research2/cluster_D..H.json): how awe is evoked, theory and critique, human
# pharmacology, geography, and the other disciplines. Records carry their own topics; a source found by two searches is merged.
TOPICS2 = ['awe', 'pleasure', 'wonder', 'fear', 'amaze', 'amuse', 'space', 'light', 'arch', 'sound', 'theory', 'method', 'pharm', 'culture', 'geo', 'ethics', 'apply']
MAIN = {'D': 'sound', 'E': 'theory', 'F': 'pharm', 'G': 'geo', 'H': 'culture', 'I': 'method', 'J': 'culture', 'K': 'theory', 'L': 'geo', 'M': 'theory', 'N': 'space', 'O': 'space'}
disc = {}
import glob
for path in sorted(glob.glob(os.path.join(D, 'research2', 'cluster_*.json'))):
    c = os.path.basename(path)[8:9]
    for r in json.load(open(path, encoding='utf-8')):
        i = r['id']; tp = [t for t in r.get('topics', []) if t in TOPICS2] or [MAIN.get(c, 'method')]
        if i in E and E[i].get('title', '')[:30].lower() != r.get('title', '')[:30].lower():   # two different papers by the same first author and year
            i = i + 'b'; r = dict(r, id=i); assert i not in E, i
        if i in E:
            topics[i] = topics[i] + [t for t in tp if t not in topics[i]]
        else:
            assert r['kind'] in ('human experiment', 'human correlational', 'animal experiment', 'review or theory', 'book', 'fact'), (i, r['kind'])
            assert r['verified'] in ('yes', 'partly'), i
            E[i] = r; topics[i] = tp
        if r.get('discipline'): disc[i] = r['discipline']
out = []
for i, x in E.items():
    r = {k: x.get(k, '') for k in ('id', 'authors', 'year', 'title', 'journal', 'volume_pages', 'doi', 'url', 'kind', 'design', 'finding', 'limits', 'verified')}
    r['topics'] = topics[i]
    if i in LABEL: r['label'] = LABEL[i]
    if i in disc: r['discipline'] = disc[i]
    r['year'] = int(r['year']) if str(r['year']).lstrip('-').isdigit() else r['year']
    if not r['url'] and r['doi']: r['url'] = 'https://doi.org/' + r['doi']
    out.append(r)
out.sort(key=lambda r: (r['authors'].lower(), str(r['year'])))
s = json.dumps(out, ensure_ascii=False, indent=1).replace(' — ', ', ').replace('—', ', ').replace('―', ', ')
open(os.path.join(D, 'data', '30_evidence.js'), 'w', encoding='utf-8', newline='\n').write(
    '/* The Neuroscience of Awe: the studies and facts behind the module (built by make_evidence.py from research/cluster_*.json) */\nwindow.AWE = window.AWE || {};\nwindow.AWE.evidence = ' + s + ';\n')
import collections
print(len(out), 'records;', dict(collections.Counter(r['kind'] for r in out)), '| verified:', dict(collections.Counter(r['verified'] for r in out)))
