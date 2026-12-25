'use strict';
/* The ground: generated once per kilim from a seed, remembered forever after. */

const WW = 60, SKYR = 26, DEPTH = 270, ROWS = SKYR + DEPTH + 6;
const CH = 16; // tiles per cached chunk side

class World {
  constructor(seed) {
    this.seed = seed; this.t = new Uint8Array(WW * ROWS); this.bg = new Uint8Array(WW * ROWS); this.dmg = new Map();
    this.dug = new Uint8Array(Math.ceil(WW * ROWS / 8)); this.seen = new Uint8Array(Math.ceil(WW * ROWS / 8));
    this.props = []; this.spawns = []; this.lampPos = []; this.chunks = new Map(); this.lights = [];
    this.generate();
  }
  idx(x, y) { return (y + SKYR) * WW + x; }
  get(x, y) { if (x < 0 || x >= WW) return y < 0 ? T.AIR : T.SEAL; if (y < -SKYR) return T.AIR; if (y >= DEPTH) return T.SEAL; return this.t[this.idx(x, y)]; }
  solid(x, y) { const v = this.get(x, y); return v !== T.AIR && v !== T.CRYSTAL; }
  strat(x, y) { return stratumOf(y); }
  bgAt(x, y) { return x < 0 || x >= WW || y < -SKYR || y >= DEPTH ? 0 : this.bg[this.idx(x, y)]; }
  natural(x, y) { return this.bgAt(x, y) === 0; }
  bit(a, x, y) { const i = this.idx(x, y); return a[i >> 3] >> (i & 7) & 1; }
  mark(a, x, y) { if (x < 0 || x >= WW || y < -SKYR || y >= DEPTH) return; const i = this.idx(x, y); a[i >> 3] |= 1 << (i & 7); }

