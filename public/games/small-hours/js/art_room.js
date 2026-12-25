'use strict';
/* The room, painted. Every piece is original and drawn stroke by stroke at load. */
const A = {};
const RW = [P.wood1, P.wood2, P.wood3], RWL = [P.wood2, P.wood3, P.wood4], RWD = [P.wood0, P.wood1, P.wood2], RWG = [P.wood3, P.wood4, P.wood5];

/* glow-stars hidden in the wallpaper: they look like ordinary motifs in the light */
const STARS = [[36, 126], [66, 106], [130, 88], [179, 36], [224, 40], [294, 140], [386, 112], [408, 30]];
/* order in which the constellation is drawn */

function motif(p, x, y, a, b) { // damask bloom, 11x15
  p.spr(['.....a.....', '....aba....', '...a.b.a...', '..a..b..a..', '.a..aba..a.', 'a..a.b.a..a', 'a.a..b..a.a', '.a...b...a.', '..a.aba.a..', '...a.b.a...', '....aba....', '.....b.....', '.....b.....', '....aba....', '.....a.....'], { a, b }, x - 5, y - 7);
}
function starMotif(p, x, y, a, b) { p.spr(['..a..', '..b..', 'abbba', '..b..', '..a..'], { a, b }, x - 2, y - 2); }

function paintShell() {
  const p = new Pen(W, H), g = p.g;
  p.r(0, 0, W, H, P.ink);
  // wallpaper -----------------------------------------------------------
  p.r(20, 22, 440, 210, P.wall1);
  for (let x = 20; x < 460; x += 22) { p.r(x, 22, 11, 164, P.wall2); p.r(x, 22, 1, 164, P.wall3); p.r(x + 10, 22, 1, 164, P.wall0); }
  for (let j = 0, y = 40; y < 190; y += 26, j++) for (let x = 25 + (j & 1 ? 11 : 0), i = 0; x < 456; x += 22, i++) motif(p, x, y, (i + j) % 2 ? P.wall3 : (j & 1 ? P.wall2 : P.wall3), P.wall4);
  const R = rng(5); for (let i = 0; i < 900; i++) p.px(20 + R() * 440, 22 + R() * 164, R() < .5 ? P.wall0 : P.wall2);
  p.dith(20, 26, 440, 12, P.wall0, 6); p.dith(20, 38, 440, 10, P.wall0, 3); // soot of years near the ceiling
  p.dith(20, 26, 26, 160, P.wall0, 4); p.dith(434, 26, 26, 160, P.wall0, 4);
  for (const [x, y] of STARS) { p.r(x - 3, y - 3, 7, 7, ((x - 20) % 22) < 11 ? P.wall2 : P.wall1); starMotif(p, x, y, P.wall3, P.wall4); }
  // crown moulding ------------------------------------------------------
  p.r(20, 22, 440, 6, P.wood2); p.r(20, 22, 440, 1, P.wood0); p.r(20, 24, 440, 1, P.wood4); p.r(20, 25, 440, 1, P.wood3); p.r(20, 27, 440, 1, P.wood1); p.r(20, 28, 440, 1, P.wall0);
  for (let x = 24; x < 458; x += 8) { p.px(x, 26, P.wood4); p.px(x + 1, 26, P.wood4); }
  // wainscot --------------------------------------------------------------
  p.wood(20, 186, 440, 46, RW, 3, 'v', .4);
  p.r(20, 183, 440, 1, P.wall0); p.r(20, 184, 440, 4, P.wood3); p.r(20, 184, 440, 1, P.wood5); p.r(20, 187, 440, 1, P.wood1); p.r(20, 188, 440, 1, P.wood0);
  for (let x = 22; x < 460; x += 34) { p.r(x, 192, 30, 28, P.wood1); p.wood(x + 1, 193, 28, 26, RW, x, 'v', .35); p.bevel(x, 192, 30, 28, P.wood0, P.wood4); p.bevel(x + 3, 195, 24, 22, P.wood4, P.wood0); }
  p.r(20, 222, 440, 9, P.wood2); p.r(20, 222, 440, 1, P.wood4); p.r(20, 223, 440, 1, P.wood3); p.r(20, 229, 440, 2, P.wood0);
  // floor: eleven broad boards, a keyboard hiding in plain sight -----------
  for (let k = 0; k < BOARDS; k++) {
    const x0 = 20 + k * 40, dark = k % 2; p.wood(x0, 231, 40, 11, dark ? [P.wood2, P.wood3, P.wood4] : [P.wood3, P.wood4, P.wood5], 40 + k, 'h', .5);
    p.r(x0, 231, 40, 1, P.wood1); p.dith(x0, 232, 40, 2, P.wood1, 8);
    p.r(x0, 241, 40, 1, dark ? P.wood5 : P.wood6);
  }
  for (let k = 0; k <= BOARDS; k++) { const x = 20 + k * 40, dx = (240 - x) * .025; p.line(x + dx, 231, x, 241, P.wood0); if (k < BOARDS) { p.px(x + 4, 239, P.wood1); p.px(x + 35, 239, P.wood1); p.px(x + 4, 240, P.wood6); p.px(x + 35, 240, P.wood6); } }
  // ----- the cut-away frame: earth, timber, hollow places ------------------
  // under-floor
  p.r(0, 242, W, 28, P.ink1); p.wood(20, 242, 440, 4, RWL, 71, 'h', .6); p.r(20, 242, 440, 1, P.wood3); p.r(20, 245, 440, 1, P.wood0);
  p.r(20, 246, 456, 16, P.ink2); p.dith(20, 246, 456, 4, P.ink, 9);
  { const R = rng(9); for (let i = 0; i < 420; i++) { const x = 22 + R() * 450, y = 247 + R() * 15; p.px(x, y, R() < .4 ? P.ink3 : P.ink1); } }
  // foundation stones
  p.r(0, 262, W, 8, P.ink3); { const R = rng(21); for (let x = 0; x < W;) { const w = 9 + R() * 14 | 0; p.r(x, 262, w - 1, 7, R() < .5 ? '#352c44' : '#2f273d'); p.r(x, 262, w - 1, 1, '#54496a'); p.px(x + (w >> 1), 266, P.ink2); x += w; } } p.r(0, 269, W, 1, P.ink);
  // joists (low walls for something small)
  for (const x of JOISTS) { p.wood(x, 256, 5, 6, RW, x, 'v', .5); p.r(x, 256, 5, 1, P.wood4); }
  // side walls: brick & timber
  const brick = (x, y, w, h, s) => { const R = rng(s); p.r(x, y, w, h, P.ink2); for (let j = 0; j < h; j += 6) for (let i = -((j / 6 | 0) % 2) * 5; i < w; i += 11) { const a = Math.max(0, i), b = Math.min(w, i + 10); if (b > a) { const c = pickR(R, ['#3d2430', '#482a33', '#34202c', '#51313a']); p.r(x + a, y + j, b - a, Math.min(5, h - j), c); p.r(x + a, y + j, b - a, 1, '#64404a'); } } };
  brick(0, 22, 17, 220, 4); brick(476, 22, 4, 220, 8);
  p.wood(16, 22, 4, 220, RWL, 77, 'v', .6); p.r(19, 22, 1, 220, P.wood1); p.r(16, 22, 1, 220, P.wood0);
  // right wall shaft (hollow)
  p.wood(460, 22, 4, 224, RWL, 78, 'v', .6); p.r(460, 22, 1, 220, P.wood4); p.r(463, 22, 1, 224, P.wood0);
  p.r(464, 22, 12, 240, P.ink1); p.dith(464, 22, 12, 240, P.ink2, 5); p.r(475, 22, 1, 240, P.ink3);
  // roof void
  p.r(0, 0, W, 22, P.ink2); p.r(0, 0, W, 5, P.wood1); p.wood(0, 1, W, 3, RW, 31, 'h', .6); p.r(0, 0, W, 1, '#c9d8e8'); p.r(0, 4, W, 1, P.ink);
  { const R = rng(2); for (let x = 0; x < W; x++) { if (R() < .5) p.px(x, 1, '#dfeaf4'); if (R() < .22) p.px(x, 2, '#b9c9dc'); } }
  p.r(24, 5, 432, 13, P.ink1); p.dith(24, 5, 432, 5, P.ink, 8); for (let x = 40; x < 450; x += 52) { p.wood(x, 5, 3, 13, RWD, x, 'v'); p.px(x, 5, P.wood3); }
  p.wood(20, 18, 440, 4, RWL, 33, 'h', .6); p.r(20, 18, 440, 1, P.wood4); p.r(20, 21, 440, 1, P.wood0);
  p.r(338, 18, 12, 4, P.ink1); p.r(337, 18, 1, 4, P.wood5); p.r(350, 18, 1, 4, P.wood5); // gap where the stovepipe was moved
  // hole in the floorboards
  p.r(354, 242, 10, 4, P.ink); p.px(353, 242, P.wood5); p.px(364, 242, P.wood5); p.px(354, 243, P.wood3); p.px(363, 244, P.wood3); p.r(355, 238, 8, 4, P.wood0); p.r(356, 237, 6, 1, P.wood1);
  // gap from shaft to the top of the bookcase
  p.r(460, 108, 4, 16, P.ink1); p.r(460, 107, 4, 1, P.wood5); p.r(460, 124, 4, 1, P.wood5); p.r(460, 233, 4, 13, P.wood2);
  return p.c;
}
const pickR = (R, a) => a[R() * a.length | 0];
const JOISTS = [84, 124, 196, 236, 284, 324, 372];

