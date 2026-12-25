'use strict';
/* Everyone who lives here, and everything that can be carried. */
const HM = { h: P.hair1, H: P.hair2, d: P.hair0, s: P.skin2, S: P.skin1, e: '#1b1020', b: '#e8957c', w: '#fff8ec', r: P.red2, R: P.red1, L: P.red3 };
const HEAD = {
  side: ['....hhhhhh....', '..hhHHHhhhhh..', '.hhHHHhhhhhhh.', '.hHHhhhhhhhhh.', 'hhHhhhhhhhhhhh', 'dhhhhhhhhshhsh', 'dhhhhhhssssssh', 'dhhhhhssesssse', 'ddhhhSssesssse', '.dhhhssbssssss', '.ddhhsssssssS.', '..dd.SssssSS..', '.......SSS....'],
  front: ['....hhhhhh....', '..hhHHhhhhhh..', '.hhHHHhhhhhhh.', '.hHHhhhhhhhhh.', 'hhHhhhhhhhhhhh', 'dhhhhshhhshhhd', 'dhhssssssssshd', 'dhssessssesshd', 'dhssessssesshd', '.dsbssssssbsd.', '.ddssssssssdd.', '..ddSssssSdd..', '.....SSSS.....'],
  back: ['....hhhhhh....', '..hhHHhhhhhh..', '.hhHHHHhhhhhh.', '.hHHHhhhhhhhh.', 'hhHHhhhhhhhhhh', 'dhHhhhhhhhhhhd', 'dhhhhhhhhhhhhd', 'dhhhhdhhhdhhhd', 'ddhhhdhhhdhhhd', '.dhhddhhhddhd.', '.dddhddhddhdd.', '..dd.ddddd.d..', '.....SSSS.....'],
};
const blinkRows = rows => rows.map((r, i) => i === 7 ? r.replace(/e/g, 's') : i === 8 ? r.replace(/e/g, 'd') : r);
const wideRows = rows => rows;

