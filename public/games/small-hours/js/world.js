'use strict';
/* State, geometry and bodies. The same room is described twice: once for someone 40px tall, once for someone 9px tall. */
let S, T = 0;                       // S: everything that is saved, T: frame counter
const cos_ = Math.cos, sin_ = Math.sin;
function freshState() {
  return {
    v: 2, phase: 'title', hour: 3, lamp: 0, latch: 0, door: 0, stove: 0, warm: 0, tilt: 0, pour: 0, vol: 0, split: 0, rug: 0, bolt: 1, grate: 0, fed: 0, seenMirror: 0, jam: 1, wound: 0,
    glass: 'shelf', grav: 1, hatch: 0, trunk: 'void', goggles: 0, bolts: { time: 0, water: 0, fire: 0, air: 0 }, tune: 0, ghostMet: 0, danced: 0, secrets: {}, friend: 0, catS: 'b', glide: 0, plant: 0, watered: 0, parlour: 0, stars: [0, 0, 0, 0, 0, 0, 0, 0], signal: 0, pages: 0, titled: 0, ended: 0, lifts: 0, fishSeen: 0, view: 0, said: {}, hints: 0, time: 0,
    items: [
      { id: 'candle', sc: 0, x: 178, y: 214, st: 'free', lit: 0 }, { id: 'biscuit', sc: 0, x: 299, y: 214, st: 'free' },
      { id: 'match', sc: 0, x: 68, y: 147, st: 'jam' }, { id: 'key', sc: 0, x: 132, y: 200, st: 'hook' }, { id: 'fish', sc: 0, x: 0, y: 0, st: 'none' }],
  };
}
const HOME = { candle: [178, 214], biscuit: [299, 214] };
const DIM = { candle: [[1, 3], [5, 12], [22, 50]], biscuit: [[2, 1], [8, 5], [38, 22]], match: [[3, 1], [12, 2], [56, 10]], key: [[2, 2], [10, 5], [46, 23]], fish: [[3, 2], [14, 8], [70, 38]] };
const item = id => S.items.find(i => i.id === id);
const dimOf = it => DIM[it.id][it.sc + 1];

/* ---- moon garland: paper moons on a string, a tightrope for the small ---- */
const MOONS = [[42, 62], [66, 70], [90, 48], [118, 54], [146, 46]].map(([x, y], i) => ({ x, y, dip: 0, v: 0, i }));

