/* Slow Food recipe pages: the "Jump To Song Lyrics" toolbar at the bottom becomes an expandable widget.
   Collapsed it is the toolbar it always was (this course's songs, jumping down the page). The label at its left becomes a button that opens a panel above it
   listing every song of every course, so a visitor can also move to a different song in a different recipe. The course list is read from the top navigation
   (.navwrap .nv), so there is one list to keep up to date. Without this script the toolbar is unchanged. */
(function () {
  var bar = document.querySelector('nav.jump'), label = bar && bar.querySelector('.jl');
  var courses = document.querySelectorAll('.navwrap .nv');
  if (!bar || !label || !courses.length) return;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  var here = location.pathname.replace(/\/?$/, '/');

  /* the label becomes the toggle */
  var btn = el('button', 'jl jx-toggle');
  btn.type = 'button'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'jx-panel');
  btn.innerHTML = label.innerHTML + '<svg class="jx-chev" width="14" height="9" viewBox="0 0 14 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 7.5L7 2l5.5 5.5"/></svg>';
  btn.title = 'Show all songs, by course';
  label.replaceWith(btn);

  /* the panel */
  var panel = el('div', 'jx-panel'); panel.id = 'jx-panel'; panel.hidden = true; panel.setAttribute('role', 'region'); panel.setAttribute('aria-label', 'All songs, by course');
  panel.appendChild(el('p', 'jx-h', 'All songs'));
  Array.prototype.forEach.call(courses, function (nv) {
    var title = nv.querySelector('.nv-title'), tracks = nv.querySelectorAll('.nv-tracks a');
    if (!title || !tracks.length) return;
    var path = title.getAttribute('href').replace(/\/?$/, '/'), sec = el('section', 'jx-c' + (path === here ? ' jx-now' : ''));
    var a = el('a', 'jx-t', title.textContent); a.href = title.getAttribute('href'); if (path === here) a.setAttribute('aria-current', 'page');
    sec.appendChild(a);
    var ul = el('ul', 'jx-l');
    Array.prototype.forEach.call(tracks, function (t) { var li = el('li'), l = el('a', '', t.textContent); l.href = t.getAttribute('href'); li.appendChild(l); ul.appendChild(li); });
    sec.appendChild(ul); panel.appendChild(sec);
  });
  document.body.appendChild(panel);

  function open(on) {
    if (on === !panel.hidden) return;
    panel.hidden = !on; bar.toggleAttribute('data-open', on); btn.setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  btn.addEventListener('click', function () { open(panel.hidden); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { open(false); btn.focus(); } });
  document.addEventListener('click', function (e) { if (!panel.hidden && !panel.contains(e.target) && !bar.contains(e.target)) open(false); });
  panel.addEventListener('click', function (e) { if (e.target.closest('a')) open(false); });   /* a link on this page (the current course) closes it; others leave the page */
  /* the toolbar slides away at the top of the page: close the panel with it */
  new MutationObserver(function () { if (bar.hasAttribute('data-hid')) open(false); }).observe(bar, { attributes: true, attributeFilter: ['data-hid'] });
})();