/* ---- corner bolts: brass ornaments… or so they look -------------------- */
const SIGILS = {
  time: ['...###...', '..#..##..', '.#..##...', '.#..##...', '.#..###..', '..#..####', '...####..'],
  water: ['....#....', '...###...', '..##.##..', '.##...##.', '.#.....#.', '.##...##.', '..#####..'],
  fire: ['....#....', '...##....', '..###.#..', '.##.####.', '.#...###.', '.##.###..', '..####...'],
  air: ['......##.', '....####.', '...####..', '.######..', '..####...', '.##......', '#........'],
};
function paintBolt(kind, open) {
  const p = new Pen(24, 24), a = open ? [P.gold1, P.gold2, P.gold3, P.gold4] : [P.gold0, P.gold1, P.gold2, P.gold3];
  p.r(0, 0, 24, 24, P.ink); p.r(1, 1, 22, 22, a[1]); p.bevel(1, 1, 22, 22, a[3], a[0]); p.bevel(3, 3, 18, 18, a[0], a[2]);
  p.dith(4, 4, 16, 16, a[0], 5);
  p.disc(11.5, 11.5, 8, P.ink1); p.disc(11.5, 11.5, 7, a[1]); p.disc(11, 11, 6, a[2]); p.disc(11.5, 11.5, 5.4, open ? '#fff0c0' : P.ink3);
  p.spr(SIGILS[kind], { '#': open ? P.gold1 : a[3] }, 7, 8);
  for (const [x, y] of [[2, 2], [20, 2], [2, 20], [20, 20]]) { p.r(x, y, 2, 2, a[3]); p.px(x + 1, y + 1, a[0]); }
  return p.c;
}

