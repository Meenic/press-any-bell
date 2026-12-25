'use strict';
/* KANDİL — small maths helpers, random numbers, the master palette and the
   Pix class (an indexed drawing surface used to paint every sprite). */

const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const approach = (v, to, d) => v < to ? Math.min(to, v + d) : Math.max(to, v - d);
const damp = (v, to, k, dt) => lerp(to, v, Math.exp(-k * dt));
const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const easeIn = t => Math.pow(clamp(t, 0, 1), 3);
const easeInOut = t => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const easeBack = t => { t = clamp(t, 0, 1); const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const irand = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const sign = v => v < 0 ? -1 : v > 0 ? 1 : 0;

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* stable 0..1 hash of integer coordinates */
function hash2(x, y, s = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 2147483647 ^ 0x5bd1e995);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/* smooth value noise */
function vnoise(x, y, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(xi, yi, s), hash2(xi + 1, yi, s), u), lerp(hash2(xi, yi + 1, s), hash2(xi + 1, yi + 1, s), u), v);
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);

/* ------------------------------------------------------------------ palette
   Natural-dye colours: walnut, madder, saffron, indigo, turquoise, undyed wool */
const C = {
  ink: 0x120d1c, night: 0x1c1530, plum: 0x2b2044, dusk: 0x43305c, mauve: 0x6f4d7a, haze: 0xa67a92,
  wool: 0xf7efd9, cream: 0xe6d5b4, sand: 0xc9ab82, flax: 0x9a7b62, bark: 0x6a4a42, walnut: 0x422c33, soot: 0x281a26,
  madder0: 0x521a2c, madder1: 0x8a2733, madder2: 0xbf3f38, madder3: 0xe5694a, madder4: 0xf7a072,
  amber0: 0x7a3c22, amber1: 0xb86a24, amber2: 0xe59a2f, amber3: 0xf8c552, amber4: 0xfff0a8,
  teal0: 0x0f3844, teal1: 0x176468, teal2: 0x2b9c90, teal3: 0x66d1ac, teal4: 0xc2f5d2,
  ind0: 0x1b2352, ind1: 0x2c4391, ind2: 0x4674cf, ind3: 0x83b1ee, ind4: 0xd2ebfb,
  moon0: 0x5b5280, moon1: 0x8e86b4, moon2: 0xc3bcdc, moon3: 0xebe6f5, moon4: 0xffffff,
  leaf0: 0x23382f, leaf1: 0x44603a, leaf2: 0x7f9444, leaf3: 0xc2c560,
  skin0: 0xa35d4a, skin1: 0xd9946b, skin2: 0xf4c497,
  steel0: 0x4b4a68, steel1: 0x8488a6, steel2: 0xc4cddb, steel3: 0xf4f8f6,
  brass0: 0x6b3d24, brass1: 0xa9692a, brass2: 0xdba23c, brass3: 0xfbdc7c,
};
/* five strata, dark → light */
const RAMP = [
  [0x2e1d2b, 0x54333a, 0x7f4f45, 0xa9734f, 0xcf9c63, 0xecc98a],
  [0x2b1a2c, 0x4e2c3b, 0x7a4246, 0xa65e50, 0xcc8663, 0xe8b688],
  [0x101f2e, 0x1b3845, 0x2b5a5f, 0x468479, 0x74b096, 0xb5dcb8],
  [0x0e0b1e, 0x1c1738, 0x2e2757, 0x463f7e, 0x6c69ad, 0xa7b0dc],
  [0x1f1a38, 0x3b3560, 0x645b8c, 0x978db5, 0xcbbfd6, 0xf3ebef],
];
/* the five dye-stones, dark → light */
const DYE = [
  [C.amber0, C.amber1, C.amber2, C.amber3, C.amber4],
  [C.madder0, C.madder1, C.madder2, C.madder3, C.madder4],
  [C.teal0, C.teal1, C.teal2, C.teal3, C.teal4],
  [C.ind0, C.ind1, C.ind2, C.ind3, C.ind4],
  [C.moon0, C.moon1, C.moon2, C.moon3, C.moon4],
];
const css = c => '#' + (c & 0xffffff).toString(16).padStart(6, '0');
const rgba = (c, a) => `rgba(${c >> 16 & 255},${c >> 8 & 255},${c & 255},${a})`;
const mix = (a, b, t) => {
  const f = s => Math.round(lerp(a >> s & 255, b >> s & 255, t));
  return f(16) << 16 | f(8) << 8 | f(0);
};

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, w); c.height = Math.max(1, h);
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  c.g = g; return c;
}