/* ---- geometry: [x, y, w, h, who, condition] ---- */
const isTiny = 't', ALL = 'btc';
const SOLIDS = [
  [0, 22, 20, 170, ALL], [0, 192, 20, 50, 'b', () => S.door < .9], [0, 192, 18, 50, 'tc'], [460, 22, 20, 220, 'bc'], [0, 242, 480, 28, 'bc'], [0, 0, 480, 22, 'bc'],
  [460, 22, 4, 86, 't'], [460, 124, 4, 122, 't'], [475, 22, 5, 248, 't'], [464, 0, 11, 24, 't'],
  [20, 242, 334, 4, 't'], [364, 242, 100, 4, 't'], [0, 262, 480, 8, 't'], [0, 242, 24, 28, 't'],
  [20, 18, 73, 4, 't'], [93, 18, 34, 4, 't', () => !S.hatch], [127, 18, 211, 4, 't'], [350, 18, 110, 4, 't'], [0, 0, 480, 5, 't'], [0, 0, 24, 22, 't'], [456, 0, 24, 22, 't'],
  [236, 246, 15, 16, 't', () => !S.fed], [398, 246, 4, 16, 't', () => !S.parlour],
  [51, 120, 34, 4, 't'], [52, 124, 4, 105, 't'], [81, 124, 4, 105, 't'], [190, 160, 100, 54, 't'],
];
const ONEWAY = [
  [159, 214, 146, 4, 'tc'], [190, 160, 100, 4, 'c'], [199, 140, 86, 5, 'tc'], [187, 49, 108, 2, 't'], [98, 99, 66, 3, 'tc'], [103, 140, 56, 4, 't'], [122, 174, 20, 3, 't'], [20, 150, 28, 3, 'tc'], [29, 138, 14, 3, 't'],
  [28, 82, 24, 3, 't'], [56, 76, 24, 3, 't'], [84, 62, 24, 3, 't'], [112, 68, 24, 3, 't'], [313, 195, 40, 4, 'tc'], [336, 182, 8, 2, 't'],
  [372, 221, 76, 6, 'btc', null, 'bed'], [432, 216, 17, 3, 't'], [366, 209, 6, 3, 't'], [448, 196, 12, 3, 't'],
  [373, 124, 86, 3, 'tc'], [373, 146, 86, 3, 't'], [373, 168, 86, 3, 'tc'], [373, 190, 86, 3, 't'], [428, 112, 22, 3, 't'], [392, 102, 14, 3, 't', () => S.glass === 'shelf'],
  [341, 96, 118, 4, 't'], [341, 38, 118, 3, 't'], [300, 112, 12, 3, 't'], [164, 48, 12, 3, 't', () => S.grav > 0], [157, 60, 26, 2, 't', () => S.grav > 0],
  [279, 234, 7, 2, 't'], [279, 224, 7, 2, 't'], [179, 234, 7, 2, 't'], [179, 224, 7, 2, 't'],
  [56, 223, 12, 3, 't'], [69, 204, 12, 3, 't'], [56, 185, 12, 3, 't'], [69, 166, 12, 3, 't'], [56, 148, 13, 3, 't'], [51, 120, 34, 4, 'c'],
  [22, 54, 14, 3, 't', () => S.plant >= 1],
  ...JOISTS.map(x => [x, 256, 5, 6, 't']), ...Array.from({ length: 11 }, (_, i) => [i & 1 ? 470 : 464, 244 - i * 19, 5, 3, 't']), [464, 124, 6, 3, 't'],
];
const CLIMB = [
  [190, 52, 12, 106], [280, 52, 12, 106], [167, 64, 5, 122, () => S.grav > 0], [168, 22, 3, 26, () => S.grav > 0], [184, 164, 7, 40], [290, 164, 7, 40],
  [22, 0, 10, 0, () => S.plant > .15, 'vine'],
];
let sol = { b: [], t: [], c: [] }, one = { b: [], t: [], c: [] }, climbs = [];
function buildGeo() { // refreshed every step: books, water and gravity all move the furniture
  for (const w of 'btc') { sol[w].length = 0; one[w].length = 0; }
  for (const r of SOLIDS) if (!r[5] || r[5]()) for (const w of r[4]) sol[w].push(r);
  for (const r of ONEWAY) if (!r[5] || r[5]()) for (const w of r[4]) one[w].push(r);
  for (const m of MOONS) one.t.push([m.x - 4, Math.round(m.y - 4 + m.dip), 9, 2, 't', null, m]);
  one.t.push([Math.round(cush.x) - 13, Math.round(cush.y) - 7, 26, 3, 't', null, 'cush']);
  if (S.rug === 1) one.t.push([88, 231, 13, 3, 't']);
  if (S.trunk === 'floor') for (const w of 'btc') one[w].push([trunk.x - 15, S.grav > 0 ? trunk.y - 14 : trunk.y, 30, 14, w]);
  for (const it of S.items) if (it.sc === 1 && it.st === 'free') { const [w, h] = dimOf(it), r = [it.x - (w >> 1), S.grav > 0 ? it.y - h : it.y, w, h, 'btc', null, it]; one.b.push(r); one.t.push(r); one.c.push(r); }
  if (cat.st !== 'ridden' && cat.st !== 'air' && S.catS === 'b' && cat.hgt) one.t.push([cat.x - 9, S.grav > 0 ? cat.y - cat.hgt : cat.y, 18, cat.hgt, 't', null, 'cat']);
  climbs.length = 0; for (const c of CLIMB) if (!c[4] || c[4]()) { if (c[5] === 'vine') { const y = lerp(134, 52, clamp(S.plant, 0, 1)); climbs.push([24, y, 11, 138 - y]); } else climbs.push(c); }
}
/* water lives on whichever side gravity has chosen */
const surfF = () => 262 - 120 * S.vol * (1 - S.split), surfC = () => 5 + 120 * S.vol * S.split;
const wet = y => (S.vol > .004) && (y > surfF() || y < surfC());
const flooded = () => S.vol > .22;

