'use strict';
/* Kilim motifs, the loom, woven interface frames, icons and the logo.
   Motifs are 23×23 knots; real Anatolian forms, drawn as rules or half-charts. */

const MS = 23;
const MOTIF = {};
(function motifs() {
  const quarter = rows => (x, y) => { const c = rows[11 - Math.abs(y)][11 - Math.abs(x)]; return c === '.' ? '' : c; };
  const half = rows => (x, y) => { const r = rows[y + 11]; const c = r ? r[11 - Math.abs(x)] : '.'; return !c || c === '.' ? '' : c; };
  const A = Math.abs;
  MOTIF.horn = quarter(['............', '..aaaaaa....', '.aaaaaaaa...', '.aa....aaa..', '.aa.bb..aaa.', '.aa.bbb..aaa', '.aa..bb...aa', '.aaaaaa...aa', '..aaaa..b.aa', '.......bbbaa', '......bbcbaa', '.....bbcccaa']);
  MOTIF.hook = quarter(['.......aaa..', '......aa.aa.', '......a...aa', '..aa......aa', '.aaaa.....aa', '.a..aa....aa', 'aa...aa..baa', 'a.....aabbba', 'aa.....bbccb', '.aa...bbcccc', '..aaaabbccww', '...aaaabbcww']);
  MOTIF.hands = half(['............', '...........b', '..........bb', '.........bbb', '..........bb', '...aaaaa..aa', '..aaaaaaaaaa', '..aa....aaaa', '..aa.....aaa', '..aaa....aaa', '...aaa..aaaa', '....aaaaaaaa', '......aaaaaa', '.......aaaaa', '......aaaccc', '.....aaacccc', '....aaaccwwc', '...aaacccwwc', '..aaaccccccc', '.aaaaaaaaaaa', '.aaaaaaaaaaa', '............', '............']);
  MOTIF.tree = (x, y) => {
    const ax = A(x); if (y >= 8 && y <= 10 && ax <= 5 - (y - 8)) return 'c';
    if (ax === 0 && y > -11 && y < 9) return 'a';
    for (const [b, n] of [[-5, 3], [-1, 5], [3, 7], [7, 8]]) { const yy = b - ax; if (ax >= 1 && ax <= n && (y === yy || y === yy + 1)) return 'a'; if ((ax === n + 1 || ax === n) && y >= b - n - 2 && y <= b - n - 1) return 'b'; }
    if (ax <= 1 && y <= -9 && y >= -11) return 'b'; return '';
  };
  MOTIF.comb = (x, y) => { const ax = A(x), ay = A(y); if (ax > 10) return ''; if (ay <= 2) return ay === 0 ? (ax % 4 < 2 ? 'w' : 'c') : 'a'; if (ay <= 9 && (ax % 4) < 2) return ay > 7 ? 'b' : 'a'; return ''; };
  MOTIF.eye = (x, y) => { const d = A(x) + A(y); return d <= 1 ? 'o' : d <= 3 ? 'w' : d <= 6 ? 'c' : d <= 7 ? 'o' : d <= 10 ? 'a' : (A(x) > 8 && A(y) > 8 && A(x) < 11 && A(y) < 11) ? 'b' : ''; };
  MOTIF.abund = (x, y) => { const ax = A(x), ay = A(y), d = ax + ay; if (d > 11) return ''; if (d >= 10) return 'a'; if (d <= 1) return 'w'; if (ax === 0 || ay === 0) return 'a'; const e = A(ax - 3.5) + A(ay - 3.5); return e <= 1 ? 'c' : e <= 2.2 ? 'b' : ''; };
  MOTIF.water = (x, y) => { const z = A(((x + 24) % 12) - 6); for (const [c, k] of [[-7, 'a'], [0, 'b'], [7, 'c']]) { const q = y - c - (z - 3); if (q >= -1 && q <= 1) return q === -1 && k !== 'b' ? 'w' : k; } return ''; };
  MOTIF.star = (x, y) => { const ax = A(x), ay = A(y), s = (r, q) => Math.max(ax, ay) <= r || ax + ay <= q; return s(1, 2) ? 'w' : s(3, 5) ? 'c' : s(4, 6) ? 'o' : s(7, 10) ? (ax === ay ? 'b' : 'a') : ''; };
  MOTIF.wolf = (x, y) => { const ax = A(x), ay = A(y); if (ax + ay <= 2) return 'c'; if (A(ax - ay) <= 1 && ax <= 8) return 'a'; if (ay >= 8 && ay <= 9 && ax >= 3 && ax <= 10) return 'a'; if (ax >= 9 && ax <= 10 && ay >= 5 && ay <= 9) return 'b'; if (ax <= 1 && ay >= 6 && ay <= 9) return 'b'; if (ay <= 1 && ax >= 6 && ax <= 9) return 'c'; return ''; };
  MOTIF.love = (x, y) => { const d = A(x) + A(y); if (d > 11) return ''; if (d >= 10) return 'o'; const edge = y < 0 ? 2 : -2, s = x < edge ? 'a' : 'b'; if (A(x) + A(y + 5) <= 1) return 'b' === s ? 'a' : 'c'; if (A(x) + A(y - 5) <= 1) return 'a' === s ? 'b' : 'w'; return s; };
  MOTIF.dragon = (x, y) => { if (y > 0 || (y === 0 && x > 0)) { x = -x; y = -y; } const inr = (a, b, c, d) => x >= a && x <= b && y >= c && y <= d; if (x === 6 && y === -8) return 'w'; if (inr(5, 8, -9, -5)) return 'b'; if (inr(-8, 4, -9, -7)) return y === -8 && (x & 1) ? 'c' : 'a'; if (inr(-8, -6, -9, 1)) return 'a'; if (inr(-8, 8, -1, 0)) return 'a'; if (y >= -11 && y <= -10 && x >= -8 && x <= 4 && ((x + 8) % 4) < 2) return 'b'; if (inr(-3, 3, -5, -3) && A(x) + A(y + 4) <= 2) return 'c'; return ''; };
  MOTIF.amulet = (x, y) => { const ax = A(x), t = y + 9; if (y >= -9 && y <= 3) { const w = Math.floor(t * .85); if (ax > w) return ''; if (ax >= w - 1 || y >= 2) return 'a'; if (y > -3 && ax <= Math.floor((y + 3) * .8) - 0) return y === 1 || ax === Math.floor((y + 3) * .8) ? 'c' : 'w'; return 'b'; } if (y >= 4 && y <= 9 && (ax === 0 || ax === 4 || ax === 5 || ax === 9 || ax === 1)) return y > 7 ? 'c' : 'a'; return ''; };
  MOTIF.bird = (x, y) => { const ax = A(x); if (A(y + 9) + ax <= 2) return 'c'; if (ax <= 1 && y >= -7 && y <= 6) return ax === 0 ? 'w' : 'a'; if (ax >= 2 && ax <= 10) { const s = Math.floor(ax / 2), t = -6 + s, b = -6 + s + 7 - Math.floor(ax / 3) * 2; if (y >= t && y <= b) return ax % 3 === 0 ? 'b' : 'a'; } if (y >= 6 && y <= 10 && ax <= y - 4) return (ax + y) % 2 ? 'b' : 'a'; return ''; };
  MOTIF.chest = (x, y) => { const ax = A(x), ay = A(y); if (ax > 10 || ay > 9) return ''; if (ax >= 9 || ay >= 8) return 'a'; if (ax >= 7 || ay >= 6) return ''; if (ax + ay <= 2) return 'w'; if (ax >= 5 || ay >= 4) return 'b'; return ax + ay <= 5 ? 'c' : ''; };
})();
const BANDPAL = [
  { g: C.madder1, a: C.amber3, b: C.wool, c: C.ind1, o: C.madder0, w: C.wool },
  { g: C.ind0, a: C.madder3, b: C.amber3, c: C.teal2, o: C.ink, w: C.wool },
  { g: C.cream, a: C.teal1, b: C.madder2, c: C.amber2, o: C.madder0, w: C.wool },
  { g: C.madder0, a: C.ind3, b: C.amber3, c: C.madder3, o: C.ink, w: C.wool },
  { g: C.teal0, a: C.moon3, b: C.madder3, c: C.amber3, o: C.ink, w: C.moon4 },
];
const CELLW = 27, CELLH = 25, KBORD = 9, KSEP = 5, KW = KBORD * 2 + CELLW * 5, KH = KBORD * 2 + CELLH * 5 + KSEP * 4;
/* one shade darker on alternate wefts, with a slit now and then */
const weft = (c, x, y) => (y & 1) ? mix(c, C.ink, .1) : (hash2(x, y, 41) > .93 ? mix(c, C.ink, .16) : c);
const warpC = (x, y) => (x & 1) ? 0x3a2c3c : (y % 5 === 0 ? 0xa8967e : 0xbfae92);
const motifAt = (name, x, y) => Math.abs(x) <= 11 && Math.abs(y) <= 11 ? MOTIF[name](x, y) : '';
function motifKnot(name, pal, x, y) { /* x,y within a CELLW×CELLH cell */ const k = motifAt(name, x - 13, y - 12); return k ? pal[k] : pal.g; }
const motifCache = {};
function motifIcon(name, band, state = 'woven') {
  const key = name + band + state; if (motifCache[key]) return motifCache[key];
  const p = new Pix(CELLW, CELLH), pal = BANDPAL[band];
  for (let y = 0; y < CELLH; y++) for (let x = 0; x < CELLW; x++) {
    const on = motifAt(name, x - 13, y - 12);
    if (state === 'woven') p.set(x, y, weft(motifKnot(name, pal, x, y), x, y));
    else if (state === 'bare') { const A = pal.a === C.moon3 ? C.moon1 : pal.a === C.teal1 ? C.teal3 : pal.a; p.set(x, y, on === 'a' ? mix(warpC(x, y), A, .6) : on === 'o' ? mix(warpC(x, y), C.night, .75) : on ? mix(mix(warpC(x, y), A, .35), C.night, on === 'c' ? .5 : .05) : mix(warpC(x, y), C.night, .42)); }
    else p.set(x, y, on ? mix(warpC(x, y), C.night, on === 'a' || on === 'b' ? .48 : .66) : mix(warpC(x, y), C.night, .74));
  }
  return motifCache[key] = p.canvas();
}
/* the frame of the kilim: outer guard band with ram's teeth, separators with running water */
let kilimFrameCv = null;
function kilimFrame(tint = 0) {
  if (kilimFrameCv && kilimFrameCv.tint === tint) return kilimFrameCv;
  const p = new Pix(KW, KH + 16), O = 8, G = [C.ind0, C.teal0, C.madder0][tint % 3], H = [C.madder2, C.amber2, C.ind2][tint % 3];
  for (let y = 0; y < KH; y++) for (let x = 0; x < KW; x++) {
    const dx = Math.min(x, KW - 1 - x), dy = Math.min(y, KH - 1 - y), d = Math.min(dx, dy); if (d >= KBORD) { const iy = y - KBORD, band = Math.floor(iy / (CELLH + KSEP)), r = iy - band * (CELLH + KSEP); if (r >= CELLH) { const q = r - CELLH, z = Math.abs(((x + 60) % 8) - 4); p.set(x, y + O, weft(q === 0 || q === 4 ? C.ink : Math.abs(q - 1 - z / 2) < .8 ? C.wool : band % 2 ? C.madder2 : C.ind1, x, y)); } continue; }
    const along = dx < dy ? y : x; let c;
    if (d === 0 || d === 8) c = C.ink; else if (d === 1 || d === 7) c = C.wool; else { const t = Math.abs((along % 12) - 6), k = d - 2; c = k >= Math.floor(t * .8) ? H : G; if (t === 6 && k >= 1 && k <= 3) c = C.amber3; if (t === 0 && (k === 2 || k === 3)) c = C.wool; }
    p.set(x, y + O, weft(c, x, y));
  }
  for (let x = 1; x < KW - 1; x++) if (x % 3 !== 2) { const n = 5 + Math.floor(hash2(x, 1) * 3); for (let k = 0; k < n; k++) { p.set(x, O - 1 - k, k < 2 ? C.sand : C.cream); p.set(x, O + KH + k, k < 2 ? C.sand : C.cream); } }
  kilimFrameCv = p.canvas(); kilimFrameCv.tint = tint; return kilimFrameCv;
}

