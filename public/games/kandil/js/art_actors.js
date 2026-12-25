'use strict';
/* Elif, Nana Nur, the creatures and Şahmaran — posed and painted in code. */

const ART = {};

/* ------------------------------------------------------------------ Elif */
const HEAD_MAP = { h: 0x2a1a28, H: 0x4a2c38, r: C.madder1, R: C.madder2, q: C.madder3, s: C.skin0, S: C.skin1, L: C.skin2, k: C.ink, w: C.moon3, m: 0x8a3a3a, b: 0xe88a6a };
const HEADS = {
  open: ['...hhhhh...', '..hHHHHHh..', '.rRRRRRqqr.', '.hRRRRRRRR.', 'hhHsSSSSSS.', 'hhsSSkSSkS.', 'hhsSSkSSkS.', '.hsSbSSSSb.', '..ssSSSSS..'],
  blink: ['...hhhhh...', '..hHHHHHh..', '.rRRRRRqqr.', '.hRRRRRRRR.', 'hhHsSSSSSS.', 'hhsSSSSSSS.', 'hhsSSkSSkS.', '.hsSbSSSSb.', '..ssSSSSS..'],
  grit: ['...hhhhh...', '..hHHHHHh..', '.rRRRRRqqr.', '.hRRRRRRRR.', 'hhHsSkSSkS.', 'hhsSSkSSkS.', 'hhsSSSSSSS.', '.hsSbSmmSb.', '..ssSSSSS..'],
  joy: ['...hhhhh...', '..hHHHHHh..', '.rRRRRRqqr.', '.hRRRRRRRR.', 'hhHsSSSSSS.', 'hhsSkSSkSS.', 'hhskSkkSkS.', '.hsSbSmmSb.', '..ssSSmSS..'],
  hurt: ['...hhhhh...', '..hHHHHHh..', '.rRRRRRqqr.', '.hRRRRRRRR.', 'hhHsSSSSSS.', 'hhsSkkSkkS.', 'hhsSSSSSSS.', '.hsSSSkkSS.', '..ssSSkkS..'],
  up: ['...hhhhh...', '..hHHqqqr..', '.hHRRRRRRr.', 'hhHRRRRRRR.', 'hhsSSkSSkS.', 'hhsSSkSSkS.', 'hhsSSSSSSS.', '.hssSSSSb..', '...sSSSS...'],
};
for (const k in HEADS) HEADS[k] = Pix.from(HEADS[k], HEAD_MAP);

