'use strict';
/* What every object does when touched, and how the systems lean on one another. */
const night = () => S.hour < 5.4 || S.hour > 20;
const dark = () => !S.lamp && night() && !(item('candle').lit && item('candle').sc === 1);
const hand = { kind: null, x: 0, y: -140, it: null };
const near3 = () => Math.abs(S.hour - 3) < .3;
const tm = { door: 0, latch: 0, ice: 1, gears: 0, wheel: 0, hv: 0, rug: 0, hatch: 0, grate: 0, bolt: 0, journal: 0, bedT: 0, nudge: 0, pend: 0, boltK: { time: 0, water: 0, fire: 0, air: 0 }, needle: 0, thaw: 0, painted: 0, photo: 0, dollOpen: 0 };

function openBolt(k) {
  if (S.bolts[k]) return; S.bolts[k] = 1; tm.boltK[k] = 1; Snd.fx('bolt'); fx.rumble = 70; lampKick(.08); dustfall(60); for (const it of S.items) if (it.st === 'free') { it.vy = -S.grav * 1.6; } if (pl.ground) { pl.vy = -S.grav * 1.5; pl.ground = null; pl.air = 1; } for (const m of MOONS) m.v -= 1;
  const [x, y] = { time: [12, 12], air: [468, 12], water: [12, 258], fire: [468, 258] }[k]; for (let i = 0; i < 34; i++) puff(x, y, rnd(-1.8, 1.8), rnd(-1.8, 1.8), pick([P.gold3, P.gold4, P.gold2]), 50 + rnd(30), 'e', { g: .02 });
  say('bolt' + k[0].toUpperCase() + k.slice(1)); const n = Object.values(S.bolts).reduce((a, v) => a + v, 0); if (n === 2) say('two', { soft: 1 }); if (n === 3) say('three', { soft: 1 }); if (n === 4) say('free', { soft: 1 }); save();
}
/* ---- size ---- */
function goSmall() {
  const it = pl.carry; if (it) it.sc--; const follow = S.friend && S.catS === 'b' && cat.st !== 'air' && Math.abs(cat.x - 20) < 130 && cat.y === 242;
  setSize('t'); pl.x = 187; pl.y = 214; pl.face = -1; pl.auto = 13; pl.autoDir = -1; pl.lock = 26; pl.waitL = 1; Snd.fx('shrink'); fx.iris = 1; fx.irisX = 184; fx.irisY = 209; if (follow) cat.follow = 60; for (let i = 0; i < 16; i++) puff(188, 208 + rnd(-5, 5), rnd(-1.6, .2), rnd(-.6, .4), pick([P.blue5, P.cream4]), 40, 'e');
  if (!S.titled) { S.titled = 1; cut(function* () { yield 40; fx.title = 1; Snd.tgt.pad = 1; yield 330; fx.title = 0; yield 60; say('small1'); yield 200; say('small2', { soft: 1 }); save(); }); }
}
function goBig() {
  const it = pl.carry; if (it) it.sc++; setSize('b'); pl.x = 12; pl.y = 242; pl.face = 1; pl.auto = 26; pl.autoDir = 1; pl.lock = 30; pl.push = 0; Snd.fx('grow'); fx.iris = 1; fx.irisX = 20; fx.irisY = 215; dust(26, 242, 8); sayOnce('big1', { soft: 1 }); if (it && it.id === 'match') sayOnce('matchBig'); if (S.catS === 't') cat.follow = 60; if (it && it.id === 'fish' && it.sc === 1) secret('bigfish');
}
/* ---- carrying ---- */
function take(it) { if (pl.carry && pl.carry !== it) putDown(); it.st = 'held'; it.vx = it.vy = 0; pl.carry = it; Snd.fx('pick'); pl.useT = 10; }
function putDown() {
  const it = pl.carry; if (!it) return; pl.carry = null; const g = S.grav, [w, h] = dimOf(it), big = pl.size === 'b'; it.st = 'free'; it.vy = 0; it.vx = pl.vx * .5; it.rx = it.ry = 0;
  let x = pl.x + pl.face * (big ? (it.sc === 1 ? (w >> 1) + 9 : 9) : (it.sc === 0 ? Math.min(6, (w >> 1) + 2) : 3)); x = clamp(Math.round(x), 21 + (w >> 1), 459 - (w >> 1)); let y = big ? pl.y - g * (it.sc === 1 ? 2 : 12) : pl.y;
  if (!big) { // small hands put things exactly where there is room
    const b = newBody({ x, y, w, h, who: 't' }); if (hitSolid(b, 0, 0)) { b.x = pl.x; if (hitSolid(b, 0, 0)) { b.y = pl.y - g * 1; } x = b.x; } }
  if (big && it.sc < 1 && g > 0 && pl.y === 242) { if (x > 158 && x < 204) { x = Math.min(x, 185); y = 214; } else if (x > 282 && x < 308) { x = clamp(x, 295, 302); y = 214; } }
  it.x = x; it.y = y; Snd.fx('drop'); pl.useT = 10;
}
function touchStars() { if (!dark()) return; for (let i = 0; i < 8; i++) { if (S.stars[i]) continue; const [x, y] = STARS[i], my = pl.y - S.grav * 5; if (Math.abs(pl.x - x) < 8 && Math.abs(my - y) < 11) { S.stars[i] = 1; const n = S.stars.reduce((a, b) => a + b, 0); Snd.fx('star', { k: n }); sayOnce('star'); for (let j = 0; j < 14; j++) puff(x, y, rnd(-.8, .8), rnd(-.8, .8), pick([P.blue5, P.blue4]), 40, 'e', { g: 0 }); if (n === 8) secret('stars'); save(); } } }