/* ---- furniture --------------------------------------------------------- */
function paintDoor(open) { // seen edge-on in the left wall, 24x54, with casing on the room side
  const p = new Pen(28, 56);
  // casing
  p.r(16, 2, 9, 54, P.wood3); p.wood(17, 3, 7, 53, RWL, 5, 'v', .5); p.bevel(16, 2, 9, 54, P.wood5, P.wood1); p.r(14, 0, 14, 3, P.wood4); p.r(14, 0, 14, 1, P.wood6); p.r(14, 2, 14, 1, P.wood1); p.r(18, 8, 4, 18, P.wood2); p.r(18, 30, 4, 20, P.wood2); p.r(18, 8, 4, 1, P.wood0); p.r(18, 30, 4, 1, P.wood0);
  if (open) { p.r(0, 5, 16, 51, P.ink); p.r(0, 5, 16, 1, P.wood4); p.r(12, 5, 4, 51, P.wood1); p.r(15, 5, 1, 51, P.wood3); }
  else {
    p.r(0, 5, 16, 51, P.ink); p.wood(2, 6, 14, 50, [P.red0, P.red1, P.red2], 8, 'v', .35); p.bevel(2, 6, 14, 50, P.red3, P.ink2);
    p.bevel(5, 10, 8, 14, P.red0, P.red3); p.bevel(5, 28, 8, 22, P.red0, P.red3); p.r(2, 14, 2, 4, P.iron1); p.r(2, 42, 2, 4, P.iron1);
    p.r(12, 30, 3, 3, P.gold3); p.px(12, 30, P.gold4); p.px(14, 32, P.gold1); p.r(13, 35, 1, 2, P.ink);
  }
  return p.c;
}
function paintClockBody() { // 36x126 outer case; front glass is separate
  const p = new Pen(38, 126), D = [P.wood1, P.wood2, P.wood3];
  p.wood(3, 96, 32, 26, D, 12, 'v', .4); p.bevel(3, 96, 32, 26, P.wood4, P.wood0); p.bevel(7, 101, 24, 15, P.wood0, P.wood4); p.r(1, 121, 36, 5, P.wood2); p.r(1, 121, 36, 1, P.wood5); p.r(1, 125, 36, 1, P.wood0); p.r(2, 94, 34, 3, P.wood3); p.r(2, 94, 34, 1, P.wood5);
  p.spr(SIGILS.time, { '#': P.gold2 }, 15, 105);
  p.wood(5, 36, 28, 58, D, 13, 'v', .4); p.bevel(5, 36, 28, 58, P.wood4, P.wood0);
  p.wood(2, 6, 34, 31, D, 14, 'v', .4); p.bevel(2, 6, 34, 31, P.wood4, P.wood0); p.r(0, 34, 38, 3, P.wood3); p.r(0, 34, 38, 1, P.wood5); p.r(0, 36, 38, 1, P.wood0);
  p.r(0, 4, 38, 3, P.wood3); p.r(0, 4, 38, 1, P.wood6); p.r(0, 6, 38, 1, P.wood0);
  p.r(4, 2, 9, 2, P.wood3); p.r(25, 2, 9, 2, P.wood3); p.px(12, 1, P.wood4); p.px(25, 1, P.wood4); p.r(17, 0, 4, 4, P.gold2); p.px(17, 0, P.gold4); p.px(20, 3, P.gold0);
  p.disc(18.5, 20.5, 13, P.gold1); p.disc(18.5, 20.5, 12, P.gold3); p.disc(18.5, 20.5, 11, P.cream1); p.disc(18.3, 20.3, 10.4, P.cream3);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; p.px(18.5 + Math.sin(a) * 9 + .5, 20.5 - Math.cos(a) * 9 + .5, i % 3 ? P.wood3 : P.red1); if (i % 3 === 0) p.px(18.5 + Math.sin(a) * 8 + .5, 20.5 - Math.cos(a) * 8 + .5, P.red1); }
  return p.c;
}
function paintClockGuts() { // interior seen when the front fades
  const p = new Pen(28, 92); p.r(0, 0, 28, 92, '#1a1018'); p.dith(0, 0, 28, 92, '#2b1a20', 5); p.r(0, 0, 1, 92, P.wood2); p.r(27, 0, 1, 92, P.wood2);
  for (let y = 4; y < 92; y += 9) { p.px(1, y, P.wood4); p.px(26, y + 4, P.wood4); }
  return p.c;
}
function paintPaintFrame() { // 66x46, hollow
  const p = new Pen(66, 46); p.r(0, 0, 66, 46, P.gold1);
  p.dith(0, 0, 66, 46, P.gold2, 7); p.bevel(0, 0, 66, 46, P.gold4, P.gold0); p.bevel(1, 1, 64, 44, P.gold3, P.gold0); p.bevel(4, 4, 58, 38, P.gold0, P.gold3);
  for (let x = 6; x < 62; x += 6) { p.px(x, 2, P.gold4); p.px(x + 1, 3, P.gold0); p.px(x, 43, P.gold3); p.px(x + 1, 44, P.gold0); } for (let y = 7; y < 42; y += 6) { p.px(2, y, P.gold4); p.px(63, y, P.gold3); }
  for (const [x, y] of [[0, 0], [61, 0], [0, 41], [61, 41]]) { p.r(x, y, 5, 5, P.gold2); p.bevel(x, y, 5, 5, P.gold4, P.gold0); p.px(x + 2, y + 2, P.gold0); }
  p.r(29, 41, 8, 5, P.gold2); p.bevel(29, 41, 8, 5, P.gold4, P.gold0); p.px(32, 42, P.blue2); p.r(31, 43, 3, 1, P.blue3); // a drop, embossed
  p.clr(5, 5, 56, 36); return p.c;
}
function paintSea(frozen) { // 56x36 painted sea, two states share the composition
  const p = new Pen(56, 36);
  if (frozen) p.gradV(0, 0, 56, 17, ['#9fb4c4', '#b9c8d0', '#d2d9d8']); else p.gradV(0, 0, 56, 17, ['#f0a878', '#f6c890', '#fbe6b8']);
  p.disc(41, 11, 4, frozen ? '#dfe6e4' : '#fff4d0'); if (!frozen) p.disc(41, 11, 2.6, '#fffdf0');
  // headland with a very small house
  p.spr(['............ab..........', '..........aabbb.........', '........aaaabbbb........', '......aaaaaabbbbb.......', '...aaaaaaaaaabbbbbbb....', 'aaaaaaaaaaaaaabbbbbbbbbb'], { a: frozen ? '#8a9aa6' : '#7f9a5c', b: frozen ? '#6e7f8e' : '#5a7a50' }, 0, 11);
  p.r(10, 9, 3, 3, frozen ? '#c4ccd0' : '#fdf0d0'); p.r(10, 8, 3, 1, frozen ? '#7b6f7e' : '#c2503f'); p.px(11, 10, '#4a3040');
  if (frozen) { p.gradV(0, 17, 56, 19, ['#8fa9ba', '#7391a8', '#567892']); const R = rng(3); for (let i = 0; i < 26; i++) { let x = R() * 56, y = 18 + R() * 17; for (let k = 0; k < 6; k++) { p.px(x, y, '#c9dae2'); x += R() * 3 - 1; y += R() * 2 - .6; } } }
  return p.c;
}
function paintMirror() { // cheval glass 30x64, glass hollow
  const p = new Pen(32, 66);
  p.r(2, 8, 2, 52, P.wood3); p.r(28, 8, 2, 52, P.wood3); p.r(2, 8, 1, 52, P.wood5); p.r(29, 8, 1, 52, P.wood1); p.r(1, 6, 4, 3, P.wood4); p.r(27, 6, 4, 3, P.wood4); p.px(1, 6, P.wood6); p.px(27, 6, P.wood6);
  p.r(0, 60, 8, 3, P.wood3); p.r(24, 60, 8, 3, P.wood3); p.r(0, 60, 8, 1, P.wood5); p.r(24, 60, 8, 1, P.wood5); p.r(4, 57, 24, 2, P.wood2); p.r(4, 57, 24, 1, P.wood4); p.r(0, 62, 3, 2, P.wood1); p.r(29, 62, 3, 2, P.wood1);
  p.r(5, 3, 22, 52, P.wood3); p.r(7, 1, 18, 3, P.wood3); p.r(10, 0, 12, 2, P.wood4); p.r(10, 0, 12, 1, P.wood6); p.bevel(5, 3, 22, 52, P.wood5, P.wood1); p.r(4, 28, 2, 3, P.gold2); p.r(26, 28, 2, 3, P.gold2);
  p.clr(8, 6, 16, 46); p.clr(9, 5, 14, 1); p.clr(9, 52, 14, 1); p.r(8, 5, 1, 1, P.wood1);
  return p.c;
}
function paintDesk() { // 146x30
  const p = new Pen(146, 30); p.wood(0, 0, 146, 4, RWG, 51, 'h', .6); p.r(0, 0, 146, 1, P.wood6); p.r(0, 3, 146, 1, P.wood1); p.r(0, 4, 146, 1, P.wood0);
  for (const x of [4, 104]) { p.wood(x, 4, 38, 24, RW, x + 2, 'h', .5); p.bevel(x, 4, 38, 24, P.wood4, P.wood0); p.r(x, 4, 38, 1, P.wood0); for (const y of [7, 17]) { p.bevel(x + 3, y, 32, 8, P.wood4, P.wood0); p.r(x + 17, y + 3, 5, 2, P.gold2); p.px(x + 17, y + 3, P.gold4); p.px(x + 21, y + 4, P.gold0); } p.r(x + 1, 27, 3, 3, P.wood1); p.r(x + 34, 27, 3, 3, P.wood1); }
  p.r(42, 5, 62, 3, P.wood1); p.r(42, 7, 62, 1, P.wood0);
  return p.c;
}
function paintDollShell(bare) { // trim around the live miniature, 104x64 -> placed at (188,152)
  const p = new Pen(104, 64);
  p.r(4, 8, 96, 54, P.ink); p.r(2, 6, 100, 2, P.wood3); p.r(1, 5, 102, 1, P.wood5); p.r(2, 7, 100, 1, P.wood1); p.r(3, 8, 1, 54, P.wood4); p.r(100, 8, 1, 54, P.wood2);
  if (bare) { p.r(1, 3, 102, 3, P.red1); p.r(1, 3, 102, 1, P.red3); for (let x = 2; x < 102; x += 4) p.px(x, 4, P.red0); } else { const R = rng(12); for (let x = 1; x < 103; x++) { const h = 1 + (R() * 2 | 0) + (Math.sin(x * .35) > .3 ? 1 : 0); p.r(x, 5 - h, 1, h, '#e8f0f6'); p.px(x, 5 - h + 1, R() < .4 ? '#c3d2e2' : '#f7fbff'); if (R() < .12) p.r(x, 6, 1, 1 + R() * 2 | 0, '#d8e6f0'); } }
  p.r(66, 0, 5, 5, P.iron2); p.r(66, 0, 5, 1, P.iron4); p.r(65, 0, 7, 1, P.iron3); p.r(66, 1, 1, 4, P.iron3);
  p.r(1, 62, 102, 2, P.wood2); p.r(1, 62, 102, 1, P.wood5);
  return p.c;
}
function paintStove() { // 38x46
  const p = new Pen(40, 48), I = P;
  p.r(3, 42, 3, 5, I.iron1); p.r(34, 42, 3, 5, I.iron1); p.r(2, 46, 5, 1, I.iron2); p.r(33, 46, 5, 1, I.iron2);
  p.r(2, 5, 36, 38, I.iron1); p.r(1, 7, 38, 34, I.iron1); p.r(3, 5, 34, 1, I.iron3); p.r(1, 7, 1, 34, I.iron3); p.r(2, 6, 1, 1, I.iron4); p.r(38, 7, 1, 34, I.iron0); p.r(2, 42, 36, 1, I.iron0);
  p.r(0, 2, 40, 4, I.iron2); p.r(0, 2, 40, 1, I.iron4); p.r(0, 5, 40, 1, I.iron0); p.r(4, 0, 12, 2, I.iron2); p.r(4, 0, 12, 1, I.iron3); p.r(22, 1, 14, 1, I.iron3);
  p.bevel(6, 11, 28, 20, I.iron3, I.iron0); p.bevel(8, 13, 24, 16, I.iron0, I.iron2); p.r(9, 14, 22, 14, '#1a0d12'); // mica window
  for (let x = 14; x < 31; x += 6) p.r(x, 14, 1, 14, I.iron1); p.r(9, 21, 22, 1, I.iron1);
  p.r(34, 19, 3, 2, P.copper2); p.px(34, 19, P.copper3); p.bevel(8, 34, 24, 7, I.iron3, I.iron0); p.r(10, 38, 20, 1, I.iron0); p.spr(SIGILS.fire, { '#': P.copper1 }, 15, 34);
  p.r(3, 9, 1, 30, I.iron2); p.dith(28, 32, 10, 10, I.iron0, 5);
  return p.c;
}
function paintPipe() { const p = new Pen(12, 178); p.r(1, 0, 9, 178, P.iron1); p.r(2, 0, 1, 178, P.iron3); p.r(3, 0, 2, 178, P.iron2); p.r(9, 0, 1, 178, P.iron0); for (const y of [4, 58, 112, 166]) { p.r(0, y, 11, 4, P.iron2); p.r(0, y, 11, 1, P.iron4); p.r(0, y + 3, 11, 1, P.iron0); } return p.c; }
function paintKettle() { const p = new Pen(20, 15); p.ell(9, 10, 7, 4.6, P.copper1); p.ell(8.4, 9.5, 6, 3.8, P.copper2); p.r(4, 7, 3, 1, P.copper3); p.r(3, 8, 2, 2, P.copper3); p.r(3, 13, 12, 1, P.copper0); p.line(15, 9, 18, 5, P.copper2); p.line(16, 10, 19, 5, P.copper0); p.r(7, 4, 4, 1, P.copper3); p.r(8, 3, 2, 1, P.wood1); p.line(3, 6, 5, 1, P.iron2); p.line(5, 1, 12, 1, P.iron3); p.line(12, 1, 14, 6, P.iron2); return p.c; }
function paintBed() { // 92x48 ; mattress line at y=26 -> 222
  const p = new Pen(94, 48);
  p.wood(84, 0, 9, 46, RWL, 61, 'v', .5); p.bevel(84, 0, 9, 46, P.wood5, P.wood0); p.r(82, 0, 12, 3, P.wood4); p.r(82, 0, 12, 1, P.wood6); p.disc(88, 1, 2, P.wood5);
  p.wood(0, 16, 6, 30, RWL, 62, 'v', .5); p.bevel(0, 16, 6, 30, P.wood5, P.wood0); p.r(0, 14, 6, 2, P.wood4); p.px(1, 13, P.wood6); p.r(1, 14, 4, 1, P.wood6);
  p.wood(6, 38, 78, 5, RW, 63, 'h', .5); p.r(6, 38, 78, 1, P.wood4); p.r(6, 42, 78, 1, P.wood0); p.r(6, 43, 78, 3, P.ink1); p.dith(6, 43, 78, 3, P.wood0, 6);
  p.r(6, 27, 78, 11, P.cream1); p.r(6, 27, 78, 1, P.cream3);
  // patchwork quilt: each patch a small picture of somewhere the room has been
  const Q = [[P.red2, P.red3], [P.must1, P.must2], [P.blue2, P.blue3], [P.cream1, P.cream2], [P.green2, P.green3], [P.vio2, P.vio3]]; const R = rng(4);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const q = Q[(i * 5 + j * 3) % 6], x = 6 + i * 10, y = 27 + j * 7; p.r(x, y, 10, 7, q[0]); p.dith(x, y, 10, 7, q[1], 5); p.r(x, y, 10, 1, mix(q[1], '#ffffff', .25)); p.r(x, y, 1, 7, q[1]); const m = [['..#..', '.###.', '..#..'], ['.....', '#.#.#', '.#.#.'], ['..#..', '.#.#.', '#####'], ['#...#', '.#.#.', '..#..']][(i + j * 2) % 4]; p.spr(m, { '#': mix(q[1], '#ffffff', .45) }, x + 3, y + 2); }
  for (let x = 6; x < 66; x++) { const h = R() < .5 ? 1 : 2; p.r(x, 41, 1, h, P.red1); } p.r(6, 25, 60, 2, P.red2); p.r(6, 25, 60, 1, P.red4); p.r(64, 26, 3, 14, P.cream3); p.r(64, 26, 1, 14, P.cream1);
  p.ell(75, 23, 9, 4, P.cream2); p.ell(74, 22, 8, 3, P.cream4); p.r(66, 26, 18, 1, P.cream1); p.px(70, 23, P.cream2); p.px(78, 24, P.cream1);
  return p.c;
}
function paintBookcase() { // 84x70 : shelves at 124,146,168,190
  const p = new Pen(86, 70);
  p.wood(1, 0, 84, 70, RWD, 81, 'v', .4); p.wood(0, 0, 4, 70, RWL, 82, 'v', .5); p.wood(82, 0, 4, 70, RWL, 83, 'v', .5); p.r(0, 0, 1, 70, P.wood5); p.r(85, 0, 1, 70, P.wood0);
  const R = rng(17), cols = [[P.red1, P.red2, P.red3], [P.navy0, P.navy1, P.navy2], [P.must0, P.must1, P.must2], [P.green0, P.green1, P.green2], [P.vio0, P.vio1, P.vio2], [P.cream0, P.cream1, P.cream2], [P.copper0, P.copper1, P.copper2]];
  const row = (y, spans) => { for (const [a, b] of spans) { let x = a; while (x < b - 2) { const w = Math.min(b - x, 3 + (R() * 4 | 0)), h = 13 + (R() * 5 | 0), c = cols[R() * cols.length | 0]; p.r(x, y - h, w, h, c[1]); p.r(x, y - h, 1, h, c[2]); p.r(x + w - 1, y - h, 1, h, c[0]); p.r(x, y - h, w, 1, c[2]); if (w > 3) { p.r(x + 1, y - h + 3, w - 2, 1, P.gold2); if (R() < .6) p.r(x + 1, y - 4, w - 2, 1, P.gold1); if (R() < .4) p.r(x + 1, y - h + 5, w - 2, 2, c[2]); } x += w; } } };
  row(22, [[6, 30], [62, 82]]); row(44, [[4, 16], [36, 66]]); row(66, [[14, 40], [58, 74]]);
  for (const y of [0, 22, 44, 66]) { p.wood(0, y, 86, 3, RWG, 90 + y, 'h', .5); p.r(0, y, 86, 1, P.wood6); p.r(0, y + 2, 86, 1, P.wood1); if (y < 66) p.dith(4, y + 3, 78, 3, P.ink, 9); }
  // a leaning pair, a ship in a bottle, a shell, a little globe
  p.line(33, 21, 36, 9, P.red3, 3); p.line(35, 21, 38, 9, P.red1);
  p.r(42, 14, 16, 7, '#5f9488'); p.r(41, 15, 18, 5, '#5f9488'); p.r(43, 14, 13, 1, '#c8f0e8'); p.r(58, 16, 4, 3, '#437271'); p.r(62, 16, 2, 3, P.wood5); p.r(45, 18, 9, 1, P.wood4); p.r(46, 19, 7, 1, P.wood2); p.spr(['..a..', '.aab.', 'aaabb', '.aab.'], { a: P.cream4, b: P.cream2 }, 47, 14);
  p.disc(24, 38, 4.5, P.blue2); p.disc(23, 37, 3, P.blue3); p.px(22, 36, P.green3); p.px(23, 37, P.green3); p.px(26, 39, P.green2); p.px(25, 40, P.green2); p.r(21, 43, 7, 1, P.gold2); p.px(24, 43, P.gold1); p.line(28, 34, 29, 40, P.gold2);
  p.spr(['..aa..', '.abba.', 'abcbaa', 'accbba', '.aaaa.'], { a: P.red4, b: P.skin2, c: P.red3 }, 74, 39);
  p.spr(['.gg.', 'gGGg', 'gGgg', '.gg.', '.pp.', 'pppp', '.pp.'], { g: P.green2, G: P.green3, p: P.copper1 }, 6, 59);
  return p.c;
}
function paintJournal() { const p = new Pen(7, 17); p.r(0, 0, 7, 17, P.red2); p.r(0, 0, 1, 17, P.red4); p.r(6, 0, 1, 17, P.red0); p.r(0, 0, 7, 1, P.red4); p.r(1, 3, 5, 1, P.gold3); p.r(1, 13, 5, 1, P.gold3); p.spr(['.#.', '###', '.#.'], { '#': P.gold4 }, 2, 6); return p.c; }
function paintSampler() { // 118x62 frame+linen
  const p = new Pen(118, 62); p.wood(0, 0, 118, 62, RWL, 44, 'h', .5); p.bevel(0, 0, 118, 62, P.wood6, P.wood0); p.bevel(3, 3, 112, 56, P.wood1, P.wood5);
  p.r(4, 4, 110, 54, P.cream3); for (let y = 4; y < 58; y++) for (let x = 4; x < 114; x++) if ((x + y) & 1) p.px(x, y, '#ebdcb6'); else if ((x * 7 + y * 3) % 23 === 0) p.px(x, y, P.cream2);
  p.dith(4, 4, 110, 2, P.cream1, 7); p.dith(4, 4, 2, 54, P.cream1, 7);
  for (let x = 7; x < 112; x += 4) { p.px(x, 16, P.red2); p.px(x + 1, 17, P.red3); p.px(x + 2, 16, P.red2); p.px(x, 46, P.red2); p.px(x + 1, 45, P.red3); p.px(x + 2, 46, P.red2); }
  return p.c;
}
function paintLampShade() { // 28x20
  const p = new Pen(28, 20); p.r(12, 0, 4, 3, P.gold2); p.px(12, 0, P.gold4); for (let y = 3; y < 15; y++) { const w = 6 + y * .75; const x0 = Math.round(14 - w), x1 = Math.round(14 + w); p.r(x0, y, x1 - x0, 1, P.red2); p.r(x0, y, 2, 1, P.red4); p.r(x0 + 2, y, 3, 1, P.red3); p.r(x1 - 3, y, 3, 1, P.red1); if (y % 3 === 0) p.dith(x0, y, x1 - x0, 1, P.red1, 6); }
  p.r(0, 14, 28, 2, P.gold2); p.r(0, 14, 28, 1, P.gold4); for (let x = 1; x < 28; x += 3) { p.px(x, 16, P.gold2); p.px(x, 17, P.gold1); } return p.c;
}
function paintGauge() { // the "weather glass" 18x24
  const p = new Pen(20, 26); p.r(8, 0, 4, 3, P.gold1); p.disc(9.5, 12, 9, P.gold0); p.disc(9.3, 11.7, 8.4, P.gold2); p.disc(9.5, 12, 7, P.gold1); p.disc(9.5, 12, 6.3, P.cream3);
  for (let i = 0; i < 9; i++) { const a = -2.2 + i * .55; p.px(10 + Math.sin(a) * 5.4, 12.5 - Math.cos(a) * 5.4, i > 5 ? P.red2 : P.wood3); } p.r(4, 21, 12, 4, P.gold1); p.r(4, 21, 12, 1, P.gold3); p.r(6, 23, 8, 1, P.gold0); p.px(4, 6, P.gold4); p.px(5, 5, P.gold4); return p.c;
}
function paintPhoto(kind) { // 24x20 : the same room, somewhere else
  const p = new Pen(24, 20); p.r(0, 0, 24, 20, P.wood2); p.bevel(0, 0, 24, 20, P.wood5, P.wood0); p.r(2, 2, 20, 16, P.cream1); if (kind === 'empty') { p.r(3, 3, 18, 14, '#6b5f5c'); p.dith(3, 3, 18, 14, '#7d7069', 7); return p.c; }
  const S = { sea: ['#b89a78', '#dcc49a', '#8c7058'], desert: ['#c4a478', '#e8d2a4', '#94724e'], moon: ['#4a3f44', '#85776f', '#2c2329'] }[kind];
  p.r(3, 3, 18, 14, S[0]); p.r(3, 14, 18, 3, S[2]); p.r(8, 5, 8, 7, S[1]); // window with a different view
  if (kind === 'sea') { p.r(8, 9, 8, 3, '#9a8266'); p.px(13, 8, '#fff2d0'); p.px(13, 7, '#fff2d0'); } if (kind === 'desert') { p.spr(['....#...', '..####..', '########'], { '#': '#a88454' }, 8, 9); } if (kind === 'moon') { p.disc(12, 8, 2, '#f4ead0'); }
  p.r(11, 5, 1, 7, '#5a4436'); p.r(8, 8, 8, 1, '#5a4436'); p.r(8, 12, 9, 2, '#5a4436'); p.r(4, 8, 2, 7, '#5a4436'); // desk, clock
  p.spr(['.#.', '###', '.#.', '###', '###'], { '#': kind === 'moon' ? '#d8cbb0' : '#4a3430' }, 17, 9); // someone
  return p.c;
}
function paintShelf() { const p = new Pen(28, 10); p.wood(0, 0, 28, 3, RWG, 15, 'h', .5); p.r(0, 0, 28, 1, P.wood6); p.r(0, 2, 28, 1, P.wood1); p.spr(['#......', '##.....', '.##....', '..##...', '...##..'], { '#': P.iron2 }, 4, 3); p.spr(['#......', '##.....', '.##....', '..##...', '...##..'], { '#': P.iron2 }, 17, 3); return p.c; }
function paintPot() { const p = new Pen(16, 12); p.r(1, 0, 14, 3, P.copper2); p.r(1, 0, 14, 1, P.copper3); p.r(1, 2, 14, 1, P.copper0); for (let y = 3; y < 12; y++) { const i = (y - 3) / 4 | 0; p.r(2 + i, y, 12 - i * 2, 1, P.copper1); p.r(3 + i, y, 2, 1, P.copper2); p.r(12 - i, y, 1, 1, P.copper0); } p.spr(['#.#.#.#.#', '.#.#.#.#.'], { '#': P.copper3 }, 4, 5); p.r(3, 0, 10, 1, P.wood1); return p.c; }
function paintCushion() { const p = new Pen(28, 9); p.ell(13.5, 5, 13, 3.6, P.vio1); p.ell(13, 4.2, 12, 2.8, P.vio2); p.ell(12, 3.6, 8, 1.6, P.vio3); p.r(0, 5, 2, 2, P.gold2); p.r(26, 5, 2, 2, P.gold2); p.r(3, 8, 22, 1, P.vio0); return p.c; }
function paintRug() { // seen across the shallow floor
  const p = new Pen(88, 8); for (let y = 0; y < 8; y++) { const s = (7 - y) * .6; p.r(s, y, 88 - s * 2, 1, y === 0 || y === 7 ? P.red0 : P.red1); }
  p.r(6, 1, 76, 6, P.red2); p.dith(6, 1, 76, 6, P.red1, 5); for (let x = 9; x < 80; x += 10) p.spr(['..#..', '.#o#.', '#o.o#', '.#o#.'], { '#': P.gold2, o: P.cream2 }, x, 2); for (let y = 1; y < 8; y += 2) { p.px(0, y, P.cream2); p.px(87, y, P.cream2); } p.r(4, 6, 80, 1, P.red3); return p.c;
}
function paintRugRoll() { const p = new Pen(14, 11); p.disc(6.5, 5, 5, P.red0); p.disc(6, 4.6, 4.2, P.red2); p.disc(6.4, 5, 2.8, P.red1); p.disc(6, 5, 1.6, P.gold2); p.px(6, 5, P.red0); p.r(3, 0, 6, 1, P.red3); return p.c; }
function paintHourglass() { // 14x22 empty glass; sand drawn live
  const p = new Pen(14, 22); p.r(0, 0, 14, 3, P.wood4); p.r(0, 0, 14, 1, P.wood6); p.r(0, 2, 14, 1, P.wood1); p.r(0, 19, 14, 3, P.wood3); p.r(0, 19, 14, 1, P.wood5); p.r(0, 21, 14, 1, P.wood0); p.r(1, 3, 1, 16, P.gold2); p.r(12, 3, 1, 16, P.gold1);
  for (let y = 0; y < 8; y++) { const w = y < 4 ? 4 : 4 - (y - 3) * .95; const a = Math.round(7 - w), b = Math.round(6 + w); p.px(a, 3 + y, '#9fd4cc'); p.px(b, 3 + y, '#5f9c9a'); p.px(a, 18 - y, '#9fd4cc'); p.px(b, 18 - y, '#5f9c9a'); } p.r(4, 5, 1, 2, '#ffffff'); p.r(4, 15, 1, 2, '#e0fff8'); p.spr(['.#', '#.'], { '#': P.gold4 }, 6, 0); return p.c;
}
function paintTrunk() { const p = new Pen(30, 14); p.wood(0, 2, 30, 12, [P.green0, P.green1, P.green2], 19, 'h', .4); p.r(1, 0, 28, 3, P.green2); p.r(1, 0, 28, 1, P.green3); p.r(0, 5, 30, 1, P.gold1); for (const x of [4, 24]) { p.r(x, 0, 2, 14, P.wood3); p.r(x, 0, 1, 14, P.wood5); } p.r(13, 4, 4, 4, P.gold2); p.px(13, 4, P.gold4); p.px(15, 6, P.ink); p.bevel(0, 2, 30, 12, P.green3, P.ink2); p.spr(SIGILS.air, { '#': P.gold2 }, 8, 7); return p.c; }
function paintHatch() { const p = new Pen(34, 7); p.wood(0, 0, 34, 6, RWG, 23, 'h', .5); p.bevel(0, 0, 34, 6, P.wood6, P.wood0); p.r(4, 1, 3, 4, P.iron2); p.r(27, 1, 3, 4, P.iron2); p.r(15, 3, 4, 3, P.gold2); p.r(16, 4, 2, 2, P.wood1); p.r(16, 6, 2, 1, P.gold1); return p.c; }
function paintGrate() { const p = new Pen(20, 6); p.r(0, 0, 20, 6, P.iron0); p.bevel(0, 0, 20, 6, P.iron4, P.iron1); for (let x = 3; x < 18; x += 3) p.r(x, 1, 1, 4, P.iron3); p.r(8, 1, 4, 3, P.gold2); p.r(9, 2, 2, 1, P.iron0); return p.c; }
function paintWheel() { const f = []; for (let k = 0; k < 8; k++) { const p = new Pen(17, 17), a0 = k / 8 * (TAU / 8); p.disc(8, 8, 6.5, P.wood1); p.disc(8, 8, 5, P.ink1); for (let i = 0; i < 8; i++) { const a = a0 + i / 8 * TAU, c = Math.cos(a), s = Math.sin(a); p.line(8, 8, 8 + c * 6, 8 + s * 6, P.wood3); p.r(8 + c * 7 - .5, 8 + s * 7 - .5, 2, 2, i & 1 ? P.wood5 : P.wood4); } p.disc(8, 8, 2, P.gold2); p.px(8, 8, P.gold0); f.push(p.c); } return f; }
function paintCurtain(side) { const p = new Pen(16, 108), L = side < 0; for (let y = 0; y < 108; y++) for (let x = 0; x < 16; x++) { const X = L ? x : 15 - x; const w = 13 + Math.sin(y * .05) * 1.5 + (y > 90 ? (y - 90) * .08 : 0); if (X > w) continue; const f = Math.sin(X * 1.35 + Math.sin(y * .03) * .8); const k = f > .55 ? P.vio3 : f > -.1 ? P.vio2 : f > -.7 ? P.vio1 : P.vio0; p.px(x, y, k); if (y % 12 === 6 && ((x + (y / 12 | 0) * 3) % 6) === 2) p.px(x, y, P.gold2); if (y > 103) p.px(x, y, y === 104 ? P.gold3 : P.gold1); } return p.c; }
function paintWindowFrame() { // 80x92 at (200,52)
  const p = new Pen(86, 96); p.r(4, 0, 78, 90, P.cream1); p.bevel(4, 0, 78, 90, P.cream3, P.wood2); p.bevel(6, 2, 74, 86, P.cream2, P.cream0); p.bevel(9, 5, 68, 80, P.wood2, P.cream3);
  p.clr(10, 6, 66, 78); p.r(42, 6, 2, 78, P.cream2); p.r(43, 6, 1, 78, P.cream0); p.r(10, 44, 66, 2, P.cream2); p.r(10, 45, 66, 1, P.cream0); p.px(42, 44, P.cream3);
  p.r(0, 88, 86, 5, P.cream2); p.r(0, 88, 86, 1, P.cream4); p.r(0, 92, 86, 1, P.wood2); p.r(4, 93, 78, 2, P.wood2); p.r(8, 95, 70, 1, P.wall0); return p.c;
}
const VIEW = { x: 209, y: 58, w: 66, h: 78 };
function paintFrost() { const p = new Pen(VIEW.w, VIEW.h), R = rng(77); p.r(0, 0, VIEW.w, VIEW.h, '#9fb8cc'); p.dith(0, 0, VIEW.w, VIEW.h, '#b4cad8', 7);
  for (let i = 0; i < 46; i++) { let x = R() * VIEW.w, y = R() * VIEW.h, a = R() * TAU; const L = 6 + R() * 14; for (let k = 0; k < L; k++) { p.px(x, y, '#dcecf4'); if (k % 3 === 0) { for (const s of [-1, 1]) for (let q = 1; q < 4 - k * .15; q++) p.px(x + Math.cos(a + s) * q, y + Math.sin(a + s) * q, '#cfe2ee'); } x += Math.cos(a); y += Math.sin(a); a += R() * .3 - .15; } } return p.c; }