/* ---------------------------------------------------------------- Pix */
class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Int32Array(w * h).fill(-1); }
  static from(rows, map) {
    const p = new Pix(Math.max(...rows.map(r => r.length)), rows.length);
    rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = map[r[x]]; if (c !== undefined) p.set(x, y, c); } });
    return p;
  }
  set(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : -1; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  line(x0, y0, x1, y1, c, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (;;) {
      if (th <= 1) this.set(x0, y0, c); else this.rect(x0 - (th >> 1), y0 - (th >> 1), th, th, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; }
    }
    return this;
  }
  ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.set(x, y, typeof c === 'function' ? c(x, y) : c);
    return this;
  }
  /* fill between two x-edges, row by row */
  span(y0, y1, fl, fr, c) {
    for (let y = y0; y <= y1; y++) { const a = Math.round(fl(y)), b = Math.round(fr(y)); for (let x = a; x <= b; x++) this.set(x, y, typeof c === 'function' ? c(x, y, a, b) : c); }
    return this;
  }
  blit(p, x, y, flip = false) {
    for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const c = p.d[j * p.w + (flip ? p.w - 1 - i : i)]; if (c >= 0) this.set(x + i, y + j, c); }
    return this;
  }
  map(f) { const p = new Pix(this.w, this.h); for (let i = 0; i < this.d.length; i++) p.d[i] = this.d[i] < 0 ? -1 : f(this.d[i], i % this.w, (i / this.w) | 0); return p; }
  outline(c, diag = false) {
    const s = this.d.slice(), w = this.w, h = this.h;
    const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && s[y * w + x] >= 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (s[y * w + x] < 0)
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) || (diag && (at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) this.d[y * w + x] = c;
    return this;
  }
  mirror() { const p = new Pix(this.w * 2 - 1, this.h); p.blit(this, 0, 0); p.blit(this, this.w - 1, 0, true); return p; }
  scale2x() {
    const p = new Pix(this.w * 2, this.h * 2);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const e = this.get(x, y), a = this.get(x, y - 1), b = this.get(x + 1, y), c = this.get(x - 1, y), d = this.get(x, y + 1);
      p.set(2 * x, 2 * y, c === a && c !== d && a !== b ? a : e);
      p.set(2 * x + 1, 2 * y, a === b && a !== c && b !== d ? b : e);
      p.set(2 * x, 2 * y + 1, d === c && d !== b && c !== a ? c : e);
      p.set(2 * x + 1, 2 * y + 1, b === d && b !== a && d !== c ? d : e);
    }
    return p;
  }
  canvas() {
    const c = makeCanvas(this.w, this.h), id = c.g.createImageData(this.w, this.h), o = id.data;
    for (let i = 0; i < this.d.length; i++) { const v = this.d[i]; if (v >= 0) { o[i * 4] = v >> 16 & 255; o[i * 4 + 1] = v >> 8 & 255; o[i * 4 + 2] = v & 255; o[i * 4 + 3] = 255; } }
    c.g.putImageData(id, 0, 0); return c;
  }
}
/* white silhouette of a canvas, for hit flashes */
function silhouette(cv, color = '#fff') {
  const c = makeCanvas(cv.width, cv.height); c.g.drawImage(cv, 0, 0);
  c.g.globalCompositeOperation = 'source-in'; c.g.fillStyle = color; c.g.fillRect(0, 0, c.width, c.height); return c;
}
