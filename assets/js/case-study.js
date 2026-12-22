/* Case-study pages: carousels.
   Markup: .carousel > .carousel-track[data-track] (slides) + .carousel-controls ([data-prev], [data-dot] x n, [data-count], [data-next]).
   Slides are the track's children, or the [data-slide] elements inside it when the track holds wrappers.
   Add data-fit to the carousel when its slides differ in height.
   Without this script the track is still a swipeable, scroll-snapping row; the controls are hidden until <html class="js"> is set (by the script in <head>). */
(function () {
  'use strict';
  var reduced = function () { return document.documentElement.getAttribute('data-motion') === 'reduced'; };

  function setup(box) {
    var track = box.querySelector('[data-track]');
    var dots = box.querySelectorAll('[data-dot]');
    var count = box.querySelector('[data-count]');
    if (!track) return;
    var slides = track.querySelectorAll('[data-slide]');
    if (!slides.length) slides = track.children;
    var total = slides.length;

    function index() { return Math.max(0, Math.min(total - 1, Math.round(track.scrollLeft / track.clientWidth))); }
    function go(i) {
      i = Math.max(0, Math.min(total - 1, i));
      track.scrollTo({ left: track.clientWidth * i, behavior: reduced() ? 'auto' : 'smooth' });
    }
    /* data-fit: the track is as tall as the slide in view (slides of different heights leave no empty plate) */
    var fit = box.hasAttribute('data-fit');
    function fitHeight(i) { if (fit && slides[i]) track.style.height = slides[i].offsetHeight + 'px'; }
    function paint() {
      var i = index();
      fitHeight(i);
      for (var k = 0; k < dots.length; k++) {
        if (k === i) dots[k].setAttribute('aria-current', 'true'); else dots[k].removeAttribute('aria-current');
      }
      if (count) count.textContent = (i + 1) + ' / ' + total;
    }

    track.addEventListener('scroll', paint, { passive: true });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || !box.contains(b)) return;
      if (b.hasAttribute('data-prev')) go(index() - 1);
      else if (b.hasAttribute('data-next')) go(index() + 1);
      else if (b.hasAttribute('data-dot')) go(Array.prototype.indexOf.call(dots, b));
    });
    /* Where the track scrolls by hand (phones) it must be reachable by keyboard: focusable, labelled, arrow keys below */
    function focusable() {
      if (track.scrollWidth > track.clientWidth + 1) {
        track.setAttribute('tabindex', '0');
        track.setAttribute('role', 'group');
        track.setAttribute('aria-label', (box.getAttribute('aria-label') || 'Pictures') + ' (arrow keys scroll)');
      } else { track.removeAttribute('tabindex'); track.removeAttribute('role'); track.removeAttribute('aria-label'); }
    }
    focusable(); window.addEventListener('resize', focusable); window.addEventListener('load', focusable); track.addEventListener('load', focusable, true);
    /* Arrow keys on the focused track */
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index() + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(index() - 1); }
    });
    window.addEventListener('resize', function () { track.scrollLeft = track.clientWidth * index(); paint(); });
    if (fit) {
      window.addEventListener('load', paint);
      /* lazy pictures arrive after the first measurement: follow the slides' own size */
      if (window.ResizeObserver) { var ro = new ResizeObserver(function () { fitHeight(index()); }); for (var k = 0; k < slides.length; k++) ro.observe(slides[k]); }
    }
    paint();
  }

  /* Pictures in a carousel start loading shortly before the carousel scrolls into view, so advancing a slide never shows an empty plate */
  function preload(box) {
    var imgs = box.querySelectorAll('img[loading="lazy"]');
    for (var k = 0; k < imgs.length; k++) imgs[k].loading = 'eager';
  }
  var boxes = document.querySelectorAll('[data-carousel]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { preload(e.target); io.unobserve(e.target); } }); }, { rootMargin: '900px 0px' });
    for (var m = 0; m < boxes.length; m++) io.observe(boxes[m]);
  } else for (var n = 0; n < boxes.length; n++) preload(boxes[n]);
  for (var i = 0; i < boxes.length; i++) setup(boxes[i]);
})();