const GOG = { on: false };
/* Two-joint limb on the pixel grid */
function limb(p, x0, y0, x1, y1, L, bend, c, t) { const dx = x1 - x0, dy = y1 - y0, d = Math.min(hyp(dx, dy), L * 2 - .01) || .01, h = Math.sqrt(Math.max(0, L * L - d * d / 4)); const mx = (x0 + x1) / 2 - dy / d * h * bend, my = (y0 + y1) / 2 + dx / d * h * bend; p.line(x0, y0, mx, my, c, t); p.line(mx, my, x1, y1, c, t); }
/* The hero: 40px tall, drawn from a pose. origin = feet centre at (30,58) in 60x64 */
function hero(o) {
  const p = new Pen(60, 64), ox = 30, oy = 58, b = o.bob || 0, ln = o.lean || 0, v = o.view || 'side';
  const hipY = oy - 13 + b, shY = oy - 25 + b, shX = ox + ln;
  const leg = (f, c, c2) => { const fx = ox + f[0], fy = oy + f[1]; limb(p, ox + (f[2] || 0), hipY, fx, fy - 3, 5.5, v === 'side' ? -1 : (f[2] < 0 ? .4 : -.4), c, 4); p.r(fx - 2, fy - 3, v === 'side' ? 6 : 5, 3, c2[0]); p.r(fx - 2, fy - 3, v === 'side' ? 5 : 5, 1, c2[1]); p.r(fx - 2, fy - 1, v === 'side' ? 6 : 5, 1, c2[2]); };
  const arm = (a, side, c, hc) => { const sx = shX + (v === 'side' ? side * 1 : side * 5), sy = shY + 2; limb(p, sx, sy, sx + a[0], sy + a[1], 5.6, v === 'side' ? 1 : side * (a[1] < 0 ? 1 : -1) * .7, c, 4); p.r(sx + a[0] - 1, sy + a[1] - 1, 3, 3, hc); p.px(sx + a[0] - 1, sy + a[1] - 1, P.skin3); };
  const slip = [P.vio2, P.vio3, P.vio0];
  const la = o.la || [-1, 9], ra = o.ra || [1, 9];
  if (v === 'side') { if (!o.armsFront) arm(la, -1, P.must0, P.skin1); }
  const lf = o.lf || [-2, 0], rf = o.rf || [2, 0];
  if (v === 'side') { leg(lf, P.navy0, [P.vio1, P.vio2, P.vio0]); leg(rf, P.navy1, slip); } else { leg([lf[0], lf[1], -2.5], P.navy1, slip); leg([rf[0], rf[1], 2.5], P.navy1, slip); }
  if (v !== 'side' && o.armsBack) { arm(la, -1, P.must0, P.skin1); arm(ra, 1, P.must0, P.skin1); }
  // jumper
  for (let y = 0; y < 15; y++) { const w = [6, 8, 9, 9, 9, 9, 9, 10, 10, 10, 10, 11, 11, 11, 10][y], dx = ln * (1 - y / 15); const x0 = Math.round(ox + dx - w / 2), Y = shY - 1 + y; p.r(x0, Y, w, 1, y > 11 ? P.must1 : P.must2); if (y < 12) { p.r(x0, Y, 2, 1, P.must1); if (y % 3 === 1) p.dith(x0 + 2, Y, w - 3, 1, P.must1, 6); if (y % 3 === 2) p.px(x0 + w - 3, Y, P.must3); } else p.dith(x0, Y, w, 1, P.must0, 7); }
  // head
  const hx = Math.round(ox + ln * 1.3 - 7 + (o.hx || 0)), hy = Math.round(shY - 15 + (o.hy || 0)); let rows = HEAD[v]; if (o.blink) rows = blinkRows(rows); p.spr(rows, HM, hx, hy);
  if (GOG.on) { p.r(hx + 1, hy + 4, 12, 2, P.wood2); if (v !== 'back') for (const gx of v === 'side' ? [7, 11] : [3, 8]) { p.r(hx + gx - 1, hy + 2, 4, 4, P.gold2); p.r(hx + gx, hy + 3, 2, 2, P.blue4); p.px(hx + gx, hy + 3, '#ffffff'); p.r(hx + gx - 1, hy + 2, 4, 1, P.gold4); } }
  // scarf
  p.r(hx + 3, hy + 12, 9, 3, P.red2); p.r(hx + 3, hy + 12, 9, 1, P.red3); p.r(hx + 4, hy + 14, 8, 1, P.red1); p.r(hx + 2, hy + 13, 1, 1, P.red1);
  if (v === 'side') { if (o.armsFront) arm(la, -1, P.must1, P.skin1); arm(ra, 1, P.must1, P.skin2); const sx = shX + 1; p.r(sx - 1, shY + 1, 3, 1, P.must3); }
  else if (!o.armsBack) { arm(la, -1, P.must1, P.skin2); arm(ra, 1, P.must1, P.skin2); }
  return p.c;
}
function heroFrames() {
  const F = {}, W8 = (extra) => { const a = []; for (let i = 0; i < 8; i++) { const ph = i / 8, ft = q => { q = (q + 1) % 1; return q < .5 ? [6 - q * 24, 0] : [-6 + (q - .5) * 24, -Math.sin((q - .5) * 2 * Math.PI) * 4.4]; }; const s = Math.sin(ph * TAU); a.push(hero({ bob: [0, -1, -1, 0, 0, -1, -1, 0][i], lean: 1, lf: ft(ph + .5), rf: ft(ph), la: [s * 6, 8], ra: [-s * 6, 8], ...extra(i, s) })); } return a; };
  F.idle = [0, 0, 1, 1].map((b) => hero({ bob: b * .99 })); F.blink = [hero({ blink: 1 })];
  F.walk = W8(() => ({}));
  F.jump = [hero({ bob: -1, lean: 1, lf: [-4, -1], rf: [3, -5], la: [-5, -3], ra: [6, -4] })]; F.fall = [hero({ bob: 0, lf: [-4, -3], rf: [4, -1], la: [-7, -4], ra: [7, -5] })]; F.land = [hero({ bob: 4, lean: 1, lf: [-4, 0], rf: [4, 0], la: [-6, 6], ra: [6, 6] })];
  F.use = [hero({ lean: 1, ra: [9, -1] })]; F.reach = [hero({ bob: -1, ra: [4, -11], hy: 0 })]; F.hang = [hero({ view: 'back', la: [1, -11], ra: [-1, -11], lf: [-3, 1], rf: [3, 2] })];
  F.carry = [0, 0, 1, 1].map(b => hero({ bob: b, la: [8, 2], ra: [7, 3], armsFront: 1 })); F.carryWalk = W8(() => ({ la: [8, 2], ra: [7, 3], armsFront: 1 }));
  F.over = [0, 0, 1, 1].map(b => hero({ bob: b, la: [-1, -11], ra: [3, -11], armsFront: 0 })); F.overWalk = W8(() => ({ la: [-1, -11], ra: [3, -11] }));
  F.swim = [0, 1, 2, 3].map(i => { const s = Math.sin(i / 4 * TAU), c = Math.cos(i / 4 * TAU); return hero({ lean: 2, bob: -1 + s * .9, lf: [-6 - c * 2, -2 + c * 2], rf: [-4 + c * 2, -1 - c * 2], la: [6 + s * 3, 3 - c * 4], ra: [8 - s * 3, 1 + c * 4] }); });
  F.back = [hero({ view: 'back' })]; F.backReach = [hero({ view: 'back', la: [1, -10], ra: [1, 8] })]; F.front = [hero({ view: 'front' }), hero({ view: 'front', blink: 1 })]; F.frontReach = [hero({ view: 'front', ra: [1, -3], la: [-1, 8] })];
  F.wave = [hero({ view: 'front', ra: [5, -10] }), hero({ view: 'front', ra: [7, -8] })]; F.lift = [hero({ view: 'back', la: [-3, -10], ra: [3, -10], armsBack: 0 }), hero({ view: 'back', bob: 1, la: [-3, -10], ra: [3, -10] })];
  F.sleep = (() => { const p = new Pen(60, 64); p.g.save(); p.g.translate(10, 58); p.g.rotate(-Math.PI / 2); p.spr(blinkRows(HEAD.side), HM, 0, 0); p.g.restore(); return [p.c]; })();
  F.sit = [hero({ bob: 6, lf: [6, 0], rf: [8, 0], la: [2, 8], ra: [3, 8] })];
  return F;
}
/* the small self: 9px tall. origin feet centre at (7,14) in 14x16 */
const TM = { h: P.hair1, H: P.hair2, s: P.skin2, e: '#1b1020', r: P.red3, R: P.red2, y: P.must2, Y: P.must1, n: P.navy1, N: P.navy0, o: P.vio3 };
function tiny(rows) { const p = new Pen(14, 16); p.spr(rows, TM, 7 - (rows[0].length >> 1), 14 - rows.length); return p.c; }
function tinyFrames() {
  const top = ['..hhh..', '.hHhhh.', '.hhhsh.', '.hhses.'];
  return {
    idle: [tiny([...top, '..rrr..', '..yyy..', '.YyyyY.', '..n.n..', '..o.o..']), tiny(['.......', ...top, '..rrr..', '.YyyyY.', '..n.n..', '..o.o..'])],
    walk: [tiny([...top, '..rrr..', '.YyyyY.', '..yyy..', '.n..n..', 'o....o.']), tiny([...top, '..rrr..', '..yyY..', '..yyy..', '..nn...', '..o.o..']), tiny([...top, '..rrr..', '.YyyyY.', '..yyy..', '..n.n..', '.o...o.']), tiny([...top, '..rrr..', '..Yyy..', '..yyy..', '...nn..', '..oo...'])],
    jump: [tiny([...top, 'Y.rrrY.', '.yyyy..', '..yyy..', '.n.nn..', 'o...o..'])], fall: [tiny([...top.map((r, i) => r), 'YyrrryY', '..yyy..', '..yyy..', '.n...n.', '.o...o.'])],
    climb: [tiny(['..hhh.Y', '.hHhhhY', '.hhhhhy', '.hhhhh.', '..rrr..', 'Yyyyy..', '..yyy..', '..n.n..', '..o....', '....o..']), tiny(['Y.hhh..', 'YhHhhh.', 'yhhhhh.', '.hhhhh.', '..rrr..', '..yyyyY', '..yyy..', '..n.n..', '....o..', '..o....'])],
    carry: [tiny(['y.....y', 'Y.hhh.Y', 'YhHhhhY', '.hhhsh.', '.hhses.', '..rrr..', '..yyy..', '..yyy..', '..n.n..', '..o.o..'])],
    carryWalk: [tiny(['y.....y', 'Y.hhh.Y', 'YhHhhhY', '.hhhsh.', '.hhses.', '..rrr..', '..yyy..', '..yyy..', '.n..n..', 'o....o.']), tiny(['y.....y', 'Y.hhh.Y', 'YhHhhhY', '.hhhsh.', '.hhses.', '..rrr..', '..yyy..', '..yyy..', '..nn...', '..oo...'])],
    glide: [tiny(['Y.hhh.Y', 'yhHhhhy', '.hhhsh.', '.hhses.', '..rrr..', '..yyy..', '..yyy..', '..n.n..', '.o.o...'])],
    swim: [tiny(['..hhh..', '.hHhhh.', '.hhses.', '..rrryY', '.yyyy..', '.yyy...', 'nn.....', 'o.n....', '...o...']), tiny(['..hhh..', '.hHhhh.', '.hhses.', 'Y.rrr..', '.yyyyY.', '.yyy...', '.nn....', '.o.n...', '..o....'])],
    ride: [tiny(['..hhh..', '.hHhhh.', '.hhhsh.', '.hhses.', '..rrr..', '..yyyY.', '..yyy..', '..nnn..'])],
  };
}
/* ---- the cat ---- origin (24,34) in 50x40 */
const CATR = ['#2b2838', '#504e64', '#6c6b82', '#8c8ba0', '#b2b0bf', '#d3d1da'];
function catHead(p, x, y, o) { // 13x11 face; x,y centre
  const m = { k: CATR[0], g: CATR[2], G: CATR[3], l: CATR[4], w: '#f4f1ee', p: '#d98a8a', e: o.shut ? CATR[1] : P.gold3, E: o.shut ? CATR[1] : '#1a1018', d: CATR[1] };
  const rows = o.front ? ['.kk.......kk.', 'kpgk.....kgpk', 'kpGgkkkkkgGpk', 'kGGdGGdGGdGGk', 'kGGGGGdGGGGGk', 'kGeEeGGGeEeGk', 'kGeEeGGGeEeGk', 'kGGGGwpwGGGGk', '.kGGwwwwwGGk.', '..kkwwwwwkk..', '....kkkkk....'] : ['..kk....kk...', '.kgpk..kgpk..', '.kGgkkkkgGk..', 'kGGGdGGdGGGk.', 'kGGGGGGGGGGk.', 'kGGGGeEGGGeE.', 'kGGGGeEGGGeEk', 'kGGGGGGGwwpwk', '.kGGGGGwwwwk.', '..kkGGGwwwk..', '....kkkkkk...'];
  if (o.shut) { const i = 5; rows[i] = rows[i].replace(/[eE]/g, 'G'); rows[i + 1] = rows[i + 1].replace(/[eE]/g, 'k'); }
  p.spr(rows, m, x - 6, y - 5, o.flip);
}
function catPose(o) {
  const p = new Pen(50, 40), X = 24, Y = 34, b = o.bob || 0, parts = [];
  const add = (x0, y0, r0, x1, y1, r1) => parts.push([X + x0, Y + y0 + 0, r0, X + (x1 ?? x0), Y + (y1 ?? y0), r1 ?? r0]);
  if (o.kind === 'walk') { const [a, c, d, e] = o.legs; add(-9, -11 + b, 4.6, 6, -11.5 + b, 4.4); for (const [hx, f] of [[-9, a], [-8, c], [6, d], [7, e]]) add(hx, -8 + b, 2, hx + f[0], -1.6 + f[1], 1.5); add(-13, -12 + b, 1.9, -17 + o.tail * .6, -18 + b, 1.5); add(-17 + o.tail * .6, -18 + b, 1.5, -16 + o.tail * 1.8, -24 + b, 1.3); }
  if (o.kind === 'sit') { add(-3, -5, 5.6, 1, -10, 4.4); add(1, -10, 4.2, 3, -14, 3.4); add(4, -9, 2, 5, -1.6, 1.6); add(1, -8, 2, 2, -1.6, 1.6); add(-6, -2, 1.8, -12, -2, 1.6); add(-12, -2, 1.6, -14 - o.tail, -6 - o.tail, 1.3); }
  if (o.kind === 'loaf') { add(-7, -5 + b, 5, 5, -5 + b, 4.6); add(-11, -2.5, 2.2, 0, -1.8, 1.7); }
  if (o.kind === 'jump') { add(-8, -10, 4.4, 7, -13, 4.2); add(-9, -8, 2, -15, -3, 1.5); add(-8, -8, 2, -12, -2, 1.5); add(7, -11, 2, 14, -9, 1.5); add(6, -11, 2, 12, -7, 1.5); add(-12, -11, 1.8, -18, -15, 1.4); add(-18, -15, 1.4, -21, -20, 1.2); }
  p.img(blobs(50, 40, parts, CATR, { k: 2.2, rad: 5, tex: (x, y) => ((x * 3 + (y >> 1)) % 11 < 2 ? -.18 : 0) }), 0, 0);
  if (o.kind === 'walk') { catHead(p, X + 13, Y - 17 + b + (o.nod || 0), {}); p.r(X + 6, Y - 9 + b, 4, 2, CATR[4]); }
  if (o.kind === 'sit') { p.r(X + 3, Y - 11, 3, 5, '#eceaf0'); p.px(X + 4, Y - 6, '#eceaf0'); catHead(p, X + 5, Y - 18 + b, { front: o.front, shut: o.shut }); p.r(X + 1, Y - 2, 3, 1, '#f4f1ee'); p.r(X + 4, Y - 2, 3, 1, '#f4f1ee'); }
  if (o.kind === 'loaf') { catHead(p, X + 9, Y - 6 + b * .5, { shut: 1 }); p.px(X + 4, Y - 1, '#f4f1ee'); }
  if (o.kind === 'jump') catHead(p, X + 14, Y - 18, {});
  return p.c;
}
function catFrames() {
  const W6 = []; for (let i = 0; i < 6; i++) { const f = q => { q = ((q % 1) + 1) % 1; return q < .55 ? [4 - q / .55 * 8, 0] : [-4 + (q - .55) / .45 * 8, -2.6 * Math.sin((q - .55) / .45 * Math.PI)]; }; const t = i / 6; W6.push(catPose({ kind: 'walk', legs: [f(t), f(t + .5), f(t + .25), f(t + .75)], bob: i % 3 === 1 ? -1 : 0, tail: Math.sin(t * TAU) })); }
  const still = [[0, 0], [0, 0], [0, 0], [0, 0]];
  return { walk: W6, stand: [catPose({ kind: 'walk', legs: still, tail: 0 }), catPose({ kind: 'walk', legs: still, tail: 1.2, nod: 1 })], sit: [catPose({ kind: 'sit', tail: 0 }), catPose({ kind: 'sit', tail: 1.5 })], sitF: [catPose({ kind: 'sit', tail: 0, front: 1 }), catPose({ kind: 'sit', tail: 1.5, front: 1 })], blink: [catPose({ kind: 'sit', tail: 0, front: 1, shut: 1 })], sleep: [catPose({ kind: 'loaf', bob: 0 }), catPose({ kind: 'loaf', bob: .99 })], jump: [catPose({ kind: 'jump' })] };
}
function kittenFrames() { const m = { g: CATR[3], G: CATR[4], d: CATR[1], e: P.gold3 }; const k = r => { const p = new Pen(12, 10); p.spr(r, m, 1, 10 - r.length); return p.c; }; return { walk: [k(['d.....g.g', 'd....gggg', '.ggggggeg', '.gGgggGg.', '.g.g.g.g.']), k(['.d....g.g', 'd....gggg', '.ggggggeg', '.gGgggGg.', '..g.gg...'])], sit: [k(['...g.g', '...ggg', '...geg', '..ggG.', '.gggG.', 'd.g.g.'])] }; }
/* ---- small folk ---- */
function mouseFrames() { const m = { g: '#8f7a74', G: '#b8a094', p: '#e0a090', e: '#150d14', t: '#c98a80', w: '#f0e4d4' }; const k = r => { const p = new Pen(16, 11); p.spr(r, m, 1, 11 - r.length); return p.c; };
  return { idle: [k(['........pp...', '.......pggp..', '....ggggggg..', '..gggggggegg.', 't.gGGgggggggp', '.tgGGGgGGgg..', '...pp...pp...']), k(['........pp...', '....ggggpgg..', '..ggggggggg..', '..gggggggegg.', 't.gGGgggggggp', '.tgGGGgGGgg..', '...pp...pp...'])], nibble: [k(['......pp.....', '.....pggp....', '....ggggg....', '....ggegpw...', '...gggGwww...', 't.ggGGGpw....', '.tggGGGg.....', '...ppp.......']), k(['......pp.....', '.....pggp....', '....ggggg....', '....ggeg.w...', '...gggGpww...', 't.ggGGGpw....', '.tggGGGg.....', '...ppp.......'])] }; }