/* ---------------------------------------------------------- woven panels */
const panelCache = new Map();
function panelCanvas(w, h, style = 0) {
  const key = w + 'x' + h + ':' + style; let c = panelCache.get(key); if (c) return c;
  const p = new Pix(w, h), S = [[0x1d1430, C.madder1, C.amber2, C.madder3], [0x1a1a38, C.ind1, C.amber2, C.ind3], [0x241726, C.teal1, C.amber2, C.teal3]][style];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = Math.min(x, w - 1 - x), dy = Math.min(y, h - 1 - y), d = Math.min(dx, dy), al = dx < dy ? Math.abs(y - (h >> 1)) : Math.abs(x - (w >> 1));
    let c; if (d === 0) c = C.ink; else if (d >= 7) { c = S[0]; if (d === 7) c = C.ink; else if (d === 8) c = mix(S[0], C.wool, .07); else if (((x ^ y) & 3) === 0 && (y & 1)) c = mix(S[0], C.wool, .018); }
    else { const z = Math.abs((al % 8) - 4); c = d === 1 || d === 6 ? S[2] : Math.abs(d - 2 - z * .75) < .9 ? C.wool : d - 2 > z * .75 ? S[1] : S[3]; if (d === 1) c = mix(S[2], C.wool, dy === 1 && y < h / 2 ? .45 : 0); c = weft(c, x, y); }
    p.set(x, y, c);
  }
  for (const [x, y] of [[1, 1], [w - 6, 1], [1, h - 6], [w - 6, h - 6]]) for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const q = Math.abs(i - 2) + Math.abs(j - 2); p.set(x + i, y + j, q <= 0 ? C.wool : q <= 1 ? C.madder2 : q <= 2 ? C.amber3 : C.ind0); }
  c = p.canvas(); if (panelCache.size > 60) panelCache.clear(); panelCache.set(key, c); return c;
}
/* a woven ribbon label used for buttons and headings */
function ribbonCanvas(w, h, state = 0) {
  const key = 'r' + w + 'x' + h + ':' + state; let c = panelCache.get(key); if (c) return c;
  const p = new Pix(w, h), S = [[C.plum, C.dusk, C.mauve], [C.madder1, C.madder2, C.amber3], [C.teal0, C.teal1, C.teal3], [0x241c34, 0x2e2542, 0x4a3d5e]][state];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const e = Math.min(x, w - 1 - x); if (e < 3) { if (y > 1 && y < h - 2 && (y % 3) !== 0) p.set(x, y, e < 1 ? C.sand : C.cream); continue; }
    const dy = Math.min(y, h - 1 - y); let v = dy === 0 ? C.ink : dy === 1 ? S[2] : S[0]; if (dy > 1 && e >= 4 && e < 8) v = Math.abs((y % 4) - 2) >= e - 5 ? S[2] : S[1]; if (e === 3) v = C.ink; p.set(x, y, v < 0 ? v : dy > 1 ? weft(v, x, y) : v);
  }
  c = p.canvas(); panelCache.set(key, c); return c;
}