/* ---- the giant hand: whatever goes into the dollhouse arrives here, five times the size ---- */
function handDrop() {
  const it = pl.carry; pl.carry = null; pl.view = 'back'; pl.viewT = 300; it.st = 'hand'; Snd.fx('drop');
  cut(function* () {
    pl.view = 'backReach'; pl.viewT = 400; yield 22; it.sc = 1; const [w, h] = dimOf(it), tx = 134, ty = it.id === 'candle' ? 116 : 128; hand.kind = 'pinch'; hand.x = tx - 54; hand.it = it; hand.y = -170; Snd.fx('hand'); fx.giant = .001;
    for (let i = 0; i <= 54; i++) { const t = ease(i / 54); hand.y = lerp(-170, ty - 112, t); fx.shade = t; yield 0; } yield 10;
    it.x = tx; it.y = Math.round(hand.y + 112 + h); it.st = 'free'; it.vy = .3; it.vx = 0; hand.it = null; Snd.fx('pick'); for (let i = 0; i < 40; i++) { hand.y -= 1 + i * .16; fx.shade = 1 - i / 40; yield 0; } hand.kind = null; fx.shade = 0; yield 12; pl.viewT = 0; if (it.id === 'fish') secret('bigfish'); else sayOnce('handDrop'); save();
  });
}
function handTap() { cut(function* () { pl.view = 'backReach'; pl.viewT = 200; yield 16; hand.kind = 'point'; hand.x = pl.x - 50; Snd.fx('hand'); const y1 = pl.y - 41 - 123; for (let i = 0; i <= 44; i++) { const t = ease(i / 44); hand.y = lerp(-170, y1 - 10, t); fx.shade = t; yield 0; } pl.view = 'front'; yield 24; for (let i = 0; i < 5; i++) { hand.y += 2; yield 0; } Snd.fx('bonk'); pl.squash = 16; dust(pl.x, pl.y, 4); lampKick(.02); for (let i = 0; i < 6; i++) puff(pl.x, pl.y - 42, rnd(-1, 1), rnd(-1.2, -.3), P.gold4, 26, 'e'); for (let i = 0; i < 44; i++) { hand.y -= .5 + i * .2; fx.shade = 1 - i / 44; yield 0; } hand.kind = null; fx.shade = 0; pl.viewT = 30; secret('tap'); }); }

