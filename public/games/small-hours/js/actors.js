'use strict';
/* The cat, the mouse, the birds, the spider, and Nana. */
const cat = {
  b: newBody({ who: 'c', w: 16, h: 14, x: 102, y: 236 }), st: 'sleep', t: 0, anim: 'sleep', f: 0, hgt: 8, face: 1, follow: 0, hop: null, mood: 0, small: { x: 0, y: 0, vx: 0, hop: null, t: 0 },
  get x() { return this.b.x; }, get y() { return this.b.y; },
  reset() { this.b.x = Math.round(cush.x); this.b.y = 236; this.b.vx = this.b.vy = 0; this.st = 'sleep'; this.t = 0; this.hop = null; },
};
const day = () => S.hour > 7.4 && S.hour < 18.4;
function catHop(x, y, next, h = 26) { const b = cat.b; cat.hop = { x0: b.x, y0: b.y, x1: x, y1: y, t: 0, n: Math.max(20, hyp(x - b.x, y - b.y) * .28 | 0), h, next }; if (Math.abs(x - b.x) > 2) cat.face = Math.sign(x - b.x); cat.st = 'air'; }
function catStood() { if (cat.st === 'sleep' && !S.friend) sayOnce('cat', { soft: 1 }); }
function scareCat() { if (cat.st === 'air' || cat.st === 'ridden' || S.catS === 't') return; Snd.fx('meow'); if (S.grav > 0) catHop(clamp(cat.x + (cat.x < 240 ? 60 : -40), 60, 420), 242, 'idle', 30); }
function catAct() {
  const big = pl.size === 'b';
  if (big && has('fish', 0) || (!big && has('fish', 0))) { const f = pl.carry; pl.carry = null; f.st = 'free'; f.x = cat.x + cat.face * 14; f.y = pl.y; f.vy = 0; catEat(); return; }
  if (!big) { if (S.friend) { mount(); } else { say('catStranger'); Snd.fx('meow'); } return; }
  pl.useT = 40; pl.face = Math.sign(cat.x - pl.x) || 1; cat.mood = 120; if (!S.friend) say('cat'); else say('catPet'); for (let i = 0; i < 5; i++) puff(cat.x + rnd(-6, 6), cat.y - 18, rnd(-.2, .2), -.4, P.red4, 50, 'e', { g: 0 });
}
function catEat() { cat.st = 'eat'; cat.t = 0; Snd.fx('eat'); }
function mount() { pl.ride = 1; cat.st = 'ridden'; cat.b.vx = cat.b.vy = 0; Snd.fx('meow'); pl.climb = null; if (pl.carry && pl.carry.sc === 0) putDown(); secret('ride'); }
function dismount() { if (!pl.ride) return; pl.ride = 0; cat.st = 'idle'; cat.t = 0; pl.x = cat.b.x; pl.y = S.grav > 0 ? cat.b.y - 15 : cat.b.y + 15; pl.vy = -S.grav * 1.8; pl.vx = pl.face * .8; pl.air = 1; pl.ground = null; unstick(pl); Snd.fx('jumpT'); }
function rideCat(dir, lk) {
  const b = cat.b, g = S.grav; if (dir) { cat.face = dir; pl.face = dir; } b.vx = approach(b.vx, dir * 2.25, b.ground ? .16 : .1); if (!dir) b.vx *= b.ground ? .84 : .98; const rise = b.vy * g < 0; b.vy = clamp(b.vy + g * .17 * (rise && !In.jump ? 1.9 : 1), -5, 5);
  if (!lk && In.pj > 0 && (b.ground || b.coy > 0)) { In.pj = 0; b.coy = 0; b.vy = -g * 4.85; b.ground = null; Snd.fx('jumpB'); dust(b.x, b.y, 5); cat.stretch = 10; } if (b.drop > 0) b.drop--; if (b.coy > 0) b.coy--; if (!lk && In.d && b.ground && one.c.includes(b.ground) && In.pd > 0) { b.drop = 8; In.pd = 0; b.ground = null; }
  stepX(b, b.vx); stepY(b, b.vy); const was = b.ground; b.ground = b.vy * g < 0 ? null : footing(b); if (b.ground) { if (!was) { Snd.fx('landT'); dust(b.x, b.y, 4); if (g > 0 && b.y === 242 && b.vy > 2.5) stomp(boardAt(b.x), .4); if (b.ground[1] === 124 && S.glass === 'shelf') { cut(function* () { yield 16; Snd.fx('meow'); yield 14; knockGlass(); yield 8; say('catGlass'); }); } } b.vy = 0; b.coy = 6; if (Math.abs(b.vx) > .4 && T % 9 === 0) Snd.fx('stepT'); }
  pl.x = b.x + cat.face * 1; pl.y = b.y - g * 14; pl.vx = b.vx; pl.vy = b.vy; pl.ground = b.ground; if (wet(b.y - g * 6)) { dismount(); }
}
function updCat() {
  const b = cat.b, g = S.grav; cat.t++; if (cat.mood > 0) cat.mood--; if (cat.stretch > 0) cat.stretch--; Snd.on && Snd.setLoop('purr', cat.mood > 0 || (S.friend && cat.st === 'sleep') ? .14 : cat.st === 'ridden' ? .05 : 0);
  if (S.catS === 't') { updKitten(); return; }
  if (cat.follow > 0 && pl.size === 't') { cat.follow--; b.vx = -1.7; cat.face = -1; cat.anim = 'walk'; b.x = Math.max(6, b.x - 2); if (cat.follow === 0 || b.x < 10) { cat.follow = 0; S.catS = 't'; const k = cat.small; k.x = 187; k.y = 214; k.hop = null; k.vx = -.6; Snd.fx('meow', { small: 1 }); secret('kitten'); } return; }
  if (cat.hop) { const h = cat.hop; h.t++; const t = h.t / h.n; b.x = Math.round(lerp(h.x0, h.x1, t)); b.y = Math.round(lerp(h.y0, h.y1, t) - Math.sin(t * Math.PI) * h.h * g - (h.y1 < h.y0 - 30 ? Math.sin(t * Math.PI) * 10 : 0)); cat.anim = 'jump'; if (h.t >= h.n) { b.x = h.x1; b.y = h.y1; b.vy = b.vx = 0; cat.hop = null; cat.st = h.next; cat.t = 0; Snd.fx('landT'); } return; }
  if (cat.st === 'ridden') { cat.anim = !b.ground ? 'jump' : Math.abs(b.vx) > .3 ? 'walk' : 'stand'; return; }
  const phys = () => { b.vy = clamp(b.vy + g * .17, -4.5, 4.5); stepX(b, b.vx); stepY(b, b.vy); b.ground = footing(b); if (b.ground && b.vy * g >= 0) b.vy = 0; };
  const walk = (x, sp = .9) => { const d = x - b.x; if (Math.abs(d) < 4) { b.vx = 0; return true; } b.vx = Math.sign(d) * sp; cat.face = Math.sign(d); cat.anim = 'walk'; return false; };
  const down = () => { if (g > 0 && b.y < 236 && b.ground) { catHop(clamp(b.x + (b.x > 250 ? 40 : -30), 50, 400), 242, 'idle', 12); return true; } return false; };
  if (g < 0) { if (cat.st !== 'ceil') { cat.st = 'ceil'; Snd.fx('meow'); } b.vx = 0; phys(); cat.anim = b.ground ? 'sit' : 'jump'; return; } if (cat.st === 'ceil') cat.st = 'idle';
  if (S.vol > .12 && cat.st !== 'float' && !(cat.st === 'sill')) { cat.st = 'float'; catHop(Math.round(cush.x), Math.round(cush.y) - 6, 'float', 24); return; }
  if (cat.st === 'float') { if (S.vol < .06) { cat.st = 'sleep'; return; } b.x = Math.round(cush.x); b.y = Math.round(cush.y) - 6; b.vx = b.vy = 0; cat.anim = 'sleep'; return; }
  if (cat.st === 'eat') { cat.anim = 'stand'; b.vx = 0; phys(); if (cat.t % 34 === 0) Snd.fx('eat'); if (cat.t > 120) { const f = item('fish'); if (f.st === 'free') { f.st = 'eaten'; for (let i = 0; i < 12; i++) puff(f.x, f.y - 4, rnd(-1, 1), rnd(-1, 0), pick([P.blue4, P.blue3, P.cream3]), 36); } cat.st = 'idle'; cat.mood = 260; if (!S.friend) { S.friend = 1; say('catFish'); Snd.fx('meow'); save(); } } return; }
  const f = item('fish'), fishOut = f.st === 'free' && f.sc >= 0 && !wet(f.y - 3) && S.vol < .1 && f.y < 244 && f.y > 60 && !(f.x > 50 && f.x < 86 && f.y > 124 && f.y < 240);
  if (fishOut && cat.st !== 'toFish') { if (cat.st === 'sill') { catHop(292, 242, 'toFish', 10); Snd.fx('meow'); return; } cat.st = 'toFish'; Snd.fx('meow'); }
  if (cat.st === 'toFish') { if (!fishOut) { cat.st = 'idle'; } else { phys(); if (b.y < 236 && Math.abs(b.y - f.y) > 6 && b.ground && f.y > 236) { catHop(clamp(b.x + 30, 50, 400), 242, 'toFish', 10); return; } if (walk(clamp(f.x + (b.x < f.x ? -14 : 14), 34, 446), 1.7)) { if (Math.abs(f.y - b.y) > 8) catHop(clamp(f.x + (b.x < f.x ? -13 : 13), 34, 446), f.y, 'eat', 16); else catEat(); } return; } }
  if (cat.st === 'sill') { cat.anim = 'sit'; if (!day() || S.friend) { catHop(292, 242, 'idle', 8); } return; }
  if (S.friend) {
    phys(); if (cat.st === 'sleep') cat.st = 'idle'; const far = Math.abs(pl.x - b.x), gap = pl.size === 'b' ? 40 : 26; if (down()) return; const lvl = pl.y > 200;
    if (cat.st === 'idle') { cat.anim = cat.t > 900 && night() ? 'sleep' : far < 70 && pl.size === 't' ? 'sitF' : 'sit'; b.vx = 0; if (far > gap + 34 && lvl) { cat.st = 'follow'; } else if (far > 10) cat.face = Math.sign(pl.x - b.x); }
    else if (cat.st === 'follow') { cat.t = 0; if (walk(pl.x - Math.sign(pl.x - b.x) * gap, far > 110 ? 1.75 : 1.15)) cat.st = 'idle'; } return;
  }
  if (day() && S.warm >= .1 | 0 || day()) { if (cat.st === 'sleep' || cat.st === 'idle') { phys(); cat.st = 'toSill'; } if (cat.st === 'toSill') { phys(); if (b.y < 236 && b.ground && b.y !== 242) { if (down()) return; } if (walk(300, 1.1)) { catHop(262, 140, 'sill', 20); } } return; }
  if (cat.st !== 'sleep') { phys(); if (down()) return; if (walk(Math.round(cush.x) + (b.x > cush.x ? 16 : -16), 1)) catHop(Math.round(cush.x), 236, 'sleep', 6); else if (cat.anim !== 'walk') cat.anim = 'stand'; return; }
  b.x = Math.round(cush.x); b.y = Math.round(cush.y) - 6; cat.anim = 'sleep';
}
function updKitten() {
  const k = cat.small; k.t++; const g = S.grav;
  if (cat.follow > 0 && pl.size === 'b') { cat.follow--; if (cat.follow === 0) { S.catS = 'b'; cat.b.x = 24; cat.b.y = 242; cat.b.vx = 1; cat.face = 1; cat.st = 'follow'; Snd.fx('meow'); dust(24, 242, 5); } return; }
  if (pl.size === 'b') { if (k.t % 60 === 0) cat.follow = 60; return; }
  if (k.hop) { const h = k.hop; h.t++; const t = h.t / h.n; k.x = lerp(h.x0, h.x1, t); k.y = lerp(h.y0, h.y1, t) - Math.sin(t * Math.PI) * 14 * g; if (h.t >= h.n) { k.hop = null; k.y = h.y1; } return; }
  const dx = pl.x - k.x, dy = pl.y - k.y; if (Math.abs(dx) > 13 && Math.abs(dy) < 3) { k.vx = Math.sign(dx) * 1.1; k.x += k.vx; k.face = Math.sign(dx); k.w = 1; } else k.w = 0;
  if (pl.ground && (Math.abs(dy) >= 3 && k.t % 40 === 0)) { k.hop = { x0: k.x, y0: k.y, x1: pl.x - pl.face * 6, y1: pl.y, t: 0, n: 26 }; k.face = Math.sign(dx) || 1; if (Math.random() < .3) Snd.fx('meow', { small: 1 }); }
}
/* ---- mouse ---- */
const mouse = { x: 243, y: 262, face: 1, st: 'idle', t: 0 };
function updMouse() {
  const m = mouse; m.t++; if (S.fed === 1 && m.st === 'idle') { m.st = 'home'; m.x = 432; } const sf = surfF(); m.fl = S.vol > .05; m.dy = m.fl ? 0 : 0;
  if (m.st === 'go') { m.x -= 1.05; m.face = -1; if (m.x < 166) { m.st = 'bolt'; m.t = 0; } } else if (m.st === 'bolt') { if (m.t % 16 === 0) { Snd.fx('nibble'); } if (m.t > 70) { S.bolt = 0; Snd.fx('clunk'); for (let i = 0; i < 8; i++) puff(160, 247, rnd(-1, 1), rnd(0, 1), P.iron5, 30); m.st = 'back'; save(); } } else if (m.st === 'back') { m.x += 1.25; m.face = 1; if (m.x >= 432) m.st = 'home'; }
  if (S.fed && S.fed < 1 && m.st === 'idle') { S.fed = 1; m.st = 'go'; }
}
/* ---- birds: the tune, written on the wires ---- */
const birds = { on: false, n: Array.from({ length: 7 }, (_, i) => ({ x: [215, 223, 231, 250, 257, 264, 271][i], w: TUNE[i] - 3, px: 0, py: 0, st: 'off', t: 0, lit: 0 })), idx: 0, t: 0, done: 0, loop: 0 };
const wireY = w => 90 - w * 6;
function updBirds() {
  const ok = S.view === 0 && day() && S.warm >= 1 && S.phase === 'play' && cat.st !== 'sill' && cat.st !== 'toSill' && surfF() > 138; birds.t++;
  if (S.view === 0 && day() && S.warm >= 1 && cat.st === 'sill') { if (birds.t % 60 === 0) sayOnce('catSill', { soft: 1 }); }
  if (ok && !birds.on) { birds.on = true; birds.idx = 0; birds.done = 0; birds.n.forEach((b, i) => { b.st = 'in'; b.t = -i * 16; b.px = 290; b.py = 60 + rnd(20); b.lit = 0; }); }
  if (!ok && birds.on) { birds.on = false; Snd.fx('flutter'); birds.n.forEach(b => { if (b.st !== 'off') { b.st = 'out'; b.t = 0; } }); }
  for (const [i, b] of birds.n.entries()) { const tx = b.x, ty = wireY(b.w) - 5; b.t++; if (b.st === 'in') { if (b.t > 0) { b.px = lerp(b.px, tx, .06); b.py = lerp(b.py, ty, .07) + Math.sin(b.t * .4) * .4; if (hyp(b.px - tx, b.py - ty) < 1) { b.st = 'sit'; b.px = tx; b.py = ty; wireV[b.w] = .5; if (i === 6) sayOnce('birds', { soft: 1 }); } } } else if (b.st === 'out') { b.px += 1.2 + i * .1; b.py -= .8; if (b.px > 290) b.st = 'off'; } else if (b.st === 'sing') { if (b.t > 40) b.st = 'sit'; } if (b.st === 'loop') { const a = b.t * .07 - i * .5; b.px = lerp(b.px, 242 + Math.cos(a) * 24, .1); b.py = lerp(b.py, 78 + Math.sin(a * 1.3) * 12, .1); if (b.t > 260) { b.st = 'in'; b.t = 0; } } }
}
const recent = [];
function onStomp(k) {
  recent.push(k); if (recent.length > 7) recent.shift();
  if (birds.on && k >= 3 && k <= 7 && !birds.done && birds.n.every(b => b.st === 'sit' || b.st === 'sing')) {
    if (TUNE[birds.idx] === k) { sing(birds.idx++); } else { if (birds.idx > 0) { Snd.fx('flutter'); birds.n.forEach(b => { b.lit = 0; }); birds.idx = 0; } if (TUNE[0] === k) sing(birds.idx++); }
    if (birds.idx === 7) { birds.done = 1; cut(function* () { yield 50; for (let i = 0; i < 7; i++) { sing(i); yield 22; } yield 20; Snd.fx('flutter'); birds.n.forEach(b => { b.st = 'loop'; b.t = 0; b.lit = 1; }); S.tune = 1; say('birdsDone'); save(); yield 300; birds.done = 0; birds.idx = 0; birds.n.forEach(b => b.lit = 0); }, false); }
  }
  if (ghost.on && ghost.st === 'wait' && T - ghost.born > 60) { ghost.in.push(k); boardGlow[k] = 1; ghost.t = Math.max(0, ghost.t - 200); const g = ghost.in.slice(-3), want = [6, 3, 4]; if (g.length === 3 && g.every((v, i) => v === want[i])) ghostDuet(); else if (ghost.in.length >= 3 && ghost.in[ghost.in.length - 1] !== 6 && ghost.in[ghost.in.length - 2] !== 6) { ghost.in.length = 0; ghost.st = 'shake'; ghost.t = 0; sayOnce('ghostNo'); } }
}
function sing(i) { const b = birds.n[i]; b.st = 'sing'; b.t = 0; b.lit = 1; wireV[b.w] = 1; Snd.chirp(TUNE[i]); for (let j = 0; j < 4; j++) puff(b.px + rnd(-2, 2), b.py - 2, rnd(-.2, .2), rnd(-.4, -.1), P.gold4, 26, 'e', { g: 0 }); }
/* ---- Nana, at three ---- */
const ghost = { on: false, a: 0, x: 200, y: 0, st: '', t: 0, i: 0, in: [], face: 1, born: 0 };
const boardX = k => 40 + k * 40;
function updGhost() {
  const should = S.wound && near3() && pl.mode !== 'clock' && S.grav > 0 && S.vol < .05 && !S.danced && S.phase === 'play', G = ghost; if (should && !G.on) { G.on = true; G.st = 'rise'; G.t = 0; G.x = 160; G.y = 0; G.in = []; G.born = T; Snd.fx('ghost'); if (!S.ghostMet) { S.ghostMet = 1; say('ghost'); } }
  if (!should && G.on && G.st !== 'duet' && G.st !== 'bye') G.on = false; G.a = approach(G.a, G.on ? 1 : 0, .014); if (!G.on) return; G.t++;
  const hopTo = (k, n, h) => { const t = Math.min(1, G.t / n); if (G.t === 1) { G.x0 = G.x; if (Math.abs(boardX(k) - G.x) > 3) G.face = Math.sign(boardX(k) - G.x); } G.x = lerp(G.x0, boardX(k), ease(t)); G.y = -Math.sin(t * Math.PI) * h; if (G.t === n) { G.y = 0; boardGlow[k] = 1; Snd.board(k, .75); if (k >= 3 && k <= 7) wireV[k - 3] = .8; for (let i = 0; i < 12; i++) puff(boardX(k) + rnd(-16, 16), 240, rnd(-.5, .5), rnd(-1, -.2), pick(['#a8dfd8', '#d4f5e8']), 44, 'e', { g: 0 }); return true; } return false; };
  if (G.st === 'rise') { if (G.t > 110) { G.st = 'dance'; G.t = 0; G.i = 0; } }
  else if (G.st === 'dance') { if (hopTo(TUNE[G.i], 34, 22)) { G.i++; G.t = 0; if (G.i === 4) { G.st = 'toward'; G.t = 0; } } }
  else if (G.st === 'toward') { if (G.t > 40) { G.st = 'wait'; G.t = 0; G.in = []; G.face = Math.sign(pl.x - G.x) || 1; sayOnce('ghostWait'); } }
  else if (G.st === 'wait') { G.y = Math.sin(G.t * .05) * 1.2 - 1; if (Math.abs(pl.x - G.x) > 6) G.face = Math.sign(pl.x - G.x); if (G.t > 760) { G.st = 'dance'; G.t = 0; G.i = 0; } }
  else if (G.st === 'shake') { G.x += Math.sin(G.t * .5) * .5; if (G.t > 60) { G.st = 'dance'; G.t = 0; G.i = 0; } }
  else if (G.st === 'duet') { const seq = TUNE; if (G.i < 7) { if (hopTo(seq[G.i], 27, 24)) { G.i++; G.t = 0; } } else if (G.t > 40) { G.st = 'bye'; G.t = 0; Snd.fx('ghost'); say('dance'); } }
  else if (G.st === 'bye') { G.y = -G.t * .16; if (G.t % 3 === 0) puff(G.x + rnd(-10, 10), 236 + G.y - rnd(40), rnd(-.2, .2), rnd(-.7, -.2), pick(['#a8dfd8', '#f6fff6', P.gold4]), 70, 'e', { g: 0 }); G.a = 1 - G.t / 190; if (G.t > 185) { G.on = false; G.a = 0; S.danced = 1; openBolt('time'); } }
}
function ghostDuet() { ghost.st = 'duet'; ghost.t = 0; ghost.i = 0; S.danced = 0; Snd.fx('secret'); cut(function* () { while (ghost.st === 'duet') { if (pl.ground && pl.size === 'b' && ghost.t === 4) { pl.vy = -2.2; pl.ground = null; pl.air = 1; } yield 0; } }, false); }
const spider = { f: 0 };
