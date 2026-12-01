/* Case-study pages: carousels.
   Markup: .carousel > .carousel-track[data-track] (slides) + .carousel-controls ([data-prev], [data-dot] x n, [data-count], [data-next]).
   Without this script the track is still a swipeable, scroll-snapping row; the controls are hidden until <html class="js"> is set (by the script in <head>). */
(function () {
  'use strict';
  var reduced = function () { return document.documentElement.getAttribute('data-motion') === 'reduced'; };

  function setup(box) {
    var track = box.querySelector('[data-track]');
    var dots = box.querySelectorAll('[data-dot]');
    var count = box.querySelector('[data-count]');
    if (!track) return;
    var total = track.children.length;

    function index() { return Math.max(0, Math.min(total - 1, Math.round(track.scrollLeft / track.clientWidth))); }
    function go(i) {
      i = Math.max(0, Math.min(total - 1, i));
      track.scrollTo({ left: track.clientWidth * i, behavior: reduced() ? 'auto' : 'smooth' });
    }
    function paint() {
      var i = index();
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
    /* Arrow keys on the focused track */
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index() + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(index() - 1); }
    });
    window.addEventListener('resize', function () { track.scrollLeft = track.clientWidth * index(); paint(); });
    paint();
  }

  var boxes = document.querySelectorAll('[data-carousel]');
  for (var i = 0; i < boxes.length; i++) setup(boxes[i]);
})();