/* ---- everything that answers to a touch ---- */
const has = (id, sc) => pl.carry && pl.carry.id === id && (sc === undefined || pl.carry.sc === sc);
const INTER = [
  { id: 'door', who: 'b', x: 26, y: 214, r: 13, act() { if (S.latch < 2) { say('door'); Snd.fx('no'); pl.useT = 14; tm.nudge = 10; } else if (!S.door) { S.door = .01; Snd.fx('creak'); say('doorOpen'); pl.useT = 16; save(); } else { say('smell', { text: "OUT IS THAT WAY. SO IS IN." }); } } },
  { id: 'clock', who: 'b', x: 68, y: 200, r: 15, act() { pl.view = 'back'; pl.viewT = 40; if (S.jam) { say('clockStop'); Snd.fx('no'); } else if (!S.wound) { if (has('key', 0)) cut(function* () { pl.view = 'backReach'; pl.viewT = 90; Snd.fx('wind'); yield 60; S.wound = 1; Snd.fx('chime', { k: 3 }); for (let i = 0; i < 14; i++) puff(68, 136, rnd(-1, 1), rnd(-1, .4), P.gold4, 40, 'e'); say('wound'); yield 40; save(); }); else { say('unwound'); Snd.fx('no'); } } else { pl.mode = 'clock'; pl.vx = 0; Snd.fx('click'); } } },
  { id: 'rug', who: 'b', x: 151, y: 238, r: 11, if: () => S.rug === 0 && S.vol < .1, act() { S.rug = .01; Snd.fx('page'); pl.useT = 14; say('rug'); } },
  { id: 'grate', who: 'b', x: 158, y: 242, r: 11, if: () => S.rug === 1, act() { if (S.bolt) { say('boltedBelow'); Snd.fx('no'); } else { S.grate = S.grate ? 0 : 1; Snd.fx('clunk'); if (S.grate) say(S.vol > .05 ? 'drain' : 'drainDry'); } } },
  { id: 'paint', who: 'b', x: 131, y: 150, r: 36, air: 1, if: () => S.grav > 0 && !pl.swim && pl.y < 209 && !S.pour, act() { if (S.warm < 1) { say('paintIce'); return; } pl.mode = 'hang'; pl.hangT = 0; pl.x = clamp(pl.x, 112, 150); pl.y = 182; pl.vx = pl.vy = 0; Snd.fx('creak'); if (S.vol < .9) { S.pour = 1; tm.pour = 0; if (pl.carry) putDown(); cut(function* () { yield 26; Snd.fx('splash', { v: 1 }); say('pour'); }, false); } } },
  { id: 'paintLow', who: 'b', x: 108, y: 190, r: 10, if: () => S.vol < .1 && S.grav > 0 && pl.y === 242, act() { say(S.warm < 1 ? 'paintIce' : 'paintHigh'); pl.view = 'back'; pl.viewT = 60; } },
  { id: 'mirror', who: 'b', x: 132, y: 200, r: 11, if: () => S.grav > 0 && !pl.swim, act() { const k = item('key'); if (k.st === 'hook') { if (!S.seenMirror) { S.seenMirror = 1; pl.view = 'back'; pl.viewT = 150; say('mirror'); return; } cut(function* () { if (pl.carry) putDown(); pl.view = 'front'; pl.viewT = 200; yield 26; pl.view = 'frontReach'; yield 22; take(k); k.sc = 0; yield 24; pl.viewT = 10; say('key'); save(); }); return; } if (S.secrets && Object.keys(S.secrets).length === 12) { waveScene(); return; } pl.view = 'back'; pl.viewT = 110; say('mirror2'); } },
  { id: 'cord', who: 'b', x: 170, y: 188, r: 9, pri: 1, if: () => S.grav > 0 && !pl.swim, act() { S.lamp ^= 1; Snd.fx('click'); lampKick(rnd(-.03, .03)); pl.reachT = 14; if (S.lamp) sayOnce('lampOn'); else sayOnce('lampOff'); save(); } },
  { id: 'latch', who: 'b', x: 189, y: 207, r: 10, if: () => S.latch < 2 && S.grav > 0, act() { if (has('candle', 0) && pl.carry.lit) thawLatch(); else { say('latch'); Snd.fx('no'); pl.useT = 14; } } },
  { id: 'doll', who: 'b', x: 240, y: 190, r: 28, if: () => S.grav > 0 && !pl.swim, act() { if (pl.carry) { if (pl.carry.sc === 1) { say('wontFit'); Snd.fx('no'); } else if (S.latch < 2 && pl.carry.id === 'candle') { say('latch'); } else handDrop(); return; } const n = Object.values(S.bolts).reduce((a, v) => a + v, 0); if (In.d) { handTap(); return; } if (n === 4) { startFlight(); return; } S.lifts = (S.lifts || 0) + 1; if (S.lifts % 2 === 1 || !S.lamp) liftTry(); else handTap(); } },
  { id: 'gauge', who: 'b', x: 306, y: 200, r: 5, act() { say(Object.values(S.bolts).some(v => v) ? 'gaugeUp' : 'gauge'); pl.view = 'back'; pl.viewT = 40; } },
  { id: 'glassFloor', who: 'bt', x: 308, y: () => glass.y - S.grav * 8, r: 12, if: () => S.glass === 'floor' && glass.vy === 0 && (pl.size === 'b' || Math.abs(pl.y - glass.y) < 6), pri: 2, act() { pl.useT = 14; flipGravity(); sayOnce('flip1'); if (S.grav > 0) sayOnce('flip2'); } },
  { id: 'glassShelf', who: 'b', x: 399, y: 114, r: 26, air: 1, pri: 12, if: () => S.glass === 'shelf', far: 1, act() { knockGlass(); } },
  { id: 'glassShelfT', who: 't', x: 399, y: 118, r: 12, if: () => S.glass === 'shelf', act() { say('glassHeavy'); Snd.fx('no'); } },
  { id: 'stove', who: 'b', x: 333, y: 215, r: 16, if: () => S.grav > 0 && !pl.swim, act: stoveAct },
  { id: 'hatch', who: 'b', x: 110, y: 24, r: 15, pri: 14, if: () => S.grav < 0 && !S.hatch, act() { S.hatch = 1; Snd.fx('clunk'); say('hatch'); pl.useT = 14; dustfall(20); save(); } },
  { id: 'hatchFar', who: 'b', x: 91, y: 190, r: 5, if: () => S.grav > 0 && !S.hatch && !pl.swim, act() { pl.reachT = 30; say('hatchFar'); } },
  { id: 'trunk', who: 'b', x: 110, y: () => trunk.y - 8, r: 14, pri: 3, if: () => S.trunk === 'floor' && S.grav > 0, act() { pl.view = 'back'; pl.viewT = 40; if (!S.goggles) { S.goggles = 1; Snd.fx('secret'); say('trunk'); save(); } else say('trunk2'); } },
  { id: 'journal', who: 'b', x: 419, y: 184, r: 12, if: () => S.grav > 0, act() { pl.view = 'back'; pl.viewT = 60; Snd.fx('page'); const n = Object.values(S.bolts).reduce((a, v) => a + v, 0), i = Math.min(S.pages || 0, n); say('page' + i, { text: PAGES[i] }); S.pages = i >= n ? 0 : i + 1; } },
  { id: 'bed', who: 'b', x: 442, y: 222, r: 12, if: () => S.grav > 0 && !pl.swim, act() { if (T - tm.bedT < 420 && tm.bedT) sleepReset(); else { tm.bedT = T; say('bed'); } } },
  // small hands ---------------------------------------------------------------------
  { id: 'jam', who: 't', x: 65, y: 145, r: 11, if: () => S.jam, act() { cut(function* () { pl.useT = 60; for (let i = 0; i < 3; i++) { Snd.fx('creak'); yield 14; } S.jam = 0; const m = item('match'); m.sc = 0; take(m); Snd.fx('clunk'); lampKick(.01); say('jam'); yield 20; save(); }); } },
  { id: 'mouse', who: 't', x: 243, y: 258, r: 17, if: () => !S.fed, act() { if (has('biscuit', 0)) { S.fed = .5; cut(function* () { mouse.st = 'nibble'; yield 90; say('mouseFed'); yield 40; mouse.st = 'go'; S.fed = 1; save(); }, false); item('biscuit').bite = 1; Snd.fx('squeak'); } else if (has('biscuit', -1)) { say('mouseCrumb'); Snd.fx('squeak'); } else { say('mouse'); Snd.fx('squeak'); } } },
  { id: 'parlour', who: 't', x: 396, y: 258, r: 9, if: () => !S.parlour, act() { if (has('key', -1)) { S.parlour = 1; Snd.fx('clunk'); secret('parlour'); } else { say('parlourLock'); Snd.fx('no'); } } },
  { id: 'spider', who: 't', x: 446, y: 90, r: 14, act() { if (!S.glide) { S.glide = 1; secret('spider'); } else say(S.said.spider2 && Math.random() < .6 ? 'hintline' : 'spider2', { text: hint() }); } },
  { id: 'plant', who: 't', x: 36, y: 134, r: 10, if: () => S.plant < 1, act() { say(S.watered ? 'plantWet' : 'plantDry'); } },
  { id: 'hatchT', who: 't', x: 110, y: 26, r: 14, if: () => S.grav < 0 && !S.hatch, act() { say('tooBig'); Snd.fx('no'); } },
];
function findInter() {
  if (locked() || pl.mode || pl.climb) return null; const g = S.grav, big = pl.size === 'b'; let best = null, bd = 1e9; const cy = pl.y - g * (big ? 24 : 5);
  const reach = (x, y, r, e) => { const dx = Math.abs(pl.x + pl.face * (big ? 3 : 1) - x); if (dx > r) return -1; if (big) { const up = (pl.y - y) * g; if (up < -5 || up > (e && e.far ? 92 : 64)) return -1; } else if (Math.abs(y - cy) > 13) return -1; return dx + (big ? 0 : Math.abs(y - cy) * .3); };
  for (const e of INTER) { if (!e.who.includes(pl.size) || (e.if && !e.if())) continue; const x = typeof e.x === 'function' ? e.x() : e.x, y = typeof e.y === 'function' ? e.y() : e.y; let d = reach(x, y, e.r, e); if (d < 0) continue; if (e.pri) d -= e.pri; if (d < bd) { bd = d; best = { e, x, y, act: e.act }; } }
  if (pl.ride) return best;
  for (const it of S.items) { if (it.st !== 'free') continue; const [w, h] = dimOf(it), r = Math.max(big ? 13 : 8, w / 2 + (big ? 9 : 4)); let d = reach(it.x, it.y - g * h * .5, r); if (d < 0) continue; d = it.sc === 1 ? d * .5 + 3 : Math.max(0, d - w / 2) - 1; if (d < bd) { bd = d; best = { e: { id: it.id }, x: it.x, y: it.y - g * h, act: () => { if (big && it.sc < 0) { say('tooSmall'); Snd.fx('no'); } else if (!big && it.sc > 0) { say('tooBig'); Snd.fx('no'); } else { take(it); if (it.id === 'candle') sayOnce('candle'); } } }; } }
  if (S.catS === 'b' && cat.st !== 'air' && cat.st !== 'ridden') { let d = reach(cat.x, cat.y - g * 9, big ? 17 : 14); if (d >= 0 && (d += has('fish') ? -8 : big ? 14 : 2) < bd) { bd = d; best = { e: { id: 'cat' }, x: cat.x + cat.face * 4, y: cat.y - g * 26, act: catAct }; } }
  return best;
}
let inter = null;
function act() { if (pl.ride) { const i = inter && ['spider'].includes(inter.e.id) ? inter : null; if (i) i.act(); else dismount(); return; } if (inter) { inter.act(); return; } if (pl.carry) { putDown(); return; } pl.useT = 9; Snd.fx('stepT'); }