/* ------------------------------------------------------------------ icons */
function buildIcons() {
  const m = { k: C.ink, w: C.wool, W: C.moon4, a: C.amber2, A: C.amber3, Y: C.amber4, r: C.madder1, R: C.madder2, p: C.madder3, t: C.teal2, T: C.teal3, i: C.ind1, I: C.ind3, s: C.steel1, S: C.steel3, b: C.brass0, B: C.brass2, n: C.sand };
  const R = {
    jump: ['.......w.......', '......www......', '.....wwwww.....', '....wwwwwww....', '...wwwwwwwww...', '......www......', '......www......', '......www......', '......nnn......', '...............', '...aa.aaa.aa...', '..aaaaaaaaaaa..'],
    flare: ['.......Y.......', '.Y.....Y.....Y.', '..A....A....A..', '...A.......A...', '......AAA......', '.....AYYYA.....', '....AYWWWYA....', 'YYA.AYWWWYA.AYY', '....AYWWWYA....', '.....AYYYA.....', '......AAA......', '...A.......A...', '..A....A....A..', '.Y.....Y.....Y.', '.......Y.......'],
    keg: ['..........Y....', '.........A.Y...', '.......nn......', '......n........', '...bBBBBBBb....', '..bRRpppRRRb...', '..kkkkkkkkkk...', '.bRRppppRRRRb..', '.bRRppwppRRRb..', '.bRRpwkwpRRRb..', '.bRRppwppRRRb..', '..kkkkkkkkkk...', '..bRRpppRRRb...', '...bbbbbbbb....'],
    charge: ['...............', '..sSSs...sSSs..', '.sS..Ss.sS..Ss.', '.S.S.SS.SS.S.S.', '.sS..sSSSs..Ss.', '..s.sSSSSSs.s..', '....SnnSnnS....', '....SnkSknS....', '....sSSSSSs....', '.....SSSSS.....', '.....sSkSs.....', '......SSS......', '......sss......'],
    rope: ['.......nw......', '.......wn......', '...w...nw...w..', '..www..wn..www.', '.w.w.w.nw.w.w.w', '...w...wn...w..', '...w...nw...w..', '.......wn......', '......nwwn.....', '.....nw..wn....', '.....wn..nw....', '.....nw..wn....', '......nwwn.....'],
    gear: ['.....www.....', '..w..www..w..', '.wwwwwwwwwww.', '..wwwwwwwww..', '..www...www..', 'wwww.....wwww', 'wwww.....wwww', 'wwww.....wwww', '..www...www..', '..wwwwwwwww..', '.wwwwwwwwwww.', '..w..www..w..', '.....www.....'],
    bead: ['..iiiii..', '.iIIiiii.', 'iIIiiiiii', 'iIiwwwiii', 'iiwwIwwii', 'iiwIkIwii', 'iiwwIwwii', 'iiiwwwiik', '.iiiiiik.', '..iiikk..'],
    lamp: ['....YY...', '...YAA...', '...AWA...', '....p....', '..BBBBB..', '.bBBBBBb.', 'b.bBBBb.b', '...bBb...', '..bBBBb..'],
    ribbon: ['.RR...RR.', '.RpR.RpR.', '..RpRpR..', '...RpR...', '..RpRpR..', '.RpR.RpR.', '.Rp...pR.', '.Rr...rR.'],
    down: ['...www...', '...www...', '...www...', '...www...', 'wwwwwwwww', '.wwwwwww.', '..wwwww..', '...www...', '....w....'],
  };
  ART.icon = {}; for (const k in R) ART.icon[k] = Pix.from(R[k], m).outline(C.ink).canvas();
  { const p = Pix.from(R.keg, m); p.outline(C.ink); ART.keg = p.canvas(); }
  /* HUD oil flask: glass shell and mask rows */
  { const w = 30, h = 34, p = new Pix(w, h), hf = y => y < 5 ? 5 : y < 9 ? lerp(5, 4, (y - 5) / 4) : y < 20 ? lerp(4, 13, Math.sin((y - 9) / 11 * Math.PI / 2)) : lerp(13, 5, Math.pow((y - 20) / 11, 1.7)); ART.flaskHalf = hf;
    const shell = new Pix(w, h); shell.span(2, 31, y => 14.5 - hf(y), y => 14.5 + hf(y), (x, y, a, b) => 0x120d1c); p.d.set(shell.d); p.outline(C.brass1); p.outline(C.ink);
    p.rect(8, 1, 14, 2, C.brass2); p.rect(8, 1, 14, 1, C.brass3); p.rect(9, 31, 12, 2, C.brass1); p.rect(9, 31, 12, 1, C.brass3); for (const s of [0, 29]) { p.set(s, 18, C.madder3); p.set(s, 19, C.madder2); }
    ART.flask = p.canvas(); }
}

