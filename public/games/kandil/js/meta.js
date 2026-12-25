'use strict';
/* Progression: the kilim, great lamps, gifts, keepsakes, wishes and saving. */

const POWER = [1, 2, 4, 8, 15, 26];
/* the 25 motifs, five rows of five; cost = [amber, carnelian, turquoise, lapis, moonstone] */
const MOTIFS = [
  { m: 'horn', c: [10], fx: 'power' }, { m: 'tree', c: [16], fx: 'oil', n: 25 }, { m: 'comb', c: [26], fx: 'swing', n: 20 }, { m: 'eye', c: [22], fx: 'light', n: 20 }, { m: 'abund', c: [36], fx: 'yield', n: 20 },
  { m: 'horn', c: [40, 24], fx: 'power' }, { m: 'hands', c: [30, 22], fx: 'keep', n: 80 }, { m: 'water', c: [0, 34], fx: 'speed', n: 18 }, { m: 'star', c: [0, 40], fx: 'star' }, { m: 'tree', c: [40, 46], fx: 'oil', n: 25 },
  { m: 'horn', c: [0, 55, 40], fx: 'power' }, { m: 'comb', c: [0, 0, 54], fx: 'swing', n: 20 }, { m: 'eye', c: [60, 0, 46], fx: 'light', n: 20 }, { m: 'abund', c: [0, 50, 64], fx: 'yield', n: 20 }, { m: 'wolf', c: [0, 55, 54], fx: 'wolf' },
  { m: 'horn', c: [0, 0, 70, 56], fx: 'power' }, { m: 'tree', c: [0, 80, 0, 64], fx: 'oil', n: 35 }, { m: 'love', c: [0, 0, 0, 78], fx: 'love' }, { m: 'dragon', c: [100, 0, 0, 80], fx: 'dragon' }, { m: 'amulet', c: [0, 0, 66, 70], fx: 'amulet' },
  { m: 'horn', c: [0, 0, 0, 84, 64], fx: 'power' }, { m: 'comb', c: [0, 0, 0, 0, 80], fx: 'swing', n: 25 }, { m: 'water', c: [0, 0, 80, 0, 74], fx: 'speed', n: 20 }, { m: 'abund', c: [0, 100, 0, 0, 86], fx: 'yield', n: 20 }, { m: 'chest', c: [120, 0, 0, 0, 86], fx: 'chest' },
];
MOTIFS.forEach((o, i) => { o.i = i; o.band = Math.floor(i / 5); while (o.c.length < 5) o.c.push(0); });
const WICK = [25, 45, 65, 85, 110];             // thread each great lamp asks for
const GIFTS = ['flare', 'keg', 'charge', 'firefly', 'ending'];
const FOLK = ['defne', 'hatice', 'yusuf', 'zehra', 'kemal', 'ali'];   // who comes to live by the well once their wish is granted
const RELICS = ['kaval', 'cezve', 'millstone', 'amphora', 'tears', 'bell', 'mirror', 'ember', 'scale', 'shuttle'];
const relicStratum = i => Math.floor(i / 2);
const ROCKHP = [3, 8, 17, 34, 62];

const SAVE_KEY = 'kandil.save.1', PREF_KEY = 'kandil.prefs.1';
const freshSave = () => ({
  v: 1, seed: (Math.random() * 1e9) | 0, t: 0, loom: 0, bank: [0, 0, 0, 0, 0], woven: [], lamps: 0, relics: [], beads: 0, goal: 0,
  wishes: [], wishN: 0, folk: [], props: [], dug: '', seen: '', maxDepth: 0, descents: 0, stones: 0, time: 0, tips: {}, started: false, ended: false, best: [0, 0, 0, 0, 0], from: 0, total: [0, 0, 0, 0, 0],
});
let S = freshSave();
const PREFS = { music: .7, sfx: .8, shake: 1, flash: 1, lang: null };
(function loadPrefs() { try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) PREFS.shake = PREFS.flash = .4; Object.assign(PREFS, JSON.parse(localStorage.getItem(PREF_KEY) || '{}')); } catch (e) {} })();
const savePrefs = () => { try { localStorage.setItem(PREF_KEY, JSON.stringify(PREFS)); } catch (e) {} };

const has = i => S.woven.includes(i);
const hasFx = f => MOTIFS.some(o => o.fx === f && has(o.i));
const sumFx = f => MOTIFS.reduce((a, o) => a + (o.fx === f && has(o.i) ? o.n : 0), 0);
const rowDone = b => [0, 1, 2, 3, 4].every(k => has(b * 5 + k));
const relic = k => S.relics.includes(k);
const gift = k => S.lamps > GIFTS.indexOf(k) || S.loom > 0;
const horns = () => MOTIFS.filter(o => o.fx === 'power' && has(o.i)).length;
const openRows = () => Math.min(5, S.lamps + 1);
const canAfford = (c, extra) => c.every((n, k) => S.bank[k] + (extra ? extra[k] : 0) >= n);
const costOf = i => MOTIFS[i].c;