function thawLatch() {
  cut(function* () {
    pl.face = 1; pl.useT = 260; say('litCandle'); Snd.fx('whoosh'); for (let i = 0; i < 80; i++) { fx.giant = ease(i / 80); yield 0; } Snd.fx('sizzle');
    for (let i = 0; i < 90; i++) { tm.ice = 1 - i / 90; if (i % 8 === 0) puff(190, 205, rnd(-.3, 0), .1, P.blue5, 30, 'c', { g: .06 }); if (i % 26 === 0) Snd.fx('plop'); yield 0; } yield 26;
    S.latch = 2; Snd.fx('click'); yield 14; Snd.fx('clunk'); tm.nudge = 16; dust(22, 238, 14); lampKick(.03); for (let i = 0; i < 60; i++) { fx.giant = 1 - ease(i / 60); yield 0; } fx.giant = 0; pl.useT = 0; say('thaw'); save();
  });
}
function stoveAct() {
  const c = pl.carry;
  if (c && c.id === 'match' && !S.stove) {
    if (c.sc < 1) { say('matchSmall'); Snd.fx('no'); return; }
    cut(function* () { pl.useT = 40; pl.carry = null; c.st = 'burnt'; Snd.fx('clunk'); yield 24; Snd.fx('roar'); S.stove = 1; for (let i = 0; i < 40; i++) puff(333 + rnd(-10, 10), 214 + rnd(-6, 6), rnd(-1.4, 1.4), rnd(-2, -.4), pick([P.gold3, P.red4, P.gold4, P.red3]), 40 + rnd(30), 'e', { g: -.01 }); yield 60; say('fire'); save(); }); return;
  }
  if (c && c.id === 'candle' && !c.lit && surfF() > 238) { c.lit = 1; Snd.fx('lit'); pl.useT = 16; if (!S.stove) sayOnce('ember'); for (let i = 0; i < 9; i++) puff(pl.x + pl.face * 9, pl.y - 28, rnd(-.5, .5), rnd(-1, 0), P.gold4, 30, 'e'); save(); return; }
  pl.useT = 14; say(S.stove ? 'warmHands' : 'ember');
}
function liftTry() { cut(function* () { pl.view = 'back'; pl.viewT = 130; pl.mode2 = 'strain'; Snd.fx('creak'); yield 16; Snd.fx('rumble'); fx.rumble = 80; lampKick(.07); dustfall(70); for (const m of MOONS) m.v -= 1.2; for (const k in S.bolts) if (!S.bolts[k]) tm.boltK[k] = -1; yield 74; pl.mode2 = ''; for (const k in tm.boltK) if (tm.boltK[k] < 0) tm.boltK[k] = 0; say('bolted'); }); }
function knockGlass() { if (S.glass !== 'shelf') return; S.glass = 'fall'; glass.x = 399; glass.y = 124; glass.vy = -1.4; Snd.fx('pick'); }
function sleepReset() {
  cut(function* () {
    tm.bedT = 0; fx.fade = 0; pl.mode = 'bed'; pl.x = 438; pl.y = 221; if (pl.carry) putDown(); for (let i = 0; i <= 50; i++) { fx.fade = i / 50; yield 0; }
    for (const id of ['candle', 'biscuit']) { const it = item(id); it.st = 'free'; it.sc = 0; it.x = HOME[id][0]; it.y = HOME[id][1]; it.vx = it.vy = 0; } const m = item('match'), k = item('key'), f = item('fish'); if (m.st === 'free') { m.sc = 0; m.x = 182; m.y = 214; } if (k.st === 'free') { k.sc = 0; k.x = 92; k.y = 242; } if (f.st === 'free') f.st = 'none';
    S.vol = 0; S.pour = 0; S.hour = 3; if (S.catS === 't') S.catS = 'b'; cat.reset(); yield 40; Snd.fx('chime', { k: 1 }); for (let i = 50; i >= 0; i--) { fx.fade = i / 50; yield 0; } pl.mode = ''; say('slept'); save();
  });
}
function waveScene() { cut(function* () { pl.view = 'front'; pl.viewT = 400; yield 40; for (let i = 0; i < 8; i++) { pl.view = i & 1 ? 'wave1' : 'wave0'; yield 14; } S.waved = 1; say('waved', { text: "THERE'S SOMEONE ON THE OTHER SIDE OF THE GLASS.|THANK YOU FOR LOOKING AFTER US." }); fx.flash = .5; Snd.fx('secret'); yield 60; pl.viewT = 0; save(); }); }
/* ---- turning the hands ---- */
function clockMode(dir) {
  pl.view = 'backReach'; pl.viewT = 4; const h0 = S.hour; tm.hv = approach(tm.hv, dir * .042, dir ? .0012 : .004); let dh = tm.hv;
  if (!dir && Math.abs(S.hour - 3) < .55 && !near(S.hour, 3)) dh = clamp((3 - S.hour) * .08, -.02, .02) || dh; S.hour = (S.hour + dh + 24) % 24;
  if ((h0 * 4 | 0) !== (S.hour * 4 | 0)) Snd.fx('tick', { k: S.hour * 4 & 1, v: 1.4 }); if ((h0 | 0) !== (S.hour | 0) && (S.hour | 0) % 6 === 0) Snd.fx('chime', { k: 1 });
  if (S.watered && S.plant < 1 && S.hour > 6.8 && S.hour < 12 && S.grav > 0) { S.plant = Math.min(1, S.plant + Math.abs(dh) / 3.2); if (T % 9 === 0) Snd.fx('stitch'); if (S.plant >= 1) { secret('bloom'); for (let i = 0; i < 26; i++) puff(29, 54, rnd(-1, 1), rnd(-1, .6), pick([P.red4, P.gold4, P.vio4]), 70, 'e', { g: .006 }); } }
  if (!locked() && (In.pa > 0 || In.pj > 0 || In.pd > 0)) { In.pa = In.pj = In.pd = 0; pl.mode = ''; tm.hv = 0; pl.viewT = 0; if (Math.abs(S.hour - 3) < .6) S.hour = 3; Snd.fx('click'); save(); }
}
const near = (a, b) => Math.abs(a - b) < .002;

