/* Slow Food recipe pages: the "Jump To Song Lyrics" toolbar at the bottom, made expandable. Without this script the toolbar is the plain row of links it always was.
   Desktop: the bar stays as it is and gains an "All songs" button that opens a panel of every song of every course (read from the top navigation, .navwrap .nv,
   so there is one list to keep up to date); "Back" closes it.
   Phones (up to 900px): the bar is one "Jump To Lyrics" button. It opens a vertical stack of this course's songs with their stickers (the bar's own links, copied);
   that has a close button and an "All songs" button; the all-songs list has a Back button that returns to the stack.
   The song whose lyrics the reader is in is marked with the class "on" (bar, stack). */
(function () {
  var bar = document.querySelector('nav.jump'), label = bar && bar.querySelector('.jl');
  var courses = document.querySelectorAll('.navwrap .nv'), mine = bar ? bar.querySelectorAll(':scope > a[href^="#track-"]') : [];
  if (!bar || !label || !courses.length || !mine.length) return;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function btn(cls, html, label) { var b = el('button', cls); b.type = 'button'; b.innerHTML = html; if (label) b.setAttribute('aria-label', label); return b; }
  var CHEV = '<svg class="jx-chev" viewBox="0 0 14 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 7.5L7 2l5.5 5.5"/></svg>';
  var CLOSE = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg>';
  var here = location.pathname.replace(/\/?$/, '/');
  var mq = window.matchMedia('(max-width: 900px)');

  /* bar: a "Jump To Lyrics" button (phones) and an "All songs" button (desktop) */
  var icon = label.querySelector('svg').outerHTML;
  var lyrics = btn('jx-b jx-lyrics', icon + '<span>Jump To Lyrics</span>' + CHEV);
  lyrics.setAttribute('aria-expanded', 'false'); lyrics.setAttribute('aria-controls', 'jx-panel');
  var all = btn('jx-b jx-all', '<span>All songs</span>' + CHEV);
  all.setAttribute('aria-expanded', 'false'); all.setAttribute('aria-controls', 'jx-panel');
  bar.insertBefore(lyrics, label.nextSibling); bar.appendChild(all);
  bar.classList.add('jx-on');

  /* panel: view 1 = this course's songs as a stack (phones); view 2 = every song */
  var panel = el('div', 'jx-panel'); panel.id = 'jx-panel'; panel.hidden = true; panel.setAttribute('role', 'region'); panel.setAttribute('aria-label', 'Song lyrics');
  var v1 = el('div', 'jx-v'), v2 = el('div', 'jx-v');
  var h1 = el('div', 'jx-hd'); h1.appendChild(el('p', 'jx-h', 'Jump to lyrics')); var x1 = btn('jx-x', CLOSE, 'Close'); h1.appendChild(x1); v1.appendChild(h1);
  var stack = el('ul', 'jx-stack');
  Array.prototype.forEach.call(mine, function (a) { var li = el('li'); li.appendChild(a.cloneNode(true)); stack.appendChild(li); });
  v1.appendChild(stack);
  var other = btn('jx-b jx-other', '<span>All Songs</span>'); v1.appendChild(other);
  var h2 = el('div', 'jx-hd'); var back = btn('jx-back', '<span aria-hidden="true">←</span> Back'); h2.appendChild(back); h2.appendChild(el('p', 'jx-h', 'All songs')); var x2 = btn('jx-x', CLOSE, 'Close'); h2.appendChild(x2); v2.appendChild(h2);
  Array.prototype.forEach.call(courses, function (nv) {
    var title = nv.querySelector('.nv-title'), tracks = nv.querySelectorAll('.nv-tracks a');
    if (!title || !tracks.length) return;
    var path = title.getAttribute('href').replace(/\/?$/, '/'), sec = el('section', 'jx-c' + (path === here ? ' jx-now' : ''));
    var a = el('a', 'jx-t', title.textContent); a.href = title.getAttribute('href'); if (path === here) a.setAttribute('aria-current', 'page');
    sec.appendChild(a);
    var ul = el('ul', 'jx-l');
    Array.prototype.forEach.call(tracks, function (t) { var li = el('li'), l = el('a', '', t.textContent); l.href = t.getAttribute('href'); l.dataset.jxh = t.getAttribute('href'); li.appendChild(l); ul.appendChild(li); });
    sec.appendChild(ul); v2.appendChild(sec);
  });
  panel.appendChild(v1); panel.appendChild(v2); document.body.appendChild(panel);

  /* state: null (closed), 'tracks' (phones) or 'all' */
  var mode = null;
  function show(m) {
    if (m === 'tracks' && !mq.matches) m = null;   /* desktop's song list is the bar itself */
    mode = m; panel.hidden = !m; v1.hidden = m !== 'tracks'; v2.hidden = m !== 'all';
    bar.toggleAttribute('data-open', !!m);
    lyrics.setAttribute('aria-expanded', m ? 'true' : 'false'); all.setAttribute('aria-expanded', m === 'all' ? 'true' : 'false');
    if (m) panel.scrollTop = 0;
  }
  lyrics.addEventListener('click', function () { show(mode ? null : 'tracks'); if (mode) x1.focus(); });
  all.addEventListener('click', function () { show(mode === 'all' ? null : 'all'); if (mode) back.focus(); });
  other.addEventListener('click', function () { show('all'); back.focus(); });
  back.addEventListener('click', function () { show(mq.matches ? 'tracks' : null); (mq.matches ? other : all).focus(); });
  [x1, x2].forEach(function (b) { b.addEventListener('click', function () { show(null); (mq.matches ? lyrics : all).focus(); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mode) { show(null); (mq.matches ? lyrics : all).focus(); } });
  document.addEventListener('click', function (e) { if (mode && !panel.contains(e.target) && !bar.contains(e.target)) show(null); });
  panel.addEventListener('click', function (e) { if (e.target.closest('a')) show(null); });   /* picking a song closes it (a song on this page scrolls; another page loads) */
  if (mq.addEventListener) mq.addEventListener('change', function () { show(null); });
  /* the toolbar slides away at the top of the page: close the panel with it */
  new MutationObserver(function () { if (bar.hasAttribute('data-hid')) show(null); }).observe(bar, { attributes: true, attributeFilter: ['data-hid'] });

  /* the song the reader is in: the last lyrics block whose top has passed 40% of the screen */
  var marks = Array.prototype.map.call(mine, function (a) { return { href: a.getAttribute('href'), sec: document.getElementById(a.getAttribute('href').slice(1)) }; }).filter(function (m) { return m.sec; });
  var cur = null, tick = 0;
  function mark() {
    tick = 0; var line = window.innerHeight * 0.4, now = null;
    marks.forEach(function (m) { if (m.sec.getBoundingClientRect().top <= line) now = m.href; });
    if (now === cur) return; cur = now;
    document.querySelectorAll('nav.jump > a[href^="#track-"], .jx-stack a, .jx-l a').forEach(function (a) {
      var h = a.getAttribute('href'), on = h === cur || (a.closest('.jx-now') && h.slice(h.indexOf('#')) === cur); a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }
  function ask() { if (!tick) tick = requestAnimationFrame(mark); }
  window.addEventListener('scroll', ask, { passive: true }); window.addEventListener('resize', ask); mark();
})();