function paintGears() { const mkg = (r, n, c) => { const f = []; for (let k = 0; k < 6; k++) { const p = new Pen(r * 2 + 5, r * 2 + 5), m = r + 2; for (let i = 0; i < n; i++) { const a = (i + k / 6) / n * TAU; p.r(m + Math.cos(a) * r - .5, m + Math.sin(a) * r - .5, 2, 2, c[1]); } p.disc(m, m, r - .6, c[0]); p.disc(m - .4, m - .4, r - 1.6, c[1]); p.disc(m, m, r * .45, c[0]); for (let i = 0; i < 4; i++) { const a = k / 6 / n * TAU + i * TAU / 4; p.line(m, m, m + Math.cos(a) * (r - 2), m + Math.sin(a) * (r - 2), c[2]); } p.r(m, m, 1, 1, P.ink); f.push(p.c); } return f; }; return { big: mkg(7, 14, [P.gold0, P.gold1, P.gold2]), mid: mkg(5, 10, [P.copper0, P.copper1, P.copper2]), sm: mkg(3, 7, [P.gold1, P.gold2, P.gold3]) }; }

function buildRoomArt() {
  A.shell = paintShell(); A.bolt = {}; for (const k of ['time', 'water', 'fire', 'air']) A.bolt[k] = [paintBolt(k, false), paintBolt(k, true)];
  A.door = [paintDoor(false), paintDoor(true)]; A.clock = paintClockBody(); A.guts = paintClockGuts(); A.gears = paintGears();
  A.pframe = paintPaintFrame(); A.sea = [paintSea(false), paintSea(true)]; A.mirror = paintMirror(); A.desk = paintDesk(); A.doll = paintDollShell();
  A.stove = paintStove(); A.pipe = paintPipe(); A.kettle = paintKettle(); A.bed = paintBed(); A.books = paintBookcase(); A.journal = paintJournal(); A.sampler = paintSampler();
  A.lamp = paintLampShade(); A.gauge = paintGauge(); A.photo = { sea: paintPhoto('sea'), desert: paintPhoto('desert'), moon: paintPhoto('moon'), empty: paintPhoto('empty') };
  A.shelf = paintShelf(); A.pot = paintPot(); A.cushion = paintCushion(); A.rug = paintRug(); A.roll = paintRugRoll(); A.hour = paintHourglass(); A.trunk = paintTrunk(); A.hatch = paintHatch(); A.grate = paintGrate(); A.wheel = paintWheel();
  A.curtL = paintCurtain(-1); A.curtR = paintCurtain(1); A.win = paintWindowFrame(); A.frost = paintFrost();
}