function spiderFrames() { const k = (a) => { const p = new Pen(17, 13), c = P.vio0, X = 8; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const kx = X + s * (4 + (i % 2)), ky = 3 + i * 1.5 - (a && i % 2 ? 1 : 0); p.line(X, 6, kx, ky, c); p.line(kx, ky, kx + s * 2, 8 + i * 1.1, c); } p.disc(X, 6, 3.3, P.vio1); p.disc(X - .5, 5.5, 2.3, P.vio2); p.px(X - 1, 4, P.vio4); p.r(X - 2, 6, 1, 2, '#fff6d8'); p.r(X + 1, 6, 1, 2, '#fff6d8'); p.px(X - 2, 7, P.ink); p.px(X + 1, 7, P.ink); p.r(X - 1, 2, 3, 1, P.red3); p.px(X, 1, P.red4); return p.c; }; return [k(0), k(1)]; }
function birdFrames() { const m = { k: '#241c30', K: '#43384f', y: P.gold2, w: '#f0e4d4', r: P.red3 }, s = r => { const p = new Pen(8, 7); p.spr(r, m, 0, 0); return p.c; }; return { sit: [s(['..kk...', '.kkwky.', '.kkkk..', 'kKkrr..', 'kKkrr..', '..kk...'])], sing: [s(['..kkky.', '.kkwk..', '.kkkky.', 'kKkrr..', 'kKkrr..', '..kk...'])], fly: [s(['k....k.', '.kkkkwy', '..krr..']), s(['.......', '.kkkkwy', 'k.krrk.'])] }; }
function fishN() { const p = new Pen(16, 9); p.spr(['......bbb.....', 'b...bbBBBb....', 'bb.bBBcccBbb..', '.bbBcccccwkb..', '.bbBcccccwwbb.', 'bb.bBccccccb..', 'b...bbcccb....', '......bb......'], { b: '#2f6f9a', B: '#4fa3bd', c: '#9ad6cf', w: '#fff6dc', k: '#1b1020' }, 0, 0); return p.c; }
function buildItems() {
  const I = {};
  const three = (s, n, l) => [s, n, l];
  const mini = (w, h, f) => { const p = new Pen(w, h); f(p); return p.c; };
  // candle ------------------------------------------------------------------
  const candN = mini(7, 12, p => { p.r(2, 2, 3, 8, P.cream3); p.r(2, 2, 1, 8, P.cream4); p.r(4, 3, 1, 7, P.cream1); p.px(1, 4, P.cream3); p.px(1, 5, P.cream2); p.px(3, 1, P.ink3); p.r(0, 10, 7, 1, P.gold2); p.r(1, 11, 5, 1, P.gold1); p.px(0, 10, P.gold4); });
  const candL = mini(30, 52, p => { p.r(7, 6, 15, 40, P.cream3); p.r(7, 6, 3, 40, P.cream4); p.r(18, 7, 4, 39, P.cream2); p.dith(15, 7, 4, 39, P.cream2, 7); p.ell(14, 6, 7, 2, P.cream4); p.ell(14, 6, 4, 1, P.cream2); for (const [x, y, h] of [[6, 9, 12], [10, 8, 20], [21, 8, 15], [17, 9, 7]]) { p.r(x, y, 3, h, P.cream4); p.r(x + 2, y, 1, h, P.cream2); p.r(x, y + h, 3, 1, P.cream3); p.px(x + 1, y + h + 1, P.cream3); } p.r(14, 1, 2, 6, P.ink3); p.r(0, 45, 29, 3, P.gold2); p.r(0, 45, 29, 1, P.gold4); p.r(3, 48, 23, 3, P.gold1); p.r(3, 48, 23, 1, P.gold3); p.r(1, 47, 27, 1, P.gold0); });
  I.candle = three(mini(1, 3, p => { p.r(0, 0, 1, 3, P.cream3); }), candN, candL);
  // biscuit -----------------------------------------------------------------
  const bisc = (w, h, big) => mini(w, h, p => { const c = ['#8f5a2c', '#c58a46', '#e6b469', '#f7d694']; p.r(1, 0, w - 2, h, c[1]); p.r(0, 1, w, h - 2, c[1]); if (big) { for (let x = 1; x < w - 2; x += 4) { p.r(x, 0, 2, 1, c[3]); p.r(x + 2, 0, 2, 1, 'rgba(0,0,0,.2)'); p.r(x, h - 1, 3, 1, c[0]); } p.r(2, 1, w - 4, h - 3, c[2]); p.r(2, 1, w - 4, 2, c[3]); p.dith(2, 3, w - 4, h - 5, c[1], 4); p.r(1, h - 3, w - 2, 2, c[0]); for (let y = 6; y < h - 4; y += 5) for (let x = 5; x < w - 4; x += 6) { p.r(x, y, 2, 2, c[0]); p.px(x, y + 2, c[3]); } p.bevel(0, 1, w, h - 2, c[3], c[0]); } else { p.r(1, 0, w - 2, 1, c[3]); p.r(1, h - 1, w - 2, 1, c[0]); for (let x = 2; x < w - 1; x += 2) p.px(x, 2, c[0]); } });
  I.biscuit = three(mini(2, 1, p => p.r(0, 0, 2, 1, '#e6b469')), bisc(8, 5), bisc(38, 23, 1));
  // match ---------------------------------------------------------------------
  I.match = three(mini(3, 1, p => { p.r(0, 0, 2, 1, P.cream2); p.px(2, 0, P.red3); }), mini(12, 2, p => { p.r(0, 0, 10, 1, P.cream3); p.r(0, 1, 10, 1, P.cream1); p.r(9, 0, 3, 2, P.red3); p.px(9, 0, P.red4); }), mini(58, 11, p => { p.wood(0, 2, 48, 8, [P.cream1, P.cream2, P.cream3], 3, 'h', .6); p.r(0, 2, 48, 1, P.cream4); p.r(0, 9, 48, 1, P.cream0); p.r(0, 2, 2, 8, P.cream1); p.dith(38, 3, 9, 6, P.red2, 6); p.ell(50, 5, 7, 5, P.red1); p.ell(49.5, 4.6, 6.4, 4.4, P.red2); p.ell(48, 3.6, 4, 2.4, P.red3); p.r(46, 2, 3, 1, P.red4); }));
  // key -------------------------------------------------------------------------
  I.key = three(mini(2, 2, p => { p.r(0, 0, 2, 1, P.gold3); p.px(0, 1, P.gold2); }), mini(10, 6, p => p.spr(['.##.##....', '#..#..#...', '#..#..####', '.##.##.#.#'], { '#': P.gold3 }, 0, 1)), mini(48, 26, p => { for (const x of [9, 23]) { p.disc(x, 12, 9, P.gold0); p.disc(x - .4, 11.6, 8.2, P.gold2); p.disc(x - .8, 11, 6.4, P.gold3); p.disc(x, 12, 4.4, P.gold0); p.g.globalCompositeOperation = 'destination-out'; p.disc(x, 12, 3.4, '#000'); p.g.globalCompositeOperation = 'source-over'; } p.r(30, 9, 17, 6, P.gold2); p.r(30, 9, 17, 1, P.gold4); p.r(30, 14, 17, 1, P.gold0); p.r(38, 15, 3, 7, P.gold2); p.r(43, 15, 4, 5, P.gold2); p.r(38, 15, 1, 7, P.gold3); p.r(43, 15, 1, 5, P.gold3); }));
  // fish -------------------------------------------------------------------------
  const fl = blobs(76, 42, [[30, 21, 15, 54, 21, 9], [54, 21, 9, 66, 21, 4], [16, 21, 6, 6, 9, 3], [16, 21, 6, 6, 33, 3], [32, 8, 3, 46, 10, 3], [34, 33, 3, 42, 35, 2]], ['#1d3f66', '#2f6f9a', '#4fa3bd', '#83c9cf', '#c2ebdc'], { k: 5, rad: 12, dither: .34, tex: (x, y) => ((x + (y >> 1) * 3) % 7 === 0 ? -.13 : 0) });
  { const p = new Pen(fl); p.disc(58, 18, 3, '#fff6dc'); p.disc(59, 18, 1.4, '#1b1020'); p.line(64, 24, 69, 23, '#1d3f66'); for (let i = 0; i < 4; i++) p.line(48 - i * 1, 14 + i * 2, 47 - i, 27 - i, '#2f6f9a'); }
  I.fish = three(mini(3, 2, p => { p.r(1, 0, 2, 2, '#83c9cf'); p.px(0, 0, '#2f6f9a'); }), fishN(), fl);
  return I;
}
/* ---- Nana: origin (24,58) in 48x64 ---- */
function nana(o) {
  const p = new Pen(48, 64), X = 24, Y = 58 + (o.y || 0), G = ['#4a8a98', '#7cc0c4', '#a8dfd8', '#d4f5e8', '#f6fff6'], sw = o.sway || 0;
  const parts = [[X + sw * .6, Y - 6, 8, X, Y - 22, 5], [X, Y - 22, 5, X, Y - 26, 4.4], [X - 6 + sw, Y - 3, 3, X + 6 + sw, Y - 3, 3]];
  const la = o.la || [-6, 8], ra = o.ra || [6, 8]; parts.push([X - 4, Y - 25, 2, X - 4 + la[0], Y - 25 + la[1], 1.6], [X + 4, Y - 25, 2, X + 4 + ra[0], Y - 25 + ra[1], 1.6]);
  p.img(blobs(48, 64, parts, G, { k: 2, rad: 7, tex: (x, y) => y > Y - 20 && (x + (Math.sin(y * .2 + sw) * 2 | 0)) % 5 === 0 ? -.16 : 0 }), 0, 0);
  p.spr(['.....hhh......', '....hhhhh.....', '..hhhHhhhhh...', '.hhHHhhhhhhh..', '.hHhhhhhhhhh..', '.hhhssssssshh.', '.hhssssssssh..', '.hsssssssssh..', '..seesssees...', '..sbsmssmbs...', '...sssmmss....', '....sssss.....'], { h: '#bfe9e4', H: '#f6fff6', s: '#dff6ec', e: '#3f7886', b: '#a8d8d4', m: '#5f9aa2' }, X - 7, Y - 41 + (o.hy || 0));
  p.r(X - 5, Y - 29, 11, 2, '#7cc0c4'); p.px(X, Y - 28, '#f6fff6'); p.g.globalCompositeOperation = 'destination-out'; p.dith(0, Y - 4, 48, 8, '#000', 7); p.dith(0, Y - 1, 48, 6, '#000', 12); return p.c;
}
function nanaFrames() { return { idle: [nana({ sway: 0 }), nana({ sway: 1, hy: 1 }), nana({ sway: 0, hy: 1 }), nana({ sway: -1 })], hop: [nana({ la: [-10, -3], ra: [10, -4], sway: 2 }), nana({ la: [-10, 0], ra: [10, 0], sway: -2 })], hand: [nana({ ra: [12, 1], la: [-4, 8] }), nana({ ra: [12, 2], la: [-4, 8], hy: 1 })], clap: [nana({ ra: [-1, -2], la: [1, -2] }), nana({ ra: [3, -3], la: [-3, -3] })] }; }
/* ---- the giant hand. It is yours. ---- */
function giantHand(kind) {
  const w = 120, h = 130, SK = ['#5a2c34', '#a4604e', '#cf8a6c', '#e8ab86', '#f5c8a2', '#ffe3c4'];
  const palm = [[60, 46, 22, 60, 62, 20], [60, 30, 15, 60, 46, 20]];
  const fing = kind === 'pinch' ? [[46, 70, 8.5, 38, 92, 7], [38, 92, 7, 50, 112, 6], [58, 74, 8.5, 54, 96, 7.4], [54, 96, 7, 58, 116, 6], [70, 72, 8, 74, 90, 7], [74, 90, 7, 69, 104, 6], [80, 66, 7, 86, 80, 6], [86, 80, 6, 83, 92, 5], [42, 56, 9, 28, 76, 8], [28, 76, 8, 44, 104, 6.4]] : [[48, 70, 8.5, 48, 98, 7.4], [48, 98, 7.4, 50, 122, 6], [61, 72, 8.5, 63, 90, 7.8], [63, 90, 7.8, 58, 80, 7], [73, 70, 8, 76, 86, 7.4], [76, 86, 7.4, 70, 78, 7], [83, 64, 7, 87, 76, 6.4], [87, 76, 6.4, 81, 72, 6], [42, 56, 9, 32, 74, 8], [32, 74, 8, 46, 88, 6.6]];
  const c = blobs(w, h, palm.concat(fing), SK, { k: 3.2, rad: 11, dither: .22 }), p = new Pen(c);
  const nail = (x, y, r = 1) => { p.ell(x, y, 3.2 * r, 3.8 * r, '#ffe9d6'); p.ell(x, y + 1, 2.4 * r, 2.4 * r, '#f7c9b0'); p.px(x - 1, y - 2, '#ffffff'); };
  if (kind === 'pinch') { nail(58, 114); nail(50, 110, .9); } else nail(50, 120);
  // knitted sleeve: rows of little v-stitches, then a ribbed cuff
  const Y5 = [P.must0, '#94602a', P.must1, P.must2, P.must3];
  for (let y = 0; y < 35; y++) { const rib = y > 23, half = rib ? 26 : 24; for (let x = Math.round(60 - half); x < 60 + half; x++) { const u = (x - 60) / half, sh = 2.7 - u * 1.25 - u * u * .7; let v; if (rib) v = sh + ((x & 3) < 2 ? .5 : -1) + (y === 24 ? -1 : y === 34 ? -.7 : 0); else { const cx = ((x + 60) % 6), ry = (y + (cx < 3 ? cx : 5 - cx)) & 3; v = sh + (ry === 0 ? -1.15 : ry === 1 ? .45 : 0); } v += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - .5) * .5; p.px(x, y, Y5[clamp(Math.round(v), 0, 4)]); } p.px(Math.round(60 - half) - 1, y, '#4a2c1c'); p.px(Math.round(60 + half), y, '#4a2c1c'); }
  p.r(34, 35, 52, 1, '#4a2c1c'); return c;
}
function buildLifeArt() { A.hero = heroFrames(); A.tiny = tinyFrames(); A.cat = catFrames(); A.kitten = kittenFrames(); A.mouse = mouseFrames(); A.spider = spiderFrames(); A.bird = birdFrames(); A.item = buildItems(); A.nana = nanaFrames(); A.hand = { pinch: giantHand('pinch'), point: giantHand('point') }; }
