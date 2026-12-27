'use strict';
(function () {
  const W = 480, H = 720;
  const $ = id => document.getElementById(id);
  const tg = window.Telegram && window.Telegram.WebApp;
  if (tg) { tg.ready(); tg.expand(); }

  const q = new URLSearchParams(location.search).get('s');
  if (q) { try { localStorage.setItem('frameExec', q); } catch (e) { /* storage blocked */ } }
  const execUrl = q || (function () { try { return localStorage.getItem('frameExec'); } catch (e) { return null; } })();

  const cv = $('cv'), ctx = cv.getContext('2d', { willReadFrequently: true });
  const state = { mode: 'text', img: null, rot: 0, zoom: 1, ox: 0, oy: 0, ids: null, token: 0, busy: false };
  const say = (t, cls) => { $('msg').textContent = t; $('msg').className = cls || ''; };

  const TEMPLATES = {
    classic: { bg: '#ffffff', fg: '#111412', band: '#c63b35', bandFg: '#ffffff' },
    alert: { bg: '#e7c83f', fg: '#111412', band: '#111412', bandFg: '#e7c83f' },
    night: { bg: '#111412', fg: '#f4f3e8', band: '#315eae', bandFg: '#f4f3e8' },
    plain: { bg: '#ffffff', fg: '#111412', band: null, bandFg: null },
  };
  const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

  function wrap(text, width, font) {
    ctx.font = font;
    const out = [];
    for (const para of text.split('\n')) {
      if (!para.trim()) { out.push(''); continue; }
      let line = '';
      for (const word of para.split(/\s+/)) {
        const t = line ? line + ' ' + word : word;
        if (ctx.measureText(t).width <= width || !line) line = t; else { out.push(line); line = word; }
      }
      out.push(line);
    }
    return out;
  }

  function drawText() {
    const t = TEMPLATES[$('tpl').value];
    ctx.fillStyle = t.bg; ctx.fillRect(0, 0, W, H);
    const raw = $('text').value.replace(/\r/g, '').trim();
    const lines = raw ? raw.split('\n') : ['Reminder'];
    const title = lines[0].trim(), body = lines.slice(1);
    let y = 0;
    if (t.band) {
      const size = 44; const tl = wrap(title, W - 48, `bold ${size}px ${FONT}`).slice(0, 3);
      const bandH = 24 + tl.length * (size * 1.15);
      ctx.fillStyle = t.band; ctx.fillRect(0, 0, W, bandH);
      ctx.fillStyle = t.bandFg; ctx.font = `bold ${size}px ${FONT}`; ctx.textBaseline = 'top';
      tl.forEach((l, i) => ctx.fillText(l, 24, 12 + i * size * 1.15));
      y = bandH + 18;
    } else body.unshift(title);
    ctx.fillStyle = t.fg; ctx.textBaseline = 'top';
    const items = body.map(l => {
      const m = /^\s*(?:[-*•]|\[ \]|\[x\])\s+(.*)$/i.exec(l);
      return m ? { bullet: true, text: m[1] } : { bullet: false, text: l };
    });
    const avail = H - y - 24;
    let size = 40, laid;
    for (; size >= 16; size -= 2) {
      const font = `${size}px ${FONT}`; let h = 0; laid = [];
      for (const it of items) {
        const ls = wrap(it.text, W - 48 - (it.bullet ? size : 0), font);
        laid.push({ it, ls }); h += ls.length * size * 1.25 + (it.bullet ? size * 0.2 : 0);
      }
      if (h <= avail) break;
    }
    ctx.font = `${size}px ${FONT}`;
    for (const { it, ls } of laid) {
      ls.forEach((l, i) => {
        if (it.bullet && i === 0) { ctx.fillRect(24, y + size * 0.4, size * 0.4, size * 0.4); }
        ctx.fillText(l, 24 + (it.bullet ? size : 0), y); y += size * 1.25;
      });
      if (it.bullet) y += size * 0.2;
    }
    if (y > H) say('The text is long and may be cut off.', 'err');
  }

  function drawPhoto() {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
    const im = state.img; if (!im) return;
    const rotated = state.rot % 180 !== 0;
    const iw = rotated ? im.height : im.width, ih = rotated ? im.width : im.height;
    const base = Math.max(W / iw, H / ih), s = base * state.zoom;
    const maxX = Math.max(0, (iw * s - W) / 2), maxY = Math.max(0, (ih * s - H) / 2);
    state.ox = Math.max(-maxX, Math.min(maxX, state.ox)); state.oy = Math.max(-maxY, Math.min(maxY, state.oy));
    ctx.save(); ctx.translate(W / 2 + state.ox, H / 2 + state.oy); ctx.rotate(state.rot * Math.PI / 180); ctx.scale(s, s);
    ctx.drawImage(im, -im.width / 2, -im.height / 2); ctx.restore();
  }

  let timer = 0;
  function refresh() {
    clearTimeout(timer); timer = setTimeout(async () => {
      const mine = ++state.token;
      say('');
      if (state.mode === 'text') drawText(); else drawPhoto();
      if (state.mode === 'photo' && !state.img) { state.ids = null; return; }
      const rgba = ctx.getImageData(0, 0, W, H).data;
      try {
        const style = state.mode === 'text' ? 'flat' : $('style').value;
        const r = await EinkPipeline.quantizeAsync(rgba, { quality: 'best', style, canceled: () => mine !== state.token });
        if (mine !== state.token) return;
        state.ids = r.ids; ctx.putImageData(new ImageData(r.preview, W, H), 0, 0);
      } catch (e) { if (e.name !== 'AbortError') say('Preview failed: ' + e.message, 'err'); }
    }, 120);
  }

  function setMode(m) {
    state.mode = m; $('tabText').classList.toggle('on', m === 'text'); $('tabPhoto').classList.toggle('on', m === 'photo');
    $('paneText').classList.toggle('hide', m !== 'text'); $('panePhoto').classList.toggle('hide', m !== 'photo'); refresh();
  }
  $('tabText').onclick = () => setMode('text'); $('tabPhoto').onclick = () => setMode('photo');
  $('text').oninput = refresh; $('tpl').onchange = refresh; $('style').onchange = refresh;
  $('zoom').oninput = e => { state.zoom = Number(e.target.value); refresh(); };
  $('rot').onclick = () => { state.rot = (state.rot + 90) % 360; state.ox = state.oy = 0; refresh(); };
  $('paste').onclick = async () => {
    try { $('text').value = await navigator.clipboard.readText(); refresh(); }
    catch (e) { say('Clipboard is blocked here. Long-press in the box and choose Paste.', 'err'); $('text').focus(); }
  };
  $('file').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => { state.img = im; state.zoom = 1; state.rot = 0; state.ox = state.oy = 0; $('zoom').value = 1; URL.revokeObjectURL(url); refresh(); };
    im.onerror = () => { URL.revokeObjectURL(url); say('That file could not be read as a picture.', 'err'); };
    im.src = url;
  };

  let drag = null;
  cv.onpointerdown = e => { if (state.mode !== 'photo' || !state.img) return; drag = { x: e.clientX, y: e.clientY, ox: state.ox, oy: state.oy }; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!drag) return; const k = W / cv.clientWidth; state.ox = drag.ox + (e.clientX - drag.x) * k; state.oy = drag.oy + (e.clientY - drag.y) * k; refresh(); };
  cv.onpointerup = cv.onpointercancel = () => { drag = null; };

  function b64(bytes) {
    let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }

  $('send').onclick = async () => {
    if (state.busy) return;
    if (!execUrl) return say('No frame address is set. Open this page from the bot\'s button.', 'err');
    if (!tg || !tg.initData) return say('Open this page from inside Telegram (the bot\'s button) so it can sign in.', 'err');
    if (!state.ids) return say('Nothing to send yet.', 'err');
    state.busy = true; $('send').disabled = true; say('Sending…');
    try {
      const frame = EinkPipeline.makeFrame(state.ids, 'best');
      const res = await fetch(execUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ initData: tg.initData, frame: b64(frame.body), fnv: parseInt(frame.checksum, 16), rotation: 0 }) });
      const out = await res.json();
      if (out.ok) { say('Saved as #' + out.version + '. Press POWER on the frame to fetch it.', 'ok'); if (tg.HapticFeedback) tg.HapticFeedback.notificationOccurred('success'); }
      else say('Not saved: ' + (out.err || 'unknown error'), 'err');
    } catch (e) { say('Could not reach the mailbox: ' + e.message, 'err'); }
    state.busy = false; $('send').disabled = false;
  };

  EinkPipeline.setPanelRotation(0);
  refresh();
})();
