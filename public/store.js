'use strict';
/* Where notes, votes, answers and moved-in games are kept. Two homes, one shape:
     server  the small Worker in /server
     local   it did not answer: notes stay in this browser and can be copied
   Everything the rest of the site needs goes through this object. */
const Store = (() => {
  const S = {
    canWrite: false, maker: false, owns: () => false,
    state: { notes: [], ups: {}, myUps: new Set(), polls: {}, myPolls: {}, desk: {}, games: [] },
  };
  const subs = new Set(), tell = () => subs.forEach(f => f());
  S.on = f => { subs.add(f); return () => subs.delete(f); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
  const num = v => Number.isFinite(v) ? v : 0;
  const KINDS = ['broke', 'idea', 'love'];
  /* other people's data: take only the fields we know, in the types we expect */
  const cleanNote = (id, n) => ({
    id, game: str(n.game, 60), kind: KINDS.includes(n.kind) ? n.kind : 'idea', text: str(n.text, 1500), name: str(n.name, 30), at: num(n.at),
    v: num(n.v) || 1, secs: num(n.secs), dev: str(n.dev, 60), shot: n.shot ? 1 : 0, pin: Array.isArray(n.pin) && n.pin.length === 2 ? n.pin.map(num) : null,
  });
  const local = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } } };
  S.local = local;

  const blobOf = u => { const [h, b] = u.split(';base64,'); return new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))], { type: h.slice(5).split(';')[0] }); };

  /* Everybody shares one copy of the noticeboard, fetched once per visit. What is yours alone (your votes,
     your answers, your notes still waiting to be read) is remembered in this browser, not asked for. */
  async function server() {
    let tok = local.get('pab-me', ''), boss = local.get('pab-boss', 0), pub = null, at = 0, extra = new Map(), timer = 0;
    const own = { ups: {}, polls: {}, notes: {}, ...local.get('pab-mine', {}) }, keepOwn = () => local.set('pab-mine', own);
    const call = async (path, body) => {
      const form = body instanceof FormData, h = {}; if (tok) h['x-me'] = tok; if (body && !form) h['content-type'] = 'application/json';
      const r = await fetch('api/' + path, { method: body ? 'POST' : 'GET', headers: h, body: body && (form ? body : JSON.stringify(body)), signal: form ? null : AbortSignal.timeout?.(15000) });
      /* a 429 that is not JSON is Cloudflare's daily limit, not this visitor */
      if (!r.ok) { const s = r.status, e = Error(String(s)); e.status = s === 429 && !/json/.test(r.headers.get('content-type')) ? 503 : s; throw e; } return r.json();
    };
    const named = () => { if (!tok) { tok = uid() + uid() + uid(); local.set('pab-me', tok); } };
    const note = n => { const c = cleanNote(str(n.id, 40), n); c.waiting = n.ok === 0; c.ups = num(n.ups); c.s = str(n.s, 10); c.r = str(n.r, 400); return c; };
    const show = () => {
      const st = S.state, d = pub; if (!d) return; const all = new Map(); for (const n of [...extra.values(), ...(d.notes || []).map(note), ...(d.queue || []).map(note)]) all.set(n.id, n);
      for (const [id, n] of Object.entries(own.notes)) { if (all.has(id)) { if (!all.get(id).waiting) own.notes[id] = 1; } else if (n !== 1) { if (Date.now() - num(n.at) > 14 * 864e5) delete own.notes[id]; else all.set(id, { ...note({ ...n, id }), waiting: true, shot: 0 }); } }
      st.notes = [...all.values()].sort((a, b) => (b.waiting && S.maker) - (a.waiting && S.maker) || b.at - a.at); st.ups = {}; st.desk = {}; for (const n of st.notes) { if (n.ups) st.ups[n.id] = n.ups; if (n.s || n.r) st.desk[n.id] = { s: n.s, r: n.r }; }
      st.myUps = new Set(Object.keys(own.ups)); for (const id in own.ups) if (all.has(id)) st.ups[id] = Math.max(1, st.ups[id] || 0); st.myPolls = own.polls; st.polls = structuredClone(d.polls || {}); for (const k in own.polls) { const p = st.polls[k] = st.polls[k] || {}; p[own.polls[k]] = Math.max(1, p[own.polls[k]] || 0); }
      st.games = d.games || []; st.counts = d.counts || {}; st.waiting = num(d.waiting); S.hold = d.hold !== false; S.open = d.open !== false; S.weak = !!d.weak; S.canWrite = S.open || S.maker; tell();
    };
    const pull = async () => {
      clearTimeout(timer); const again = ms => { timer = setTimeout(() => pull().catch(() => { }), ms); };
      try {
        let d; if (boss) try { d = await call('desk'); S.maker = true; } catch (e) { if (e.status !== 403) throw e; boss = 0; S.maker = false; local.set('pab-boss', 0); }
        if (!d) { let c = null; try { c = JSON.parse(sessionStorage.getItem('pab-board')); } catch { } if (!at && c && Date.now() - c.at < 60000) { d = c.d; at = c.at; } else { d = await call('state'); try { sessionStorage.setItem('pab-board', JSON.stringify({ at: Date.now(), d })); } catch { } } }
        if (!d.pab) throw Error('no'); pub = d; at = Date.now(); S.down = false; show(); if (S.maker) again(document.hidden ? 180000 : 45000);
      } catch (e) { if (S.ready || e.status || e instanceof TypeError || e.name === 'TimeoutError') { S.down = e.status === 429 || e.status === 503 ? 'busy' : 'away'; S.canWrite = false; tell(); again(150000 + Math.random() * 120000); } throw e; }
    };
    S.keyed = true;
    /* set before the first pull, so a link straight to a moved-in game can open */
    S.owns = n => !!own.notes[n.id]; S.shotUrl = n => 'api/shot/' + n.id; S.gameSrc = g => `api/play/${g.id}/${g.rev}/`;
    try { await pull(); } catch (e) { if (e.status === 404 || !S.down) { clearTimeout(timer); S.keyed = false; S.down = false; return; } }
    const fresh = () => { try { sessionStorage.removeItem('pab-board'); } catch { } };
    /* look again only when someone comes back to it after a while, never on a clock */
    S.look = () => { if (!S.down && Date.now() - at > 180000) pull().catch(() => { }); };
    document.addEventListener('visibilitychange', () => { if (!document.hidden) S.look(); });
    S.addNote = async (n, shot) => { named(); const r = await call('note', { note: n, shot }), mine = { ...n, id: r.id, at: r.at, ok: r.ok }; own.notes[r.id] = r.ok ? 1 : mine; keepOwn(); if (r.ok) { extra.set(r.id, note({ ...mine, shot: shot ? 1 : 0 })); const c = pub && (pub.counts = pub.counts || {}); if (c) c[n.game] = [((c[n.game] || [0])[0]) + 1, (c[n.game] || [0, 0])[1]]; } fresh(); show(); return r; };
    S.up = async (id, on) => { named(); await call('up', { id, on: !!on }); if (on) own.ups[id] = 1; else delete own.ups[id]; keepOwn(); for (const l of [pub.notes || [], [...extra.values()]]) for (const n of l) if (n.id === id) n.ups = Math.max(0, num(n.ups) + (on ? 1 : -1)); show(); };
    S.answer = async (k, i) => { named(); try { await call('answer', { k, i }); const p = pub.polls = pub.polls || {}; (p[k] = p[k] || {})[i] = num(p[k][i]) + 1; } catch (e) { if (e.status !== 409) throw e; } own.polls[k] = i; keepOwn(); show(); };
    S.removeNote = async n => { try { await call('unnote', { id: n.id }); } catch (e) { if (e.status !== 403 || S.maker) throw e; } delete own.notes[n.id]; keepOwn(); extra.delete(n.id); for (const k of ['notes', 'queue']) if (pub[k]) pub[k] = pub[k].filter(o => o.id !== n.id); fresh(); if (S.maker) await pull(); else show(); };
    S.older = async game => { const l = S.state.notes.filter(n => !n.waiting && (!game || n.game === game)), t = Math.min(...l.map(n => n.at), Date.now()), d = await call(`older?before=${t}${game ? '&game=' + game : ''}`); for (const n of d.notes) extra.set(n.id, note(n)); show(); return d.notes.length; };
    const desk = (path, more) => async x => { const r = await call(path, more(x)); fresh(); await pull(); return r; };
    S.reply = async (id, d) => { await call('reply', { id, ...d }); fresh(); await pull(); };
    S.admit = desk('admit', id => ({ id })); S.block = desk('block', id => ({ id })); S.sweep = desk('sweep', () => ({})); S.rules = desk('rules', r => r); S.dropGame = desk('ungame', g => ({ id: g.id }));
    S.putGame = async (g, html, clip) => {
      const f = new FormData(), meta = { ...g }; delete meta.rev; if (/^data:/.test(meta.cover || '')) { f.set('cover', blobOf(meta.cover)); delete meta.cover; } if (clip) f.set('clip', blobOf(clip)); f.set('game', JSON.stringify(meta));
      if (html) f.set('page', await new Response(new Blob([html]).stream().pipeThrough(new CompressionStream('gzip'))).blob(), 'page.gz'); await call('game', f); fresh(); await pull();
    };
    S.unlock = async key => { try { await call('unlock', { key }); } catch (e) { if (e.status === 403) return false; throw e; } boss = 1; local.set('pab-boss', 1); await pull(); return S.maker; };
    S.lock = async () => { await call('lock', {}); boss = 0; local.set('pab-boss', 0); S.maker = false; extra.clear(); fresh(); await pull(); };
  }

  S.start = async () => {
    try { await server(); } catch { }
    S.ready = true; tell();
  };
  return S;
})();
