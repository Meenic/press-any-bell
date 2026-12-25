/* Press Any Bell on its own address.
   Serves the site from /public and keeps notes, votes, answers, replies and moved-in games
   in one SQLite-backed Durable Object ("the house"). The only thing to set up is the MAKER_KEY secret.

   Built for a crowd: everybody reads the same copy of the noticeboard, which is rebuilt at most every
   few seconds, and nothing a stranger writes is shown until the maker has let it through. */
import { DurableObject } from 'cloudflare:workers';

const SEC = 1000, MIN = 60 * SEC, HOUR = 60 * MIN, DAY = 24 * HOUR;
const BOARD_FRESH = 10 * SEC;     // how long one copy of the noticeboard is handed out before asking the house again
const CALLS_A_MINUTE = 240;       // per address, before anything reaches the house
const LIMITS = { note: 8, noteNet: 30, tap: 400, sameThing: 6, wrongKey: 10, waiting: 3000 };
const MAX_BODY = { note: 260_000, game: 45_000_000 }, SMALL_BODY = 4_000;

const SAFE = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' };
const json = (d, status = 200, more = {}) => new Response(typeof d === 'string' ? d : JSON.stringify(d), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...SAFE, ...more } });
const no = (status, error, more) => json({ error }, status, more);
/* one household usually shares one address; IPv6 hands every home a whole /64 */
const address = req => { const ip = req.headers.get('cf-connecting-ip') || 'local'; return ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip; };

/* ───────── the front door: cheap checks and copies, so most calls never reach the house ───────── */
let board = null, minute = 0; const calls = new Map();

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url); if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    const now = Date.now(), m = Math.floor(now / MIN), ip = address(req); if (m !== minute) { minute = m; calls.clear(); }
    const n = (calls.get(ip) || 0) + 1; calls.set(ip, n); if (n > CALLS_A_MINUTE) return no(429, 'slow down', { 'retry-after': '60' });
    const path = url.pathname.split('/')[2], house = () => env.HOUSE.get(env.HOUSE.idFromName('house')).fetch(req);

    if (req.method === 'POST') {
      const size = req.headers.get('content-length'); if (size === null) return no(411, 'say how long it is'); if (!(+size <= (MAX_BODY[path] || SMALL_BODY))) return no(413, 'too big');
      if (req.headers.get('origin') !== url.origin) return no(403, 'wrong address');
      return house();
    }
    if (req.method !== 'GET') return no(405, 'no');
    if (path === 'state') {
      if (!board || now - board.at > BOARD_FRESH) {
        /* one call fetches the new copy, and everyone who arrives meanwhile gets the last one */
        const last = board; if (last) last.at = now; const r = await house().catch(() => null);
        if (r && r.ok) board = { at: now, body: await r.text() }; else if (!last) return r || no(503, 'resting');
      }
      return json(board.body, 200, { 'cache-control': 'public, max-age=10' });
    }
    if (path === 'play' || path === 'pic') {
      /* game pages and pictures never change under one address, so a copy can be kept close to the player */
      const keep = caches.default, id = new Request(url.origin + url.pathname); let r = await keep.match(id).catch(() => null);
      if (!r) { r = await house(); if (!r.ok) return r; const copy = r.clone(); ctx.waitUntil(keep.put(id, copy).catch(() => { })); }
      if (path === 'pic') return r;
      return new Response(r.body, { encodeBody: 'manual', headers: { 'content-type': 'text/html; charset=utf-8', 'content-encoding': 'gzip', 'cache-control': 'public, max-age=31536000, immutable', 'x-frame-options': 'SAMEORIGIN', ...SAFE } });
    }
    return house();
  },
};