  generate() {
    const r = mulberry(this.seed), R = (a, b) => a + Math.floor(r() * (b - a + 1)), sd = this.seed % 1000, t = this.t;
    const set = (x, y, v) => { if (x > 0 && x < WW - 1 && y >= 0 && y < DEPTH) t[this.idx(x, y)] = v; }, at = (x, y) => this.get(x, y);
    const taken = []; // rectangles already used by rooms
    const free = (x, y, w, h, m = 2) => taken.every(q => x + w + m <= q[0] || q[0] + q[2] + m <= x || y + h + m <= q[1] || q[1] + q[3] + m <= y);
    let pid = 0; const prop = (type, x, y, o) => { const p = Object.assign({ id: pid++, type, x, y }, o); this.props.push(p); return p; };
    for (let y = 0; y < DEPTH; y++) for (let x = 0; x < WW; x++) t[this.idx(x, y)] = x === 0 || x === WW - 1 ? T.SEAL : T.ROCK;

    /* great lamp chambers and the sealed thresholds under them */
    let last = 30;
    for (let s = 0; s < 5; s++) {
      const y1 = STRATA_END[s], w = s === 4 ? 27 : 15, h = s === 4 ? 11 : 8; let cx;
      do cx = R(Math.ceil(w / 2) + 3, WW - 4 - Math.ceil(w / 2)); while (Math.abs(cx - last) < 11 || Math.abs(cx - last) > 26); if (s === 4) cx = 30; last = cx;
      const x0 = cx - (w >> 1), floor = y1 - 3;
      taken.push([x0 - 1, floor - h - 1, w + 2, h + 5]);
      for (let x = 1; x < WW - 1; x++) for (let y = y1 - 2; y < y1; y++) set(x, y, T.SEAL);
      for (let x = x0 - 1; x <= x0 + w; x++) for (let y = floor - h - 1; y <= floor; y++) {
        const inside = x >= x0 && x < x0 + w && y < floor && y >= floor - h + (Math.abs(x - cx) > (w >> 1) - 2 ? 2 : Math.abs(x - cx) > (w >> 1) - 4 ? 1 : 0);
        if (inside) { set(x, y, T.AIR); this.bg[this.idx(x, y)] = 1; } else if (y >= floor) set(x, y, T.SEAL); else set(x, y, T.BRICK);
      }
      for (let y = floor - 2; y < floor; y++) { set(x0 - 1, y, T.AIR); set(x0 + w, y, T.AIR); this.bg[this.idx(x0 - 1, y)] = 1; this.bg[this.idx(x0 + w, y)] = 1; }
      const gx = s % 2 ? x0 + 1 : x0 + w - 3, lx = s === 4 ? cx - 9 : cx;
      this.lampPos.push({ x: lx * 16 + 8, y: floor * 16, tx: lx, ty: floor, gate: s === 4 ? null : [gx, floor, 2, 3] });
      prop('great', lx * 16 + 8, floor * 16, { s });
      if (s === 4) prop('queen', (cx + 4) * 16, floor * 16, {}); else prop('door', gx * 16 + 16, floor * 16, { s });
      for (const k of [-1, 1]) { prop('banner', (cx + k * (s === 4 ? 12 : 5)) * 16 + 8, (floor - h + 2) * 16, { k: s % 3 }); if (s === 2 || s === 4) prop('col', (cx + k * (s === 4 ? 11 : 6)) * 16 + 8, floor * 16, { h: h - (s === 4 ? 2 : 2) }); }
    }
    /* carved rooms: some open, two sealed ones per stratum hold keepsakes */
    let rid = 0;
    for (let s = 0; s < 5; s++) {
      const y0 = s ? STRATA_END[s - 1] + 2 : 9, y1 = STRATA_END[s] - 14, n = [5, 9, 7, 5, 6][s];
      for (let k = 0; k < n; k++) {
        const secret = k < 2, w = secret ? 7 : R(7, 12), h = secret ? 4 : R(4, 6); let x, y, ok = false;
        for (let tr = 0; tr < 200 && !ok; tr++) { x = secret ? (k ? R(38, WW - w - 4) : R(3, 14)) : R(3, WW - w - 4); y = R(y0 + h, y1); ok = free(x - 1, y - h - 1, w + 2, h + 2) && !(s === 0 && Math.abs(x + w / 2 - 30) < 9 && y < 16); }
        if (!ok) continue; taken.push([x - 1, y - h - 1, w + 2, h + 2]);
        for (let i = x - 1; i <= x + w; i++) for (let j = y - h - 1; j <= y; j++) {
          const inn = i >= x && i < x + w && j >= y - h && j < y && !((i === x || i === x + w - 1) && j === y - h);
          if (inn) { set(i, j, T.AIR); this.bg[this.idx(i, j)] = 1; } else set(i, j, T.BRICK);
        }
        if (secret) { prop('relic', (x + 3) * 16 + 8, y * 16, { r: s * 2 + k }); prop('sconce', (x + 1) * 16 + 8, (y - 2) * 16, {}); prop('banner', (x + 5) * 16 + 8, (y - h) * 16, { k: (s + 1) % 3 }); continue; }
        /* doorways, sometimes fallen in */
        for (const sx of [x - 1, x + w]) if (r() < .75) for (let j = y - 2; j < y; j++) { set(sx, j, r() < .3 ? T.ROCK : T.AIR); this.bg[this.idx(sx, j)] = 1; }
        const slots = []; for (let i = x + 1; i < x + w - 1; i++) slots.push(i); slots.sort(() => r() - .5);
        const jars = R(1, 3); for (let j = 0; j < jars && slots.length; j++) prop('jar', slots.pop() * 16 + 8, y * 16, { k: R(0, 2), s, oil: r() < .4 });
        prop('sconce', (x + (w >> 1)) * 16 + 8, (y - 2) * 16, {}); if (w > 9) prop('sconce', (x + 1) * 16 + 8, (y - 2) * 16, {});
        if (r() < .6) prop('banner', (x + R(2, w - 3)) * 16 + 8, (y - h) * 16, { k: R(0, 2) });
        if (s === 2 && w > 8) for (const i of [x + 2, x + w - 3]) prop('col', i * 16 + 8, y * 16, { h });
        if (s === 1 && r() < .5) prop('wheel', (x + w - 2) * 16, y * 16, {});
        if (s > 0 && r() < .75) this.spawns.push({ k: 'scorp', x: (x + (w >> 1)) * 16, y: y * 16, s });
      }
    }
    const inRoom = (x, y) => taken.some(q => x >= q[0] && x < q[0] + q[2] && y >= q[1] && y < q[1] + q[3]);
    /* natural caves and hard slabs */
    for (let y = 5; y < DEPTH; y++) for (let x = 1; x < WW - 1; x++) {
      if (inRoom(x, y) || at(x, y) !== T.ROCK) continue; const s = stratumOf(y);
      const n = s === 3 ? vnoise(x / 3.2, y / 9, sd) * .65 + vnoise(x / 2, y / 4, sd + 7) * .35 : vnoise(x / 7.5, y / 4.2, sd) * .65 + vnoise(x / 3.4, y / 2.6, sd + 7) * .35;
      const cut = [.735, .75, .69, .7, .67][s] + (y < 12 ? .1 : 0);
      if (n > cut) { set(x, y, T.AIR); continue; }
      const hd = vnoise(x / 5, y / 3.2, sd + 20) * .7 + vnoise(x / 2, y / 2, sd + 21) * .3; if (hd > [.77, .72, .7, .67, .67][s] && y > 14) set(x, y, T.HARD);
    }
    const rock = (x, y) => { const v = at(x, y); return (v === T.ROCK || v === T.HARD) && !inRoom(x, y) && x > 0 && x < WW - 1; };
    const vein = (x, y, v, n) => { let c = 0, tr = 0; while (c < n && tr++ < n * 6) { if (rock(x, y)) { set(x, y, v); c++; } const q = r(); if (q < .33) x++; else if (q < .66) x--; else if (q < .84) y++; else y--; } return c; };
    /* magma, before ore, so veins run up against it */
    for (let i = 0; i < 13; i++) vein(R(3, WW - 4), R(STRATA_END[2] + 6, STRATA_END[3] - 14), T.MAGMA, R(3, 8));
    for (let s = 0; s < 5; s++) {
      const y0 = s ? STRATA_END[s - 1] + 1 : 4, y1 = STRATA_END[s] - 4;
      const spots = []; const nV = [38, 42, 44, 46, 46][s];
      for (let i = 0; i < nV; i++) { /* spread veins evenly: best of several candidates */
        let b = null, bd = -1; for (let k = 0; k < 8; k++) { const c = [R(2, WW - 3), R(y0, y1)]; if (!rock(c[0], c[1])) continue; const d = Math.min(99, ...spots.map(q => Math.hypot(q[0] - c[0], (q[1] - c[1]) * 1.3))); if (d > bd) { bd = d; b = c; } }
        if (!b) continue; spots.push(b); const q = r(), dp = (b[1] - y0) / (y1 - y0);
        const ty = s === 0 ? 0 : q < .72 + dp * .1 ? s : q < .92 || s === 1 ? s - 1 : s - 2; vein(b[0], b[1], T.ORE0 + ty, R(4, 6) + (dp > .5 ? 2 : 0));
      }
      for (let i = 0; i < [5, 9, 9, 12, 10][s]; i++) vein(R(3, WW - 4), R(Math.max(y0, 14), y1), T.GAS, R(1, 3));
      for (let i = 0; i < [16, 17, 17, 18, 16][s]; i++) vein(R(2, WW - 3), R(y0, y1), T.OLIVE, R(1, 2));
      for (let i = 0; i < [5, 12, 9, 14, 8][s]; i++) { const x = R(2, WW - 3), y = R(Math.max(y0, 10), y1); if (rock(x, y) && this.solid(x, y + 1)) set(x, y, T.BOULDER); }
    }
    /* the first minutes are hand-placed: a shaft, amber within sight, a jar room below */
    for (let y = 0; y < 5; y++) { set(30, y, T.AIR); } for (const [x, y] of [[31, 4], [32, 4], [32, 5], [33, 5], [29, 5], [28, 5], [28, 6], [30, 8], [31, 8], [31, 9]]) set(x, y, T.ORE0);
    for (const [x, y] of [[29, 0], [31, 0], [29, 1], [31, 1], [30, 5], [30, 6], [30, 7]]) set(x, y, T.ROCK); set(27, 8, T.OLIVE);
    /* life in the caves */
    for (let y = 8; y < DEPTH - 14; y++) for (let x = 2; x < WW - 2; x++) if (!this.solid(x, y) && !inRoom(x, y)) {
      const s = stratumOf(y);
      if (this.solid(x, y - 1) && !this.solid(x, y + 1) && r() < [.07, .06, .06, .05, .04][s]) this.spawns.push({ k: 'bat', x: x * 16 + 8, y: y * 16, s });
      if (this.solid(x, y + 1) && this.solid(x + 1, y + 1) && !this.solid(x + 1, y) && s > 0 && r() < .06) this.spawns.push({ k: 'scorp', x: x * 16 + 8, y: (y + 1) * 16, s });
      if (this.solid(x, y + 1) && (s === 4 && r() < .28 || s === 2 && r() < .07)) t[this.idx(x, y)] = T.CRYSTAL;
      if (this.solid(x, y + 1) && r() < .02) prop('jar', x * 16 + 8, (y + 1) * 16, { k: R(0, 2), s, oil: r() < .5 });
    }
    this.lampTotal = this.props.filter(p => p.type === 'sconce').length;
  }
  /* put back everything the player has already changed */
  restore(sv) {
    this.dug = unb64(sv.dug, this.dug.length); this.seen = unb64(sv.seen, this.seen.length);
    for (let y = 0; y < DEPTH; y++) for (let x = 0; x < WW; x++) if (this.bit(this.dug, x, y)) this.t[this.idx(x, y)] = T.AIR;
    for (const q of sv.grow || []) { const i = q >> 3, x = i % WW, y = Math.floor(i / WW) - SKYR; if (!this.bit(this.dug, x, y)) this.t[i] = T.ORE0 + (q & 7); }
    const used = new Set(sv.props); for (const p of this.props) p.used = used.has(p.id);
    for (let s = 0; s < sv.lamps; s++) this.openGate(s);
    this.chunks.clear();
  }
  store(sv) { sv.dug = b64(this.dug); sv.seen = b64(this.seen); sv.props = this.props.filter(p => p.used).map(p => p.id); }
  /* the stone never forgets a colour: if a dye is running out before the kilim is done, new veins form */
  ensureSupply(sv) {
    const left = [0, 0, 0, 0, 0]; for (let i = 0; i < this.t.length; i++) { const v = this.t[i]; if (v >= T.ORE0 && v <= T.ORE4) left[v - T.ORE0]++; }
    for (let k = 0; k <= Math.min(4, sv.lamps); k++) {
      const need = MOTIFS.reduce((a, o) => a + (has(o.i) || o.band >= openRows() ? 0 : o.c[k]), 0) + (sv.lamps <= k ? WICK[k] : 0) - sv.bank[k]; if (left[k] * 2 >= need * 1.25 + 20) continue;
      const r = mulberry(sv.seed + sv.descents * 101 + k), y0 = k ? STRATA_END[k - 1] + 2 : 8, y1 = STRATA_END[k] - 5; sv.grow = sv.grow || [];
      for (let n = 0; n < 9; n++) { let x = 3 + Math.floor(r() * (WW - 6)), y = y0 + Math.floor(r() * (y1 - y0)); for (let j = 0; j < 14; j++) { const i = this.idx(x, y), v = this.t[i]; if (x > 1 && x < WW - 2 && y > y0 && y < y1 && (v === T.ROCK || v === T.HARD)) { this.t[i] = T.ORE0 + k; sv.grow.push(i * 8 + k); this.repaint(x, y); if (j > 8) break; } if (r() < .6) x += r() < .5 ? 1 : -1; else y += r() < .5 ? 1 : -1; } }
    }
  }
  openGate(s) { const g = this.lampPos[s].gate; const p = this.props.find(q => q.type === 'great' && q.s === s); if (p) p.used = true; const d = this.props.find(q => q.type === 'door' && q.s === s); if (d) d.used = true; if (g) for (let y = g[1]; y < g[1] + g[3]; y++) for (let x = g[0]; x < g[0] + g[2]; x++) { this.t[this.idx(x, y)] = T.AIR; this.bg[this.idx(x, y)] = 1; } }
  hpOf(x, y) {
    const v = this.get(x, y), s = stratumOf(y), b = ROCKHP[s] * (1 + S.loom * .8);
    if (v === T.SEAL || v === T.MAGMA) return Infinity; if (v === T.HARD) return b * 2.3; if (v === T.BRICK) return b * 1.35; if (v === T.GAS || v === T.OLIVE) return b * .7; if (v === T.BOULDER) return b * 1.2;
    return b;
  }
  /* each stratum below the first asks for one more Ram's Horn; powder and sunbursts ignore this */
  tooHard(y) { return horns() < stratumOf(y); }
  /* returns the tile type if it broke, 0 if it only cracked, -1 or -2 if it cannot break */
  hit(x, y, p) {
    const v = this.get(x, y); if (!this.solid(x, y)) return 0; if (p < 1e5 && v !== T.SEAL && v !== T.MAGMA && this.tooHard(y)) return -2; const hp = this.hpOf(x, y); if (hp === Infinity) return -1;
    const k = this.idx(x, y), d = (this.dmg.get(k) || 0) + p; if (d >= hp - .001) { this.dmg.delete(k); this.clear(x, y); return v; } this.dmg.set(k, d); return 0;
  }
  clear(x, y) { this.t[this.idx(x, y)] = T.AIR; this.mark(this.dug, x, y); this.repaint(x, y); }
  repaint(x, y) { this.paintRegion(x - 1, y - 1, 3, 3); if (this.solid(x, y + 1)) this.paintRegion(x, y, 1, 1); }

