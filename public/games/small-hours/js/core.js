'use strict';
/* SMALL HOURS - core: constants, maths, palette, pixel pen, input */
const W = 480, H = 270;
const ROOM = { l: 20, r: 460, t: 22, b: 242 };          // inside faces of the room
const DOLL = { x: 192, y: 160, w: 96, h: 54 };          // the dollhouse: exactly 1/5 of the screen
const BOARD_W = 40, BOARDS = 11;                         // floorboards, each a note

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const approach = (v, t, d) => v < t ? Math.min(v + d, t) : Math.max(v - d, t);
const TAU = Math.PI * 2;
const hyp = Math.hypot;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];

const P = {
  ink: '#0a0911', ink1: '#12101c', ink2: '#1c1828', ink3: '#2a2338', ink4: '#3c3350',
  wall0: '#1d3240', wall1: '#274550', wall2: '#33595f', wall3: '#437271', wall4: '#5f9488', wall5: '#8abba3',
  wood0: '#1f1119', wood1: '#381d22', wood2: '#57302a', wood3: '#7c4934', wood4: '#a56b40', wood5: '#cc9656', wood6: '#ecc585',
  red0: '#45162a', red1: '#71243a', red2: '#a63a45', red3: '#d25f52', red4: '#ef9470',
  gold0: '#5e3a1f', gold1: '#8f5f28', gold2: '#c98f3a', gold3: '#f0c25c', gold4: '#fdeaa6',
  cream0: '#8a7a6b', cream1: '#b8a488', cream2: '#dccaa2', cream3: '#f2e6c4', cream4: '#fffaea',
  blue0: '#141c3c', blue1: '#1f3260', blue2: '#2f5a8a', blue3: '#4a90b4', blue4: '#83c9d2', blue5: '#c8f0e8',
  green0: '#1e3328', green1: '#305038', green2: '#4e7c42', green3: '#83ad56', green4: '#c2d982',
  vio0: '#2a1d42', vio1: '#48336a', vio2: '#745490', vio3: '#a883b4', vio4: '#d9bcd8',
  iron0: '#14131c', iron1: '#23222f', iron2: '#383746', iron3: '#565566', iron4: '#80808f', iron5: '#b4b3bd',
  skin0: '#9c5a4c', skin1: '#cf8a6c', skin2: '#f1bf98', skin3: '#ffe0bf',
  hair0: '#26151f', hair1: '#41232e', hair2: '#6a3d40', hair3: '#94604f',
  must0: '#7a4824', must1: '#b07430', must2: '#dfa244', must3: '#f7cf74',
  navy0: '#1a2244', navy1: '#2b3a68', navy2: '#435b90', navy3: '#6b88b8',
  copper0: '#5a2a22', copper1: '#8f4a30', copper2: '#c97a48', copper3: '#f0b07a',
};

function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgb = (r, g, b) => '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return rgb(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)); };