/* ───────── small helpers ───────── */
const utf = new TextEncoder(), hexOf = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hexOf(await crypto.subtle.digest('SHA-256', utf.encode(s)));
const hmac = async (key, s) => hexOf(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', utf.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), utf.encode(s)));
/* compares every character whatever happens, so the time it takes gives nothing away */
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const newId = () => crypto.randomUUID().replace(/-/g, '').slice(0, 16);
const num = (v, lo, hi) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo;
/* plain words only: no control characters, no invisible or direction-flipping ones, no towers of accents */
const words = (v, max) => typeof v !== 'string' ? '' : v.slice(0, max * 2).normalize('NFC').replace(/\r\n?/g, '\n').replace(/\t/g, ' ')
  .replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u00ad\u061c\u180e\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff\ufff9-\ufffb]/g, '').replace(/(\p{M}{3})\p{M}+/gu, '$1').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
const oneLine = (v, max) => words(v, max).replace(/\s+/g, ' ');
const GAME = /^[a-z0-9-]{1,60}$/, NOTE = /^[a-z0-9]{6,40}$/, KINDS = ['broke', 'idea', 'love'], STATES = ['list', 'fixed', 'no'];
const bytes = b64 => { try { return Uint8Array.from(atob(b64), c => c.charCodeAt(0)); } catch { return null; } };
const starts = (b, ...sig) => b && sig.every((x, i) => b[i] === x);
const pictureType = b => starts(b, 0xff, 0xd8, 0xff) ? 'image/jpeg' : starts(b, 0x89, 0x50, 0x4e, 0x47) ? 'image/png' : starts(b, 0x52, 0x49, 0x46, 0x46) ? 'image/webp' : '';
const dataUrl = s => { const m = /^data:([\w/+.-]+)[^,]*;base64,([\w+/=]+)$/.exec(typeof s === 'string' ? s : ''); return m && { type: m[1], body: bytes(m[2]) }; };
/* the same short name for a question that the page gives it */
const qkey = (id, q) => { let h = 7; for (const c of q) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return id + '.' + (h >>> 0).toString(36); };
const LINK = /https?:|www\.|\b[a-z0-9-]+\.(com|net|org|io|gg|xyz|top|ru|me|ly|app|dev|shop|site|online)\b/i, PART = 1_800_000;