function drawPick(p, hx, hy, ang, len = 10) {
  const ca = Math.cos(ang), sa = Math.sin(ang), tx = hx + ca * len, ty = hy + sa * len;
  p.line(hx - ca * 3, hy - sa * 3, tx, ty, C.brass0); p.line(hx - ca * 2, hy - sa * 2 , hx + ca * (len - 3), hy + sa * (len - 3), C.brass1);
  const px = -sa, py = ca; /* curved steel head */
  for (let t = -5; t <= 5; t++) {
    const back = Math.abs(t) * Math.abs(t) * .11, x = tx + px * t - ca * back, y = ty + py * t - sa * back;
    p.set(Math.round(x), Math.round(y), Math.abs(t) >= 4 ? C.steel3 : C.steel2);
    if (Math.abs(t) < 4) p.set(Math.round(x - ca), Math.round(y - sa), C.steel1);
  }
  p.rect(Math.round(tx - 1), Math.round(ty - 1), 2, 2, C.brass2);
}
/* pose: bob, lean, head[dx,dy], face, l[dx,lift], r[dx,lift], arm angle, pick angle|null, squash */
const EW = 44, EH = 44, EX = 22, EY = 32; // feet anchor
function poseElif(o) {
  const p = new Pix(EW, EH), bob = o.bob || 0, lean = o.lean || 0, sq = o.squash || 0;
  const hipY = EY - 6 + bob + sq, shY = EY - 11 + bob + sq, hipX = EX, shX = EX + lean;
  const pants = 0xd8c49a, pantsD = 0xa88a68, boot = 0x5a3034, bootL = 0x8a4a40;
  const leg = (dx, lift, c, bc) => {
    const fx = EX + dx, fy = EY - lift;
    /* baggy şalvar: widest at the knee, gathered at the ankle */
    const ky = (hipY + fy) / 2 + .5;
    for (let y = hipY; y <= fy - 2; y++) { const t = (y - hipY) / Math.max(1, fy - 2 - hipY), cx = lerp(hipX + sign(dx) * 1.2, fx, t), w = 1.3 + Math.sin(t * Math.PI * .85) * 1.4; for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) p.set(x, Math.round(y), c); }
    p.rect(Math.round(fx) - 1, Math.round(fy) - 2, 3, 2, bc); p.set(Math.round(fx) + 2, Math.round(fy) - 1, bc);
  };
  const L = o.l || [-2, 0], R = o.r || [2, 0], ang = o.arm === undefined ? 1.2 : o.arm;
  /* far arm */
  const fa = o.farArm === undefined ? ang + .5 : o.farArm;
  p.line(shX - 2, shY + 2, shX - 2 + Math.cos(fa) * 4, shY + 2 + Math.sin(fa) * 4, 0xb59a78, 2);
  leg(L[0], L[1], pantsD, 0x43242c);
  leg(R[0], R[1], pants, boot);
  p.set(Math.round(EX + R[0]), EY - R[1] - 2, bootL);
  /* torso: indigo felt vest, wool shirt, red sash */
  for (let y = shY; y <= hipY; y++) {
    const t = (y - shY) / (hipY - shY), cx = lerp(shX, hipX, t), w = t < .2 ? 2.6 : 3.2;
    for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) { const r = x - cx; p.set(x, y, r > 1.6 ? C.sand : r < -2 ? C.ind0 : C.ind1); }
    p.set(Math.round(cx + 1.4), y, C.amber2);
  }
  for (let x = -3; x <= 3; x++) { p.set(hipX + x, hipY, x < -1 ? C.madder1 : C.madder2); p.set(hipX + x, hipY - 1, x < 0 ? C.madder2 : C.madder3); }
  /* head */
  const hd = HEADS[o.face || 'open'], hh = o.head || [0, 0];
  const pickBehind = o.pickBehind && o.pick != null;
  const hx = shX + 1 + Math.cos(ang) * 5, hy = shY + 2 + Math.sin(ang) * 5;
  if (pickBehind) drawPick(p, hx, hy, o.pick);
  p.blit(hd, shX - 5 + hh[0], shY - 8 + hh[1]);
  if (!pickBehind && o.pick != null) drawPick(p, hx, hy, o.pick);
  /* near arm: sleeve and hand */
  p.line(shX + 1, shY + 2, shX + 1 + Math.cos(ang) * 3, shY + 2 + Math.sin(ang) * 3, C.wool, 2);
  p.rect(Math.round(hx) - 1, Math.round(hy) - 1, 2, 2, C.skin1); p.set(Math.round(hx) - 1, Math.round(hy) - 1, C.skin2);
  return p.outline(C.ink);
}
const D2R = Math.PI / 180, dg = a => a * D2R;
function buildElif() {
  const A = {}, F = list => list.map(poseElif);
  A.idle = F([
    { arm: dg(70), pick: dg(-60), pickBehind: 1 }, { arm: dg(70), pick: dg(-60), pickBehind: 1, head: [0, 0] },
    { bob: 1, arm: dg(74), pick: dg(-58), pickBehind: 1, l: [-2, 0], r: [2, 0] }, { bob: 1, arm: dg(74), pick: dg(-58), pickBehind: 1, face: 'blink' },
  ]);
  const run = []; for (let i = 0; i < 8; i++) {
    const t = i / 8 * TAU, s = Math.sin(t), c = Math.cos(t);
    run.push({ bob: Math.abs(c) > .7 ? 1 : -1, lean: 1, l: [-s * 5, Math.max(0, -c) * 4], r: [s * 5, Math.max(0, c) * 4], arm: dg(70 - s * 38), farArm: dg(70 + s * 45), pick: dg(-62 + s * 8), pickBehind: 1, head: [1, Math.abs(c) > .7 ? 0 : 0] });
  }
  A.run = F(run);
  A.jump = F([{ bob: -1, l: [-3, 2], r: [3, 4], arm: dg(-30), farArm: dg(150), pick: dg(-80), pickBehind: 1, face: 'up' }]);
  A.fall = F([{ bob: -1, l: [-3, 1], r: [2, 2], arm: dg(-50), farArm: dg(210), pick: dg(-110), pickBehind: 1, head: [0, 1] }, { bob: -1, l: [-2, 2], r: [3, 1], arm: dg(-58), farArm: dg(218), pick: dg(-115), pickBehind: 1, head: [0, 1] }]);
  A.land = F([{ squash: 2, l: [-4, 0], r: [4, 0], arm: dg(40), pick: dg(-40), pickBehind: 1, head: [0, 1], face: 'blink' }]);
  const cl = []; for (let i = 0; i < 6; i++) { const t = i / 6 * TAU, s = Math.sin(t); cl.push({ lean: 1, bob: s > 0 ? 0 : -1, l: [2, 2 + s * 2], r: [3, 2 - s * 2], arm: dg(-55 + s * 30), farArm: dg(-55 - s * 30), pick: null, face: 'up', head: [0, 0] }); }
  A.climb = F(cl);
  A.slide = F([{ lean: 1, l: [2, 1], r: [3, 3], arm: dg(-60), farArm: dg(-20), pick: null, head: [0, 0] }]);
  /* swings: wind-up → contact → follow through */
  const st = { l: [-4, 0], r: [4, 0] };
  A.side = F([
    { ...st, lean: -2, arm: dg(-120), pick: dg(-150), pickBehind: 1, head: [0, 0], face: 'grit' },
    { ...st, lean: -1, arm: dg(-95), pick: dg(-115), pickBehind: 1, face: 'grit' },
    { ...st, lean: 2, bob: 1, arm: dg(5), pick: dg(12), face: 'grit', head: [1, 0] },
    { ...st, lean: 2, bob: 1, arm: dg(28), pick: dg(38), face: 'grit', head: [1, 1] },
    { ...st, lean: 1, arm: dg(20), pick: dg(-20), face: 'open' }]);
  A.down = F([
    { ...st, lean: 0, bob: -1, arm: dg(-85), pick: dg(-100), pickBehind: 1, face: 'grit' },
    { ...st, lean: 1, arm: dg(-50), pick: dg(-60), face: 'grit' },
    { ...st, squash: 2, lean: 2, arm: dg(75), pick: dg(82), face: 'grit', head: [1, 1] },
    { ...st, squash: 2, lean: 2, arm: dg(85), pick: dg(96), face: 'grit', head: [1, 1] },
    { ...st, squash: 1, lean: 1, arm: dg(50), pick: dg(20), face: 'open' }]);
  A.up = F([
    { ...st, squash: 2, arm: dg(60), pick: dg(20), face: 'up' },
    { ...st, squash: 1, arm: dg(10), pick: dg(-30), face: 'up' },
    { ...st, bob: -1, arm: dg(-80), pick: dg(-86), pickBehind: 1, face: 'up' },
    { ...st, bob: -1, arm: dg(-92), pick: dg(-100), pickBehind: 1, face: 'up' },
    { ...st, arm: dg(-50), pick: dg(-70), pickBehind: 1, face: 'up' }]);
  A.hurt = F([{ lean: -2, bob: -1, l: [-4, 2], r: [4, 3], arm: dg(-150), farArm: dg(-20), pick: dg(-170), pickBehind: 1, face: 'hurt', head: [-1, 0] }]);
  A.cheer = F([{ arm: dg(-78), farArm: dg(110), pick: null, face: 'joy' }, { bob: 1, arm: dg(-74), farArm: dg(110), pick: null, face: 'joy' }]);
  A.hoist = F([{ bob: -2, l: [-1, 1], r: [2, 0], arm: dg(-88), farArm: dg(-100), pick: null, face: 'up' }, { bob: -2, l: [-2, 0], r: [1, 1], arm: dg(-90), farArm: dg(-98), pick: null, face: 'joy' }]);
  A.dash = F([{ lean: 4, bob: 2, l: [-7, 3], r: [-3, 1], arm: dg(0), farArm: dg(10), pick: dg(2), face: 'grit', head: [2, 1] }]);
  ART.elif = {}; ART.elifW = {};
  for (const k in A) {
    ART.elif[k] = A[k].map(p => { const c = p.canvas(); c.flip = flipCanvas(c); return c; });
    ART.elifW[k] = ART.elif[k].map(c => { const s = silhouette(c); s.flip = flipCanvas(s); return s; });
  }
}
function flipCanvas(c) { const f = makeCanvas(c.width, c.height); f.g.translate(c.width, 0); f.g.scale(-1, 1); f.g.drawImage(c, 0, 0); return f; }

