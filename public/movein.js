'use strict';
/* Moving a game in: drop one .html, or a .zip with an index.html, look at it, hand over the keys.
   A zip is folded into one page first, so every game is stored and opened the same way. */
const MoveIn = (() => {
  const M = {}; let html = '', frame = null, cover = '', clip = null, busy = false;
  const TYPES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', mp4: 'video/mp4', webm: 'video/webm', json: 'application/json', txt: 'text/plain', csv: 'text/csv', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', glb: 'model/gltf-binary', wasm: 'application/wasm', css: 'text/css', js: 'text/javascript' };
  const ext = p => p.split('.').pop().toLowerCase(), slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'game';
  const err = t => { $('m-err').textContent = t || ''; };
  class Told extends Error { }

  function lib(src) { return new Promise((ok, no) => { if (window.JSZip) return ok(); const s = document.createElement('script'); s.src = src; s.integrity = 'sha512-XMVd28F1oH/O71fzwBnV7HucLxVwtxf26XV8P4wPk26EDxuGZ91N8bsOttmnomcCD3CS5ZMRL50H0GgOHvegtg=='; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => no(new Told('The unzipper did not load. Check your connection, or drop a single .html file.')); document.head.append(s); }); }
  const join = (base, rel) => { const out = base.split('/').filter(Boolean); for (const p of rel.split(/[?#]/)[0].split('/')) { if (p === '..') out.pop(); else if (p && p !== '.') out.push(p); } return out.join('/'); };
  const outside = u => /^(https?:|data:|blob:|\/\/|#|mailto:)/i.test(u);

  async function unpack(file) {
    await lib('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
    let z; try { z = await JSZip.loadAsync(file); } catch { throw new Told('That .zip could not be opened.'); }
    const files = Object.values(z.files).filter(f => !f.dir && !/(^|\/)(__MACOSX|\.)/.test(f.name)), pages = files.filter(f => /\.html?$/i.test(f.name)).sort((a, b) => a.name.split('/').length - b.name.split('/').length);
    const page = pages.find(f => /(^|\/)index\.html?$/i.test(f.name)) || pages[0]; if (!page) throw new Told('There is no .html page inside that .zip.');
    const dir = page.name.split('/').slice(0, -1).join('/'), at = new Map(files.map(f => [f.name, f])), used = new Set([page.name]);
    const text = async p => { used.add(p); return at.get(p).async('string'); }, data = async p => `data:${TYPES[ext(p)] || 'application/octet-stream'};base64,${await at.get(p).async('base64')}`;
    const each = async (s, re, fn) => { const m = [...s.matchAll(re)], r = await Promise.all(m.map(fn)); let i = 0; return s.replace(re, all => { const v = r[i++]; return v == null ? all : v; }); };
    const css = async (s, from) => each(s, /url\(\s*(["']?)([^"')]+)\1\s*\)/g, async m => { const p = join(from, m[2]); return outside(m[2]) || !at.has(p) ? null : `url("${await data(p)}")`; });
    let s = await text(page.name); const late = [];
    s = await each(s, /<script\b([^>]*?)\bsrc\s*=\s*["']([^"']+)["']([^>]*)>\s*<\/script>/gi, async m => {
      const p = join(dir, m[2]), a = m[1] + m[3]; if (outside(m[2]) || !at.has(p)) return null; const js = (await text(p)).replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--'), mod = /type\s*=\s*["']module/i.test(a);
      if (mod && /^\s*(import|export)\b[^;]*?["']\.{0,2}\//m.test(js)) throw new Told('This game is split into JavaScript modules that load each other. Build it into one file first, then drop that.');
      const tag = `<script${mod ? ' type="module"' : ''}>\n${js}\n</script>`; if (/\bdefer\b/i.test(a) && !mod) { late.push(tag); return ''; } return tag;
    });
    s = await each(s, /<link\b[^>]*>/gi, async m => { const h = /href\s*=\s*["']([^"']+)["']/i.exec(m[0]); if (!h || outside(h[1])) return null; const p = join(dir, h[1]); if (!at.has(p)) return null; if (/stylesheet/i.test(m[0])) return `<style>\n${await css(await text(p), p.split('/').slice(0, -1).join('/'))}\n</style>`; return m[0].replace(h[1], () => '').replace(/href\s*=\s*["']["']/, '') && `<link rel="icon" href="${await data(p)}">`; });
    s = await each(s, /<style\b[^>]*>[^]*?<\/style>/gi, async m => css(m[0], dir));
    s = await each(s, /(<(?:img|audio|video|source|track)\b[^>]*?\b(?:src|poster)\s*=\s*["'])([^"']+)(["'])/gi, async m => { const p = join(dir, m[2]); if (outside(m[2]) || !at.has(p)) return null; used.add(p); return m[1] + await data(p) + m[3]; });
    if (late.length) s = /<\/body>/i.test(s) ? s.replace(/<\/body>/i, () => late.join('\n') + '</body>') : s + late.join('\n');
    /* anything the game asks for while it runs is handed over from here */
    const rest = {}; for (const f of files) if (!used.has(f.name) && !/\.(html?|md|map|ts|d\.ts)$/i.test(f.name) && (!dir || f.name.startsWith(dir + '/'))) rest[dir ? f.name.slice(dir.length + 1) : f.name] = await data(f.name);
    if (Object.keys(rest).length) {
      const shim = `<script>(()=>{const F=${JSON.stringify(rest).replace(/</g, '\\u003c')},n=u=>{u=String(u&&u.url||u).split(/[?#]/)[0].replace(location.origin,'').replace(/^(\\.?\\/)+/,'');return F[u]||F[decodeURIComponent(u)]};const f=window.fetch;window.fetch=(u,o)=>{const d=n(u);if(!d)return f(u,o);const[h,b]=d.split(';base64,'),r=Uint8Array.from(atob(b),c=>c.charCodeAt(0));return Promise.resolve(new Response(r,{headers:{'content-type':h.slice(5)}}))};const x=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u,...a){return x.call(this,m,n(u)||u,...a)};for(const P of[HTMLImageElement,HTMLMediaElement,HTMLScriptElement]){const d=Object.getOwnPropertyDescriptor(P.prototype,'src');Object.defineProperty(P.prototype,'src',{...d,set(v){d.set.call(this,n(v)||v)}})}const A=window.Audio;window.Audio=function(u){return u?new A(n(u)||u):new A};window.Audio.prototype=A.prototype})()</script>`;
      s = /<head[^>]*>/i.test(s) ? s.replace(/<head[^>]*>/i, m => m + shim) : shim + s;
    }
    return s;
  }

  async function take(file) {
    if (!file || busy) return; err(''); busy = true; $('m-drop').querySelector('b').textContent = 'Unpacking';
    try {
      if (/\.zip$/i.test(file.name)) html = await unpack(file); else if (/\.html?$/i.test(file.name)) html = await file.text(); else throw new Told('That is not an .html or .zip file.');
      if (!/<(html|body|script|canvas)\b/i.test(html)) throw new Told('That file does not look like a web page.');
      const doc = new DOMParser().parseFromString(html, 'text/html'), meta = n => { const m = doc.querySelector(`meta[name="${n}"]`); return m ? m.content.trim() : ''; };
      const name = (doc.title || file.name.replace(/\.\w+$/, '')).trim().slice(0, 40), about = meta('description');
      const same = App.games().find(g => g.name.toLowerCase() === name.toLowerCase() || g.id === slug(name));
      $('m-which').innerHTML = `<option value="">A new game</option>` + App.ordered().map(g => `<option value="${App.esc(g.id)}">A new version of ${App.esc(g.name)}</option>`).join('');
      $('m-which').value = same ? same.id : ''; cover = ''; clip = null; window_(); fill(same); if (!same) { $('m-name').value = name; $('m-about').value = about.slice(0, 700); $('m-line').value = (about.split(/(?<=[.!?])\s/)[0] || '').slice(0, 90); for (const i of ['m-keys', 'm-q', 'm-a', 'm-change']) $(i).value = ''; }
      $('m-form').hidden = false; $('m-say').textContent = ''; frame = document.createElement('iframe'); frame.title = name; frame.allow = 'autoplay; fullscreen; gamepad'; $('m-try').replaceChildren(frame); tryOn(frame, html); $('m-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e) { err(e instanceof Told ? e.message : 'That file could not be read.'); }
    busy = false; $('m-drop').querySelector('b').textContent = 'Drop the game here'; $('m-file').value = '';
  }
  /* the page has strict rules about scripts, so a game is tried on in a small page of its own */
  function tryOn(f, page) { f.addEventListener('load', () => { const d = f.contentDocument; d.open(); d.write(page); d.close(); }, { once: true }); f.src = 'preview.html'; }
  function fill(g) {
    $('m-newlab').hidden = !g; if (!g) return; $('m-name').value = g.name; $('m-line').value = g.line || ''; $('m-about').value = g.about || ''; $('m-keys').value = (g.keys || []).map(k => k.join(': ')).join('\n'); const q = (g.asks || [])[0]; $('m-q').value = q ? q.q : ''; $('m-a').value = q ? q.a.join(', ') : '';
  }
  function window_() { const i = $('m-cover'), v = $('m-clip'); i.hidden = !cover; if (cover) i.src = cover; v.hidden = !clip; if (clip) { v.src = clip; v.play().catch(() => { }); } }
  const small = file => new Promise((ok, no) => { const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { const k = Math.min(1, 800 / i.width), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .8)); }; i.onerror = no; i.src = u; });
  /* four seconds of the game, small enough to keep: this is what moves behind the window */
  async function film() {
    const b = $('m-film'); err(''); let cv = null, best = 0; try { frame.contentDocument.querySelectorAll('canvas').forEach(c => { const r = c.getBoundingClientRect(); if (r.width * r.height > best) { best = r.width * r.height; cv = c; } }); } catch { }
    const type = window.MediaRecorder && ['video/webm;codecs=vp9', 'video/webm', 'video/mp4'].find(t => MediaRecorder.isTypeSupported(t)); if (!cv || !type) { err(cv ? 'This browser cannot film. The picture is enough.' : 'There is no canvas in this game to film. Take or choose a picture.'); return; }
    const r = cv.getBoundingClientRect(), c = document.createElement('canvas'); c.width = 640; c.height = Math.round(640 * r.height / r.width / 2) * 2; const g = c.getContext('2d'), win = frame.contentWindow; let on = true; const draw = () => { try { g.drawImage(cv, 0, 0, c.width, c.height); } catch { } if (on) win.requestAnimationFrame(draw); }; draw(); if (!cover) cover = await App.photo(frame, 800, .8) || '';
    const rec = new MediaRecorder(c.captureStream(20), { mimeType: type, videoBitsPerSecond: 300000 }), bits = []; rec.ondataavailable = e => bits.push(e.data); const end = new Promise(ok => { rec.onstop = ok; }); rec.start(); b.disabled = true; frame.focus();
    for (let i = 4; i; i--) { b.textContent = `Filming, ${i}`; await new Promise(ok => setTimeout(ok, 1000)); } rec.stop(); await end; on = false; b.disabled = false; b.textContent = 'Film 4 seconds';
    const url = await new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(new Blob(bits, { type: type.split(';')[0] })); }); if (url.length > 250000) { err('That moment moves too much to keep. Film a calmer one, or use the picture.'); return; } clip = url; window_();
  }
  const toneOf = src => new Promise(ok => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(i, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data, m = Math.max(d[0], d[1], d[2], 1), k = Math.min(1, 90 / m); ok('#' + [0, 1, 2].map(j => Math.round(d[j] * k).toString(16).padStart(2, '0')).join('')); }; i.onerror = () => ok('#3b2145'); i.src = src; });

  async function handOver(e) {
    e.preventDefault(); if (busy || !html) return; const name = $('m-name').value.trim(); if (!name) { $('m-name').focus(); return; } busy = true; err(''); $('m-go').disabled = true; const say = t => { $('m-say').textContent = t; }; say('Carrying the boxes up');
    try {
      const old = App.game($('m-which').value); let id = old ? old.id : slug(name); if (!old) { const taken = new Set([...App.games().map(g => g.id), 'noticeboard', 'move-in', 'next', 'street']); let n = 2; const b = id; while (taken.has(id)) id = b + '-' + n++; }
      const keys = $('m-keys').value.split('\n').map(l => l.split(/:\s*(.*)/)).filter(k => k[0].trim()).map(k => [k[0].trim().slice(0, 30), (k[1] || '').trim().slice(0, 90)]).slice(0, 14), q = $('m-q').value.trim(), a = $('m-a').value.split(',').map(s => s.trim()).filter(Boolean).slice(0, 6);
      const g = { id, name, line: $('m-line').value.trim(), about: $('m-about').value.trim(), keys, asks: [...(q && a.length > 1 ? [{ q, a }] : []), ...(old && old.asks ? old.asks.slice(1) : [])], v: old ? (old.v || 1) + 1 : 1, log: old ? old.log || [] : [], plays: old ? old.plays || '' : '', since: Date.now() };
      if (old) { if (old.flat) g.flat = old.flat; if (old.place) g.place = old.place; g.log = [...g.log, { v: 'Version ' + g.v, t: $('m-change').value.trim().slice(0, 300) || 'A new version moved in.' }]; } else g.flat = App.nextFlat();
      g.cover = cover || (old ? old.cover || '' : ''); g.tone = cover ? await toneOf(cover) : old ? old.tone : '#3b2145'; if (!cover && old) { if (old.clip) g.clip = old.clip; } else if (!clip) g.clip = '';
      await Store.putGame(g, html, clip); say(''); html = ''; $('m-form').hidden = true; $('m-try').textContent = ''; location.hash = id;
    } catch (x) { say(''); err(x && x.status === 413 ? 'That game is too big to keep here. Up to about 45 MB after zipping fits.' : 'The game did not get through the door. Nothing was lost, so try again.'); }
    busy = false; $('m-go').disabled = false;
  }
  function people() {
    const seen = new Set(), rows = [...App.base, ...Store.state.games].filter(g => !seen.has(g.id) && seen.add(g.id)).map(b => { const s = Store.state.games.find(g => g.id === b.id), orig = App.base.some(g => g.id === b.id), g = { ...b, ...s }; return { g, s, orig }; });
    $('m-list').querySelector('ul').innerHTML = rows.map(({ g, s, orig }) => `<li><b class="no">${App.label(g)}</b><span>${App.esc(g.name)}${g.hidden ? ', moved out' : g.v > 1 ? `, version ${g.v | 0}` : ''}</span>${orig && s ? `<button type="button" data-back="${App.esc(g.id)}">${g.hidden ? 'Bring back' : 'Undo to the original'}</button>` : ''}${g.hidden ? '' : `<button type="button" data-evict="${App.esc(g.id)}">Move out</button>`}</li>`).join('');
  }
  M.show = () => {
    const open = Store.maker; $('m-open').hidden = !open; $('m-closed').hidden = open; if (open) { people(); return; }
    $('m-key').hidden = !Store.keyed; $('m-why').textContent = !Store.ready ? 'Checking who is at the door.' : Store.keyed ? 'Got one? Type it in and the doors open.' : 'This copy of the site has nowhere to keep new games. Put the game in the games folder and add it to games.json.';
  };
  M.wire = () => {
    $('m-file').onchange = e => take(e.target.files[0]); const d = $('m-drop'); d.addEventListener('dragover', e => { e.preventDefault(); d.classList.add('over'); }); d.addEventListener('dragleave', () => d.classList.remove('over')); d.addEventListener('drop', e => { e.preventDefault(); d.classList.remove('over'); take(e.dataTransfer.files[0]); });
    $('m-which').onchange = e => fill(App.game(e.target.value)); $('m-snap').onclick = async () => { err(''); const p = await App.photo(frame, 800, .8); if (p) { cover = p; clip = null; window_(); } else err('There is nothing to photograph in this game yet. Start it first, or choose an image.'); };
    $('m-film').onclick = film; $('m-img').onchange = async e => { try { cover = await small(e.target.files[0]); clip = null; window_(); } catch { err('That image could not be read.'); } }; $('m-form').onsubmit = handOver;
    $('m-key').onsubmit = async e => { e.preventDefault(); $('m-keyerr').textContent = ''; try { if (!await Store.unlock($('m-secret').value)) $('m-keyerr').textContent = 'That key does not fit.'; } catch (x) { $('m-keyerr').textContent = x && x.status === 429 ? 'Too many tries. Wait an hour, then try again.' : x && x.status === 503 ? 'No key is set yet. Run pnpm run key, then come back.' : 'Could not check the key just now.'; } $('m-secret').value = ''; };
    $('m-list').addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return; const id = b.dataset.back || b.dataset.evict; if (!b.dataset.sure) { b.dataset.sure = 1; b.dataset.was = b.textContent; b.textContent = 'Really? Press again'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = b.dataset.was; } }, 3500); return; }
      b.disabled = true; const s = Store.state.games.find(g => g.id === id), base = App.base.find(g => g.id === id);
      try { if (b.dataset.back || !base) await Store.dropGame(s); else await Store.putGame({ ...s, id, name: base.name, hidden: true }); } catch { b.disabled = false; b.textContent = 'That didn’t work'; }
    });
  };
  M.unpack = unpack; return M;
})();

App.boot();