/* ---- bodies move one pixel at a time ---- */
const box = e => { const L = e.x - (e.w >> 1); return S.grav > 0 ? [L, e.y - e.h, L + e.w, e.y] : [L, e.y, L + e.w, e.y + e.h]; };
function hitSolid(e, ox, oy) { const [l, t, r, b] = box(e); for (const s of sol[e.who]) if (l + ox < s[0] + s[2] && r + ox > s[0] && t + oy < s[1] + s[3] && b + oy > s[1]) return s; return null; }
function footing(e) { // what is underfoot, whichever way is down
  const g = S.grav, s = hitSolid(e, 0, g); if (s) return s; if (e.drop > 0) return null; const [l, , r] = box(e);
  for (const o of one[e.who]) { if (e.sift > 0 && o[6] !== 'bed') continue; if (o[6] === e || (e.self && o[6] === e.self)) continue; const y = g > 0 ? o[1] : o[1] + o[3]; if (y === e.y && r > o[0] && l < o[0] + o[2]) return o; } return null;
}
function stepX(e, dx) { e.rx += dx; let n = Math.round(e.rx); e.rx -= n; const s = Math.sign(n); while (n) { if (hitSolid(e, s, 0)) { e.vx = 0; e.rx = 0; return s; } e.x += s; n -= s; } return 0; }
function stepY(e, dy) { e.ry += dy; let n = Math.round(e.ry); e.ry -= n; const s = Math.sign(n); while (n) { if (s === S.grav) { const f = footing(e); if (f) { e.ry = 0; return f; } } else if (hitSolid(e, 0, s)) { e.vy = 0; e.ry = 0; return 0; } e.y += s; n -= s; } return s === S.grav || !dy ? 0 : 0; }
function unstick(e) { if (!hitSolid(e, 0, 0)) return; for (let r = 2; r < 90; r += 2) for (const [ax, ay] of [[0, -1], [-1, 0], [1, 0], [0, 1], [-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) { const dx = Math.round(ax * r), dy = Math.round(ay * r * S.grav); if (!hitSolid(e, dx, dy)) { e.x += dx; e.y += dy; e.rx = e.ry = 0; return; } } }
const newBody = (o) => Object.assign({ x: 0, y: 0, vx: 0, vy: 0, rx: 0, ry: 0, w: 5, h: 9, who: 't', drop: 0, face: 1 }, o);

/* ---- the player ---- */
const pl = newBody({ size: 'b', who: 'b', w: 12, h: 38, x: 438, y: 221, t: 0, ground: null, coy: 0, climb: null, carry: null, ride: 0, mode: '', lock: 0, step: 0, land: 0, air: 0, swim: 0, view: 'side', viewT: 0, useT: 0, reachT: 0, blink: 0, squash: 0, gliding: 0, bounce: 0, scarf: [] });
function setSize(sz) { pl.size = sz; pl.who = sz; pl.w = sz === 'b' ? 12 : 5; pl.h = sz === 'b' ? 38 : 9; pl.vx = pl.vy = pl.rx = pl.ry = 0; pl.climb = null; pl.ride = 0; pl.scarf.length = 0; }
const boardAt = x => clamp(((x - 20) / BOARD_W) | 0, 0, BOARDS - 1);
const boardGlow = new Float32Array(BOARDS), wireV = new Float32Array(5);
function stomp(k, v = 1) { boardGlow[k] = 1; Snd.board(k, v); if (k >= 3 && k <= 7) wireV[k - 3] = 1; for (let i = 0; i < 9; i++) puff(20 + k * 40 + rnd(40), 241, rnd(-.4, .4), rnd(-.9, -.2), P.gold3, 26, 'e'); if (S.wound || S.warm >= 1) lampKick(.004 * (k - 4)); onStomp(k); }
const locked = () => pl.lock > 0 || cuts.some(c => c.hold);
function updPlayer() {
  if (!pl.mode && !pl.ride && hitSolid(pl, 0, 0)) { if (++pl.wedged > 12) { unstick(pl); pl.wedged = 0; } } else pl.wedged = 0;
  const g = S.grav, big = pl.size === 'b', lk = locked(); if (pl.lock > 0) pl.lock--; if (pl.drop > 0) pl.drop--;
  pl.t++; pl.sift = !big && pl.bounce > 0 && In.jump && g > 0 ? 1 : 0; for (const k of ['land', 'viewT', 'useT', 'reachT', 'squash', 'coy', 'kick']) if (pl[k] > 0) pl[k]--; if (pl.viewT <= 0) pl.view = 'side'; if (Math.random() < .006) pl.blink = 8; if (pl.blink > 0) pl.blink--;
  if (pl.waitL && !In.l) pl.waitL = 0; const dir = pl.auto > 0 ? (pl.auto--, pl.autoDir) : lk ? 0 : In.r - (pl.waitL ? 0 : In.l), up = lk ? 0 : In.u, dn = lk ? 0 : In.d; if (dir) { pl.viewT = 0; pl.view = 'side'; }
  if (pl.mode === 'clock') { clockMode(dir); return; }
  if (pl.mode === 'hang') { pl.hangT++; pl.vx = pl.vy = 0; if (pl.hangT > 46) { pl.mode = ''; pl.vy = .5 * g; } return; }
  if (pl.mode === 'bed' || pl.mode === 'fly') return;
  if (pl.ride) { rideCat(dir, lk); return; }
  const mid = pl.y - g * pl.h * .5, inW = wet(mid), heavy = pl.carry && (big ? pl.carry.sc === 1 : pl.carry.sc === 0);
  if (dir) pl.face = dir;
  if (inW && !pl.swim) { splash(pl.x, big ? 1 : .4); pl.vy *= .35; pl.climb = null; } pl.swim = inW ? pl.swim + 1 : 0;
  if (pl.climb) {
    const z = climbs.find(c => pl.x > c[0] - 3 && pl.x < c[0] + c[2] + 3 && mid > c[1] - 1 && mid < c[1] + c[3] + 1);
    if (!z || g < 0) { pl.climb = null; if (up && g > 0) { pl.vy = -2.9; pl.vx = dir * .9; } } else {
      pl.vx = dir * .75; pl.vy = 0; const cx = z[0] + z[2] / 2; if (z[2] < 9 && !dir) pl.vx = clamp((cx - pl.x) * .3, -.6, .6);
      stepX(pl, pl.vx); const vy = (dn - up) * (dn ? 1.35 : 1.05); if (vy) { stepY(pl, vy); pl.step += Math.abs(vy); if (pl.step > 7) { pl.step = 0; Snd.fx('stepT'); } if (vy > 0 && footing(pl)) pl.climb = null; }
      if (!lk && In.pj > 0) { In.pj = 0; pl.climb = null; pl.vy = -2.5; pl.vx = dir * 1.5; pl.noClimb = 12; Snd.fx('jumpT'); } pl.ground = null; pl.air = 0; return;
    }
  }
  if (pl.noClimb > 0) pl.noClimb--;
  if (inW) { // swimming
    const ac = big ? .1 : .085, mx = big ? 1.25 : 1.15; pl.vx = clamp(pl.vx + dir * ac, -mx, mx); if (!dir) pl.vx *= .93;
    const surf = g > 0 ? surfF() : surfC(), depth = Math.abs(mid - surf); let ay = -g * .045 * clamp(depth / 8, -.2, 1); if (dn) { ay = .1; pl.drop = 3; } if (up) ay = -.1; if (!lk && In.pj > 0 && depth > 8) { In.pj = 0; pl.vy -= g * 1.3; Snd.fx('plop', { v: .5 }); bubbles(pl.x, mid, 3); }
    pl.vy = clamp((pl.vy + ay) * .95, -1.7, 1.7);
    if (!lk && In.pj > 0 && depth <= 8) { In.pj = 0; pl.vy = -g * (big ? 3.3 : 2.9); splash(pl.x, .5); Snd.fx(big ? 'jumpB' : 'jumpT'); }
    if (!big && dir === 1 && pl.x > 172 && pl.x < 191 && pl.y > 192 && pl.y < 217) pl.vy = lerp(pl.vy, (211 - pl.y) * .12, .3); // the little door draws you in
    stepX(pl, pl.vx); const f = stepY(pl, pl.vy); pl.ground = null; pl.air = 0; if (T % 40 === 0) bubbles(pl.x + pl.face * 3, pl.y - g * pl.h * .85, 1); pl.gliding = 0; throughDoors(big, g, dir); if (pl.size === 't') touchStars(); return;
  }
  // running and jumping
  const sp = big ? (heavy ? 1.0 : 1.55) : (heavy ? 1.12 : 1.42), acc = pl.ground ? (big ? .2 : .26) : (big ? .13 : .18);
  if (dir) pl.vx = approach(pl.vx, dir * sp, acc * (Math.sign(pl.vx) !== dir && pl.vx ? 1.7 : 1)); else pl.vx = approach(pl.vx, 0, pl.ground ? (big ? .24 : .3) : .07);
  const G = big ? .17 : .155, rise = pl.vy * g < 0, apex = Math.abs(pl.vy) < .45 && !pl.ground;
  pl.vy += g * G * (apex && In.jump ? .55 : 1) * (rise && !In.jump && !pl.bounce ? 2.1 : 1); const term = big ? 4.4 : 3.3; pl.vy = clamp(pl.vy, -5.2, 5.2); if (pl.vy * g > term) pl.vy = term * g;
  // silk: hold jump to drift; steam lifts it
  pl.gliding = 0; const st = g > 0 && steamOn() && pl.x > 328 && pl.x < 353 && pl.y < 196; if (!big && S.glide && !lk && In.jump && (!rise || (st && pl.vy > -1.5)) && !pl.ground && pl.air > (st ? 6 : 14) && !pl.carry && !pl.bounce) { pl.gliding = 1; if (T % 16 === 0) Snd.fx('glide'); if (st) pl.vy = approach(pl.vy, -1.35, .16); else if (pl.vy * g > .5) pl.vy = approach(pl.vy, .5 * g, .3); }
  if (!lk && In.pj > 0 && (pl.ground || pl.coy > 0)) { In.pj = 0; pl.coy = 0; const bed = pl.ground && pl.ground[6] === 'bed'; let j = big ? (heavy ? 2.95 : 3.42) : (heavy ? 2.75 : 2.95); if (bed && !big) { pl.bounce = Math.min((pl.bounce || 0) + 1, 6); j = 3.3 + pl.bounce * .36; Snd.fx('bounce', { k: pl.bounce }); if (pl.bounce >= 6) secret('bounce'); } else { pl.bounce = 0; Snd.fx(big ? 'jumpB' : 'jumpT'); } pl.vy = -g * j; pl.hopped = 1; pl.ground = null; pl.air = 1; dust(pl.x, pl.y, big ? 5 : 2); }
  if (!lk && dn && !big && pl.ground && In.pd > 0) { const o = pl.ground; if (one.t.includes(o)) { pl.drop = 7; In.pd = 0; pl.ground = null; } }
  if (!big && !pl.noClimb && g > 0 && (up || (dn && !pl.ground))) { const z = climbs.find(c => pl.x > c[0] - 2 && pl.x < c[0] + c[2] + 2 && mid > c[1] && mid < c[1] + c[3]); if (z) { pl.climb = z; pl.vx = pl.vy = 0; pl.bounce = 0; return; } }
  stepX(pl, pl.vx); const pv = pl.vy, land = stepY(pl, pl.vy);
  const was = pl.ground; pl.ground = pl.vy * g < 0 ? null : footing(pl);
  if (pl.ground && pl.vy * g >= 0) {
    if (!was && pl.air > 3) { const imp = Math.abs(pv); pl.land = big ? 9 : 5; if (big) { Snd.fx('landB'); dust(pl.x, pl.y, 6); if (g > 0 && (pl.y === ROOM.b || (pl.ground[6] && pl.ground[6].sc === 1)) && (pl.hopped ? pl.air > 12 : pl.air > 26) && imp > 1.9) stomp(boardAt(pl.x)); } else { Snd.fx('landT'); if (imp > 2) dust(pl.x, pl.y, 2); } const o = pl.ground[6]; if (o && o.dip !== undefined) { o.v += .9; Snd.fx('stitch'); } if (o === 'cat') catStood(); if (o !== 'bed') pl.bounce = 0; else if (!big && In.jump) In.pj = Math.max(In.pj, 3); if (!big && S.stove && pl.ground[1] === 195 && S.warm >= 1 && g > 0) { pl.vy = -2.9; pl.ground = null; pl.air = 1; pl.bounce = 1; Snd.fx('sizzle'); for (let i = 0; i < 5; i++) puff(pl.x, pl.y, rnd(-.5, .5), rnd(-1, -.3), P.cream3, 22); return; } }
    pl.vy = 0; pl.air = 0; pl.coy = 6; pl.hopped = 0;
    if (Math.abs(pl.vx) > .3) { pl.step += Math.abs(pl.vx); if (pl.step > (big ? 15 : 8)) { pl.step = 0; if (big) { if (g > 0 && pl.y === ROOM.b) { const k = boardAt(pl.x); Snd.board(k, .26, true); if (k >= 3 && k <= 7) wireV[k - 3] = Math.max(wireV[k - 3], .35); boardGlow[k] = Math.max(boardGlow[k], .12); } else Snd.fx('stepT'); } else Snd.fx('stepT'); } } else pl.step = big ? 9 : 5;
  } else { pl.air++; if (was && !pl.ground && pl.vy * g > 0) pl.coy = 6; }
  throughDoors(big, g, dir);
  if (!big && S.stars) touchStars();
}
/* doors: out is in */
function throughDoors(big, g, dir) {
  if (big && S.door > .9 && pl.x < 9) { goSmall(); return; } if (big && pl.x < 8) pl.x = 8;
  if (!big && dir === 1 && hitSolid(pl, 1, 0) && pl.y > 205 && pl.y <= 214 && pl.x > 183 && pl.x < 191) { pl.push = (pl.push || 0) + 1; if (pl.push > 4) goBig(); } else pl.push = 0;
  if (!big && dir === -1 && pl.x < 24 && pl.y > 236 && pl.y <= 242 && S.door > .5) sayOnce('smaller');
}
function flipGravity() {
  S.grav *= -1; const g = S.grav; const turn = e => { e.y = g < 0 ? e.y - e.h : e.y + e.h; e.vy = 0; e.ry = 0; if (e.who) { for (let i = 0; i < 14 && hitSolid(e, 0, 0); i++) e.y += g; } };
  turn(pl); unstick(pl); pl.climb = null; pl.ground = null; pl.air = 20; pl.coy = 0; if (pl.ride) { dismount(); } turn(cat.b);
  for (const it of S.items) if (it.st === 'free') { const h = dimOf(it)[1]; it.y = g < 0 ? it.y - h : it.y + h; it.vy = 0; }
  glass.y = g < 0 ? glass.y - 22 : glass.y + 22; glass.vy = 0; glass.rot = 1; cush.vy = 0; Snd.fx('flip'); lampKick(.09); fx.flip = 1; dustfall(26);
  if (S.vol > .5) secret('ceilsea'); else if (S.vol > .05) sayOnce('waterflip');
  if (g > 0 && S.hatch && S.trunk === 'void') { S.trunk = 'fall'; trunk.y = 20; trunk.vy = .4; }
}
/* ---- rigid loose things ---- */
const glass = { x: 399, y: 124, vy: 0, rot: 0, sand: 1 }, trunk = { x: 110, y: 18, vy: 0 }, cush = { x: 102, y: 242, vy: 0, vx: 0 };
function updLoose() {
  const g = S.grav, fl = g > 0 ? ROOM.b : ROOM.t;
  if (glass.rot > 0) glass.rot = Math.max(0, glass.rot - .035);
  if (S.glass === 'fall') { glass.vy += .1; if (wet(glass.y)) glass.vy *= .9; glass.x += (308 - glass.x) * .02 - .35; glass.x = Math.max(308, glass.x); glass.y += glass.vy; if (glass.y >= fl && glass.x < 311) { glass.y = fl; glass.x = 308; S.glass = 'floor'; glass.vy = 0; Snd.fx('drop'); say('glass'); save(); } else if (glass.y > fl) { glass.y = fl; } }
  if (S.glass === 'floor') { const m = glass.y; glass.vy += g * .16; glass.y += glass.vy; if ((g > 0 && glass.y >= fl) || (g < 0 && glass.y <= fl)) { if (Math.abs(glass.vy) > 1) { Snd.fx('drop'); dust(glass.x, fl, 4); } glass.y = fl; glass.vy = 0; } }
  if (S.trunk === 'fall') { trunk.vy += .16; trunk.y += trunk.vy; if (trunk.y >= ROOM.b) { trunk.y = ROOM.b; trunk.vy = 0; S.trunk = 'floor'; Snd.fx('crash'); dust(110, 242, 26); stomp(boardAt(110), .6); scareCat(); lampKick(.12); openBolt('air'); } }
  else if (S.trunk === 'floor') { trunk.vy += g * .16; trunk.y += trunk.vy; if ((g > 0 && trunk.y >= ROOM.b) || (g < 0 && trunk.y <= ROOM.t)) { if (Math.abs(trunk.vy) > 1.2) { Snd.fx('thud'); dust(trunk.x, fl, 10); } trunk.y = fl; trunk.vy = 0; } }
  // the cushion floats
  const sf = surfF(), sc = surfC(); let ty = fl; if (g > 0 && S.vol > .15 && sf < ROOM.b) ty = Math.round(sf) + 3; if (g < 0 && S.vol > .15 && sc > ROOM.t) ty = Math.round(sc) - 3;
  if (Math.abs(ty - cush.y) > 1.2 && (Math.sign(ty - cush.y) === g)) { cush.vy = clamp(cush.vy + g * .15, -4, 4); cush.y += cush.vy; if ((g > 0 && cush.y > ty) || (g < 0 && cush.y < ty)) { cush.y = ty; cush.vy = 0; } } else { cush.y = ty; cush.vy = 0; }
  if (flooded()) { cush.x += Math.sin(T * .006) * .12 + (S.pour ? .1 : 0); cush.x = clamp(cush.x, 98, 160); } else cush.x = approach(cush.x, 102, .25);
  for (const m of MOONS) { m.v += (0 - m.dip) * .09; m.v *= .88; m.dip += m.v; if (pl.ground && pl.ground[6] === m) m.dip = lerp(m.dip, 2.4, .3); }
  for (const it of S.items) if (it.st === 'free') updItem(it);
}
const itemBody = newBody({});
function updItem(it) {
  const g = S.grav, [w, h] = dimOf(it), b = itemBody; b.x = it.x; b.y = it.y; b.w = Math.max(2, w); b.h = h; b.who = it.sc === 1 ? 'b' : 't'; b.vx = it.vx || 0; b.vy = it.vy || 0; b.rx = it.rx || 0; b.ry = it.ry || 0; b.self = it; b.drop = 0;
  if (it.sc < 1 && hitSolid(b, 0, 0)) { if (!it.carryWall) { b.who = 'x'; sol.x = [[0, 0, 480, g > 0 ? 5 : 22], [0, 242, 480, 28], [0, 0, 20, 270], [460, 0, 20, 270]]; one.x = []; } }
  const inW = wet(b.y - g * h * .5);
  if (it.id === 'fish' && inW) { it.ph = (it.ph ?? rnd(6)) + .05; if (!it.dir) it.dir = 1; if (b.x > 430) it.dir = -1; if (b.x < 50) it.dir = 1; if (it.sc < 0) it.dir = 0; b.vx = lerp(b.vx, it.dir * .7, .05); b.vy = lerp(b.vy, Math.sin(it.ph * .7) * .4, .1); }
  else if (inW) { const fl = it.id === 'key' ? 0 : 1; b.vx *= .95; if (fl) { b.vy += -g * .06; const sf = g > 0 ? surfF() : surfC(); if (Math.abs(b.y - g * h * .5 - sf) < 2) b.vy *= .7; } else b.vy += g * .03; b.vy *= .93; if (it.lit) { it.lit = 0; Snd.fx('sizzle'); } }
  else { b.vy = clamp(b.vy + g * .16, -4.6, 4.6); if (it.id === 'fish' && footing(b) && T % (it.sc === 1 ? 70 : 46) === 0) { b.vy = -g * (it.sc === 1 ? 2.2 : 1.5); b.vx = rnd(-.5, .5); Snd.fx(it.sc === 1 ? 'landB' : 'landT'); } }
  stepX(b, b.vx); const pv = b.vy; stepY(b, b.vy); const f = footing(b);
  if (f && b.vy * g > 0) { if (Math.abs(pv) > 1.1) { if (it.sc === 1) { Snd.fx(Math.abs(pv) > 2.4 ? 'thud' : 'landB'); dust(b.x, b.y, 14); lampKick(.02); if (g > 0 && b.y === ROOM.b) stomp(boardAt(b.x), .5); } else { Snd.fx('drop'); } } b.vy = 0; b.vx *= it.id === 'fish' ? .9 : .7; }
  it.x = b.x; it.y = b.y; it.vx = b.vx; it.vy = b.vy; it.rx = b.rx; it.ry = b.ry;
}
/* ---- coroutines for small scenes ---- */
const cuts = [];
function cut(gen, hold = true) { cuts.push({ g: gen(), w: 0, hold }); }
function updCuts() { for (let i = 0; i < cuts.length; i++) { const c = cuts[i]; if (c.w > 0) { c.w--; continue; } const r = c.g.next(); if (r.done) { cuts.splice(i--, 1); } else c.w = r.value || 0; } }
/* ---- particles ---- */
const parts = [], fx = { flip: 0, flash: 0, flashC: [1, 1, 1], giant: 0, iris: 0, irisX: 240, irisY: 135, title: 0, rumble: 0 };
function puff(x, y, vx, vy, c, life = 30, layer = 'c', o = {}) { if (parts.length < 620) parts.push({ x, y, vx, vy, c, life, max: life, layer, g: o.g ?? .01, s: o.s || 1, w: o.w || 0, die: o.die }); }
const dust = (x, y, n) => { for (let i = 0; i < n; i++) puff(x + rnd(-6, 6), y - S.grav, rnd(-.7, .7), -S.grav * rnd(.1, .7), pick([P.cream1, P.wood5, P.wall4]), 18 + rnd(18), 'c', { g: .012 * S.grav }); };
const dustfall = n => { for (let i = 0; i < n; i++) puff(24 + rnd(432), S.grav > 0 ? 24 : 240, rnd(-.1, .1), S.grav * rnd(.2, .9), pick([P.cream0, P.cream1, P.wall4]), 70 + rnd(90), 'c', { g: .008 * S.grav }); };
const bubbles = (x, y, n) => { for (let i = 0; i < n; i++) puff(x + rnd(-2, 2), y, rnd(-.1, .1), -.4 * S.grav, P.blue5, 60, 'c', { g: -.01 * S.grav, w: 1 }); };
function splash(x, v) { Snd.fx('splash', { v }); const y = S.grav > 0 ? surfF() : surfC(); for (let i = 0; i < 20 * v + 3; i++) puff(x + rnd(-6, 6), y, rnd(-1.1, 1.1) * v, -S.grav * rnd(.4, 2) * v, pick([P.blue4, P.blue5]), 34, 'c', { g: .09 * S.grav, w: 2 }); ripple(x, 5 * v); }
const wave = new Float32Array(W), waveV = new Float32Array(W);
function ripple(x, a) { x |= 0; for (let i = -5; i <= 5; i++) if (x + i > 20 && x + i < 460) waveV[x + i] += a * .16 * (1 - Math.abs(i) / 6); }
function updWave() { if (S.vol < .01) { return; } for (let i = 21; i < 459; i++) waveV[i] += (wave[i - 1] + wave[i + 1] - 2 * wave[i]) * .24 - wave[i] * .012; for (let i = 21; i < 459; i++) { waveV[i] *= .975; wave[i] += waveV[i]; } }
function updParts() { for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.vy += p.g; p.x += p.vx; p.y += p.vy; if (p.w === 1 && !wet(p.y)) p.life = 0; if (p.w === 2 && p.vy * S.grav > 0 && wet(p.y)) p.life = 0; if (--p.life <= 0) { parts[i] = parts[parts.length - 1]; parts.pop(); } } }
/* the lamp is a pendulum; every jolt in the room shows in it */
const lampS = { a: 0, v: 0, y: 0 }; const lampKick = v => { lampS.v = clamp(lampS.v + v * .62, -.055, .055); };
function updLamp() { lampS.v += -lampS.a * .006; lampS.v *= .987; lampS.a += lampS.v; lampS.y = approach(lampS.y, S.grav > 0 ? 0 : 1, .05); }
const steamOn = () => S.stove && S.warm >= 1 && S.vol < .2 && S.grav > 0;
