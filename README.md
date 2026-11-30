# The Neuroscience of Awe

Interactive material for a semester course on awe: scenes to feel it, the brain and molecules behind it, the spaces that produce it, the ideas and institutions built on it, and the evidence for what it does.

**Open the site:** https://gladcolor.github.io/neuroscience-of-awe/

## What is in it

| Part | What you find there |
|---|---|
| First page | Four doors that follow the four moves of every class session (feel, analyze, test, sum up), and a gallery of sixteen rituals and ceremonies from around the world in real photographs, with the levers each one uses to produce strong feeling. |
| Experience | Thirteen scenes with sound in four groups: a dawn, an eclipse, an aurora, the Earth from orbit; a storm, giant trees, a whale; a cathedral, a crowd that falls into step, a launch; a zoom across 42 powers of ten, deep time, a murmuration. Each ends with a short self-rating and only then an explanation. |
| In you | What awe is (with the feelings next to it and how well the standard definition holds up), the face and body (with a recognition game), a 3D brain for six feelings, and the molecules of each feeling step by step. |
| Around you | A sunrise from photon to feeling, a cathedral you can resize and hear, scales of space, and a terrain where you can compute what is visible from any point. |
| Ideas | An illustrated history from Aristotle to 2026, twelve disciplines reading five scenes, awe in religion and political power, and seven competing theories. |
| Society | Nine claims about what awe does with the strength of the evidence, awe as a health intervention, and the ethics of engineered awe. |
| Lab | Ten published studies rebuilt as experiments: take part in the task, run the study as a simulation a hundred times, read what was found and what happened when it was repeated, then argue about it. |
| Course | A draft semester in fourteen weeks (each week as feel, analyze, test, sum up), sixteen classroom activities with a class tally and timer for the projector, eighteen outings around Atlanta set up as small field experiments, a bank of thirty topics on environment and awe, and a studio for student project proposals. |
| Library | About 370 sources with design, finding and limits; a glossary; and a list of outside works to watch. |

A switch in the header shows teaching notes in Chinese on every page.

## Read this first

- **The pictures of scenes and faces are AI-generated illustrations.** The places and people do not exist. They are marked on the page.
- **The sound of the scenes is synthesized in the browser.** The only recording on the site is one short excerpt in the ritual gallery.
- **The ritual photographs and the history pictures are real** and come from Wikimedia Commons under open licenses. Every item is listed in `MEDIA_CREDITS.md` with author, license and source. Videos are not copied: the page embeds or links the official player.
- **The Lab simulations are teaching tools, not replications.** They draw invented participants from the numbers a paper reports. Where a paper does not report a number, the page says that the value is assumed.
- **The science of awe is young.** Most findings come from small samples, short videos and self-report, and several well-known results have not replicated. Every claim on the site links to its source in the Library, with its main weakness. Records marked with a half circle were checked only from an abstract or a secondary source.
- The semester plan is a proposal for a syllabus still in development.

## Build it yourself

The page is one HTML file built from parts. You need Python 3 (and Pillow, geopandas for the two data scripts).

```
python src/build.py index.html        # joins src/shell.html, css, sec, data and js into index.html
python src/make_evidence.py           # rebuilds the Library from src/research and src/research2
python src/check_cites.py             # checks that every citation points to a record
python -I src/make_depth.py           # history pictures, neighbors map, topic bank, outings (downloads from Wikimedia Commons)
python -I src/make_rituals.py         # ritual gallery (downloads only public domain, CC0, CC BY and CC BY-SA files)
python src/make_lab.py <drafts> --write   # Lab pages from one checked JSON per study
```

`tests/` holds the headless browser tests (`cdp.py` with the `awe2_*.json` step files; they need Microsoft Edge on Windows).

## Credits and license

© 2026 Huan Ning (https://huanning.me). Licensed under CC BY-NC-SA 4.0: credit the author when you share or adapt, no commercial use, share adaptations under the same license. See `LICENSE`.

Third-party material keeps its own license:

- Brain models: BodyParts3D, © The Database Center for Life Science, CC BY 4.0, simplified.
- Coastlines: Natural Earth, public domain.
- three.js (MIT), loaded from a CDN.
- Photographs and one sound excerpt of rituals, and the pictures in the history of the idea: Wikimedia Commons and Freesound, public domain, CC0, CC BY or CC BY-SA. See `MEDIA_CREDITS.md`. These are not covered by the license of the site.

Built with the help of AI tools (Claude Code for the code, the literature review and the fact checking; Codex for the pictures and for first drafts of some texts, which were then checked against the sources).