  /* ------------------------------------------------------- cached painting */
  render(x0, y0, w, h) {
    const img = new ImageData(w * 16, h * 16), ox = x0 * 16, oy = y0 * 16;
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) paintTile(img, ox, oy, this, x, y);
    for (let y = y0 - 2; y < y0 + h + 1; y++) for (let x = x0; x < x0 + w; x++) paintGrowth(img, ox, oy, this, x, y);
    return img;
  }
  chunk(cx, cy) {
    const k = cx + ',' + cy; let c = this.chunks.get(k);
    if (!c) { if (this.chunks.size > 40) this.chunks.delete(this.chunks.keys().next().value); c = makeCanvas(CH * 16, CH * 16); c.g.putImageData(this.render(cx * CH, cy * CH, CH, CH), 0, 0); this.chunks.set(k, c); }
    return c;
  }
  paintRegion(x, y, w, h) {
    const img = this.render(x, y, w, h);
    for (let cy = Math.floor(y / CH); cy <= Math.floor((y + h - 1) / CH); cy++) for (let cx = Math.floor(x / CH); cx <= Math.floor((x + w - 1) / CH); cx++) { const c = this.chunks.get(cx + ',' + cy); if (c) c.g.putImageData(img, (x - cx * CH) * 16, (y - cy * CH) * 16); }
  }
  draw(g, camX, camY, W, H) {
    const c0 = Math.floor(camX / 256), c1 = Math.floor((camX + W) / 256), r0 = Math.floor(camY / 256), r1 = Math.floor((camY + H) / 256);
    for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) g.drawImage(this.chunk(cx, cy), cx * 256 - camX, cy * 256 - camY);
    /* cracks */
    for (const [k, d] of this.dmg) { const x = k % WW, y = Math.floor(k / WW) - SKYR, px = x * 16 - camX, py = y * 16 - camY; if (px < -16 || py < -16 || px > W || py > H) continue; const f = d / this.hpOf(x, y); g.globalAlpha = .8; g.drawImage(ART.crack[f > .66 ? 2 : f > .33 ? 1 : 0], px, py); g.globalAlpha = 1; }
  }
}