/* everything the player's numbers depend on, in one place */
function stats() {
  const sw = sumFx('swing') / 100, sp = sumFx('speed') / 100;
  return {
    power: POWER[horns()], period: .21 / (1 + sw), oil: 70 + sumFx('oil'), light: 78 * (1 + sumFx('light') / 100), yield: sumFx('yield') / 100,
    speed: 1 + sp, keep: hasFx('keep') ? .8 : .5, flareR: hasFx('star') ? 118 : 84, flareCost: hasFx('star') ? 5 : 8, foeOil: hasFx('wolf') ? 2 : 1,
    beads: hasFx('love') ? 9 : 12, blaze: (6 + (hasFx('love') ? 3 : 0)) * (relic('shuttle') ? 1.5 : 1), kegs: hasFx('dragon') ? 4 : 2, kegR: hasFx('dragon') ? 3.6 : 2.7,
    armor: hasFx('amulet') ? .5 : 1, freeOil: hasFx('chest') ? 30 : 0, oilGain: relic('amphora') ? 1.5 : 1,
    doubleJump: rowDone(0), sight: rowDone(1), loose: rowDone(2), sunburst: rowDone(3), master: rowDone(4),
  };
}
const haulBonus = () => ({ beads: S.beads * .02, loom: S.loom * .5, master: rowDone(4) ? 1 : 0 });
/* the motif the player is closest to, given what they hold and what is already spoken for */
function nextGoal(hold = S.bank, skip = []) {
  const ok = o => !has(o.i) && o.band < openRows() && !skip.includes(o.i);
  if (S.goal != null && S.goal >= 0 && ok(MOTIFS[S.goal])) return S.goal;
  let best = -1, bs = 1e9;
  for (const o of MOTIFS) if (ok(o)) { const miss = o.c.reduce((a, n, k) => a + Math.max(0, n - hold[k]) * (1 + k * .3), 0) + o.c.reduce((a, b) => a + b, 0) * .05; if (miss < bs) { bs = miss; best = o.i; } }
  return best;
}
function motifText(o) {
  const n = o.n, p = pct(o.fx === 'keep' ? 80 : n || 0);
  if (o.fx === 'power') { const h = MOTIFS.filter(q => q.fx === 'power').findIndex(q => q.i === o.i); return L('fx.power', { a: POWER[h], b: POWER[h + 1] }); }
  return L('fx.' + o.fx, { n, p });
}
const ROMAN = ['', ' I', ' II', ' III', ' IV', ' V'];
function motifName(o) { const same = MOTIFS.filter(q => q.m === o.m); return L('motif.' + o.m)[0] + (same.length > 1 ? ROMAN[same.indexOf(o) + 1] : ''); }

/* ------------------------------------------------------------------ wishes */
function makeWish(avoid = []) {
  const st = Math.min(4, S.lamps), n = S.wishN++, r = mulberry(S.seed + n * 7919);
  const scale = 1 + st * .35 + S.loom * .3, kinds = ['gather', 'depth', 'jars', 'dig', 'chain', 'olive', 'lamps', 'brink'];
  if (S.woven.length > 1) kinds.push('blaze', 'gather'); if (S.lamps > 0) kinds.push('foes', 'foes'); if (S.lamps > 1) kinds.push('blast', 'blast');
  let k; do k = kinds[Math.floor(r() * kinds.length)]; while (avoid.includes(k));
  if (n < 3) k = ['depth', 'jars', 'gather'][n];
  const w = { k, v: Math.floor(r() * STR.en.wish[k].length), h: 0, d: 0 }, R = (a, b) => Math.round(a + r() * (b - a));
  if (k === 'gather') { w.d = r() < .7 ? st : Math.max(0, st - 1); w.n = Math.round(R(18, 26) * (1 + S.woven.length * .07)); if (n < 3) w.n = 20; }
  if (k === 'depth') w.n = n < 3 ? 20 : Math.min(262, Math.max(20, Math.round((S.maxDepth + R(6, 16)) / 2) * 2)); if (k === 'depth' && S.maxDepth > 250) { w.k = k = 'dig'; w.v = 0; }
  if (k === 'blaze') w.n = R(1, 1 + Math.min(3, S.woven.length / 6)); if (k === 'jars') w.n = R(3, 6); if (k === 'foes') w.n = R(3, 5 + st); if (k === 'brink') w.n = 1; if (k === 'lamps') w.n = R(2, 4);
  if (k === 'blast') w.n = R(20, 40); if (k === 'dig') w.n = Math.round(R(60, 90) * scale / 5) * 5; if (k === 'chain') w.n = R(12, 16); if (k === 'olive') w.n = R(3, 5);
  w.rd = st; w.rn = Math.round((10 + st * 5) * (k === 'blaze' || k === 'brink' ? 1.3 : 1));
  return w;
}
const perDescent = { gather: 1, depth: 1, blaze: 1, brink: 1, dig: 1, chain: 1 };   // the others add up over time
function fillWishes() { while (S.wishes.length < 3) S.wishes.push(makeWish(S.wishes.map(w => w.k))); }
function wishText(w) { const e = L('wish.' + w.k)[w.v] || L('wish.' + w.k)[0]; return { who: L('folk.' + e[0]), text: fill(e[1], { n: w.n, dye: L('dye.' + w.d), p: pct(15) }) }; }

/* ------------------------------------------------------------------ saving */
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); };
const unb64 = (s, n) => { const u = new Uint8Array(n); try { const b = atob(s || ''); for (let i = 0; i < Math.min(n, b.length); i++) u[i] = b.charCodeAt(i); } catch (e) {} return u; };
function persist() {
  if (!S.started) return;
  S.t = Date.now(); const j = JSON.stringify(S);
  try { localStorage.setItem(SAVE_KEY, j); } catch (e) {}
}
function parseSave(j) { try { const o = JSON.parse(j); if (o && o.v === 1 && o.started) { const s = Object.assign(freshSave(), o); if (!o.folk) s.folk = FOLK.slice(0, Math.min(FOLK.length, s.beads)); return s; } } catch (e) {} return null; }
function loadLocal() { try { return parseSave(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } }
