'use strict';
/* Stone, ore and everything set into it. Tiles are shaded per pixel from the
   exposed edges inward, so tunnels get rounded, lit rims without a tileset. */

const TILE = 16;
const T = { AIR: 0, ROCK: 1, HARD: 2, ORE0: 3, ORE1: 4, ORE2: 5, ORE3: 6, ORE4: 7, GAS: 8, BOULDER: 9, SEAL: 10, MAGMA: 11, BRICK: 12, OLIVE: 13, CRYSTAL: 14 };
const TEX = [], TEXN = 64;

function buildTextures() {
  const wrapd = (a, b) => { const d = Math.abs(a - b) % TEXN; return Math.min(d, TEXN - d); };
  const rng = mulberry(77);
  const mk = fn => { const a = new Uint8Array(TEXN * TEXN); for (let y = 0; y < TEXN; y++) for (let x = 0; x < TEXN; x++) a[y * TEXN + x] = fn(x, y); return a; };
  const stamp = (a, x, y, v) => { a[((y % TEXN + TEXN) % TEXN) * TEXN + ((x % TEXN + TEXN) % TEXN)] = v; };
  const pebble = (a, cx, cy, rx, ry, hi, mid, lo) => { for (let y = -ry; y <= ry + 1; y++) for (let x = -rx; x <= rx; x++) { const e = (x / (rx + .3)) ** 2 + (y / (ry + .3)) ** 2; if (e <= 1) stamp(a, cx + x, cy + y, y < 0 && x <= 0 ? hi : y >= ry && ry > 0 ? lo : mid); else if (y === ry + 1 && Math.abs(x) < rx) stamp(a, cx + x, cy + y, lo); } };
  const voronoi = (n, seed) => {
    const r = mulberry(seed), pts = []; let tries = 0;
    while (pts.length < n && tries++ < 4000) { const q = [r() * TEXN, r() * TEXN, r()]; if (pts.every(p => Math.hypot(wrapd(p[0], q[0]), wrapd(p[1], q[1])) > TEXN / Math.sqrt(n) * .72)) pts.push(q); }
    return (x, y) => { let a = 1e9, b = 1e9, id = 0; pts.forEach((p, i) => { const d = Math.hypot(wrapd(p[0], x), wrapd(p[1], y) * 1.15); if (d < a) { b = a; a = d; id = i; } else if (d < b) b = d; }); let dx = x - pts[id][0], dy = y - pts[id][1]; if (dx > 32) dx -= 64; if (dx < -32) dx += 64; if (dy > 32) dy -= 64; if (dy < -32) dy += 64; return { e: b - a, id, r: pts[id][2], dx, dy }; };
  };
  /* tuff: soft bedded ash with pumice pebbles */
  {
    const beds = [[4, 2, 4], [10, 1, 2], [17, 3, 4], [24, 1, 2], [30, 2, 2], [38, 1, 4], [44, 3, 4], [51, 1, 2], [57, 2, 2]];
    const a = mk((x, y) => {
      let v = 3; const w = Math.round(1.6 * Math.sin(x / TEXN * TAU + 1) + 1.1 * Math.sin(x / TEXN * TAU * 3));
      for (const [by, th, c] of beds) { const d = ((y - by - w) % TEXN + TEXN) % TEXN; if (d < th && hash2(Math.floor(((x + by * 5) % TEXN) / 7), by, 4) > .28) v = c; }
      return v;
    });
    for (let i = 0; i < 17; i++) pebble(a, irandR(rng, 64), irandR(rng, 64), 1 + irandR(rng, 3), irandR(rng, 2), 5, 4, 2);
    for (let i = 0; i < 16; i++) { const x = irandR(rng, 64), y = irandR(rng, 64); stamp(a, x, y, 2); stamp(a, x + 1, y, 2); stamp(a, x, y + 1, 4); stamp(a, x + 1, y + 1, 4); }
    TEX.push(a);
  }
  /* city tuff: chisel strokes left by whoever carved it */
  {
    const a = mk(() => 3);
    for (let gy = 0; gy < 8; gy++) for (let gx = 0; gx < 8; gx++) {
      const h = hash2(gx, gy, 9), dir = h > .5 ? 1 : -1, n = 2 + irandR(rng, 2);
      for (let k = 0; k < n; k++) { const sx = gx * 8 + k * 3 + 1, sy = gy * 8 + irandR(rng, 3), len = 3 + irandR(rng, 3); for (let j = 0; j < len; j++) { stamp(a, sx + j * dir, sy + j, 2); stamp(a, sx + j * dir + 1, sy + j, h > .3 ? 4 : 3); } }
    }
    for (let i = 0; i < 7; i++) pebble(a, irandR(rng, 64), irandR(rng, 64), 2, 1, 5, 4, 2);
    TEX.push(a);
  }
  /* cistern limestone: water-worn boulders packed tight */
  { const v = voronoi(17, 5); TEX.push(mk((x, y) => { const q = v(x, y); if (q.e < 1.5) return 1; if (q.e < 3) return q.dy < 0 || q.dx < -4 ? 4 : 2; const l = q.dy * .8 + q.dx * .4; return l < -4.5 ? 4 : l > 3.5 ? 2 : 3; })); }
  /* obsidian: conchoidal facets with razor glints */
  { const v = voronoi(20, 12), u = voronoi(46, 31); TEX.push(mk((x, y) => { const q = v(x, y), s = u(x, y); if (q.e < 1.1) return 0; const f = (q.id * 7 + (s.id % 5) * 3) % 7; if (s.e < .9 && f > 3) return 4; return q.e < 2.4 && q.dy < 0 ? 4 : [1, 2, 2, 3, 2, 3, 1][f]; })); }
  /* garden marble: pale, veined */
  { const v = voronoi(9, 21); TEX.push(mk((x, y) => { const q = v(x, y), w = Math.sin(x / TEXN * TAU * 2 + Math.sin(y / TEXN * TAU * 2) * 2.2 + y / TEXN * TAU); if (q.e < 1) return 2; if (Math.abs(w) < .07) return 2; if (Math.abs(w - .16) < .06) return 4; return q.e < 2.6 && q.dy < 0 ? 5 : q.r > .55 ? 4 : 3; })); }
}
const irandR = (r, n) => Math.floor(r() * n);

