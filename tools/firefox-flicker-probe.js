/* Firefox flicker probe for ct907.com (a dev tool; the site has no build step and nothing loads this file).

   HOW TO USE
   1. Open https://ct907.com/ in Firefox (the same machine and GPU setup where you see the flicker).
   2. Scroll until the Slow Food banner is in view and the video is playing (turn "Reduce Motion" OFF).
   3. Open the console (F12 > Console), paste this whole file, press Enter. A small panel appears bottom-left.
   4. Tick one box at a time. Each box switches one suspect OFF (or one fix ON) live. Watch the video, and the numbers:
        dropped = video frames the browser skipped (since the last tick), page fps = how often the page itself repaints.
      Note which single box stops the flicker. Untick it before trying the next. "Everything off" ticks all of them.
   5. Tell me which box cured it; that is the one to fix properly on the site.
   Close the panel with the x. Reloading the page removes everything. */
(function () {
  if (window.__ffProbe) { window.__ffProbe.remove(); }
  var TESTS = [
    ['grain',   'Grain overlay over the whole page (mix-blend-mode: overlay)', 'body::after{display:none!important}'],
    ['title',   'Title weight animation (font-weight, runs forever)',         'h1{animation:none!important}'],
    ['riso',    'Heading riso plates (blend + mask + blur, repainted with the title)', '[data-riso]::before,[data-riso]::after{display:none!important}'],
    ['bdAll',   'Frosted blur on every plate (backdrop-filter)',              '.glass{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}'],
    ['bdBan',   'Frosted blur on the banner buttons only (sits on the video)', '.banner .glass{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}'],
    ['scrim',   'Banner dark gradient over the video',                        '.banner::before{display:none!important}'],
    ['clip',    'Banner rounded corners + clipping (border-radius + overflow:hidden)', '.banner{border-radius:0!important;overflow:visible!important}'],
    ['fx',      'Liquid cursor layer and puck',                               '#fx{display:none!important}'],
    ['grid',    'Printed grid layer (multiply blend)',                        'body::before{display:none!important}'],
    ['reveal',  'Fade-in-on-scroll animations',                               '.glass,.embed{animation:none!important;opacity:1!important}'],
    ['photo',   'Riso filter on pictures',                                    'img{filter:none!important}'],
    ['layer',   'FIX TO TRY: give the video its own GPU layer (will-change + translateZ)', '.banner-video{will-change:transform;transform:translateZ(0)!important;backface-visibility:hidden}'],
    ['wrap',    'FIX TO TRY: isolate the video inside its wrapper',           '.banner-media{isolation:isolate;overflow:hidden;border-radius:inherit}']
  ];
  var box = document.createElement('div'), css = {}, v = document.querySelector('.banner video');
  box.setAttribute('style', 'position:fixed;left:8px;bottom:8px;z-index:2147483647;width:340px;max-height:80vh;overflow:auto;background:#111;color:#eee;font:12px/1.35 system-ui,sans-serif;padding:10px 12px;border-radius:8px;box-shadow:0 2px 14px #000a');
  var h = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b>Firefox flicker probe</b><a href="#" data-x style="color:#fff;text-decoration:none">x</a></div>';
  TESTS.forEach(function (t) { h += '<label style="display:block;margin:3px 0;cursor:pointer"><input type="checkbox" data-t="' + t[0] + '"> ' + t[1] + '</label>'; });
  h += '<label style="display:block;margin:6px 0 2px;cursor:pointer"><b><input type="checkbox" data-all> Everything off</b></label><pre data-out style="margin:6px 0 0;white-space:pre-wrap;color:#9f9"></pre>';
  box.innerHTML = h; document.body.appendChild(box); window.__ffProbe = box;
  function apply(id, on) {
    var t = TESTS.filter(function (x) { return x[0] === id; })[0];
    if (on && !css[id]) { css[id] = document.createElement('style'); css[id].textContent = t[2]; document.head.appendChild(css[id]); }
    if (!on && css[id]) { css[id].remove(); delete css[id]; }
    base = null;
  }
  box.addEventListener('change', function (e) {
    var el = e.target;
    if (el.hasAttribute('data-all')) { TESTS.forEach(function (t) { if (t[0] !== 'layer' && t[0] !== 'wrap') { apply(t[0], el.checked); box.querySelector('[data-t="' + t[0] + '"]').checked = el.checked; } }); }
    else if (el.getAttribute('data-t')) apply(el.getAttribute('data-t'), el.checked);
  });
  box.querySelector('[data-x]').addEventListener('click', function (e) { e.preventDefault(); TESTS.forEach(function (t) { apply(t[0], false); }); box.remove(); stop = true; });
  /* numbers: dropped video frames and the page's own frame rate, over the last ~2 seconds */
  var out = box.querySelector('[data-out]'), base = null, frames = 0, t0 = performance.now(), stop = false;
  (function tick() { if (stop) return; frames++; requestAnimationFrame(tick); })();
  setInterval(function () {
    if (stop) return;
    var now = performance.now(), fps = frames * 1000 / (now - t0); frames = 0; t0 = now;
    var line = 'page fps: ' + fps.toFixed(0);
    if (v && v.getVideoPlaybackQuality) {
      var q = v.getVideoPlaybackQuality();
      if (!base) base = { t: q.totalVideoFrames, d: q.droppedVideoFrames };
      line += '\nvideo: ' + (v.paused ? 'PAUSED (scroll it into view, Reduce Motion off)' : 'playing') + '\ndecoded since last tick: ' + (q.totalVideoFrames - base.t) + '   dropped: ' + (q.droppedVideoFrames - base.d);
    } else line += '\n(no video found on this page)';
    out.textContent = line;
  }, 2000);
})();
