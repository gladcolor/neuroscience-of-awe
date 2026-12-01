/* Around you: switches between the views of the Space section (from perception to awe, sunrise, cathedral, scale, geography, more scenes);
   each is built when first opened. The menu at the top of the page chooses the view. */
(function(){
  'use strict';
  const A = window.AWE, { $ } = A;
  const HEAD = { percept: ['From perceiving a place to feeling awe', 'How does a place become a feeling? Look first, then follow one chain: the light and sound a place sends, a layout read in a glance, and the judgment that the scene is too big to fit. Each link shows how strong its evidence is.'],
    sun: ['One sunrise, from photon to feeling', 'Move the sun and follow its light through the air, the eye and the brain. Eight steps, each marked as measured or inferred.'],
    church: ['Build a cathedral, and hear it', 'Pick a room, from a bedroom to the tallest Gothic vault, or build your own. See what the space measures, then clap or play a chord in it.'],
    scale: ['How big is vast?', 'Drag the eye-height slider and watch how far you can see. Geographers sort space into four scales; awe begins where a scene is too large to take in from one spot.'],
    geo: ['The geography of awe', 'Can vastness be mapped? Drag the viewer across a terrain and watch what becomes visible.'],
    scenes: ['Seven other places', 'For any scene that moves people, ask the same four questions: what is vast, how does it reach the senses, what does the brain do with it, and how could you measure it?'] };
  const view = A.viewer('space', { percept: { el: '#sPercept', init: () => A.space.percept.init() }, sun: { el: '#sSun', init: () => A.space.sun.init() }, church: { el: '#sChurch', init: () => A.space.church.init() }, scale: { el: '#sScale', init: () => A.space.scale.init() }, geo: { el: '#sGeo', init: () => A.space.geo.init() }, scenes: { el: '#sScenes', init: () => A.space.scenes.init() } });
  function show(s){ if (!HEAD[s]) return; $('#sTitle').textContent = HEAD[s][0]; $('#sLede').textContent = HEAD[s][1]; view(s); }
  A.onTab('space', null, show);
  A.space.show = show;
})();