/* --------------------------------------------- ore clusters and set-pieces */
function buildOres() {
  const o = []; ART.ore = o; ART.oreSolo = [];
  const gem = (p, x, y, s, k, d) => {
    if (k === 0) { /* amber: honey drops with a trapped gleam */ p.ell(x, y + .5, s, s * 1.05, (a, b) => b > y + s * .45 ? d[1] : a < x - s * .2 && b < y ? d[3] : d[2]); p.set(x - s * .4, y - s * .4, d[4]); if (s > 2) p.set(x + 1, y + 1, d[0]); }
    if (k === 1) { /* carnelian: banded hexagons */ const r = Math.round(s); for (let j = -r; j <= r; j++) { const w = r - Math.max(0, Math.abs(j) - Math.ceil(r / 2)); for (let i = -w; i <= w; i++) p.set(x + i, y + j, j === 0 && r > 1 ? d[4] : j < 0 ? (i < 0 ? d[3] : d[2]) : (i > 0 ? d[1] : d[2])); } p.set(x - r + 1, y - 1, d[4]); }
    if (k === 2) { /* turquoise: matrix-veined nuggets */ p.ell(x, y, s * 1.25, s * .9, (a, b) => b > y + s * .3 ? d[1] : b < y - s * .3 ? d[3] : d[2]); p.set(x, y, d[0]); p.set(x + 1, y + 1, d[0]); p.set(x - 1, y - s * .6, d[4]); if (s > 2) p.set(x - 2, y + 1, d[0]); }
    if (k === 3) { /* lapis: cubes flecked with pyrite */ const r = Math.round(s); p.rect(x - r, y - r, r * 2, 2, d[3]); p.rect(x - r, y - r + 2, r, r * 2 - 1, d[2]); p.rect(x, y - r + 2, r, r * 2 - 1, d[1]); p.set(x - r, y - r, d[4]); p.set(x - 1, y + 1, C.amber3); p.set(x + r - 1, y, C.amber2); }
    if (k === 4) { /* moonstone: upright shards */ const h = Math.round(s * 2.2); for (let j = 0; j < h; j++) { const w = j < 2 ? 0 : 1; for (let i = -w; i <= w; i++) p.set(x + i, y - s + j, i < 0 ? d[4] : i > 0 ? d[1] : d[3]); } p.set(x, y - s, d[4]); p.set(x, y + h - s - 1, d[2]); }
  };
  const lay = [[[5, 5, 2.6], [11, 9, 3], [5, 12, 1.8], [12, 3, 1.4]], [[8, 7, 3.2], [3, 11, 1.8], [13, 12, 2], [13, 4, 1.4]], [[4, 8, 2.8], [10, 5, 2.2], [11, 12, 2.6], [5, 13, 1.2]]];
  for (let k = 0; k < 5; k++) {
    o.push(lay.map(L => { const p = new Pix(16, 16); for (const [x, y, s] of L) gem(p, x, y, s, k, DYE[k]); return p.outline(mix(DYE[k][0], C.ink, .6)).canvas(); }));
    const s = new Pix(9, 9); gem(s, 4, 4, k === 4 ? 3 : 2.6, k, DYE[k]); ART.oreSolo.push(s.outline(C.ink).canvas());
  }
  /* olive root: the oil that keeps a kandil burning */
  { const p = new Pix(16, 16); p.line(0, 4, 5, 7, 0x6a4a32, 2); p.line(5, 7, 10, 6, 0x8a6442, 2); p.line(10, 6, 15, 10, 0x6a4a32, 2); p.line(5, 8, 4, 14, 0x6a4a32); p.line(10, 7, 12, 1, 0x8a6442); for (const [x, y] of [[4, 4], [11, 11], [8, 10], [13, 4]]) { p.ell(x, y, 2, 2.4, (a, b) => a < x && b < y ? C.leaf3 : b > y ? C.leaf1 : C.leaf2); p.set(x - 1, y - 1, 0xf2f2a8); } p.line(7, 4, 9, 2, C.leaf2); p.line(1, 9, 3, 11, C.leaf2); ART.olive = p.outline(0x1d2a22).canvas(); }
  /* firedamp blister */
  ART.gas = [0, 1, 2, 3].map(f => { const p = new Pix(16, 16), b = [0, .5, 1, .5][f]; p.ell(8, 8, 5.4 + b, 5.2 + b, (x, y) => { const e = Math.hypot(x - 8, y - 8); return e > 4.6 + b ? 0x3f5a2a : e > 3 ? 0x8fae3a : 0xd8ea6a; }); p.ell(4, 13, 1.6, 1.5, 0x8fae3a); p.ell(13, 3, 1.8, 1.6, 0x8fae3a); p.rect(6, 5, 2, 2, 0xfbffc8); p.set(5, 7, 0xfbffc8); return p.outline(0x24321c).canvas(); });
  /* boulder */
  { const p = new Pix(16, 16); p.ell(8, 8, 7.4, 7.2, (x, y) => { const l = (x - 8) * .6 + (y - 8); return l < -5 ? 0xe8d3b0 : l < -1.5 ? 0xb99a83 : l < 4 ? 0x86695f : 0x573f49; }); p.line(5, 4, 8, 8, 0x573f49); p.line(8, 8, 7, 12, 0x573f49); p.line(9, 8, 12, 9, 0x573f49); p.set(6, 4, 0xe8d3b0); ART.boulder = p.outline(C.ink).canvas(); }
  /* glowing crystal of the garden */
  { const p = new Pix(16, 16); const sh = (x, y, h, l, w) => p.span(y - h, y, yy => x - Math.min(w, (yy - (y - h)) * .7) + l * (y - yy) * .12, yy => x + Math.min(w, (yy - (y - h)) * .7) + l * (y - yy) * .12, (a, b, s, e) => a === s ? C.teal4 : a === e ? C.teal2 : C.teal3); sh(4, 15, 8, -2, 1.6); sh(12, 15, 9, 2, 1.6); sh(8, 15, 13, 0, 2.3); ART.crystal = p.outline(C.teal0).canvas(); }
  /* cracks, three stages */
  ART.crack = [0, 1, 2].map(k => { const p = new Pix(16, 16), c = 0x140c1a, L = [[[8, 7, 5, 4], [8, 7, 11, 5], [8, 7, 9, 11]], [[5, 4, 2, 5], [11, 5, 13, 2], [9, 11, 6, 14], [8, 7, 4, 9]], [[2, 5, 0, 2], [13, 2, 15, 6], [6, 14, 8, 15], [4, 9, 1, 12], [9, 11, 14, 12], [11, 5, 15, 9], [5, 4, 7, 0]]]; for (let i = 0; i <= k; i++) for (const l of L[i]) p.line(...l, c); return p.canvas(); });
}