/* ------------------------------------------------------------------- logo */
function buildLogo() {
  const L = {
    K: ['XX...XX', 'XX..XXX', 'XX.XXX.', 'XXXXX..', 'XXXX...', 'XXXX...', 'XXXXX..', 'XX.XXX.', 'XX..XXX', 'XX...XX'],
    A: ['...XX...', '..XXXX..', '..XXXX..', '.XX..XX.', '.XX..XX.', '.XX..XX.', 'XXXXXXXX', 'XXXXXXXX', 'XX....XX', 'XX....XX'],
    N: ['XX....XX', 'XXX...XX', 'XXXX..XX', 'XXXXX.XX', 'XX.XXXXX', 'XX..XXXX', 'XX...XXX', 'XX....XX', 'XX....XX', 'XX....XX'],
    D: ['XXXXX..', 'XXXXXX.', 'XX..XXX', 'XX...XX', 'XX...XX', 'XX...XX', 'XX...XX', 'XX..XXX', 'XXXXXX.', 'XXXXX..'],
    I: ['XXXX', '.XX.', '.XX.', '.XX.', '.XX.', '.XX.', '.XX.', '.XX.', '.XX.', 'XXXX'],
    L: ['XX....', 'XX....', 'XX....', 'XX....', 'XX....', 'XX....', 'XX....', 'XX....', 'XXXXXX', 'XXXXXX'],
  };
  const B = 3, word = 'KANDIL'; let W = 0; for (const c of word) W += L[c][0].length * B + 4;
  const p = new Pix(W + 6, 10 * B + 10); let x0 = 3; ART.logoDot = 0;
  for (const c of word) {
    const g = L[c]; if (c === 'I') ART.logoDot = x0 + 6;
    for (let j = 0; j < 10 * B; j++) for (let i = 0; i < g[0].length * B; i++) if (g[(j / B) | 0][(i / B) | 0] === 'X') {
      const z = Math.abs((i % 12) - 6), ramp = [C.amber4, C.amber3, C.amber2, C.madder3, C.madder2, C.madder1]; let v = clamp(Math.floor((j + z * .7) / 34 * 6), 0, 5), col = ramp[v];
      const up = j < 1 || g[((j - 1) / B) | 0][(i / B) | 0] !== 'X', dn = j >= 29 || g[((j + 1) / B) | 0][(i / B) | 0] !== 'X', lf = i < 1 || g[(j / B) | 0][((i - 1) / B) | 0] !== 'X';
      if (up) col = C.moon4; else if (lf) col = mix(col, C.wool, .45); else if (dn) col = C.madder0; else if ((j + z) % 9 === 0) col = mix(col, C.madder0, .35);
      p.set(x0 + i, 3 + j, weft(col, i, j));
    }
    x0 += g[0].length * B + 4;
  }
  p.outline(C.ink, true); p.outline(C.ink); const q = new Pix(p.w, p.h + 3); q.blit(p.map(() => 0x0b0814), 0, 3); q.blit(p, 0, 0); ART.logo = q.canvas();
}