/* A pixel pen: everything in the game is drawn with these few strokes. */
class Pen {
  constructor(w, h) { this.c = w.getContext ? w : mk(w, h); this.g = this.c.getContext('2d'); this.g.imageSmoothingEnabled = false; }
  px(x, y, c) { this.g.fillStyle = c; this.g.fillRect(x | 0, y | 0, 1, 1); return this; }
  r(x, y, w, h, c) { this.g.fillStyle = c; this.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); return this; }
  box(x, y, w, h, c) { this.r(x, y, w, 1, c); this.r(x, y + h - 1, w, 1, c); this.r(x, y, 1, h, c); this.r(x + w - 1, y, 1, h, c); return this; }
  clr(x, y, w, h) { this.g.clearRect(x, y, w, h); return this; }
  line(x0, y0, x1, y1, c, t = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    this.g.fillStyle = c; const o = (t - 1) >> 1;
    for (; ;) { this.g.fillRect(x0 - o, y0 - o, t, t); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
    return this;
  }
  disc(cx, cy, r, c) { this.g.fillStyle = c; const R = Math.ceil(r); for (let y = -R; y <= R; y++) { const w = Math.sqrt(Math.max(0, r * r - y * y)); if (r * r < y * y) continue; const x0 = Math.round(cx - w), x1 = Math.round(cx + w); this.g.fillRect(x0, Math.round(cy + y), x1 - x0 + 1, 1); } return this; }
  ell(cx, cy, rx, ry, c) { this.g.fillStyle = c; for (let y = -Math.ceil(ry); y <= ry; y++) { const k = 1 - (y * y) / (ry * ry); if (k < 0) continue; const w = rx * Math.sqrt(k); const x0 = Math.round(cx - w), x1 = Math.round(cx + w); this.g.fillRect(x0, Math.round(cy + y), x1 - x0 + 1, 1); } return this; }
  dith(x, y, w, h, c, lv) { this.g.fillStyle = c; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (BAYER[((y + j) & 3) * 4 + ((x + i) & 3)] < lv) this.g.fillRect(x + i, y + j, 1, 1); return this; }
  gradV(x, y, w, h, cols) { const n = cols.length - 1; for (let j = 0; j < h; j++) { const t = j / Math.max(1, h - 1) * n, k = Math.min(n - 1, t | 0), f = t - k; this.r(x, y + j, w, 1, cols[k]); this.dith(x, y + j, w, 1, cols[k + 1], f * 16); } return this; }
  /* ascii art */
  spr(rows, map, x = 0, y = 0, flip = false) {
    for (let j = 0; j < rows.length; j++) { const s = rows[j]; for (let i = 0; i < s.length; i++) { const c = map[s[i]]; if (c) { this.g.fillStyle = c; this.g.fillRect(x + (flip ? s.length - 1 - i : i), y + j, 1, 1); } } }
    return this;
  }
  /* planks of wood with grain; d='h'|'v' */
  wood(x, y, w, h, ramp, seed = 1, d = 'h', dens = 0.5) {
    const R = rng(seed * 7919 + x * 31 + y * 17); this.r(x, y, w, h, ramp[1]);
    const n = (d === 'h' ? h : w);
    for (let k = 0; k < n; k++) {
      let p = R() * 10 | 0; const len = d === 'h' ? w : h;
      while (p < len) { const l = 4 + R() * 18 | 0; if (R() < dens) { const c = R() < .55 ? ramp[0] : ramp[2]; const L = Math.min(l, len - p); if (d === 'h') this.r(x + p, y + k, L, 1, c); else this.r(x + k, y + p, 1, L, c); } p += l + (R() * 8 | 0); }
    }
    return this;
  }
  bevel(x, y, w, h, hi, lo) { this.r(x, y, w, 1, hi); this.r(x, y, 1, h, hi); this.r(x, y + h - 1, w, 1, lo); this.r(x + w - 1, y, 1, h, lo); return this; }
  img(s, x, y) { this.g.drawImage(s, Math.round(x), Math.round(y)); return this; }
}
/* capsule-field painter for organic forms (the giant hand, loaves, fruit) */
function blobs(w, h, parts, ramp, opt = {}) {
  const p = new Pen(w, h), im = p.g.createImageData(w, h), cols = ramp.map(hex), D = new Float32Array(w * h), K = opt.k || 2.5;
  const f = (x, y) => { let d = 1e9; for (const q of parts) { const [x0, y0, r0, x1 = x0, y1 = y0, r1 = r0] = q; const vx = x1 - x0, vy = y1 - y0, L = vx * vx + vy * vy; const t = L ? clamp(((x - x0) * vx + (y - y0) * vy) / L, 0, 1) : 0; const e = hyp(x - x0 - vx * t, y - y0 - vy * t) - lerp(r0, r1, t); const hh = clamp(.5 + .5 * (d - e) / K, 0, 1); d = lerp(d, e, hh) - K * hh * (1 - hh); } return d; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) D[y * w + x] = f(x + .5, y + .5);
  const lx = opt.lx ?? -.5, ly = opt.ly ?? -.8, rad = opt.rad || 9;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = D[y * w + x]; if (d > 0) continue; const i = (y * w + x) * 4; let c;
    if (d > -1.05 && !opt.noline) c = cols[0]; else {
      const gx = f(x + 1.5, y + .5) - f(x - .5, y + .5), gy = f(x + .5, y + 1.5) - f(x + .5, y - .5); const m = clamp(1 + d / rad, 0, 1);
      let v = .55 + (gx * lx + gy * ly) * m * .42 + (opt.tex ? opt.tex(x, y) : 0); v += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - .5) * (opt.dither ?? .1);
      c = cols[clamp(1 + (v * (cols.length - 1) | 0), 1, cols.length - 1)];
    }
    im.data[i] = c[0]; im.data[i + 1] = c[1]; im.data[i + 2] = c[2]; im.data[i + 3] = 255;
  }
  p.g.putImageData(im, 0, 0); return p.c;
}
function flipX(c) { const o = mk(c.width, c.height), g = o.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return o; }
function flipY(c) { const o = mk(c.width, c.height), g = o.getContext('2d'); g.translate(0, c.height); g.scale(1, -1); g.drawImage(c, 0, 0); return o; }

