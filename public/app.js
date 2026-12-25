'use strict';
/* The building: doorbells, flats, notes and the noticeboard. */
const $ = id => document.getElementById(id);
const App = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, local = Store.local;
  const A = { base: [], esc };
  const RESERVED = ['noticeboard', 'move-in', 'street'];
  const KIND = { broke: 'It broke', idea: 'An idea', love: 'Loved it' }, STATUS = { list: 'On the list', fixed: 'Fixed', no: 'Not this time' };
  let been = new Set(local.get('pab-been', []));

  /* ── who lives here: games.json, plus whatever the maker has moved in from the site ── */
  const okTone = t => /^#[0-9a-f]{6}$/i.test(t) ? t : '#24122b';
  A.games = () => {
    const by = new Map(A.base.map(g => [g.id, g]));
    for (const g of Store.state.games) if (/^[a-z0-9-]{1,60}$/.test(g.id) && !RESERVED.includes(g.id)) by.set(g.id, { ...(by.get(g.id) || {}), ...g, stored: true });
    return [...by.values()].filter(g => !g.hidden && g.name);
  };
  A.game = id => A.games().find(g => g.id === id);
  A.nextFlat = () => Math.max(0, ...A.games().map(g => g.flat | 0)) + 1;
  const label = g => g.place === 'shop' ? 'S' : g.place === 'basement' ? 'B' : String(g.flat | 0 || '?');
  const picture = g => { const c = String(g.cover || ''); return /^(covers\/[\w.-]+|games\/[\w./-]+|api\/pic\/[a-z0-9]+|data:image\/(jpeg|png|webp);base64,[\w+/=]+)$/.test(c) ? c : ''; };
  const upstairs = () => A.games().filter(g => !g.place).sort((a, b) => (b.flat | 0) - (a.flat | 0));
  const ordered = () => { const G = A.games(); return [...upstairs(), ...G.filter(g => g.place === 'shop'), ...G.filter(g => g.place === 'basement')]; };
  const notesOf = id => Store.state.notes.filter(n => n.game === id), said = id => { const c = Store.state.counts; return c ? (c[id] || [0])[0] : notesOf(id).length; };

  /* things people keep on a windowsill */
  const LEDGE = [
    '<path d="M20 58c-4-14 4-30 18-32 0-6-3-14-1-18l8 6h9l8-6c2 5-1 12-1 17 9 6 13 19 11 33z" fill="#ef8f3c"/><path d="M70 54c10 4 18 0 18-8" stroke="#ef8f3c" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M41 11l3 9M46 10v9M51 11l-3 9M24 40c6-1 10 0 13 3M22 48c6-1 10 0 13 3M72 40c-6-1-10 0-13 3M74 48c-6-1-10 0-13 3" stroke="#b4541c" stroke-width="3" stroke-linecap="round" fill="none"/>',
    '<path d="M8 36h30l-4 22H12zM54 36h30l-4 22H58z" fill="#b84a2c"/><path d="M6 32h34v7H6zM52 32h34v7H52z" fill="#d9653f"/><path d="M23 34c-14 0-18-10-17-16 8 0 13 4 15 9 0-9 3-15 10-18 5 8 2 18-4 22 5-4 10-5 13-4-1 5-8 8-17 7zM69 34c-14 0-18-10-17-16 8 0 13 4 15 9 0-9 3-15 10-18 5 8 2 18-4 22 5-4 10-5 13-4-1 5-8 8-17 7z" fill="#2f7a47"/><g fill="#f04a3a"><circle cx="9" cy="17" r="6"/><circle cx="31" cy="9" r="7"/><circle cx="55" cy="16" r="6"/><circle cx="77" cy="8" r="7"/></g>',
    '<path d="M6 46h52v12H6z" fill="#2140cf"/><path d="M12 35h46v11H12z" fill="#fff3df"/><path d="M8 25h44v10H8z" fill="#e8321f"/><path d="M6 46h7v12H6zM8 25h6v10H8z" fill="#0003"/><path d="M66 38h20v14c0 4-3 6-6 6h-8c-3 0-6-2-6-6z" fill="#ffcb3d"/><path d="M86 42c7 0 7 10 0 10" stroke="#ffcb3d" stroke-width="4" fill="none"/>',
    '<path d="M34 34h34l-5 24H39z" fill="#fff3df"/><path d="M34 34h34l-1 6H35z" fill="#e6cfa9"/><path d="M44 36V12c0-9 14-9 14 0v24z" fill="#2f7a47"/><path d="M44 28c-10 0-13-4-13-11 0-5 6-5 6 0 0 4 2 5 7 5zM58 24c9 0 12-4 12-10 0-5-6-5-6 0 0 3-2 4-6 4z" fill="#2f7a47"/><circle cx="51" cy="5" r="5" fill="#ff8a9d"/>',
  ];
  const home = (g, i) => {
    const pic = picture(g), n = said(g.id);
    return `<a class="home${g.place === 'shop' ? ' shop' : g.place === 'basement' ? ' cave' : ''}" href="#${esc(g.id)}" data-g="${esc(g.id)}" style="--tone:${okTone(g.tone)}">${g.place === 'shop' ? '<div class="awning"></div>' : ''}<div class="room">${pic ? `<img src="${esc(pic)}" alt="" loading="${i < 2 ? 'eager' : 'lazy'}">` : `<div class="wallpaper">${esc(g.name)}</div>`}</div><div class="nameplate">${g.place ? '' : `<svg class="ledge" viewBox="0 0 96 58">${LEDGE[(g.flat | 0) % LEDGE.length]}</svg>`}<b class="no">${label(g)}</b><h2>${esc(g.name)}<span class="mail" data-mail="${esc(g.id)}"${n ? '' : ' hidden'}>${n}</span></h2><p>${esc(g.line)}</p></div></a>`;
  };

  let built = '';
  function street() {
    const G = ordered(), sig = JSON.stringify(G.map(g => [g.id, g.name, g.line, g.flat, g.place, (g.cover || '').length, g.rev]));
    if (sig !== built) {
      built = sig;
      $('bells').innerHTML = G.map(g => `<a href="#${esc(g.id)}" data-g="${esc(g.id)}" class="${been.has(g.id) ? 'been' : ''}"><span><small>${label(g)}</small>${esc(g.name)}</span><i></i></a>`).join('');
      const up = upstairs(), rows = []; if (up.length % 2) rows.push([up.shift()]); while (up.length) rows.push(up.splice(0, 2));
      let i = 0; $('floors').innerHTML = rows.map(r => `<div class="storey${r.length < 2 ? ' solo' : ''}">${r.map(g => home(g, i++)).join('')}</div>`).join('');
      $('shopfront').innerHTML = G.filter(g => g.place === 'shop').map(g => home(g, 9)).join(''); $('basement').innerHTML = G.filter(g => g.place === 'basement').map(g => home(g, 9)).join('');
      $('emptyno').textContent = `Flat ${A.nextFlat()} is empty`; document.querySelectorAll('.home').forEach(h => watch.observe(h));
    }
    document.querySelectorAll('[data-mail]').forEach(m => { const n = said(m.dataset.mail); m.hidden = !n; m.textContent = n; m.title = n === 1 ? '1 note' : n + ' notes'; });
    const last = Store.state.notes.filter(n => !n.waiting).slice(0, 3), pin = $('pinned');
    pin.innerHTML = last.length ? last.map(n => `<a href="#noticeboard"><b>${esc(n.name || 'Someone')} on ${esc(nameOf(n.game))}</b><span>${esc(n.text)}</span></a>`).join('') : '<p>Nothing pinned yet. Play one, then tell me how it went.</p>';
    $('movelink').hidden = !Store.maker; $('footmove').hidden = !(Store.maker || Store.keyed);
  }
  const nameOf = id => id === 'next' ? 'what should move in' : (A.game(id) || { name: 'a game that moved out' }).name;

  /* windows come alive when they are on screen */
  const watch = new IntersectionObserver(es => es.forEach(e => {
    const h = e.target, g = A.game(h.dataset.g), room = h.querySelector('.room'); let v = room.querySelector('video'); if (calm || !g || !g.clip) return;
    if (!e.isIntersecting) { if (v) v.pause(); return; }
    if (!v) {
      if (room.dataset.asked) return; room.dataset.asked = 1; const src = g.clip;
      if (!src || !/^(covers\/[\w.-]+|api\/pic\/[a-z0-9]+|data:video\/(webm|mp4)[;,][\w+/=;,."-]+)$/.test(src)) return;
      v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, src }); v.setAttribute('muted', ''); v.addEventListener('playing', () => v.classList.add('on')); room.append(v);
    }
    v.play().catch(() => { });
  }), { threshold: .35 });

  /* ── the buzzer ── */
  let ac = null, quiet = local.get('pab-hush', false);
  function buzz() {
    if (quiet) return; try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime + .01, g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .7; f.connect(g); g.connect(ac.destination);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .015); g.gain.setValueAtTime(.16, t + .30); g.gain.linearRampToValueAtTime(0, t + .33);
      for (const hz of [98, 147.500]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz; o.connect(f); o.start(t); o.stop(t + .35); }
      const c = ac.createOscillator(), cg = ac.createGain(); c.type = 'square'; c.frequency.setValueAtTime(190, t + .42); c.frequency.exponentialRampToValueAtTime(60, t + .47); cg.gain.setValueAtTime(.1, t + .42); cg.gain.exponentialRampToValueAtTime(.001, t + .48); c.connect(cg); cg.connect(ac.destination); c.start(t + .42); c.stop(t + .5);
    } catch { }
  }
  const hushMark = () => { $('hush').setAttribute('aria-pressed', quiet); $('hush').querySelector('use').setAttribute('href', quiet ? '#i-mute' : '#i-sound'); $('hush').querySelector('span').textContent = quiet ? 'Buzzer off' : 'Buzzer on'; };

  /* ── inside a flat ── */
  let cur = null, frame = null, secs = 0, came = 0;
  setInterval(() => { if (cur && frame && !document.hidden) secs++; }, 1000);
  function enter(g) {
    cur = g; secs = 0; const mark = ++came; been.add(g.id); local.set('pab-been', [...been]); document.querySelectorAll(`#bells [data-g="${CSS.escape(g.id)}"]`).forEach(b => b.classList.add('been'));
    $('f-no').textContent = label(g); $('f-name').textContent = g.name; $('f-line').textContent = g.line || ''; $('f-about').textContent = g.about || ''; $('f-plays').textContent = g.plays || '';
    $('f-keys').innerHTML = (g.keys || []).map(k => `<dt>${esc(k[0])}</dt><dd>${esc(k[1])}</dd>`).join('');
    const st = $('stage'); st.style.setProperty('--tone', okTone(g.tone)); st.classList.remove('open'); put(g, mark);
    inside();
  }
  function put(g, mark) {
    const box = $('screen'), t0 = performance.now(); box.textContent = ''; frame = null;
    const f = document.createElement('iframe'); f.title = g.name; f.allow = 'autoplay; fullscreen; gamepad; clipboard-write'; f.allowFullscreen = true;
    const open = () => setTimeout(() => { if (mark !== came) return; $('stage').classList.add('open'); try { f.focus(); f.contentWindow.focus(); } catch { } }, Math.max(0, (calm ? 0 : 650) - (performance.now() - t0)));
    f.addEventListener('load', open, { once: true });
    f.src = g.rev ? Store.gameSrc(g) : g.src; box.append(f); frame = f;
  }
  function leave() { came++; cur = null; frame = null; $('screen').textContent = ''; $('stage').classList.remove('open', 'fill'); $('unfull').hidden = true; if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); }

  /* a photo of what is on the player's screen, from the biggest canvas in the game */
  A.photo = async (f, w = 640, q = .72) => {
    try {
      const win = f.contentWindow, doc = f.contentDocument; let cv = null, best = 0;
      doc.querySelectorAll('canvas').forEach(c => { const r = c.getBoundingClientRect(), a = r.width * r.height; if (a > best) { best = a; cv = c; } }); if (!cv || best < 20000) return null;
      const r = cv.getBoundingClientRect(), out = document.createElement('canvas'); const k = w / Math.max(r.width, r.height); out.width = Math.round(r.width * k); out.height = Math.round(r.height * k); const g = out.getContext('2d', { willReadFrequently: true });
      const bg = win.getComputedStyle(doc.getElementById('app') || doc.body).backgroundColor;
      for (let i = 0; i < 4; i++) {
        /* a WebGL picture only exists inside the frame that drew it, so ask from there and nudge the game to draw */
        if (i) cv.dispatchEvent(new win.PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', clientX: r.left + r.width / 2 + i, clientY: r.top + r.height / 2 }));
        const got = await Promise.race([new Promise(ok => win.requestAnimationFrame(() => { g.clearRect(0, 0, out.width, out.height); try { g.drawImage(cv, 0, 0, out.width, out.height); ok(1); } catch { ok(0); } })), new Promise(ok => setTimeout(ok, 500))]); if (!got) return null;
        const d = g.getImageData(0, 0, out.width, out.height).data; let lo = 255, hi = 0; for (let k = 0; k < d.length; k += 412) { const v = d[k] + d[k + 1] + d[k + 2] + d[k + 3]; const m = v / 4; if (m < lo) lo = m; if (m > hi) hi = m; }
        if (hi - lo > 6) { g.globalCompositeOperation = 'destination-over'; const table = win.getComputedStyle(doc.documentElement).getPropertyValue('--table').trim(); g.fillStyle = table || (bg === 'rgba(0, 0, 0, 0)' ? '#111' : bg); g.fillRect(0, 0, out.width, out.height); return out.toDataURL('image/jpeg', q); }
      }
    } catch { } return null;
  };

  /* ── questions ── */
  const qkey = (g, q) => { let h = 7; for (const c of q) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return g.id + '.' + (h >>> 0).toString(36); };
  function asks() {
    const g = cur, st = Store.state, list = (g.asks || []).filter(q => q && q.q && Array.isArray(q.a)), row = $('asks').querySelector('.askrow');
    const show = list.filter(q => Store.canWrite || !Store.ready || st.polls[qkey(g, q.q)]); $('asks').hidden = !show.length;
    row.innerHTML = show.map(q => {
      const k = qkey(g, q.q), mine = st.myPolls[k], n = st.polls[k] || {}, all = Object.values(n).reduce((a, b) => a + b, 0), done = mine !== undefined || !Store.canWrite && Store.ready;
      return `<div class="ask"><h3>${esc(q.q)}</h3>${q.a.map((a, i) => done ? `<div class="res${mine === i ? ' me' : ''}"><i style="width:${all ? Math.round((n[i] || 0) / all * 100) : 0}%"></i><span>${esc(a)}</span><b>${n[i] || 0}</b></div>` : `<button type="button" data-k="${esc(k)}" data-i="${i}">${esc(a)}</button>`).join('')}</div>`;
    }).join('');
  }

  /* ── notes ── */
  const ago = t => { const m = Math.max(0, (Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? Math.floor(m) + ' min ago' : m < 1440 ? Math.floor(m / 60) + ' h ago' : m < 1440 * 30 ? Math.floor(m / 1440) + (m < 2880 ? ' day ago' : ' days ago') : new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); };
  const played = s => s < 60 ? 'under a minute in' : Math.round(s / 60) + ' min in';
  const peek = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { peek.unobserve(e.target); reveal(e.target); } }), { rootMargin: '200px' });
  function reveal(box) { const n = Store.state.notes.find(n => n.id === box.dataset.shot); if (!n) return; box.querySelector('button')?.remove(); const i = new Image(); i.alt = 'What was on screen when this was written'; i.onerror = () => box.remove(); i.src = Store.shotUrl(n); box.prepend(i); }
  const noteHtml = (n, where) => {
    const st = Store.state, d = st.desk[n.id] || {}, ups = st.ups[n.id] || 0, mine = st.myUps.has(n.id), own = Store.owns(n), s = STATUS[d.s], ask = !Store.maker;
    return `<header><span class="kind ${n.kind}">${KIND[n.kind]}</span><span>${esc(n.name || 'Someone')}</span>${where ? (A.game(n.game) ? `<a href="#${esc(n.game)}">${esc(nameOf(n.game))}</a>` : `<span>${esc(nameOf(n.game))}</span>`) : ''}<time datetime="${new Date(n.at || 0).toISOString()}">${ago(n.at)}</time></header>${n.waiting ? `<p class="wait">${Store.maker ? 'Waiting for you to read it' : 'Only you can see this until I’ve read it'}</p>` : ''}<p>${esc(n.text)}</p>${n.shot ? `<div class="shot" data-shot="${esc(n.id)}">${ask ? `<button type="button" class="loadshot" data-pic="${esc(n.id)}">Show the picture</button>` : ''}${n.pin ? `<i style="left:${Math.min(100, Math.max(0, n.pin[0]))}%;top:${Math.min(100, Math.max(0, n.pin[1]))}%"></i>` : ''}</div>` : ''}${s || d.r ? `<div class="reply">${s ? `<b class="${d.s}">${s}</b>` : ''}${esc(d.r || '')}</div>` : ''}${n.waiting && Store.maker ? `<div class="inrow gate"><button type="button" class="btn dark" data-admit="${esc(n.id)}">Put it up</button><button type="button" class="btn" data-bin="${esc(n.id)}">Throw away</button><button type="button" class="link" data-block="${esc(n.id)}">Throw away and block them</button></div>` : ''}<footer>${n.waiting ? '' : `<button type="button" class="meto" data-up="${esc(n.id)}" aria-pressed="${mine}"${Store.canWrite ? '' : ' disabled'}><svg><use href="#i-up"/></svg>${ups ? 'Me too, ' + ups : 'Me too'}</button>`}<span class="facts">${n.secs ? played(n.secs) : ''}${n.v > 1 ? `, version ${n.v}` : ''}</span></footer>${Store.maker && n.waiting ? '' : Store.maker ? `<form class="desk" data-desk="${esc(n.id)}"><input aria-label="Your reply" placeholder="Reply" maxlength="400" value="${esc(d.r || '')}"><select aria-label="Status"><option value="">New</option>${Object.entries(STATUS).map(([k, v]) => `<option value="${k}"${d.s === k ? ' selected' : ''}>${v}</option>`).join('')}</select><div class="inrow"><button>Save reply</button><button type="button" data-bin="${esc(n.id)}">Throw away</button>${Store.block ? `<button type="button" data-block="${esc(n.id)}">Block</button>` : ''}<span class="facts">${esc(n.dev)}</span></div></form>` : own ? `<button type="button" class="loadshot" data-bin="${esc(n.id)}">Take my note back</button>` : ''}`;
  };
  /* keyed: a note that has not changed keeps its element, and one you are typing in is never rebuilt */
  function lay(box, list, where) {
    if (!list.length) { return; } let grid = box.firstElementChild; if (!grid || !grid.classList.contains('notes')) { box.innerHTML = '<div class="notes"></div>'; grid = box.firstElementChild; }
    const have = new Map([...grid.children].map(e => [e.dataset.id, e])); let prev = null;
    for (const n of list) {
      const html = noteHtml(n, where), k = html.replace(/<time[^]*?<\/time>/, ''); let el = have.get(n.id); have.delete(n.id);
      if (!el) { el = document.createElement('article'); el.className = 'note'; el.dataset.id = n.id; }
      if (el._k !== k && !el.contains(document.activeElement)) { const pic = el.querySelector('.shot img'); el.innerHTML = html; el._k = k; const b = el.querySelector('[data-shot]'); if (b) { if (pic) { b.querySelector('button')?.remove(); b.prepend(pic); } else if (!b.querySelector('button')) peek.observe(b); } }
      const spot = prev ? prev.nextSibling : grid.firstChild; if (spot !== el) grid.insertBefore(el, spot); prev = el;
    }
    have.forEach(e => e.remove());
  }
  const blank = (box, t) => { box.innerHTML = `<p class="none"></p>`; box.firstChild.textContent = t; };
  const rest = () => (Store.down === 'busy' ? 'So many people are at the door that notes are resting for a bit.' : 'The notes can’t be reached right now.') + ' The games still work. Come back to this in a while.';
  const more = (btn, game, total, shown) => { btn.hidden = !(Store.older && total > shown); btn.dataset.older = game; };
  function inside() {
    if (!cur) return; const g = cur = A.game(cur.id) || cur, list = notesOf(g.id); asks();
    if (list.length) lay($('f-notes'), list); else blank($('f-notes'), Store.down ? rest() : 'No notes yet. If something broke, dragged or made you smile, be the first to say so.');
    more($('f-older'), g.id, said(g.id), list.filter(n => !n.waiting).length);
    const L = Array.isArray(g.log) ? g.log : []; $('log').hidden = !L.length; $('log').querySelector('ol').innerHTML = [...L].reverse().map(l => `<li><b>${esc(l.v)}</b><span>${esc(l.t)}</span></li>`).join('');
  }
  const pickNotes = () => { const g = $('b-game').value, s = $('b-show').value, o = $('b-sort').value, st = Store.state; let l = st.notes.filter(n => (!g || n.game === g) && (!s || (s === 'wait' ? n.waiting : KIND[s] ? n.kind === s : (st.desk[n.id] || {}).s === s))); if (o === 'up') l = [...l].sort((a, b) => (st.ups[b.id] || 0) - (st.ups[a.id] || 0) || b.at - a.at); return l; };
  function board() {
    const sel = $('b-game'), was = sel.value, opts = [['', 'Every game'], ...ordered().map(g => [g.id, g.name]), ['next', 'What should move in']], sig = JSON.stringify(opts);
    if (sel._s !== sig) { sel._s = sig; sel.innerHTML = opts.map(o => `<option value="${esc(o[0])}">${esc(o[1])}</option>`).join(''); sel.value = was; }
    const l = pickNotes(), st = Store.state, n = st.notes, c = st.counts && Object.values(st.counts), total = c ? c.reduce((t, x) => t + x[0], 0) : n.length, fx = c ? c.reduce((t, x) => t + x[1], 0) : n.filter(n => (st.desk[n.id] || {}).s === 'fixed').length;
    $('b-count').textContent = total ? `${total.toLocaleString()} ${total === 1 ? 'note' : 'notes'} from players${fx ? `, ${fx.toLocaleString()} fixed so far` : ''}.` : '';
    if (l.length) lay($('b-notes'), l, true); else blank($('b-notes'), Store.down ? rest() : n.length ? 'No notes match that.' : 'Nothing pinned yet. Ring a bell, play for a bit, and leave the first note.');
    more($('b-older'), $('b-game').value, $('b-game').value ? said($('b-game').value) : total, n.filter(x => !x.waiting && (!$('b-game').value || x.game === $('b-game').value)).length);
    frontDesk();
    $('fixlist').hidden = !Store.maker || !n.length;
  }
  /* the maker's front desk: who is waiting, and how strict the door is */
  function frontDesk() {
    const on = Store.maker && !!Store.rules, w = Store.state.waiting || 0; $('frontdesk').hidden = !on; $('b-wait').hidden = !on; if (!on) return;
    $('d-title').textContent = w ? `${w.toLocaleString()} ${w === 1 ? 'note is' : 'notes are'} waiting for you` : 'Nobody is waiting'; $('d-more').hidden = w <= 100; $('d-sweep').hidden = !w; $('d-hold').checked = Store.hold; $('d-open').checked = Store.open; $('d-weak').hidden = !Store.weak;
  }
  /* the maker's to-do list, worded so it can be pasted into a message along with the game file */
  function fixText() {
    const st = Store.state, g = $('b-game').value, open = st.notes.filter(n => !n.waiting && (!g || n.game === g) && !['fixed', 'no'].includes((st.desk[n.id] || {}).s) && n.kind !== 'love'), out = [];
    for (const id of [...new Set(open.map(n => n.game))]) {
      const l = open.filter(n => n.game === id).sort((a, b) => (a.kind === 'broke' ? 0 : 1) - (b.kind === 'broke' ? 0 : 1) || (st.ups[b.id] || 0) - (st.ups[a.id] || 0)); out.push(`# ${id === 'next' ? 'Wishes for the next game' : nameOf(id)}`, '');
      if (id !== 'next') out.push('Players left these notes. Fix what broke first, then the ideas most people agree with. Keep everything else the way it is, and tell me what you changed.', '');
      l.forEach((n, i) => out.push(`${i + 1}. [${KIND[n.kind]}] ${n.text.replace(/\s+/g, ' ')}`, `   (${[(st.ups[n.id] || 0) + 1 + ' say so', n.secs ? played(n.secs) : '', n.dev, 'version ' + n.v].filter(Boolean).join(', ')})`));
      out.push('');
    }
    return out.join('\n').trim() || 'Nothing open. Every note is answered.';
  }
  A.copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; (document.querySelector('dialog[open]') || document.body).append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { } a.remove(); return ok; } };

  /* ── the slip ── */
  const slip = $('slip'); let S = null;
  const ASK = { broke: 'What did you do, and what happened?', idea: 'What would make it better?', love: 'Which moment?' };
  const browser = () => { const u = navigator.userAgent, b = /Edg\//.test(u) ? 'Edge' : /Firefox\//.test(u) ? 'Firefox' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : 'Browser'; return `${b}, ${innerWidth}×${innerHeight}${matchMedia('(pointer:coarse)').matches ? ', touch' : ''}`; };
  const kindNow = () => slip.querySelector('[name=kind]:checked').value;
  const drafts = local.get('pab-drafts', {});
  const heldBack = () => Store.down || !Store.ready ? ['Notes are resting', (Store.down === 'busy' ? 'So many people are at the door that notes are paused for a bit.' : 'The notes can\u2019t be reached right now.') + ' Yours is kept in this browser. Try again later, or copy it.'] : Store.keyed ? ['The letterbox is shut', 'I\u2019m not taking new notes right now. Yours is kept in this browser, so you can try again another day, or copy it.'] : ['Written, not delivered', 'This copy of the site can\u2019t take notes. Copy yours and send it to me however we usually talk.'];
  function fine() {
    const no = Store.ready && !Store.canWrite, held = Store.keyed && Store.hold && !Store.maker; $('s-send').textContent = no ? 'Write it up' : 'Slip it under the door';
    $('s-fine').textContent = no ? Store.down ? (Store.down === 'busy' ? 'Notes are resting because so many people are here.' : 'The notes can\u2019t be reached right now.') + ' Write yours anyway and it will be kept in this browser.' : Store.keyed ? 'I\u2019m not taking new notes right now. You can still write yours and copy it.' : 'This copy of the site can\u2019t take notes. Write yours anyway, then copy it and send it to me.' : (held ? 'I read your note first, then it goes on the noticeboard for everyone.' : 'Your note goes on the noticeboard, where everyone can read it.') + (S && S.id === 'next' ? '' : held ? ' I also see how long you played, your browser and your window size.' : ' How long you played, your browser and your window size go with it.');
  }
  async function write(id) {
    S = { id, secs, pin: null, shot: null }; const d = drafts[id] || {}, next = id === 'next'; if (document.fullscreenElement) await document.exitFullscreen().catch(() => { });
    $('s-title').textContent = next ? 'What should move in next?' : 'A note for me'; slip.querySelector('.kinds').hidden = next; $('k-' + (next ? 'idea' : d.kind || 'idea')).checked = true; $('s-text').value = d.text || ''; $('s-text').placeholder = next ? 'A kind of game, a place, a feeling' : ASK[kindNow()]; $('s-name').value = local.get('pab-name', ''); $('s-shot').hidden = true; $('s-with').checked = true;
    $('s-form').hidden = false; $('s-done').hidden = true; $('s-send').disabled = false; fine();
    const pic = !next && frame ? await A.photo(frame) : null; slip.showModal(); $('s-text').focus();
    if (pic) { S.shot = pic; $('s-shot').hidden = false; const b = $('s-shot').querySelector('.shot'); b.querySelector('img').src = pic; b.querySelector('i').hidden = true; }
  }
  const keep = () => { if (!S) return; drafts[S.id] = { kind: kindNow(), text: $('s-text').value }; if (!drafts[S.id].text) delete drafts[S.id]; local.set('pab-drafts', drafts); };
  const done = (h, p, copy) => { $('s-form').hidden = true; $('s-done').hidden = false; $('s-done').querySelector('h2').textContent = h; $('s-done').querySelector('p').textContent = p; $('s-copytext').hidden = $('s-copy').hidden = !copy; $('s-copytext').textContent = copy || ''; $('s-copy').textContent = 'Copy the note'; $('s-close').textContent = S.id === 'next' ? 'Close' : 'Back to the game'; };
  async function send() {
    const text = $('s-text').value.trim(); if (!text) { $('s-text').focus(); return; } const id = S.id, g = A.game(id), n = { game: id, kind: id === 'next' ? 'idea' : kindNow(), text, name: $('s-name').value.trim(), v: g ? g.v || 1 : 1, secs: S.secs, dev: browser(), pin: $('s-with').checked && S.shot ? S.pin : null }; local.set('pab-name', n.name); $('s-send').disabled = true; await Promise.race([A.started, new Promise(r => setTimeout(r, 6000))]);
    const plain = `${id === 'next' ? 'What should move in next' : nameOf(id)}: ${KIND[n.kind].toLowerCase()}\n${n.text}\n${[n.name, n.secs ? played(n.secs) : '', n.dev].filter(Boolean).join(', ')}`;
    if (!Store.canWrite) { keep(); done(...heldBack(), plain); return; }
    try { const sent = await Store.addNote(n, $('s-with').checked ? S.shot : null), wait = sent && sent.ok === 0; delete drafts[id]; local.set('pab-drafts', drafts); $('s-text').value = ''; done('It’s under the door', wait ? 'Thank you. I read every note, and yours goes on the noticeboard after that.' : id === 'next' ? 'Thank you. I’ll see it on the noticeboard.' : 'Thank you. I’ll see it, and any reply shows up under your note.'); }
    catch (e) {
      $('s-send').disabled = false; keep(); const why = { 429: 'That is a lot of notes at once. Give it an hour, then try again. Your words are kept.', 409: 'You already said exactly that today, and it did arrive.', 423: heldBack()[1], 507: 'The letterbox is full until I’ve read some. Your words are kept, so try again later.', 403: 'I’m not taking notes from here at the moment.' }[e && e.status];
      done('That didn’t go through', why || 'The note could not be delivered just now. Your words are kept here, so you can try again or copy them.', plain);
    }
  }

  /* ── getting about ── */
  function route() {
    let h = location.hash.slice(1); try { h = decodeURIComponent(h); } catch { }
    const g = A.game(h), v = g ? 'flat' : h === 'noticeboard' ? 'board' : h === 'move-in' ? 'movein' : 'street';
    if (cur && (!g || g.id !== cur.id)) leave(); for (const m of ['street', 'flat', 'board', 'movein']) $(m).hidden = m !== v;
    document.title = g ? g.name + ' | Press Any Bell' : 'Press Any Bell'; if (slip.open) slip.close();
    if (v !== 'street' && Store.look) Store.look(); if (route.was !== h) scrollTo(0, v === 'street' ? route.y || 0 : 0); route.was = h; if (g && !cur) enter(g); if (v === 'board') board(); if (v === 'movein') MoveIn.show(); A.view = v;
  }
  function refresh() { street(); if (cur) { const g = A.game(cur.id); if (g && g.rev !== cur.rev) { cur = null; enter(g); } else inside(); } else if (A.pending) { route(); } if (A.view === 'board') board(); if (A.view === 'movein') MoveIn.show(); if (S && slip.open) fine(); }

  A.boot = async () => {
    hushMark(); addEventListener('scroll', () => { if (A.view === 'street') route.y = scrollY; }, { passive: true });
    document.addEventListener('click', async e => {
      const t = e.target.closest('a,button'); if (!t) return;
      if (t.dataset.g) { t.classList.add('ring'); setTimeout(() => t.classList.remove('ring'), 400); buzz(); }
      if (t.dataset.k) { t.disabled = true; Store.answer(t.dataset.k, +t.dataset.i).catch(() => { t.disabled = false; }); }
      if (t.dataset.up) { const on = t.getAttribute('aria-pressed') !== 'true'; t.disabled = true; try { await Store.up(t.dataset.up, on); } catch { } t.disabled = false; }
      if (t.dataset.pic) reveal(t.parentElement);
      if (t.dataset.older !== undefined) { t.disabled = true; try { await Store.older(t.dataset.older); } catch { } t.disabled = false; }
      if (t.dataset.admit) { t.disabled = true; t.textContent = 'Putting it up'; Store.admit(t.dataset.admit).catch(() => { t.disabled = false; t.textContent = 'That didn’t work'; }); }
      if (t.dataset.block || t.id === 'd-sweep') { const was = t.dataset.was || t.textContent; if (t.dataset.sure) (t.dataset.block ? Store.block(t.dataset.block) : Store.sweep()).catch(() => { t.textContent = 'That didn’t work'; }); else { t.dataset.sure = 1; t.dataset.was = was; t.textContent = t.dataset.block ? 'Really? Their waiting notes go too' : 'Really? All of them'; setTimeout(() => { delete t.dataset.sure; t.textContent = was; }, 3500); } }
      if (t.dataset.bin) { const n = Store.state.notes.find(n => n.id === t.dataset.bin); if (t.dataset.sure) Store.removeNote(n).catch(() => { t.textContent = 'That didn’t work'; }); else { t.dataset.sure = 1; t.textContent = 'Really? Press again'; setTimeout(() => { delete t.dataset.sure; t.textContent = Store.maker ? 'Throw away' : 'Take my note back'; }, 3500); } }
    });
    document.addEventListener('submit', async e => { const f = e.target.closest('[data-desk]'); if (!f) return; e.preventDefault(); const b = f.querySelector('button'); document.activeElement.blur(); b.textContent = 'Saving'; try { await Store.reply(f.dataset.desk, { s: f.querySelector('select').value, r: f.querySelector('input').value.trim(), at: Date.now() }); b.textContent = 'Saved'; } catch { b.textContent = 'Didn’t save, try again'; } });
    $('anybell').onclick = () => { const G = ordered(), fresh = G.filter(g => !been.has(g.id)), p = (fresh.length ? fresh : G), g = p[Math.random() * p.length | 0]; if (g) { buzz(); location.hash = g.id; } };
    $('hush').onclick = () => { quiet = !quiet; local.set('pab-hush', quiet); hushMark(); buzz(); };
    $('writenote').addEventListener('mousedown', e => e.preventDefault());   // keeps focus in the game, so it is not paused before its picture is taken
    $('writenote').onclick = $('writenote2').onclick = () => cur && write(cur.id); $('wish').onclick = () => write('next');
    $('again').onclick = () => { if (cur) { $('stage').classList.remove('open'); put(cur, ++came); } };
    $('full').onclick = async () => { const s = $('stage'); try { if (!s.requestFullscreen) throw 0; await s.requestFullscreen(); } catch { s.classList.add('fill'); $('unfull').hidden = false; } if (frame) { frame.focus(); try { frame.contentWindow.focus(); } catch { } } };
    $('unfull').onclick = () => { $('stage').classList.remove('fill'); $('unfull').hidden = true; };
    for (const k of ['broke', 'idea', 'love']) $('k-' + k).onchange = () => { $('s-text').placeholder = ASK[k]; keep(); }; $('s-text').oninput = keep;
    $('s-form').onsubmit = e => { e.preventDefault(); send(); }; $('s-x').onclick = $('s-close').onclick = () => slip.close(); slip.addEventListener('close', () => { if (frame && A.view === 'flat') frame.focus(); }); slip.addEventListener('pointerdown', e => { if (e.target === slip) { const r = slip.getBoundingClientRect(); if (e.clientX < r.left || e.clientY < r.top) slip.close(); } });
    $('s-shot').querySelector('.shot').onclick = e => { const r = e.currentTarget.getBoundingClientRect(), i = e.currentTarget.querySelector('i'); S.pin = [+((e.clientX - r.left) / r.width * 100).toFixed(1), +((e.clientY - r.top) / r.height * 100).toFixed(1)]; i.style.left = S.pin[0] + '%'; i.style.top = S.pin[1] + '%'; i.hidden = false; };
    $('s-copy').onclick = async () => { $('s-copy').textContent = await A.copy($('s-copytext').textContent) ? 'Copied' : 'Select the text above to copy it'; };
    for (const i of ['b-game', 'b-show', 'b-sort']) $(i).onchange = board; $('fixlist').onclick = async () => { const ok = await A.copy(fixText()); $('fixlist').textContent = ok ? 'Copied' : 'Copying was blocked'; setTimeout(() => { $('fixlist').textContent = 'Copy fix list'; }, 2600); };
    for (const [id, k] of [['d-hold', 'hold'], ['d-open', 'open']]) $(id).onchange = async e => { e.target.disabled = true; try { await Store.rules({ [k]: e.target.checked }); } catch { e.target.checked = !e.target.checked; } e.target.disabled = false; };
    $('d-out').onclick = () => Store.lock().then(() => { location.hash = ''; });
    MoveIn.wire(); A.pending = true;
    try { const r = await fetch('games.json'); if (!r.ok) throw 0; A.base = await r.json(); } catch { $('bells').innerHTML = '<p>The list of games did not load. Check your connection and reload the page.</p>'; }
    addEventListener('hashchange', route); street(); route(); Store.on(refresh); A.started = Store.start().then(() => { A.pending = false; refresh(); });
  };
  A.nameOf = nameOf; A.ordered = ordered; A.label = label; A.okTone = okTone; A.picture = picture;
  return A;
})();