/* ---------------------------------------------------------------- creatures */
function buildCreatures() {
  const bm = { k: 0x1a1226, d: 0x3a2440, m: 0x643a5a, l: 0x9a5a72, e: C.amber3, f: C.wool };
  ART.bat = [
    ['....................', 'dd................dd', 'dmd...k.....k....dmd', '.dmmd.kk...kk..dmmd.', '.dmlmmdmkkkmdmmlmd..', '..dmllmmemmemmllmd..', '..dmmlmmmmmmmmlmmd..', '...d.dmmmffmmmd.d...', '......dmmmmmmd......', '.......dmmmd........', '........d.d.........'],
    ['....................', '....................', '......k.....k.......', '......kk...kk.......', '....ddmkkkkkmdd.....', '.ddmmmmmemmemmmmdd..', 'dmmllmmmmmmmmmllmmd.', 'dml.dmmmmffmmmd.lmd.', 'dm...dmmmmmmmd...md.', 'd.....ddmmmdd.....d.', '........d.d.........'],
    ['....................', '......k.....k.......', '......kk...kk.......', '......mkkkkkm.......', '....ddmmemmemdd.....', '...dmmmmmmmmmmmd....', '..dmlmmmmffmmmlmd...', '.dml.dmmmmmmmd.lmd..', '.dm...dmmmmmd...md..', '.d.....dmmmd.....d..', '........d.d.........'],
  ].map(r => Pix.from(r, bm).canvas());
  ART.batHang = Pix.from(['...d.d...', '...m.m...', '..dmmmd..', '.dmmmmmd.', '.dmlmlmd.', '.dmlmlmd.', '.dmlmlmd.', '.ddmmmdd.', '..dkekd..', '..k...k..'], { ...bm, e: 0x8a4a3a }).canvas();

  /* scorpion: plated body with a kilim zigzag down its back */
  ART.scorp = []; ART.scorpW = [];
  for (let f = 0; f < 4; f++) {
    const p = new Pix(32, 24), t = f / 4 * TAU, base = 20, b0 = 0x3a1626, b1 = C.madder0, b2 = C.madder1, b3 = C.madder2;
    for (let i = 0; i < 4; i++) { const s = Math.sin(t + i * 1.7) * 1.6, lx = 9 + i * 3.4; p.line(lx, base - 5, lx - 2 + s, base - 3, b1); p.line(lx - 2 + s, base - 3, lx - 1 + s * 1.4, base, b1); }
    p.ell(14, base - 5, 7.5, 3.4, (x, y) => y < base - 6 ? b3 : y < base - 4 ? b2 : b1);
    for (let x = 8; x < 20; x++) p.set(x, base - 6 + ((x >> 1) & 1), C.amber2);
    /* tail */
    const w = Math.sin(t) * 1.2; let tx = 7, ty = base - 6; const seg = [[4, base - 9], [2 + w * .4, base - 13], [4 + w, base - 17], [8 + w, base - 18]];
    for (const [x, y] of seg) { p.line(tx, ty, x, y, b2, 2); p.set(x, y, b3); tx = x; ty = y; }
    p.line(tx + 1, ty, tx + 4, ty + 2, C.amber3); p.set(tx + 5, ty + 3, C.amber4);
    /* claws */
    const cl = Math.sin(t + 1) * .8; p.line(20, base - 5, 24, base - 7 + cl, b2, 2); p.ell(26, base - 8 + cl, 2.6, 2, b3); p.set(29, base - 9 + cl, b3); p.set(29, base - 7 + cl, b3); p.set(28, base - 8 + cl, -1);
    p.set(20, base - 7, C.amber4); p.set(21, base - 6, C.ink);
    p.outline(b0); const c = p.canvas(); c.flip = flipCanvas(c); ART.scorp.push(c); const s = silhouette(c); s.flip = flipCanvas(s); ART.scorpW.push(s);
  }
  /* shades: soft-bodied dark with ember eyes and unravelling thread tails */
  const shade = (W, H, frames, big) => {
    const out = [];
    for (let f = 0; f < frames; f++) {
      const p = new Pix(W, H), t = f / frames * TAU, cx = W / 2, top = big ? 5 : 3, r = W * .33;
      for (let y = top; y < H - 1; y++) {
        const v = (y - top) / (H - top); let w = v < .32 ? r * Math.sqrt(1 - ((.32 - v) / .32) ** 2) : r * (1 - (v - .32) * .55);
        const sway = Math.sin(t + v * 5) * v * (big ? 4 : 2.2);
        for (let x = Math.floor(cx - w + sway); x <= cx + w + sway; x++) {
          const e = Math.abs(x - cx - sway) / w, strand = Math.sin(x * (big ? .9 : 1.3) + t * 1) * .5 + .5;
          if (v > .62 && strand < (v - .62) * 2.4) continue;
          p.set(x, y, e > .82 ? 0x4a3a78 : e > .6 ? 0x2c2150 : v < .2 ? 0x2c2150 : 0x191230);
        }
      }
      if (big) { /* hands */
        for (const s of [-1, 1]) { const hx = cx + s * r * 1.15, hy = H * .5 + Math.sin(t + s) * 2; p.ell(hx, hy, 4, 3, 0x2c2150); for (let k = -1; k <= 1; k++) p.line(hx + k * 2, hy + 2, hx + k * 3, hy + 7, 0x4a3a78); }
        for (let x = -7; x <= 7; x++) if (Math.abs(x) > 1) { const yy = top + 13 + Math.round(Math.abs(x) * -.25); p.set(cx + x, yy, C.madder3); if (Math.abs(x) > 2 && Math.abs(x) < 7) { p.set(cx + x, yy + 1, C.amber3); p.set(cx + x, yy + 2, C.madder2); } }
        for (let x = -6; x <= 6; x++) p.set(cx + x, top + 21 + ((x + 20) % 3 === 0 ? 1 : 0), 0x6a4a9a);
      } else { for (const s of [-1, 1]) { p.set(cx + s * 3, top + 5, C.amber3); p.set(cx + s * 3, top + 6, C.madder3); p.set(cx + s * 4, top + 5, C.madder3); } }
      const c = p.canvas(); out.push(c);
    }
    return out;
  };
  ART.shade = shade(22, 26, 6, false); ART.karabasan = shade(54, 68, 6, true);
  const eyes = (src, bright) => src.map(c => { const e = makeCanvas(c.width, c.height), id = c.g.getImageData(0, 0, c.width, c.height), d = id.data; for (let i = 0; i < d.length; i += 4) if (d[i] < 150) d[i + 3] = 0; e.g.putImageData(id, 0, 0); return e; });
  ART.shadeW = ART.shade.map(c => silhouette(c, '#d8d0ff')); ART.shadeEyes = eyes(ART.shade); ART.karaEyes = eyes(ART.karabasan);
}