/* ---------- 4x5 cross-stitch alphabet ---------- */
const GLYPHS = {
  A: '.##.#..######..##..#', B: '###.#..####.#..####.', C: '.####...#...#....###', D: '###.#..##..##..####.', E: '#####...###.#...####', F: '#####...###.#...#...', G: '.####...#.###..#.###', H: '#..##..######..##..#', I: '###..#...#...#..###.', J: '..##...#...##..#.##.', K: '#..##.#.##..#.#.#..#', L: '#...#...#...#...####', M: '#...###.###.#.##...##...#', N: '#..###.##.###..##..#', O: '.##.#..##..##..#.##.', P: '###.#..####.#...#...', Q: '.##.#..##..##.#..#.#', R: '###.#..####.#.#.#..#', S: '.####....##....####.', T: '###..#...#...#...#..', U: '#..##..##..##..#.##.', V: '#..##..##..#.##..##.', W: '#...##...##.#.###.###...#', X: '#..##..#.##.#..##..#', Y: '#.#.#.#..#...#...#..', Z: '####...#.##.#...####',
  0: '.##.#.####.##..#.##.', 1: '.#..##...#...#..###.', 2: '###....#.##.#...####', 3: '###....#.##....####.', 4: '#.#.#.#.####..#...#.', 5: '#####...###....####.', 6: '.##.#...###.#..#.##.', 7: '####...#..#..#...#..', 8: '.##.#..#.##.#..#.##.', 9: '.##.#..#.###...#.##.',
  '.': '................#...', ',': '............#...#...', "'": '#...#...............', '!': '#...#...#.......#...', '?': '###....#.##......#..', '-': '........###.........', ':': '....#.......#.......', '/': '...#..#..#..#...#...', '(': '.#..#...#...#....#..', ')': '#....#...#...#..#...', '+': '.....#..###..#......', '<': '..#..#..#....#....#.', '>': '#....#....#..#..#...', '&': '.#..#.#..#..#.#..#.#', '"': '#.#.#.#.............', '%': '#..#..#..#..#..#....',
};
const GW = { M: 5, W: 5, I: 3, T: 3, Y: 3, '.': 1, ',': 1, "'": 1, '!': 1, ':': 1, '-': 3, 1: 3, '(': 2, ')': 2, '+': 3, '<': 3, '>': 3, '"': 3, ' ': 3 };
const glyphW = ch => GW[ch] || 4;
const textW = s => { let w = 0; for (const c of s) w += glyphW(c) + 1; return w - 1; };
function drawText(g, s, x, y, c, shade) {
  for (const ch of s) {
    const G = GLYPHS[ch], n = G && G.length / 5; if (G) for (let i = 0; i < G.length; i++) if (G[i] === '#') { const X = x + i % n, Y = y + (i / n | 0); g.fillStyle = shade && ((X + Y) & 1) ? shade : c; g.fillRect(X, Y, 1, 1); }
    x += glyphW(ch) + 1;
  } return x;
}

/* ---------- input ---------- */
const In = { l: 0, r: 0, u: 0, d: 0, jump: 0, act: 0, pj: 0, pa: 0, any: 0, pu: 0, pd: 0, pl: 0, pr: 0, hint: 0, menu: 0, touch: false, lock: 0 };
const KEYMAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'jump', KeyZ: 'jump', KeyK: 'jump', KeyE: 'act', KeyX: 'act', Enter: 'act', KeyJ: 'act', KeyH: 'hint', Escape: 'menu', KeyP: 'menu' };
const held = {};
function press(k) { if (held[k]) return; held[k] = 1; In.any = 8; if (k === 'jump') In.pj = 8; else if (k === 'act') In.pa = 6; else if (k === 'u') In.pu = 4; else if (k === 'd') In.pd = 4; else if (k === 'l') In.pl = 4; else if (k === 'r') In.pr = 4; else if (k === 'hint') In.hint = 2; else if (k === 'menu') In.menu = 2; }
function release(k) { held[k] = 0; }
addEventListener('keydown', e => { const k = KEYMAP[e.code]; if (e.metaKey || e.ctrlKey || e.altKey) return; if (k) { press(k); e.preventDefault(); } else In.any = 8; if (window.onGesture) onGesture(); });
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) release(k); });
addEventListener('blur', () => { for (const k in held) held[k] = 0; });
let padPrev = {};
function readPad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : []; let p = null; try { for (const q of pads) if (q && q.connected) { p = q; break; } } catch (e) { return; } if (!p) return;
  const b = i => p.buttons[i] && p.buttons[i].pressed, ax = p.axes[0] || 0, ay = p.axes[1] || 0;
  const now = { l: b(14) || ax < -.35, r: b(15) || ax > .35, u: b(12) || ay < -.5, d: b(13) || ay > .5, jump: b(0), act: b(2) || b(1), hint: b(3), menu: b(9) };
  for (const k in now) if (now[k] !== !!padPrev[k]) { now[k] ? (press(k), window.onGesture && onGesture()) : release(k); } padPrev = now;
}
function tickInput() { readPad(); for (const k of ['l', 'r', 'u', 'd', 'jump', 'act']) In[k] = held[k] ? 1 : 0; }
function decayInput() { for (const k of ['pj', 'pa', 'pu', 'pd', 'pl', 'pr', 'hint', 'menu', 'any']) if (In[k] > 0) In[k]--; }
