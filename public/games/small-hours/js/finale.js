'use strict';
/* You never leave the room. The room leaves. */
const fly = { alt: 0, v: 0, bank: 0, hd: 0, flock: 0, t: 0, dawn: 0, lift: 0, fast: 0, stage: 0 };
function startFlight() {
  if (S.phase !== 'play') return; S.phase = 'fly'; pl.mode = 'fly'; pl.vx = 0; Object.assign(fly, { alt: 0, v: 0, bank: 0, hd: 0, flock: 0, t: 0, dawn: 0, lift: 0, fast: S.ended ? 1 : 0, stage: 0 }); if (pl.ride) dismount(); if (cat.st === 'sill') cat.st = 'idle';
  Snd.fx('rumble', { v: 1.2 }); fx.rumble = 120; lampKick(.09); dustfall(90); say('lift'); Snd.pos = 0; birds.on = false;
}
function hourTo(t, k) { let d = ((t - S.hour + 36) % 24) - 12; S.hour = (S.hour + clamp(d, -k, k) + 24) % 24; }
function updFly() {
  const F = fly; F.t++; pl.view = 'back'; pl.viewT = 5; const up = In.u || In.jump || In.act, dir = In.r - In.l;
  F.flock = Math.sin(F.t * .0052) * .9 + Math.sin(F.t * .0113) * .35; F.bank = lerp(F.bank, dir * .55, .035); F.hd = clamp(F.hd + F.bank * .028, -1.6, 1.6); const al = 1 - clamp(Math.abs(F.hd - F.flock) * 1.1, 0, 1); F.al = lerp(F.al || 0, al, .05);
  F.v = approach(F.v, up ? (.020 + .018 * F.al) * (F.fast ? 2.4 : 1) : -.012, .0009); if (F.alt < .2 && !up) F.v = Math.max(0, F.v); F.alt = clamp(F.alt + F.v, F.stage * 0, 100); F.lift = lerp(F.lift, up ? 1 : .45, .06);
  dollY = Math.round(-4 - F.lift * 8 + Math.sin(F.t * .05) * 1.2 * F.lift); dollX = Math.round(F.bank * 9); pl.x = 240 + dollX; pl.y = 242; pl.face = 1;
  if (T % 3 === 0 && F.alt < 12) puff(rnd(208, 274), 60, rnd(-.4, .4), rnd(1, 2.4), '#ffffff', 40, 'e'); lampS.v += -F.bank * .0009 + (up ? 0 : .0002); if (T % 90 === 0 && F.alt < 40) { Snd.fx('rumble', { v: .35 }); dustfall(6); } for (const it of S.items) if (it.st === 'free' && it.sc < 1) it.vx = (it.vx || 0) + F.bank * .03; if (cat.st !== 'sleep' && S.catS === 'b' && Math.abs(F.bank) > .3) { cat.b.x = clamp(Math.round(cat.b.x + F.bank * 1.6), 40, 440); }
  if (F.alt > 28 && F.alt < 78) hourTo(2.2, .06); if (F.alt > 80) hourTo(6.7, .02); F.dawn = clamp((F.alt - 84) / 16, 0, 1);
  const st = [12, 36, 60, 82]; if (F.stage < 4 && F.alt > st[F.stage]) { F.stage++; if (!S.ended) say('fly' + F.stage); if (F.stage === 2) { fx.flash = .25; Snd.fx('secret'); } }
  if (F.alt >= 100) land();
}
function land() {
  S.phase = 'land'; const first = !S.ended; if (first) S.view = 1; else S.view = (S.view + 1) % 4; say(first ? 'land' : 'free2'); S.hour = S.view === 3 ? 2 : 6.7;
  cut(function* () {
    const dy0 = dollY, a0 = fly.alt; for (let i = 0; i < 150; i++) { const t = ease(i / 150); fly.alt = lerp(a0, S.view === 3 ? 90 : 0, t); fly.bank *= .97; dollX = Math.round(fly.bank * 9); pl.x = 240 + dollX; dollY = Math.round(lerp(dy0, -5, t)); fly.dawn = 1; if (S.view !== 3) S.hour = lerp(6.7, 7.6, t); yield 0; }
    dollY = 0; dollX = 0; Snd.fx('thud'); fx.rumble = 60; lampKick(.06); dustfall(50); dust(240, 242, 20); for (let i = 0; i < 40; i++) puff(rnd(208, 274), rnd(60, 134), rnd(-.3, .3), rnd(-.2, .2), P.gold4, 90, 'e', { g: 0 }); pl.squash = 14; yield 70;
    if (first) { say('end1'); for (let i = 0; i < 300; i++) { fly.dawn = 1 - i / 600; yield 0; } S.ended = 1; Snd.fx('secret'); tm.photo = 1; for (let i = 0; i < 26; i++) puff(124, 78, rnd(-1, 1), rnd(-1, 1), P.gold4, 60, 'e', { g: 0 }); say('end2'); yield 420; if (S.signal) { say('endS'); yield 300; } fx.title = 1; for (let i = 0; i < 420; i++) { fly.dawn = .5 - i / 900; yield 0; } fx.title = 0; yield 60; say('free2'); if (Object.keys(S.secrets).length === 12) say('all', { soft: 1 }); else say('count', { soft: 1, text: Object.keys(S.secrets).length + ' OF 12 SMALL THINGS FOUND. ASK ME ABOUT THE REST.' }); }
    else { for (let i = 0; i < 90; i++) { fly.dawn = 1 - i / 90; yield 0; } }
    fly.dawn = 0; S.phase = 'play'; pl.mode = ''; pl.viewT = 0; save();
  });
}
/* the view while travelling: weather, then night, then where she was going */
const VT = mk(vw, vh), gVT = VT.getContext('2d');
function cloudBand(y, h, c, a, sp, sd) { V.g.globalAlpha = a; for (let x = -4; x < vw + 4; x += 3) { const n = Math.sin(x * .13 + sd + T * sp) + Math.sin(x * .31 + sd * 2 + T * sp * .7) * .6; const r = h * (.6 + n * .28); if (r > 1) V.ell(x, y + Math.sin(x * .21 + sd) * 2, 6, r, c); } V.g.globalAlpha = 1; }
function drawFlight(cols, n) {
  const a = fly.alt, landing = S.phase === 'land', g = V.g;
  if (landing) { if (S.view === 1) drawSea(cols, n, a * .4); else if (S.view === 2) drawDesert(cols, n, a * .4); else if (S.view === 3) drawMoonland(); else drawHills(cols, n, a * .4); }
  else if (a < 34) { drawHills(cols, n, a * a * .11); for (let i = 0; i < 26; i++) V.r((i * 37 + T * .3) % vw, (i * 53 + T * (1.5 + fly.v * 60)) % vh, 1, 2 + (fly.v * 90 | 0), '#e8f0fa'); }
  else {
    sky(['#060817', '#0c1238', a > 82 ? mix('#1b2558', '#e88a78', (a - 82) / 18) : '#1b2558']); heavens(1, a * 5); V.g.globalAlpha = .8;
    if (a > 42 && a < 90) { const k = Math.min(1, (a - 42) / 8, (90 - a) / 8); for (let x = 0; x < vw; x++) { const y = 16 + Math.sin(x * .09 + T * .012) * 6 + Math.sin(x * .21 - T * .009) * 3, L = 16 + Math.sin(x * .17 + T * .02) * 6; for (let q = 0; q < L; q++) if (BAYER[(((y + q) | 0) & 3) * 4 + (x & 3)] < (1 - q / L) * 9 * k) V.px(x, y + q, q < L * .4 ? '#7ff0c0' : '#7a86e0'); } } V.g.globalAlpha = 1;
    if (a > 46 && a < 78) { const y = lerp(-34, 118, (a - 46) / 32); V.disc(46, y, 27, '#2c3a78'); V.disc(46, y, 25, '#f4ecd0'); V.disc(40, y - 8, 6, '#dcd2b4'); V.disc(54, y + 6, 8, '#e2d8bc'); V.disc(44, y + 12, 4, '#dcd2b4'); V.disc(56, y - 10, 3, '#dcd2b4'); V.disc(36, y + 4, 2, '#e8dfc4'); }
    if (a > 64) { const k = clamp((a - 64) / 8, 0, 1) * clamp((96 - a) / 8, 0, 1), sx = x => 6 + (x - 36) / 372 * 54, sy = y => 10 + (y - 28) / 116 * 40; g.globalAlpha = k; for (const [p, q] of [[7, 4], [4, 3], [3, 2], [2, 1], [2, 0], [4, 5], [5, 6]]) V.line(sx(STARS[p][0]), sy(STARS[p][1]), sx(STARS[q][0]), sy(STARS[q][1]), '#5f8fc8'); for (const [x, y] of STARS) { V.r(sx(x) - 1, sy(y), 3, 1, '#d4fbff'); V.r(sx(x), sy(y) - 1, 1, 3, '#d4fbff'); } g.globalAlpha = 1; }
    if (a > 84) { const k = (a - 84) / 16; g.globalAlpha = clamp(k * 2, 0, 1); gVT.clearRect(0, 0, vw, vh); gVT.drawImage(V.c, 0, 0); drawSea(cols, n, (1 - k) * 60); g.globalAlpha = 1 - clamp(k * 1.6, 0, 1); g.drawImage(VT, 0, 0); g.globalAlpha = 1; }
    const cy = 70 + (a - 38) * 1.6; if (a < 64) { cloudBand(cy, 9, '#3a4a86', 1, .004, 1); cloudBand(cy + 7, 10, '#5a6cb0', 1, .006, 3); cloudBand(cy + 15, 12, '#8c9cd4', 1, .009, 5); V.r(0, cy + 18, vw, vh, '#a8b6e4'); }
  }
  if (!landing && a > 16 && a < 42) { const k = clamp(1 - Math.abs(a - 30) / 11, 0, 1); for (let i = 0; i < 6; i++) cloudBand(((i * 19 + T * (.5 + fly.v * 40)) % 110) - 16, 13, i & 1 ? '#c4d0e8' : '#e4ecf6', k, .003, i * 2); }
  // the geese show the way
  if (!landing || a > 40) { const fxx = 33 + (fly.flock - fly.hd) * 20, fyy = 40 + Math.sin(T * .02) * 2; for (let i = 0; i < 7; i++) { const s = i === 0 ? 0 : (i & 1 ? 1 : -1) * Math.ceil(i / 2), x = fxx - Math.abs(s) * 4 - 0, y = fyy + s * 4.4; V.img(A.bird.fly[((T + i * 5) >> 3) & 1], x - 3, y - 2); if (fly.al > .7) { g.globalAlpha = .5; V.px(x + 2, y, P.gold4); g.globalAlpha = 1; } } }
  if (S.signal && a > 68 && !landing) otherHouse(6, 46 + Math.sin(T * .017) * 4 + (100 - a) * .3);
  if (Math.abs(fly.bank) > .02) { gVT.clearRect(0, 0, vw, vh); gVT.drawImage(V.c, 0, 0); for (let x = 0; x < vw; x += 2) g.drawImage(VT, x, 0, 2, vh, x, Math.round((x - 33) * fly.bank * .32), 2, vh); }
}