/* ------------------------------------------------------------- Nana Nur */
function buildNana() {
  ART.nana = [];
  for (let f = 0; f < 4; f++) {
    const p = new Pix(26, 26), b = f === 1 || f === 2 ? 1 : 0;
    /* seated, wide skirt */
    p.span(16, 24, y => 8 - (y - 16) * .5, y => 17 + (y - 16) * .5, (x, y) => (x + y * 2) % 6 === 0 ? C.amber2 : y > 22 ? C.ind0 : C.ind1);
    p.span(10 + b, 17, y => 8, y => 17, (x) => x < 10 ? C.teal0 : x > 15 ? C.teal2 : C.teal1);
    /* white scarf framing the face */
    p.ell(13, 6 + b, 5.4, 5.2, (x, y) => (x * 3 + y * 5) % 11 === 0 ? C.amber3 : x < 10 ? C.madder1 : y < 3 + b ? C.madder3 : C.madder2); p.ell(14, 7 + b, 3.4, 3.2, C.skin1); p.rect(12, 5 + b, 5, 1, C.skin2);
    p.set(13, 7 + b, C.ink); p.set(16, 7 + b, C.ink); p.set(15, 8 + b, C.skin0); p.set(14, 9 + b, 0x9a4a3a); p.set(15, 9 + b, 0x9a4a3a);
    for (let x = 8; x < 19; x += 2) p.set(x, 2 + b + (x < 10 || x > 16 ? 1 : 0), C.wool);
    p.line(16, 12 + b, 20 + (f & 1), 14 - (f >> 1), C.teal2, 2); p.rect(20 + (f & 1), 13 - (f >> 1), 2, 2, C.skin1);
    ART.nana.push(p.outline(C.ink).canvas());
  }
  /* portrait used in dialogue */
  const q = new Pix(40, 40);
  q.span(27, 39, y => 6 - (y - 27) * .5, y => 33 + (y - 27) * .5, (x, y) => (y === 29 || y === 30) && (x >> 1) % 2 ? C.amber2 : x < 14 ? C.teal0 : x > 28 ? C.teal2 : C.teal1);
  q.ell(20, 17, 14, 15.5, (x, y) => { const a = (x * 7 + y * 3) % 23, f = a === 0 ? C.amber3 : a === 7 || a === 3 ? C.amber4 : 0; return f || (x < 11 ? C.madder1 : y < 7 ? C.madder3 : C.madder2); });
  q.ell(21, 19, 9.5, 11, (x, y) => x < 14 ? C.skin0 : x > 26 && y < 22 ? C.skin2 : C.skin1);
  q.span(30, 34, y => 13 + (y - 30) * .9, y => 29 - (y - 30) * .9, () => C.madder2); q.span(31, 33, y => 16 + (y - 31), y => 26 - (y - 31), C.madder1); q.rect(12, 9, 18, 2, C.moon2); q.rect(13, 8, 16, 1, C.moon3);
  for (let i = 0; i < 13; i++) { const a = Math.PI + i / 12 * Math.PI, x = 20 + Math.cos(a) * 13.5, y = 16 + Math.sin(a) * 14; q.rect(x, y, 2, 2, i % 2 ? C.wool : C.teal3); }
  q.rect(15, 17, 4, 1, 0xb8a8a0); q.rect(23, 17, 4, 1, 0xb8a8a0); /* brows */
  q.rect(15, 20, 4, 1, C.ink); q.set(14, 21, C.ink); q.rect(23, 20, 4, 1, C.ink); q.set(27, 21, C.ink); /* smiling eyes */
  q.rect(20, 20, 2, 4, C.skin2); q.rect(20, 24, 3, 1, C.skin0); q.rect(18, 27, 6, 1, 0x9a4a3a); q.set(17, 26, 0x9a4a3a); q.set(24, 26, 0x9a4a3a);
  q.rect(14, 24, 2, 1, 0xe88a6a); q.rect(25, 24, 2, 1, 0xe88a6a); q.set(13, 22, C.skin0); q.set(28, 22, C.skin0);
  ART.nanaFace = q.outline(C.ink).canvas();
}