/* ------------------------------------------------------- per-pixel tiles */
const EDGE_N = new Uint8Array(256); { let v = 1; for (let i = 0; i < 256; i++) { const h = hash2(i, 5, 5); v = clamp(v + (h > .66 ? 1 : h < .33 ? -1 : 0), 0, 2); EDGE_N[i] = v; } }
const stratumOf = ty => ty < STRATA_END[0] ? 0 : ty < STRATA_END[1] ? 1 : ty < STRATA_END[2] ? 2 : ty < STRATA_END[3] ? 3 : 4;
const STRATA_END = [44, 96, 152, 212, 268];

/* paint one tile into an ImageData whose origin is world pixel (ox,oy) */
function paintTile(img, ox, oy, world, tx, ty) {
  const W = img.width, H = img.height, D = img.data, t = world.get(tx, ty), px0 = tx * TILE - ox, py0 = ty * TILE - oy;
  const st = world.strat(tx, ty), ramp = RAMP[st], tex = TEX[st];
  const put = (x, y, c) => { const X = px0 + x, Y = py0 + y; if (X < 0 || Y < 0 || X >= W || Y >= H) return; const i = (Y * W + X) * 4; if (c < 0) { D[i + 3] = 0; return; } D[i] = c >> 16 & 255; D[i + 1] = c >> 8 & 255; D[i + 2] = c & 255; D[i + 3] = 255; };
  const solid = (x, y) => world.solid(tx + x, ty + y);
  /* ---- back wall */
  const bg = ty < 0 ? 0 : world.bgAt(tx, ty), openAbove = !solid(0, -1), openL = !solid(-1, 0), openR = !solid(1, 0);
  const wall = (x, y) => {
    if (ty < 0) return -1;
    const wx = tx * TILE + x, wy = ty * TILE + y;
    let v;
    if (bg === 1) { /* dressed masonry of the carved rooms */
      const row = Math.floor(wy / 8), off = row % 2 ? 8 : 0, bx = ((wx + off) % 16 + 16) % 16, by = ((wy % 8) + 8) % 8;
      v = by === 7 || bx === 15 ? 0 : by === 0 ? 2 : bx === 0 ? 2 : 1; if (v === 1 && hash2(Math.floor((wx + off) / 16), row, 3) > .72) v = 2;
      const c = ramp[v]; return mix(c, 0x1a1130, .34);
    }
    v = tex[((wy + 23) & 63) * 64 + ((wx + 37) & 63)]; v = v >= 4 ? 2 : v >= 3 ? 1 : v >= 2 ? 1 : 0;
    if (hash2(wx >> 3, wy >> 3, 8) > .8 && v === 1) v = 2;
    return mix(ramp[v], 0x150e28, v === 2 ? .52 : .42);
  };
  if (t === T.AIR || t === T.CRYSTAL) {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      let c = wall(x, y);
      if (c >= 0) { /* contact shadow where rock meets the open wall */
        const s = (!openAbove && y < 4 ? 4 - y : 0) + (!openL && x < 2 ? 1 : 0) + (!openR && x > 13 ? 1 : 0);
        if (s > 0) c = mix(c, C.ink, Math.min(.75, s * .2));
      }
      put(x, y, c);
    }
    return;
  }
  const U = !solid(0, -1), Dn = !solid(0, 1), L = !solid(-1, 0), R = !solid(1, 0), UL = !solid(-1, -1), UR = !solid(1, -1), DL = !solid(-1, 1), DR = !solid(1, 1);
  const wx0 = tx * TILE, wy0 = ty * TILE, seal = t === T.SEAL && tx > 0 && tx < WW - 1, bed = t === T.SEAL && !seal, brick = t === T.BRICK, hard = t === T.HARD, magma = t === T.MAGMA, flat = seal || brick;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const wx = wx0 + x, wy = wy0 + y;
    const nu = flat ? 0 : EDGE_N[wx & 255], nd = flat ? 0 : EDGE_N[(wx + 91) & 255], nl = flat ? 0 : EDGE_N[(wy + 37) & 255], nr = flat ? 0 : EDGE_N[(wy + 171) & 255];
    let d = 99, side = 0;
    if (U) { const e = y - nu; if (e < d) { d = e; side = 1; } }
    if (Dn) { const e = 15 - y - nd; if (e < d) { d = e; side = 3; } }
    if (L) { const e = x - nl; if (e < d) { d = e; side = 2; } }
    if (R) { const e = 15 - x - nr; if (e < d) { d = e; side = 4; } }
    if (!flat) { /* round the outer corners */
      const rc = 5, cr = (a, b, on, sd) => { if (on && a < rc && b < rc) { const q = rc - Math.hypot(rc - a - .5, rc - b - .5) - .6; if (q < d) { d = Math.floor(q); side = sd; } } };
      cr(x, y, U && L, 1); cr(15 - x, y, U && R, 1); cr(x, 15 - y, Dn && L, 3); cr(15 - x, 15 - y, Dn && R, 3);
    }
    if (d < 0) { put(x, y, wall(x, y)); continue; }
    let c, v;
    if (seal) { /* sealed threshold: basalt courses with a carved zigzag */
      const r = wy % 16, zz = Math.abs(((wx % 16) + 16) % 16 - 8); v = r === 15 ? 0 : r === 0 ? 3 : (((wx + (Math.floor(wy / 16) % 2) * 8) % 16) + 16) % 16 === 15 ? 0 : 1; c = [0x120d1c, 0x2a2338, 0x3a3150, 0x5a4d72][v]; if (Math.abs(r - 4 - zz) < 1.2) c = C.brass1; else if (Math.abs(r - 5 - zz) < 1.2) c = 0x1c1528;
    } else if (brick) {
      const row = Math.floor(wy / 8), off = row % 2 ? 8 : 0, bx = ((wx + off) % 16 + 16) % 16, by = wy & 7, h = hash2(Math.floor((wx + off) / 16), row, 3);
      v = by === 7 || bx === 15 ? 1 : by === 0 || bx === 0 ? 5 : h > .7 ? 4 : h < .2 ? 2 : 3; c = ramp[v];
    } else if (magma) {
      const n = vnoise(wx / 5, wy / 5, 3) + vnoise(wx / 2.5, wy / 2.5, 6) * .4; c = n > .95 ? 0xfff0a8 : n > .8 ? 0xf8a53a : n > .62 ? 0xe5552f : n > .48 ? 0x9a2430 : 0x35152a;
    } else {
      v = tex[(wy & 63) * 64 + (wx & 63)];
      if (hard) { /* dense slabs: darker, cut in big blocks */ const bx = wx & 15, by = wy & 15; v = Math.max(0, v - 1); if (by === 15 || bx === 15) v = 0; else if (by === 0 || bx === 0) v = 4; else if (by === 1 && bx < 9) v = 3; else if ((bx === 3 || bx === 12) && (by === 3 || by === 12)) v = 1; }
      c = ramp[v];
      if (bed && ty > 1) c = mix(ramp[Math.max(0, v - 1)], C.ink, Math.min(.55, ty * .09));
      if (hard) c = mix(c, 0x3a3a58, .32);
    }
    if (d < 99) {
      if (d < 1) c = ramp[0];
      else if (!magma && !seal) {
        if (side === 1) { if (d < 2) c = mix(ramp[5], C.wool, .25); else if (d < 3) c = ramp[5]; else if (d < 4 && (wx * 7 + 3) % 5 < 3) c = ramp[4]; }
        else if (side === 3) { if (d < 3) c = ramp[1]; else if (d < 4) c = ramp[2]; }
        else if (d < 2) c = side === 2 ? ramp[4] : ramp[2];
      }
    } else if (!flat) { /* inner corner nick */
      if ((UL && x + y < 2) || (UR && 15 - x + y < 2) || (DL && x + 15 - y < 2) || (DR && 15 - x + 15 - y < 2)) c = ramp[0];
    }
    put(x, y, c);
  }
  /* ---- set stones */
  const v3 = Math.floor(hash2(tx, ty, 1) * 3);
  const stampCv = cv => { const id = cv._px || (cv._px = cv.g.getImageData(0, 0, 16, 16).data); for (let i = 0; i < 256; i++) if (id[i * 4 + 3]) put(i & 15, i >> 4, id[i * 4] << 16 | id[i * 4 + 1] << 8 | id[i * 4 + 2]); };
  if (t >= T.ORE0 && t <= T.ORE4) stampCv(ART.ore[t - T.ORE0][v3]);
  else if (t === T.OLIVE) stampCv(ART.olive);
}
/* growth that spills past the tile edge: grass, moss, drips, blossom */
function paintGrowth(img, ox, oy, world, tx, ty) {
  if (!world.solid(tx, ty)) return; const t = world.get(tx, ty); if (t === T.SEAL && ty || t === T.MAGMA || t === T.BOULDER) return;
  const W = img.width, H = img.height, D = img.data, st = world.strat(tx, ty), U = !world.solid(tx, ty - 1), Dn = !world.solid(tx, ty + 1);
  const put = (X, Y, c) => { X -= ox; Y -= oy; if (X < 0 || Y < 0 || X >= W || Y >= H) return; const i = (Y * W + X) * 4; D[i] = c >> 16 & 255; D[i + 1] = c >> 8 & 255; D[i + 2] = c & 255; D[i + 3] = 255; };
  const x0 = tx * TILE, y0 = ty * TILE;
  if (U && ty === 0) for (let x = 0; x < 16; x++) { /* steppe grass */
    const wx = x0 + x, h = hash2(wx, 0, 2), n = 1 + EDGE_N[(wx * 3) & 255] + (h > .8 ? 3 : 0), g0 = EDGE_N[wx & 255]; for (let k = -2; k < n; k++) put(wx + (k > 2 && h > .9 ? 1 : 0), y0 + g0 - k, k < -1 ? 0x4a4a34 : k < 0 ? 0x71703a : k >= n - 1 ? 0xe0cf7a : 0xa39a4a);
  } else if (U && t !== T.BRICK) {
    const w = world.natural(tx, ty - 1) ? 1 : 0;
    if (st === 2 && w) for (let x = 0; x < 16; x++) { const wx = x0 + x, n = 1 + (hash2(wx >> 1, ty, 5) > .5 ? 1 : 0) + (hash2(wx, ty, 6) > .85 ? 1 : 0), g0 = EDGE_N[wx & 255]; if (hash2(wx >> 3, ty, 7) > .25) for (let k = -1; k < n; k++) put(wx, y0 + g0 - k, k === n - 1 ? 0xb8d070 : k < 0 ? 0x2f5a48 : 0x5f9a58); }
    if (st === 4 && hash2(tx, ty, 9) > .35) { const n = 1 + Math.floor(hash2(tx, ty, 10) * 3); for (let i = 0; i < n; i++) { const wx = x0 + 2 + Math.floor(hash2(tx, ty, 11 + i) * 12), h = 3 + Math.floor(hash2(tx, ty, 14 + i) * 6), g0 = EDGE_N[wx & 255], pc = hash2(tx, ty, 20 + i) > .5 ? [C.madder3, C.madder4] : [C.teal3, C.teal4]; for (let k = 0; k < h; k++) put(wx, y0 + g0 - k, k < h - 1 ? 0x4a7a5a : pc[0]); put(wx - 1, y0 + g0 - h, pc[0]); put(wx + 1, y0 + g0 - h, pc[0]); put(wx, y0 + g0 - h - 1, pc[0]); put(wx, y0 + g0 - h, C.amber4); } }
    if (st === 0 && w && hash2(tx, ty, 9) > .75) { const wx = x0 + 5 + (hash2(tx, ty, 3) * 6 | 0), g0 = EDGE_N[wx & 255]; for (const [a, b, c] of [[0, 0, 0xd8c49a], [0, 1, 0xd8c49a], [-1, 2, C.madder3], [0, 2, C.madder3], [1, 2, C.madder2], [0, 3, C.madder4], [-2, 1, C.madder2], [2, 1, C.madder2]]) put(wx + a, y0 + g0 - b, c); }
  }
  if (Dn && ty > 0 && t !== T.BRICK) {
    if (st === 0 && ty < 14) for (let i = 0; i < 2; i++) if (hash2(tx, ty, 30 + i) > .55) { const wx = x0 + 2 + (hash2(tx, ty, 32 + i) * 12 | 0), h = 3 + (hash2(tx, ty, 34 + i) * 8 | 0); for (let k = 0; k < h; k++) put(wx + Math.round(Math.sin(k * .9 + tx)), y0 + 14 + k, k < h - 2 ? 0x7a5a48 : 0xa9806a); }
    if (st === 2) for (let i = 0; i < 3; i++) if (hash2(tx, ty, 30 + i) > .5) { const wx = x0 + 1 + (hash2(tx, ty, 32 + i) * 14 | 0), h = 2 + (hash2(tx, ty, 34 + i) * 7 | 0); for (let k = 0; k < h; k++) put(wx, y0 + 14 + k, k < h - 1 ? 0x44805a : 0xa5d070); }
    if ((st === 1 || st === 3) && hash2(tx, ty, 30) > .55) { const wx = x0 + 3 + (hash2(tx, ty, 32) * 9 | 0), h = 3 + (hash2(tx, ty, 34) * 5 | 0), r = RAMP[st]; for (let k = 0; k < h; k++) { const w = Math.round((h - k) / 2.4); for (let a = -w; a <= w; a++) put(wx + a, y0 + 14 + k, a < 0 ? r[4] : a > 0 ? r[1] : r[3]); } }
    if (st === 4) for (let i = 0; i < 2; i++) if (hash2(tx, ty, 30 + i) > .45) { const wx = x0 + 2 + (hash2(tx, ty, 32 + i) * 12 | 0), h = 4 + (hash2(tx, ty, 34 + i) * 12 | 0); for (let k = 0; k < h; k++) put(wx + Math.round(Math.sin(k * .5 + tx * 2)), y0 + 14 + k, k === h - 1 ? C.amber4 : k % 4 === 3 ? 0x7ab88a : 0x3f6a58); }
  }
}
