# The Neuroscience of Awe

Interactive material for a semester course on awe: scenes to feel it, the brain and molecules behind it, the spaces that produce it, the ideas and institutions built on it, and the evidence for what it does.

**Open the site:** https://gladcolor.github.io/neuroscience-of-awe/

## What is in it

| Part | What you find there |
|---|---|
| Experience | Six scenes with sound: a dawn, a cathedral, a storm, a crowd that falls into step, a zoom across 42 powers of ten, the Earth from orbit. Each ends with a short self-rating and then an explanation. |
| In you | What awe is, the face and body (with a recognition game), a 3D brain for six feelings, and the molecules of each feeling step by step. |
| Around you | A sunrise from photon to feeling, a cathedral you can resize and hear, scales of space, and a terrain where you can compute what is visible from any point. |
| Ideas | History, twelve disciplines reading five scenes, awe in religion and political power, and seven competing theories. |
| Society | Nine claims about what awe does with the strength of the evidence, awe as a health intervention, and the ethics of engineered awe. |
| Course | A draft semester in fourteen weeks and a studio for student project proposals. |
| Library | About 250 sources with design, finding and limits; a glossary; and a list of outside works to watch. |

A switch in the header shows teaching notes in Chinese on every page.

## Read this first

- **The pictures of scenes and faces are AI-generated illustrations.** The places and people do not exist. They are marked on the page.
- **The sound is synthesized in the browser.** No recordings are included.
- **The science of awe is young.** Most findings come from small samples, short videos and self-report, and several well-known results have not replicated. Every claim on the site links to its source in the Library, with its main weakness. Records marked with a half circle were checked only from an abstract or a secondary source.
- The semester plan is a proposal for a syllabus still in development.

## Build it yourself

The page is one HTML file built from parts. You need Python 3 (and Pillow, geopandas for the two data scripts).

```
python src/build.py index.html        # joins src/shell.html, css, sec, data and js into index.html
python src/make_evidence.py           # rebuilds the Library from src/research and src/research2
python src/check_cites.py             # checks that every citation points to a record
```

`tests/` holds the headless browser tests (`cdp.py` with the `awe2_*.json` step files; they need Microsoft Edge on Windows).

## Credits and license

© 2026 Huan Ning (https://huanning.me). Licensed under CC BY-NC-SA 4.0: credit the author when you share or adapt, no commercial use, share adaptations under the same license. See `LICENSE`.

Third-party material keeps its own license:

- Brain models: BodyParts3D, © The Database Center for Life Science, CC BY 4.0, simplified.
- Coastlines: Natural Earth, public domain.
- three.js (MIT), loaded from a CDN.

Built with the help of AI tools (Claude Code for the code, text and literature review; an image model through Codex for the pictures).