/* ------------------------------------------------- neighbours and sheep */
function buildFolk() {
  const F = {
    hatice: { skirt: [C.teal0, C.teal1], top: C.wool, head: 'scarf', hc: [C.madder1, C.madder2], apron: C.cream, item: 'simit' },
    kemal: { legs: 0x5a4a3a, top: 0x8a5a34, head: 'pilot', hc: [0x5a3828, 0x8a5a34], neck: C.cream, item: 'rope' },
    yusuf: { legs: 0x3a3450, top: C.ind1, head: 'cap', hc: [C.wool, C.cream], beard: 0xb8b0b8, apron: 0xa9692a, item: 'pot' },
    defne: { skirt: [C.amber1, C.amber2], top: C.amber3, head: 'tails', hc: [0x3a2230, 0x5a3844], small: 1 },
    ali: { cloak: 1, legs: 0x4a3a34, top: C.cream, head: 'cap', hc: [0x5a3a34, 0x7a5244], item: 'staff' },
    zehra: { skirt: [C.madder0, C.madder1], top: C.madder2, head: 'bun', hc: [0x2a1a28, 0x4a2c38], glasses: 1, item: 'book' },
  };
  ART.folk = {};
  for (const id in F) ART.folk[id] = [0, 1].map(f => {
    const o = F[id], p = new Pix(24, 28), by = 26, cx = 12, up = f, sh = o.small ? 13 : 17, sy = by - sh + up + 6, hy = sy - 4;
    if (o.skirt) p.span(sy + 5, by, y => cx - 3 - (y - sy - 5) * .35, y => cx + 3 + (y - sy - 5) * .35, (x, y) => y === by - 1 ? C.amber2 : x < cx ? o.skirt[1] : o.skirt[0]); else { p.rect(cx - 3, sy + 5, 3, by - sy - 5, o.legs); p.rect(cx + 1, sy + 5, 3, by - sy - 5, mix(o.legs, C.ink, .3)); p.rect(cx - 4, by - 1, 4, 2, 0x3a2028); p.rect(cx + 1, by - 1, 4, 2, 0x3a2028); }
    p.span(sy, sy + 6, y => cx - 3.4, y => cx + 3.4, x => x > cx + 1 ? mix(o.top, C.ink, .28) : o.top); if (o.apron) p.rect(cx - 2, sy + 2, 5, o.skirt ? 9 : 7, o.apron);
    if (o.cloak) { p.span(sy - 1, by - 3, y => cx - 4.5 - (y - sy) * .12, y => cx + 4.5 + (y - sy) * .12, (x, y) => y === by - 3 || y === sy + 3 ? C.madder2 : x > cx + 2 ? C.sand : C.cream); }
    if (o.neck) p.rect(cx - 3, sy - 1, 7, 2, o.neck);
    p.ell(cx, hy - 1, 3.6, 3.7, (x) => x < cx - 2 ? C.skin0 : C.skin1); p.set(cx, hy - 1, C.ink); p.set(cx + 3, hy - 1, C.ink); p.set(cx + 1, hy + 1, 0x9a4a3a); p.set(cx + 2, hy + 1, 0x9a4a3a); p.set(cx - 1, hy, 0xe88a6a);
    const H = o.hc; if (o.head === 'scarf') { p.span(hy - 5, hy + 3, y => cx - 4, y => y < hy - 2 ? cx + 3 : cx - 2, (x, y) => (x + y) % 4 === 0 ? C.amber3 : y < hy - 3 ? H[1] : H[0]); }
    if (o.head === 'pilot') { p.span(hy - 5, hy + 1, y => cx - 4, y => y < hy - 2 ? cx + 3 : cx - 3, (x, y) => y < hy - 3 ? H[1] : H[0]); p.rect(cx - 1, hy - 4, 2, 2, C.teal4); p.rect(cx + 2, hy - 4, 2, 2, C.teal4); }
    if (o.head === 'cap') { p.span(hy - 6, hy - 3, y => cx - 3 - (y > hy - 5 ? 1 : 0), y => cx + 3 + (y > hy - 5 ? 1 : 0), (x) => x < cx ? H[0] : H[1]); }
    if (o.head === 'tails' || o.head === 'bun') { p.span(hy - 5, hy - 2, y => cx - 4 + (y < hy - 4 ? 1 : 0), y => cx + 3, (x, y) => y < hy - 3 ? H[1] : H[0]); p.rect(cx - 4, hy - 2, 2, 3, H[0]); if (o.head === 'bun') p.ell(cx - 4, hy - 5, 2, 2, H[1]); else { p.rect(cx - 6, hy - 2 - f, 2, 4, H[1]); p.rect(cx + 4, hy - 2 - f, 2, 4, H[0]); p.set(cx - 5, hy - 2 - f, C.madder3); p.set(cx + 4, hy - 2 - f, C.madder3); } }
    if (o.beard) { p.span(hy + 1, hy + 4, y => cx - 1, y => cx + 3 - (y - hy - 1) * .6, o.beard); p.set(cx + 1, hy + 1, 0x9a4a3a); }
    if (o.glasses) { p.rect(cx - 1, hy - 2, 2, 2, C.ind4); p.rect(cx + 2, hy - 2, 2, 2, C.ind4); p.set(cx + 1, hy - 1, C.ink); }
    const ax = cx + 5, ay = sy + 4; p.line(cx + 3, sy + 2, ax, ay, o.cloak ? C.sand : o.top, 2); p.set(ax, ay, C.skin1); p.set(ax + 1, ay, C.skin1); p.line(cx - 3, sy + 2, cx - 4, sy + 5, mix(o.top, C.ink, .2), 2);
    if (o.item === 'simit') { p.ell(ax + 3, ay - 1, 3, 3, C.brass1); p.set(ax + 3, ay - 1, -1); p.set(ax + 2, ay - 3, C.amber4); p.set(ax + 5, ay, C.amber4); p.set(ax + 1, ay, C.amber4); }
    if (o.item === 'pot') { p.ell(ax + 3, ay, 3, 3, (x, y) => y === ay ? C.cream : x < ax + 3 ? C.madder3 : C.madder1); p.rect(ax + 2, ay - 4, 3, 1, C.madder2); }
    if (o.item === 'staff') { p.line(ax + 1, by, ax + 1, sy - 7, C.brass1); p.line(ax + 1, sy - 8, ax + 3, sy - 8, C.brass1); p.set(ax + 4, sy - 7, C.brass1); }
    if (o.item === 'book') { p.rect(ax, ay - 2, 5, 5, C.ind1); p.rect(ax + 1, ay - 1, 3, 3, C.wool); p.rect(ax + 2, ay - 2, 1, 5, C.ind2); }
    if (o.item === 'rope') { p.ell(ax + 1, ay + 2, 2.6, 2.6, C.sand); p.set(ax + 1, ay + 2, -1); }
    const c = p.outline(C.ink).canvas(); c.flip = flipCanvas(c); return c;
  });
  ART.sheep = [0, 1].map(f => { const p = new Pix(24, 18), y0 = 8; for (const [x, k] of [[6, 0], [9, 1], [14, 0], [17, 1]]) p.rect(x, 13, 2, 4, k ? 0x2a1a28 : 0x4a3440); p.ell(12, y0 + 1, 7.4, 4.8, (x, y) => y < y0 - 1 ? C.moon4 : y > y0 + 3 ? C.moon2 : C.wool); for (const [x, y] of [[7, 5], [11, 4], [15, 5], [9, 9], [14, 9]]) p.set(x, y, C.moon2); const hy = f ? 11 : 6; p.ell(20, hy, 2.6, 2.6, 0x4a3440); p.set(21, hy - 1, C.wool); p.rect(17, hy - 2, 2, 1, 0x4a3440); const c = p.outline(C.ink).canvas(); c.flip = flipCanvas(c); return c; });
}