/* ---- slow machinery: heat, water, doors ---- */
function updWorld() {
  const g = S.grav; S.time++; S.split = approach(S.split, g < 0 ? 1 : 0, .012); if (S.split > 0 && S.split < 1 && S.vol > .05 && T % 2 === 0) for (let i = 0; i < 6; i++) puff(rnd(24, 456), g < 0 ? 236 : 28, rnd(-.2, .2), g * 3.4, pick([P.blue4, P.blue5, P.blue3]), 70, 'c', { g: g * .05, w: 0 });
  if (S.door > 0 && S.door < 1) S.door = Math.min(1, S.door + .022); if (S.rug > 0 && S.rug < 1) S.rug = Math.min(1, S.rug + .03); if (S.vol > .3 && !S.rug) { S.rug = 1; tm.rugFloat = 1; } if (tm.nudge > 0) tm.nudge--;
  if (S.stove && S.warm < 1) { S.warm = Math.min(1, S.warm + 1 / 300); if (S.warm >= 1) { openBolt('fire'); say('frostGone', { soft: 1 }); } }
  tm.gears += S.jam ? 0 : (S.wound ? .02 : .006) + Math.abs(tm.hv) * 3; if (S.wound) { const p0 = Math.sin(tm.pend); tm.pend += TAU / 126; if (Math.sign(Math.sin(tm.pend)) !== Math.sign(p0) && S.phase === 'play') Snd.fx('tick', { k: p0 > 0 ? 1 : 0, v: .35 }); }
  // the painting pours until the sea is level with its own frame
  S.tilt = approach(S.tilt, S.pour ? 1 : 0, S.pour ? .05 : .02);
  if (S.pour) { tm.pour = (tm.pour || 0) + 1; const leak = S.grate && !S.bolt && g > 0; if (tm.pour > 20) { S.vol = leak ? approach(S.vol, .17, .0024) : Math.min(1, S.vol + 1 / 470); if (leak) spinWheel(); }
    const f = item('fish'); if (tm.pour === 70 && (f.st === 'none' || f.st === 'eaten')) { f.st = 'free'; f.sc = 0; f.x = 131; f.y = 134; f.vx = .5; f.vy = -1; f.dir = 1; Snd.fx('splash', { v: .6 }); }
    if (S.vol >= 1) { S.pour = 0; S.watered = 1; Snd.fx('creak'); say('full'); save(); } else if (leak && tm.pour > 420) { S.pour = 0; Snd.fx('creak'); } }
  else if (S.grate && !S.bolt && S.vol > 0 && g > 0 && S.split < .1) { S.vol = Math.max(0, S.vol - 1 / 430); spinWheel(); if (pl.swim && Math.abs(pl.x - 160) < 60) pl.vx += Math.sign(160 - pl.x) * .02; if (S.vol > .2) { const a = T * .3; puff(160 + cos_(a) * 10 * rnd(1), surfF() + rnd(20), -Math.sin(a), 1.4, P.blue5, 26, 'c'); } if (S.vol <= 0) { S.vol = 0; tm.rugFloat = 0; if (!S.bolts.water) openBolt('water'); save(); } }
  if (S.warm >= 1 && !S.pour && T % 96 === 0 && S.vol < .8) puff(134, 146, 0, 0, P.blue4, 90, 'c', { g: .05 * g }); if (S.vol > .9 && !S.watered) S.watered = 1;
  if (S.door > .9 && surfF() < 240 && surfF() > 213 && T % 2 === 0) puff(187, rnd(208, 213), rnd(-1, -.4), 0, pick([P.blue4, P.blue5, P.blue3]), 46, 'c', { g: .055, w: 2 }); // the flood finds the little door as well
  for (let i = 0; i < BOARDS; i++) boardGlow[i] *= .955; for (let i = 0; i < 5; i++) wireV[i] *= .965; if (fx.rumble > 0) fx.rumble--; if (fx.flip > 0) fx.flip = Math.max(0, fx.flip - .03); if (fx.flash > 0) fx.flash *= .95; if (fx.iris > 0) fx.iris = Math.max(0, fx.iris - .02);
  fx.titleA = clamp((fx.titleA || 0) + (fx.title ? .009 : -.03), 0, 1); for (const k in tm.boltK) if (tm.boltK[k] > 0) tm.boltK[k] = Math.max(0, tm.boltK[k] - .012); for (const k in markT) if (markT[k] > 0) markT[k]--; if (sparkT > 0) sparkT = Math.max(0, sparkT - .02);
  if (S.stove && S.vol < .2 && T % 5 === 0) Snd.crackle(1); if (steamOn() && T % 4 === 0) puff(338 + rnd(-3, 5), 182, rnd(-.12, .18), rnd(-1.4, -.8), pick([P.cream3, P.cream4, P.wall5]), 96, 'c', { g: .002 });
  const cd = item('candle'); if (cd.sc === 1 && cd.lit && cd.st !== 'hand' && night() && S.view === 0 && S.warm >= 1 && Math.abs((cd.st === 'held' ? pl.x : cd.x) - 240) < 120 && !S.signal && S.phase === 'play') { S.sigT = (S.sigT || 0) + 1; if (S.sigT > 100) { S.signal = 1; Snd.fx('signal'); secret('signal'); } }
  if (pl.size === 't' && has('candle', -1) && pl.carry.lit && pl.y > 246 && Math.abs(pl.x - 312) < 26) secret('cave');
  if (pl.size === 't' && pl.y > 247) sayOnce('underT', { soft: 1 }); if (pl.size === 't' && pl.y < 19 && pl.x < 456) sayOnce('voidT', { soft: 1 });
  if (pl.ground && pl.ground[2] === 24 && pl.ground[1] < 90 && pl.size === 't') sayOnce('photos', { soft: 1 }); if (S.warm >= 1 && pl.size === 'b' && Math.abs(pl.x - 131) < 26 && S.vol < .1 && !S.bolts.water && pl.carry && pl.carry.sc === 1) sayOnce('paintDrip', { soft: 1 });
  if (S.lamp && pl.size === 'b' && Math.abs(pl.x - 260) < 12 && S.titled) sayOnce('giantSeen', { soft: 1 });
}
function spinWheel() { tm.wheel += .28; if (T % 3 === 0) puff(36 + rnd(-6, 6), 254 + rnd(-5, 5), rnd(-.8, .8), rnd(-1, .2), pick([P.blue4, P.blue5]), 20, 'c', { g: .06 }); if (T % 14 === 0) Snd.fx('tick', { k: 1, v: .7 }); }
