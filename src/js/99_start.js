/* every tab has registered itself: open the one the address asks for */
window.AWE.start();
/* when the web fonts arrive the header can grow by a line, and the browser then nudges the page down to keep its place:
   if the reader has not scrolled yet, go back to the very top */
(function(){
  let touched = false; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(n => window.addEventListener(n, () => { touched = true; }, { once: true, passive: true }));
  const top = () => { if (!touched && window.scrollY > 0 && window.scrollY < 200) window.scrollTo(0, 0); };
  window.addEventListener('load', top); if (document.fonts && document.fonts.ready) document.fonts.ready.then(top);
})();