/* ------------------------------------------------------------- Şahmaran */
function buildSahmaran() {
  const W = 150, H = 96, out = [];
  for (let f = 0; f < 6; f++) {
    const p = new Pix(W, H), t = f / 6 * TAU;
    /* body: a long coiled curve, thick, patterned like a kilim */
    const pts = [], N = 420;
    for (let i = 0; i <= N; i++) {
      const u = i / N; let x, y;
      if (u < .16) { const v = u / .16; x = 75 + Math.sin(v * 2.6) * 9; y = 40 + v * 22; }
      else { const v = (u - .16) / .84, a = v * Math.PI * 3.3; x = 75 + Math.sin(a + .5) * (46 + v * 16) * (1 - v * .08); y = 62 + v * 24 + Math.cos(a * 1) * 5; }
      y += Math.sin(t + u * 9) * .9; pts.push([x, y, lerp(8.2, 2, Math.max(0, u - .1) / .9) * (u < .08 ? .75 + u * 3 : 1)]);
    }
    const order = pts.map((q, i) => i).sort((a, b) => pts[a][1] - pts[b][1] || a - b);
    /* paint from the back (small y) to the front */
    for (let pass = 0; pass < 2; pass++) for (const i of order) {
      const [x, y, r] = pts[i];
      if (pass === 0) { p.ell(x, y + 1, r + 1, r + 1, C.ink); }
    }
    for (const i of order) {
      const [x, y, r] = pts[i], [nx, ny] = pts[Math.min(N, i + 1)], dx = nx - x, dy = ny - y, l = Math.hypot(dx, dy) || 1;
      for (let s = -r; s <= r; s += .5) {
        const px = x - dy / l * s, py = y + dx / l * s, k = s / r, band = Math.floor(i / 9) % 4, zig = Math.abs(((i % 18) / 9) - 1);
        let c = band % 2 ? C.teal1 : C.teal2;
        if (Math.abs(Math.abs(k) - zig * .8) < .2) c = C.amber3; else if (Math.abs(k) < zig * .55) c = C.madder2;
        const shade = -dx / l * k; /* underside darker */
        if (Math.abs(k) > .86) c = C.teal0; else if (py - y > r * .45) c = mix(c, C.night, .45); else if (py - y < -r * .5) c = mix(c, C.wool, .18);
        p.set(Math.round(px), Math.round(py), c);
      }
    }
    /* tail ends in a little serpent head, as in the old glass paintings */
    { const [x, y] = pts[N]; const s = Math.sin(t) * 1.5; p.line(x, y, x + 7, y - 9 + s, C.ink, 4); p.line(x, y, x + 7, y - 9 + s, C.teal2, 2); p.ell(x + 9, y - 11 + s, 4.4, 3.4, C.ink); p.ell(x + 9, y - 11 + s, 3.4, 2.5, C.teal2); p.set(x + 10, y - 12 + s, C.amber4); p.line(x + 13, y - 11 + s, x + 16, y - 12 + s, C.madder3); }
    /* torso and robe */
    const by = Math.round(Math.sin(t) * .8);
    p.span(29 + by, 47 + by, y => 75 - 9 - (y - 29 - by) * .12, y => 75 + 9 + (y - 29 - by) * .12, (x, y, a, b) => x === a || x === b ? C.ink : Math.abs(x - 75) < 2 ? C.amber3 : (Math.abs(x - 75) + y) % 6 === 0 ? C.amber2 : x < 71 ? C.madder0 : x > 79 ? C.madder2 : C.madder1);
    for (let x = 66; x <= 84; x++) { p.set(x, 47 + by, C.amber2); p.set(x, 46 + by, C.amber3); }
    /* arms offered open */
    for (const s of [-1, 1]) { p.line(75 + s * 8, 32 + by, 75 + s * 17, 40 + by, C.ink, 5); p.line(75 + s * 17, 40 + by, 75 + s * 24, 34 + by, C.ink, 5); p.line(75 + s * 8, 32 + by, 75 + s * 17, 40 + by, C.madder1, 3); p.line(75 + s * 17, 40 + by, 75 + s * 23, 35 + by, C.skin1, 3); p.rect(75 + s * 17 - 1, 38 + by, 3, 3, C.amber3); }
    /* hair falls behind the face */
    p.ell(75, 19 + by, 12, 13.5, C.ink); p.ell(75, 19 + by, 11, 12.5, 0x2a1a38); p.rect(64, 20 + by, 5, 18, 0x2a1a38); p.rect(82, 20 + by, 5, 18, 0x2a1a38);
    for (let y = 18; y < 38; y += 3) { p.set(65 + (y % 2), y + by, 0x4a3468); p.set(84 + (y % 2), y + by, 0x4a3468); }
    p.rect(72, 27 + by, 7, 5, C.skin0);
    p.ell(75, 19 + by, 7.6, 9.4, (x, y) => x < 70 ? C.skin0 : x > 79 && y < 22 + by ? C.skin2 : C.skin1);
    p.span(9 + by, 12 + by, y => 69, y => 82, 0x2a1a38); p.set(75, 13 + by, 0x2a1a38);
    const blink = f === 4; for (const s of [-1, 1]) { const ex = 75 + s * 4 - 1; p.rect(ex - (s < 0 ? 1 : 0), 17 + by, 4, 1, C.ink); if (!blink) { p.rect(ex, 18 + by, 2, 2, C.teal3); p.set(ex + (s < 0 ? 1 : 0), 18 + by, C.ink); p.set(ex + (s < 0 ? 1 : 0), 19 + by, C.ink); } p.rect(ex - (s < 0 ? 1 : 0), 14 + by, 4, 1, 0x2a1a38); p.set(ex, 22 + by, 0xe88a6a); p.set(ex + 1, 22 + by, 0xe88a6a); }
    p.rect(75, 19 + by, 1, 3, C.skin2); p.rect(74, 22 + by, 3, 1, C.skin0); p.rect(73, 25 + by, 5, 1, C.madder1); p.rect(74, 26 + by, 3, 1, C.madder2); p.rect(75, 11 + by, 1, 2, C.teal3);
    /* crown of small serpents and beaten gold */
    p.rect(65, 6 + by, 21, 4, C.brass1); p.rect(65, 6 + by, 21, 1, C.brass3); for (let x = 66; x < 86; x += 4) p.rect(x, 7 + by, 2, 2, x % 8 === 2 ? C.madder3 : C.teal3);
    for (let i = -2; i <= 2; i++) { const cx = 75 + i * 5, h = 5 - Math.abs(i); p.span(6 + by - h, 5 + by, y => cx - (y - (6 + by - h)) * .5, y => cx + (y - (6 + by - h)) * .5, C.brass2); p.set(cx, 5 + by - h, C.amber4); }
    out.push(p.outline(C.ink).canvas());
  }
  ART.sahmaran = out;
}