/* ───────── the house ───────── */
export class House extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.hits = new Map(); this.hour = 0; this.pub = null; this.stale = true;
    ctx.blockConcurrencyWhile(async () => { ctx.storage.transactionSync(() => this.build()); });
  }
  rows(q, ...a) { return this.sql.exec(q, ...a).toArray(); }
  one(q, ...a) { return this.sql.exec(q, ...a).toArray()[0] || null; }
  run(q, ...a) { this.sql.exec(q, ...a); }
  fact(k, v) { if (v === undefined) { const r = this.one('SELECT v FROM facts WHERE k = ?', k); return r ? r.v : null; } this.run('INSERT INTO facts (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', k, String(v)); }

  build() {
    this.run(`CREATE TABLE IF NOT EXISTS facts (k TEXT PRIMARY KEY, v TEXT NOT NULL) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS notes (id TEXT PRIMARY KEY, who TEXT NOT NULL, net TEXT, game TEXT NOT NULL, kind TEXT NOT NULL, text TEXT NOT NULL, name TEXT NOT NULL, at INTEGER NOT NULL, v INTEGER NOT NULL, secs INTEGER NOT NULL, dev TEXT NOT NULL, shot INTEGER NOT NULL, px REAL, py REAL, ok INTEGER NOT NULL, s TEXT NOT NULL DEFAULT '', r TEXT NOT NULL DEFAULT '', rat INTEGER NOT NULL DEFAULT 0, ups INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID;
      CREATE INDEX IF NOT EXISTS notes_new ON notes (ok, at);
      CREATE INDEX IF NOT EXISTS notes_who ON notes (who, at);
      CREATE INDEX IF NOT EXISTS notes_top ON notes (ups) WHERE ok = 1 AND ups > 0;
      CREATE INDEX IF NOT EXISTS notes_told ON notes (rat) WHERE ok = 1 AND rat > 0;
      CREATE TABLE IF NOT EXISTS counts (game TEXT PRIMARY KEY, n INTEGER NOT NULL, fixed INTEGER NOT NULL) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS ups (note TEXT NOT NULL, who TEXT NOT NULL, PRIMARY KEY (note, who)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS answers (k TEXT NOT NULL, who TEXT NOT NULL, i INTEGER NOT NULL, PRIMARY KEY (k, who)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS polls (k TEXT NOT NULL, i INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (k, i)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS shots (id TEXT PRIMARY KEY, data BLOB NOT NULL);
      CREATE TABLE IF NOT EXISTS pics (id TEXT PRIMARY KEY, type TEXT NOT NULL, data BLOB NOT NULL);
      CREATE TABLE IF NOT EXISTS games (id TEXT PRIMARY KEY, meta TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS files (rev TEXT NOT NULL, i INTEGER NOT NULL, data BLOB NOT NULL, PRIMARY KEY (rev, i));
      CREATE TABLE IF NOT EXISTS blocked (net TEXT PRIMARY KEY, until INTEGER NOT NULL) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS tries (k TEXT PRIMARY KEY, hour INTEGER NOT NULL, n INTEGER NOT NULL) WITHOUT ROWID;`);
  }
  keepFile(rev, b) { for (let i = 0; i * PART < b.length; i++) this.run('INSERT INTO files (rev, i, data) VALUES (?,?,?)', rev, i, b.slice(i * PART, (i + 1) * PART)); }
  keepPic(d) { const id = newId(); this.run('INSERT INTO pics (id, type, data) VALUES (?,?,?)', id, d.type, d.body); return 'api/pic/' + id; }
  dropPic(u) { if (typeof u === 'string' && u.startsWith('api/pic/')) this.run('DELETE FROM pics WHERE id = ?', u.slice(8)); }
  tally(game, n, fixed) { this.run('INSERT INTO counts (game, n, fixed) VALUES (?,?,?) ON CONFLICT(game) DO UPDATE SET n = n + excluded.n, fixed = fixed + excluded.fixed', game, n, fixed); }
  poll(k, i, n) { this.run('INSERT INTO polls (k, i, n) VALUES (?,?,?) ON CONFLICT(k, i) DO UPDATE SET n = n + excluded.n', k, i, n); }

  /* how often one address (or one browser) has done one kind of thing this hour */
  busy(who, kind, max) { const h = Math.floor(Date.now() / HOUR); if (h !== this.hour || this.hits.size > 200000) { this.hour = h; this.hits.clear(); } const k = kind + '|' + who, n = (this.hits.get(k) || 0) + 1; this.hits.set(k, n); return n > max; }
  /* notes and wrong keys are counted in the database: memory is lost when the house sleeps */
  spent(k, max) { const r = this.one('SELECT n FROM tries WHERE k = ? AND hour = ?', k, Math.floor(Date.now() / HOUR)); return !!r && r.n >= max; }
  spend(k) { const h = Math.floor(Date.now() / HOUR); if (h !== this.swept) { this.swept = h; this.run('DELETE FROM tries WHERE hour < ?', h); } this.run('INSERT INTO tries (k, hour, n) VALUES (?,?,1) ON CONFLICT(k) DO UPDATE SET n = n + 1', k, h); }
  /* addresses are never stored. What is stored is a scramble made with a salt that is thrown away every 30 days. */
  async net(req) { let salt = this.fact('salt'), at = +this.fact('salt-at') || 0; if (!salt || Date.now() - at > 30 * DAY) { salt = newId() + newId(); this.fact('salt', salt); this.fact('salt-at', Date.now()); this.run('DELETE FROM blocked'); } return (await hmac(salt, address(req))).slice(0, 20); }

  /* ── the maker's session: a cookie that scripts on the page, games included, cannot read ── */
  async isMaker(req) { const key = this.env.MAKER_KEY, m = /(?:^|;\s*)pab_maker=(\d{10,16})\.([0-9a-f]{64})/.exec(req.headers.get('cookie') || ''); return !!(key && m && +m[1] > Date.now() && same(m[2], await hmac('session:' + key, m[1]))); }
  async cookie(req, on) { const until = Date.now() + 30 * DAY, https = new URL(req.url).protocol === 'https:'; return `pab_maker=${on ? `${until}.${await hmac('session:' + this.env.MAKER_KEY, String(until))}` : ''}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${on ? 30 * 86400 : 0}${https ? '; Secure' : ''}`; }

  get hold() { return this.fact('hold') !== '0'; }
  get open() { return this.fact('open') !== '0'; }
  shape(n, maker) { return { id: n.id, game: n.game, kind: n.kind, text: n.text, name: n.name, at: n.at, v: n.v, secs: n.secs, shot: n.shot, pin: n.px === null || n.px === undefined ? null : [n.px, n.py], ups: n.ups, s: n.s, r: n.r, ...(maker ? { dev: n.dev, ok: n.ok } : {}) }; }
  gather(maker) {
    const seen = new Map(), add = l => l.forEach(n => seen.set(n.id, this.shape(n, maker)));
    add(this.rows('SELECT * FROM notes WHERE ok = 1 ORDER BY at DESC LIMIT 150')); add(this.rows('SELECT * FROM notes WHERE ok = 1 AND ups > 0 ORDER BY ups DESC LIMIT 60')); add(this.rows('SELECT * FROM notes WHERE ok = 1 AND rat > 0 ORDER BY rat DESC LIMIT 60'));
    const polls = {}; for (const p of this.rows('SELECT k, i, n FROM polls WHERE n > 0')) (polls[p.k] = polls[p.k] || {})[p.i] = p.n;
    return { pab: 2, hold: this.hold, open: this.open, counts: Object.fromEntries(this.rows('SELECT game, n, fixed FROM counts WHERE n > 0').map(c => [c.game, [c.n, c.fixed]])), notes: [...seen.values()], polls, games: this.rows('SELECT id, meta FROM games').map(g => ({ ...JSON.parse(g.meta), id: g.id })) };
  }
  /* what everybody sees. Rebuilt when something changed, and never more than once every five seconds. */
  everybody() { const now = Date.now(); if (!this.pub || (this.stale && now - this.pub.at > 5 * SEC)) { this.pub = { at: now, body: JSON.stringify(this.gather(false)) }; this.stale = false; } return this.pub.body; }

  /* the games in games.json, so that notes and answers can only be about something that exists */
  async known() {
    if (!this.list || Date.now() - this.list.at > 5 * MIN) { let base = this.list ? this.list.base : []; try { const r = await this.env.ASSETS.fetch('https://house/games.json'); if (r.ok) base = await r.json(); } catch { } this.list = { at: Date.now(), base }; }
    const by = new Map(this.list.base.map(g => [g.id, g])); for (const g of this.rows('SELECT id, meta FROM games')) by.set(g.id, { ...by.get(g.id), ...JSON.parse(g.meta), id: g.id }); return by;
  }

  async fetch(req) {
    try { return await this.answer(req); } catch (e) { if (e instanceof SyntaxError) return no(400, 'bad request'); console.error(e); return no(500, 'something went wrong'); }
  }
  async answer(req) {
    const url = new URL(req.url), [, , path, a, b] = url.pathname.split('/'), maker = path === 'state' || path === 'play' || path === 'pic' ? false : await this.isMaker(req);
    const tok = (req.headers.get('x-me') || '').slice(0, 80), me = tok.length > 15 ? (await sha('me:' + tok)).slice(0, 20) : '';

    if (req.method === 'GET') {
      if (path === 'state') return json(this.everybody());
      if (path === 'desk') {
        if (!maker) return no(403, 'only the maker holds the keys');
        return json({ ...this.gather(true), maker: true, weak: this.env.MAKER_KEY.length < 14, waiting: this.one('SELECT count(*) AS n FROM notes WHERE ok = 0').n, queue: this.rows('SELECT * FROM notes WHERE ok = 0 ORDER BY at LIMIT 100').map(n => this.shape(n, true)) });
      }
      if (path === 'older') {
        const before = num(+url.searchParams.get('before'), 0, 1e14), game = url.searchParams.get('game') || ''; if (game && !GAME.test(game)) return no(400, 'no');
        const l = game ? this.rows('SELECT * FROM notes WHERE ok = 1 AND at < ? AND game = ? ORDER BY at DESC LIMIT 60', before, game) : this.rows('SELECT * FROM notes WHERE ok = 1 AND at < ? ORDER BY at DESC LIMIT 60', before); return json({ notes: l.map(n => this.shape(n, maker)) });
      }
      if (path === 'shot') { const s = NOTE.test(a || '') && this.one('SELECT s.data, n.ok, n.who FROM shots s JOIN notes n ON n.id = s.id WHERE s.id = ?', a); if (!s || (!s.ok && !maker)) return no(404, 'no'); return new Response(s.data, { headers: { 'content-type': 'image/jpeg', 'cache-control': s.ok ? 'public, max-age=3600' : 'private, no-store', 'content-security-policy': "default-src 'none'; sandbox", ...SAFE } }); }
      if (path === 'pic') { const p = NOTE.test(a || '') && this.one('SELECT type, data FROM pics WHERE id = ?', a); if (!p) return no(404, 'no'); return new Response(p.data, { headers: { 'content-type': p.type, 'cache-control': 'public, max-age=31536000, immutable', 'content-security-policy': "default-src 'none'; sandbox", ...SAFE } }); }
      if (path === 'play') {
        const g = GAME.test(a || '') && this.one('SELECT meta FROM games WHERE id = ?', a), m = g && JSON.parse(g.meta); if (!m || !m.rev || m.rev !== b) return new Response('Nobody lives here any more. Go back and ring again.', { status: 404 });
        return new Response(new Blob(this.rows('SELECT data FROM files WHERE rev = ? ORDER BY i', m.rev).map(f => f.data)), { headers: { 'content-type': 'application/octet-stream', 'cache-control': 'public, max-age=31536000, immutable' } });
      }
      return no(404, 'not found');
    }

    const net = await this.net(req);
    if (path === 'unlock') {
      const d = await req.json(); if (!this.env.MAKER_KEY) return no(503, 'no key set'); const tried = 'key|' + net, fits = same(await sha(String(d.key || '')), await sha(this.env.MAKER_KEY));
      if (this.spent(tried, LIMITS.wrongKey)) return no(429, 'slow down'); if (!fits) { this.spend(tried); return no(403, 'wrong key'); }
      return json({ ok: 1 }, 200, { 'set-cookie': await this.cookie(req, true) });
    }
    if (path === 'lock') return json({ ok: 1 }, 200, { 'set-cookie': await this.cookie(req, false) });

    if (path === 'game') { if (!maker) return no(403, 'only the maker holds the keys'); return this.moveIn(await req.formData()); }
    const d = await req.json(); if (!d || typeof d !== 'object') return no(400, 'bad request');

    /* ── what anybody can do ── */
    if (path === 'note') {
      if (!me) return no(400, 'who is it'); if (!this.open && !maker) return no(423, 'closed');
      const bar = this.one('SELECT until FROM blocked WHERE net = ?', net); if (bar && bar.until > Date.now()) return no(403, 'blocked');
      const n = d.note || {}, text = words(n.text, 1500), name = oneLine(n.name, 30); if (!text) return no(400, 'empty note'); if (n.game !== 'next' && !(await this.known()).has(n.game)) return no(400, 'no such game');
      if (this.one('SELECT 1 AS y FROM notes WHERE who = ? AND at > ? AND text = ?', me, Date.now() - DAY, text)) return no(409, 'said that already');
      if (this.spent('note|' + me, LIMITS.note) || this.spent('note|' + net, LIMITS.noteNet)) return no(429, 'slow down'); this.spend('note|' + me); this.spend('note|' + net);
      const ok = maker || (!this.hold && !LINK.test(text + ' ' + name)) ? 1 : 0; if (!ok && this.one('SELECT count(*) AS n FROM notes WHERE ok = 0').n >= LIMITS.waiting) return no(507, 'letterbox full');
      const pic = dataUrl(d.shot), shot = pic && pic.body && pic.body.length < 160000 && pictureType(pic.body) === 'image/jpeg' ? pic.body : null, pin = shot && Array.isArray(n.pin) && n.pin.length === 2 ? n.pin.map(p => num(p, 0, 100)) : [null, null], id = newId(), at = Date.now();
      this.ctx.storage.transactionSync(() => {
        this.run('INSERT INTO notes (id, who, net, game, kind, text, name, at, v, secs, dev, shot, px, py, ok) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', id, me, net, n.game, KINDS.includes(n.kind) ? n.kind : 'idea', text, name, at, Math.round(num(n.v, 1, 9999)), Math.round(num(n.secs, 0, 360000)), oneLine(n.dev, 60), shot ? 1 : 0, pin[0], pin[1], ok);
        if (shot) this.run('INSERT INTO shots (id, data) VALUES (?,?)', id, shot); if (ok) this.tally(n.game, 1, 0);
      });
      if (ok) this.stale = true; return json({ id, at, ok });
    }
    if (path === 'up') {
      if (!me || !NOTE.test(d.id || '')) return no(400, 'no'); if (this.busy(net, 'tap', LIMITS.tap) || this.busy(net, 'up' + d.id, LIMITS.sameThing)) return no(429, 'slow down');
      if (!this.one('SELECT 1 AS y FROM notes WHERE id = ? AND ok = 1', d.id)) return no(404, 'no'); const had = !!this.one('SELECT 1 AS y FROM ups WHERE note = ? AND who = ?', d.id, me);
      if (!!d.on !== had) this.ctx.storage.transactionSync(() => { if (d.on) this.run('INSERT INTO ups (note, who) VALUES (?,?)', d.id, me); else this.run('DELETE FROM ups WHERE note = ? AND who = ?', d.id, me); this.run('UPDATE notes SET ups = max(0, ups + ?) WHERE id = ?', d.on ? 1 : -1, d.id); this.stale = true; });
      return json({ ok: 1 });
    }
    if (path === 'answer') {
      const k = String(d.k || ''), i = d.i; if (!me || !Number.isInteger(i) || i < 0) return no(400, 'no'); if (this.busy(net, 'tap', LIMITS.tap) || this.busy(net, 'q' + k, LIMITS.sameThing)) return no(429, 'slow down');
      const g = (await this.known()).get(k.split('.')[0]), q = g && Array.isArray(g.asks) && g.asks.find(q => q && typeof q.q === 'string' && qkey(g.id, q.q) === k); if (!q || !Array.isArray(q.a) || i >= q.a.length) return no(400, 'no such question');
      if (this.one('SELECT 1 AS y FROM answers WHERE k = ? AND who = ?', k, me)) return no(409, 'answered already'); this.ctx.storage.transactionSync(() => { this.run('INSERT INTO answers (k, who, i) VALUES (?,?,?)', k, me, i); this.poll(k, i, 1); }); this.stale = true; return json({ ok: 1 });
    }
    if (path === 'unnote') { const n = NOTE.test(d.id || '') && this.one('SELECT id, who, game, ok, s, shot FROM notes WHERE id = ?', d.id); if (!n || (n.who !== me && !maker)) return no(403, 'not yours'); this.ctx.storage.transactionSync(() => this.bin(n)); return json({ ok: 1 }); }

    /* ── what only the maker can do ── */
    if (!maker) return no(403, 'only the maker holds the keys');
    if (path === 'admit') { const n = this.one('SELECT id, game FROM notes WHERE id = ? AND ok = 0', String(d.id)); if (n) { this.ctx.storage.transactionSync(() => { this.run('UPDATE notes SET ok = 1 WHERE id = ?', n.id); this.tally(n.game, 1, 0); }); this.stale = true; } return json({ ok: 1 }); }
    if (path === 'block') {
      const n = this.one('SELECT who, net FROM notes WHERE id = ?', String(d.id)); if (!n) return json({ ok: 1, gone: 0 });
      const l = this.rows('SELECT id, who, game, ok, s, shot FROM notes WHERE ok = 0 AND (who = ? OR (net IS NOT NULL AND net = ?))', n.who, n.net), self = this.rows('SELECT id, who, game, ok, s, shot FROM notes WHERE id = ? AND ok = 1', String(d.id));
      this.ctx.storage.transactionSync(() => { [...l, ...self].forEach(x => this.bin(x)); if (n.net) this.run('INSERT INTO blocked (net, until) VALUES (?,?) ON CONFLICT(net) DO UPDATE SET until = excluded.until', n.net, Date.now() + 7 * DAY); }); return json({ ok: 1, gone: l.length + self.length });
    }
    if (path === 'sweep') { const l = this.rows('SELECT id, who, game, ok, s, shot FROM notes WHERE ok = 0'); this.ctx.storage.transactionSync(() => l.forEach(n => this.bin(n))); return json({ ok: 1, gone: l.length }); }
    if (path === 'rules') { if (typeof d.hold === 'boolean') this.fact('hold', d.hold ? 1 : 0); if (typeof d.open === 'boolean') this.fact('open', d.open ? 1 : 0); this.stale = true; return json({ ok: 1 }); }
    if (path === 'reply') {
      const n = this.one('SELECT id, game, ok, s FROM notes WHERE id = ?', String(d.id)); if (!n) return no(404, 'no'); const s = STATES.includes(d.s) ? d.s : '', r = words(d.r, 400);
      this.ctx.storage.transactionSync(() => { this.run('UPDATE notes SET s = ?, r = ?, rat = ? WHERE id = ?', s, r, s || r ? Date.now() : 0, n.id); const f = (s === 'fixed') - (n.s === 'fixed'); if (n.ok && f) this.tally(n.game, 0, f); }); this.stale = true; return json({ ok: 1 });
    }
    if (path === 'ungame') { const g = GAME.test(d.id || '') && this.one('SELECT meta FROM games WHERE id = ?', d.id); if (g) { const m = JSON.parse(g.meta); this.ctx.storage.transactionSync(() => { if (m.rev) this.run('DELETE FROM files WHERE rev = ?', m.rev); this.dropPic(m.cover); this.dropPic(m.clip); this.run('DELETE FROM games WHERE id = ?', d.id); }); this.stale = true; } return json({ ok: 1 }); }
    return no(404, 'not found');
  }
  bin(n) { this.run('DELETE FROM notes WHERE id = ?', n.id); if (n.shot) this.run('DELETE FROM shots WHERE id = ?', n.id); if (n.ok) { this.run('DELETE FROM ups WHERE note = ?', n.id); this.tally(n.game, -1, n.s === 'fixed' ? -1 : 0); this.stale = true; } }

  /* a game arrives as a form: what it is called, the page itself (gzipped), a picture and maybe a clip */
  async moveIn(f) {
    const g = JSON.parse(f.get('game') || 'null'); if (!g || !GAME.test(g.id || '') || !oneLine(g.name, 40)) return no(400, 'no name');
    const file = async k => { const v = f.get(k); return v && typeof v !== 'string' && v.size ? { type: v.type.split(';')[0], body: new Uint8Array(await v.arrayBuffer()) } : null; }, z = await file('page'), pic = await file('cover'), clip = await file('clip');
    if (z && !starts(z.body, 0x1f, 0x8b)) return no(400, 'not a game'); if (pic) { pic.type = pictureType(pic.body); if (!pic.type || pic.body.length > 700000) return no(400, 'not a picture'); } if (clip && (!['video/webm', 'video/mp4'].includes(clip.type) || clip.body.length > 1500000)) return no(400, 'not a clip');
    const row = this.one('SELECT meta FROM games WHERE id = ?', g.id), was = row ? JSON.parse(row.meta) : {}, { id, ...meta } = g; delete meta.rev; if (was.rev) meta.rev = was.rev;
    this.ctx.storage.transactionSync(() => {
      if (z) { meta.rev = newId(); this.keepFile(meta.rev, z.body); if (was.rev) this.run('DELETE FROM files WHERE rev = ?', was.rev); }
      if (pic) meta.cover = this.keepPic(pic); if (clip) meta.clip = this.keepPic(clip); if (was.cover !== meta.cover) this.dropPic(was.cover); if (was.clip !== meta.clip) this.dropPic(was.clip);
      this.run('INSERT INTO games (id, meta) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET meta = excluded.meta', id, JSON.stringify(meta));
    });
    this.stale = true; return json({ ok: 1, rev: meta.rev });
  }
}
