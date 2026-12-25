'use strict';
/* Lamps, jars, relics, the village above ground and its skies. */

function buildProps() {
  /* jars: three painted pots */
  ART.jar = [0, 1, 2].map(k => {
    const p = new Pix(16, 18), b = [[C.madder0, C.madder1, C.madder3], [C.teal0, C.teal1, C.teal3], [C.brass0, C.brass1, C.brass3]][k], sh = [[4, 5.6, 5], [3.4, 6, 4], [5, 5, 5.4]][k];
    p.span(5, 16, y => 8 - (y < 7 ? sh[0] - 1 : lerp(sh[1], sh[2] - 1.6, Math.max(0, (y - 9) / 7))), y => 7 + (y < 7 ? sh[0] - 1 : lerp(sh[1], sh[2] - 1.6, Math.max(0, (y - 9) / 7))), (x, y, a, e) => { const t = (x - a) / (e - a); if (y === 9 || y === 13) return C.cream; if (y > 9 && y < 13 && (x + y) % 4 === 0) return C.amber3; return t < .22 ? b[2] : t > .7 ? b[0] : b[1]; });
    p.rect(8 - sh[0], 3, sh[0] * 2, 2, b[1]); p.rect(8 - sh[0], 3, sh[0], 1, b[2]);
    if (k !== 1) { p.line(2, 7, 1, 9, b[1]); p.line(13, 7, 14, 9, b[0]); }
    return p.outline(C.ink).canvas();
  });
  /* wall sconce: unlit / lit */
  ART.sconce = [0, 1].map(k => { const p = new Pix(12, 16); p.rect(4, 11, 4, 1, C.brass2); p.rect(5, 12, 2, 3, C.brass1); p.span(7, 10, y => 2 + (y - 7) * .7, y => 9 - (y - 7) * .7, (x, y) => k ? (x < 5 ? C.brass3 : C.brass2) : (x < 5 ? C.brass1 : C.brass0)); p.set(1, 7, C.brass2); p.set(10, 7, C.brass2); p.rect(5, 5, 1, 2, C.cream); return p.outline(C.ink).canvas(); });
  /* the great kandil of each gate: mosque-lamp glass in a pierced brass cage, on a carved plinth */
  const great = lit => {
    const p = new Pix(46, 66), cx = 22;
    p.span(56, 63, y => cx - 15 - (y - 56) * .5, y => cx + 15 + (y - 56) * .5, (x, y) => y === 56 ? 0xd8c8b8 : y === 60 ? C.brass2 : (x + 40) % 8 < 1 ? 0x4b3f52 : x < cx ? 0x8c7b80 : 0x6b5b68);
    p.span(48, 55, y => cx - 6, y => cx + 6, (x) => x < cx - 2 ? 0xa8949a : x > cx + 3 ? 0x55485a : 0x7a6a74);
    const body = y => { const v = (y - 14) / 34; return v < .22 ? lerp(8, 5, v / .22) : v < .6 ? lerp(5, 13.5, Math.sin((v - .22) / .38 * Math.PI / 2)) : v < .85 ? lerp(13.5, 5, Math.pow((v - .6) / .25, 1.6)) : lerp(5, 8, (v - .85) / .15); };
    p.span(14, 47, y => cx - body(y), y => cx + body(y), (x, y, a, b) => {
      const w = b - a, t = (x - a) / w, lat = (Math.abs(((x - cx) * 1.0 + y) % 8) < 1 || Math.abs(((cx - x) * 1.0 + y + 80) % 8) < 1);
      if (y === 14 || y === 15 || y === 22 || y === 23 || y === 42 || y === 47) return t < .35 ? C.brass3 : t < .75 ? C.brass2 : C.brass1;
      if (lit) { if (lat) return t < .5 ? C.brass3 : C.brass2; const d = Math.hypot(x - cx, (y - 33) * .8); return d < 5 ? C.moon4 : d < 9 ? C.amber4 : C.amber3; }
      if (lat) return t < .4 ? C.brass1 : C.brass0; return t < .3 ? 0x4a5a72 : 0x2c3850;
    });
    for (const s of [-1, 1]) { p.line(cx + s * 13, 30, cx + s * 16, 24, C.brass2); p.line(cx + s * 16, 24, cx + s * 10, 16, C.brass1); p.set(cx + s * 14, 33, C.madder3); }
    return p.outline(C.ink).canvas();
  };
  ART.great = [great(false), great(true)];
  /* flame frames, drawn on the glow layer */
  ART.flame = [0, 1, 2, 3, 4, 5].map(f => { const p = new Pix(9, 13), t = f / 6 * TAU, sw = Math.sin(t) * 1.4, h = 9 + Math.sin(t * 2 + 1) * 1.5; for (let y = 12; y > 12 - h; y--) { const v = (12 - y) / h, w = Math.sin(Math.min(1, v * 1.25 + .22) * Math.PI) * 3 * (1 - v * .35), cx = 4 + sw * v * v; for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) { const e = Math.abs(x - cx) / (w + .5) + v * .5; p.set(x, y, e < .45 ? 0xfff6d0 : e < .85 ? C.amber3 : 0xf07a2e); } } return p.canvas(); });
  ART.flameS = [0, 1, 2, 3].map(f => { const p = new Pix(5, 7), s = [0, 1, 0, -1][f]; p.rect(1, 4, 3, 2, C.amber3); p.set(2, 5, 0xfff6d0); p.set(2, 4, 0xfff6d0); p.set(2, 6, 0xf07a2e); p.set(2 + (f % 2 ? s : 0), 3, C.amber3); p.set(2 + s, 2, 0xf07a2e); if (f % 2) p.set(2 + s, 1, 0xf07a2e); return p.canvas(); });
  /* Elif's lantern */
  { const p = new Pix(9, 11); p.rect(3, 0, 3, 1, C.brass2); p.rect(2, 1, 5, 1, C.brass1); p.rect(1, 2, 7, 1, C.brass3); p.rect(2, 3, 5, 5, C.amber4); p.rect(2, 3, 1, 5, C.brass2); p.rect(6, 3, 1, 5, C.brass1); p.rect(1, 8, 7, 1, C.brass2); p.rect(2, 9, 5, 1, C.brass0); p.rect(3, 4, 3, 3, C.moon4); ART.lantern = p.outline(C.ink).canvas(); }
  /* pedestal for relics */
  { const p = new Pix(24, 22); p.rect(3, 6, 18, 3, 0xb8a4a0); p.rect(3, 6, 18, 1, 0xe6d6c4); p.rect(6, 9, 12, 9, 0x7d6b74); p.rect(6, 9, 3, 9, 0x9c888c); p.rect(15, 9, 3, 9, 0x574859); p.rect(3, 18, 18, 3, 0x8f7c82); p.rect(3, 18, 18, 1, 0xc0acaa); for (let x = 7; x < 17; x += 3) p.rect(x + 1, 12, 1, 4, C.amber1); ART.pedestal = p.outline(C.ink).canvas(); }
  /* cistern column, tiled vertically */
  { const p = new Pix(16, 16); p.rect(3, 0, 10, 16, (0x6a8a86)); for (let y = 0; y < 16; y++) { p.set(3, y, 0x35565a); p.set(4, y, 0x9cc0ae); p.set(5, y, 0x9cc0ae); p.set(8, y, 0x557572); p.set(11, y, 0x47686a); p.set(12, y, 0x2b474e); } ART.colMid = p.canvas(); const q = new Pix(20, 9); q.rect(0, 0, 20, 3, 0x9cc0ae); q.rect(0, 0, 20, 1, 0xd2ead0); q.span(3, 8, y => 1 + (y - 3) * .9, y => 18 - (y - 3) * .9, (x, y) => (x + y) % 4 === 0 ? 0x35565a : x < 9 ? 0x8ab0a2 : 0x55787a); ART.colCap = q.outline(0x10242c).canvas(); }
  /* round stone door of the underground city */
  { const p = new Pix(34, 34); p.ell(16.5, 16.5, 15.5, 15.5, (x, y) => { const d = Math.hypot(x - 16.5, y - 16.5), a = Math.atan2(y - 16.5, x - 16.5); if (d < 3) return C.ink; if (d < 4.5) return 0x4e2c3b; if (d > 14) return (x + y) < 30 ? 0xe8b688 : 0x7a4246; return Math.abs(Math.sin(a * 4)) < .16 && d > 6 ? 0x7a4246 : (x + y) < 26 ? 0xcc8663 : (x + y) > 40 ? 0x7a4246 : 0xa65e50; }); ART.door = p.outline(C.ink).canvas(); }
  /* hanging banner */
  ART.banner = [0, 1, 2].map(k => { const p = new Pix(16, 34), d = [DYE[1], DYE[3], DYE[2]][k]; for (let y = 0; y < 28; y++) for (let x = 1; x < 15; x++) { const z = Math.abs(((y + 7) % 14) - 7), c = Math.abs(x - 7.5); p.set(x, y, x === 1 || x === 14 ? C.cream : Math.abs(c - z) < 1 ? C.amber2 : c < z ? d[2] : d[1]); } for (let x = 1; x < 15; x += 2) { p.rect(x, 28, 1, 3 + (x % 3), C.cream); } p.rect(0, 0, 16, 1, C.brass1); return p.canvas(); });
  buildRelicArt();
  buildVillage();
}

/* ------------------------------------------------------------- relics 16×16 */
function buildRelicArt() {
  const m = { k: C.ink, a: C.amber1, A: C.amber3, Y: C.amber4, r: C.madder1, R: C.madder3, p: C.madder4, t: C.teal1, G: C.teal3, g: C.teal4, i: C.ind0, I: C.ind2, b: C.ind3, w: C.moon3, W: C.moon4, m: C.moon1, M: C.moon0, c: C.brass0, B: C.brass2, C: C.brass3, s: C.steel1, S: C.steel3, n: C.bark, N: C.sand, o: C.walnut };
  const R = {
    kaval: ['.............nN.', '............nNN.', '...........nNo..', '..........nNN...', '.........nNo....', '........nNN.....', '.......rRr......', '......nNN.......', '.....nNo........', '....nNN.........', '...nNo..........', '..nNN...........', '.rRr............', '.nN.............'],
    cezve: ['................', '..........w.....', '.........w......', '..........w.....', '................', '...CCCCCCC......', '...cooooooB.....', '....BCBBBc.nnnn.', '...BCBBBBBnnnnnn', '..BCCBBBBBc.....', '..BCBBBBBBc.....', '..BBBBBBBcc.....', '...ccccccc......'],
    millstone: ['.....NNNNNN.....', '...NNwNNNNnn....', '..NwNNnNNnNnn...', '.NNNNNnNNnNNnn..', '.NwnnNNNNNNnnn..', '.NNNNNooNNNNnn..', '.NNNNNooNNNnnn..', '.NNnnNNNNNnNnn..', '.nNNNNnNnNNnnn..', '..nNNNnNNnnnn...', '...nnnnnnnnn....', '.....nnnnn......'],
    amphora: ['.....RRRRR......', '......rRr.......', '....r.rRr.r.....', '...r..rRr..r....', '...r.rRRRr.r....', '....rRRRRRr.....', '....YYYYYYY.....', '...rRkRkRkRr....', '...rRRRRRRRr....', '...rYYYYYYYr....', '....rRRRRRr.....', '.....rRRRr......', '......rRr.......', '......rrr.......'],
    tears: ['......Bb........', '......BB........', '.......b........', '......bI........', '......bI........', '.......bI.......', '.......bI.......', '......bWbI......', '.....bWggbI.....', '....bWggGGbI....', '....bgGGGGGI....', '....bgGGGGGI....', '.....bGGGGI.....', '......IIII......'],
    bell: ['......BBB.......', '.....B...B......', '......BBB.......', '.....CCBBB......', '....CCBBBBc.....', '....CBBBBBc.....', '....CBBBBBc.....', '...CCBBBBBcc....', '...CtGtGtGtc....', '...CBBBBBBBc....', '..CCBBBBBBBcc...', '..ccccccccccc...', '.......C........', '......CCB.......'],
    mirror: ['....mmmmmm......', '...mMiiiiMm.....', '..mMibbiiiMm....', '..mibWbiiiim....', '..mibbiiiiim....', '..miiiiiiiim....', '..miiiiiiiim....', '..mMiiiiiiMm....', '...mMiiiiMm.....', '....mmmmmm......', '......nN........', '......nN........', '......nN........', '......oo........'],
    ember: ['.......A........', '......AA..A.....', '...A..RAA.......', '......RYAR......', '....RRYYYAR.....', '...RAYYWYYAR....', '...RAYWWWYAR....', '...rRYWWYYRr....', '..ooRAYYYARoo...', '..nooRRRRRoon...', '...nooooooon....', '....nnnnnnn.....'],
    scale: ['.......g........', '......gGg.......', '.....gGGGt......', '....gGGYGGt.....', '....gGYRYGt.....', '...gGYRRRYGt....', '...gGGYRYGGt....', '...gGGGYGGGt....', '...tGGGGGGGt....', '....tGGGGGt.....', '....ttGGGtt.....', '......ttt.......'],
    shuttle: ['..............W.', '............mWW.', '...........mWwm.', '..........wWwm..', '.........WGwm...', '........wGGm....', '.......WGRGw....', '......wGRRGm....', '.....mwGRGw.....', '....mwwGGw......', '...mwwwww.......', '..mwwwm.........', '..wwm...........', '.wm.............'],
  };
  ART.relic = {}; for (const k in R) ART.relic[k] = Pix.from(R[k], m).outline(C.ink).canvas();
}

/* ----------------------------------------------------------------- village */
function chimneyPix(w, h, seed, pal, o = {}) {
  /* a fairy chimney: tapering tuff cone under a dark basalt cap */
  const p = new Pix(w + 8, h + 8), cx = (w + 8) / 2, r = mulberry(seed), capH = Math.round(h * (o.cap || .16)) + 3, ph = r() * 9;
  const half = y => { const v = (y - capH) / (h - capH); return v < 0 ? 0 : (w * .5) * (.36 + .64 * Math.pow(v, .8)) + Math.sin(v * 9 + ph) * w * .025; };
  p.span(capH - 1, h + 7, y => cx - half(Math.max(capH, y)), y => cx + half(Math.max(capH, y)), (x, y, a, b) => {
    const t = (x - a) / Math.max(1, b - a), bed = Math.floor(y + Math.sin(x * .2 + ph) * 1.6) % 11, flute = Math.sin(t * 13 + ph) > .75;
    let v = t < .16 ? 4 : t < .48 ? 3 : t < .76 ? 2 : 1; if (bed === 0 && v > 1) v--; if (flute && v > 1) v--; return pal[v];
  });
  const cw = w * .5 * (.36) + 4;
  p.span(1, capH + 1, y => cx - cw * Math.sin(Math.min(1, (y + 1) / capH * .8 + .25) * Math.PI * .62), y => cx + cw * Math.sin(Math.min(1, (y + 1) / capH * .8 + .25) * Math.PI * .62), (x, y, a, b) => { const t = (x - a) / Math.max(1, b - a); return y > capH - 1 ? pal[0] : t < .3 && y < capH * .6 ? pal[6] : t < .7 ? pal[5] : pal[0]; });
  p.wins = [];
  const n = o.windows || 0; for (let i = 0; i < n; i++) { const y = Math.round(lerp(capH + 8, h - 12, n === 1 ? .6 : i / (n - 1)) + r() * 4), hw = half(y), x = Math.round(cx - hw * .4 + r() * hw * .7), W = 3; p.rect(x, y - 1, W, 4, pal[0]); p.rect(x + 1, y - 2, 1, 1, pal[0]); p.wins.push([x, y - 1, W, 4]); }
  return p;
}
const NEARPAL = [0x2a1b30, 0x573a48, 0x86574f, 0xb67f5c, 0xe0b27c, 0x3d2c42, 0x6b5260];
const MIDPAL = [0x2b2350, 0x3a2e62, 0x4c3b72, 0x604b82, 0x7a6196, 0x2b2350, 0x4c3b72];
const FARPAL = [0x2c2a5a, 0x343264, 0x3c3a70, 0x46447c, 0x525088, 0x2f2d5e, 0x3c3a70];
function buildVillage() {
  const V = ART.village = {};
  V.house = chimneyPix(92, 116, 4, NEARPAL, { cap: .14, windows: 0 });
  { /* Nana's house: carved door, balcony, the loom glimpsed inside */
    const p = V.house, W = [[34, 52], [56, 46], [44, 70]]; p.wins = [];
    const arch = (x, y, w, h, c) => { p.span(y, y + h, yy => x + (yy < y + w / 2 ? w / 2 - Math.sqrt(Math.max(0, (w / 2) ** 2 - (y + w / 2 - yy) ** 2)) : 0), yy => x + w - (yy < y + w / 2 ? w / 2 - Math.sqrt(Math.max(0, (w / 2) ** 2 - (y + w / 2 - yy) ** 2)) : 0), c); };
    for (const [x, y] of W) { arch(x - 2, y - 2, 11, 13, NEARPAL[4]); arch(x, y, 7, 10, NEARPAL[0]); p.wins.push([x + 1, y + 2, 6, 8]); p.rect(x - 2, y + 11, 12, 1, NEARPAL[1]); }
    arch(37, 90, 25, 33, NEARPAL[4]); arch(39, 92, 21, 31, 0x2a1420); p.door = [40, 95, 19, 28];
    for (let i = 0; i < 9; i++) p.rect(33 + i * 4, 87 - (i % 2), 2, 2, i % 2 ? C.madder2 : C.teal2);
  }
  V.houseC = V.house.canvas();
  V.near = [chimneyPix(46, 84, 11, NEARPAL, { windows: 3 }), chimneyPix(34, 62, 23, NEARPAL, { windows: 2, cap: .2 }), chimneyPix(58, 98, 37, NEARPAL, { windows: 4 }), chimneyPix(40, 72, 51, NEARPAL, { windows: 2 })];
  V.nearC = V.near.map(p => p.canvas());
  V.mid = [5, 6, 7, 8, 9].map((s, i) => chimneyPix(26 + i * 5, 46 + (i * 13) % 34, s, MIDPAL, { windows: 2 + i % 2 })); V.midC = V.mid.map(p => p.canvas());
  V.far = [15, 16, 17, 18].map((s, i) => chimneyPix(14 + i * 4, 24 + (i * 11) % 18, s, FARPAL, {})); V.farC = V.far.map(p => p.canvas());
  /* well frame over the shaft */
  { const p = new Pix(48, 40); for (const x of [5, 40]) { p.rect(x, 10, 3, 29, C.brass0); p.rect(x, 10, 1, 29, C.brass1); } p.rect(2, 8, 44, 3, C.brass0); p.rect(2, 8, 44, 1, C.brass1); p.ell(24, 13, 5, 5, C.bark); p.ell(24, 13, 3.5, 3.5, C.sand); p.ell(24, 13, 1.5, 1.5, C.walnut); for (let i = 0; i < 6; i++) p.line(4 + i * 8, 8, 8 + i * 8, 1, i % 2 ? C.madder1 : C.madder2, 3); p.line(2, 8, 24, 0, C.madder0); p.line(24, 0, 46, 8, C.madder0); for (let y = 1; y < 8; y++) { const w = Math.round(y * 22 / 8) + 1; for (let x = 24 - w; x <= 24 + w; x++) p.set(x, y, (x + y) % 6 < 3 ? (x < 24 ? C.madder2 : C.madder1) : (x < 24 ? C.cream : C.sand)); } ART.well = p.outline(C.ink).canvas(); }
  /* well kerb */
  { const p = new Pix(18, 10); p.rect(0, 2, 18, 8, NEARPAL[2]); p.rect(0, 2, 18, 1, NEARPAL[4]); p.rect(0, 6, 18, 1, NEARPAL[1]); p.rect(6, 3, 1, 3, NEARPAL[1]); p.rect(12, 7, 1, 3, NEARPAL[1]); ART.kerb = p.outline(C.ink).canvas(); }
  /* wish tree: bare, twisted; ribbons and beads are tied on at run time */
  { const p = new Pix(90, 84), tips = []; const br = (x, y, a, l, w, d) => { const x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l; const c = d < 2 ? 0x6a4650 : 0x553848; p.line(x, y, x1, y1, c, w); if (w > 1) p.line(x - w / 2, y, x1 - w / 2, y1, 0x9a6c62); if (d > 5) { tips.push([x1 | 0, y1 | 0]); return; } const r = mulberry((x1 * 31 + y1 * 17) | 0), n = d < 2 ? 2 : 2; for (let i = 0; i < n; i++) br(x1, y1, a + (i ? .42 : -.46) + (r() - .5) * .5, l * (.72 + r() * .16), Math.max(1, w - (d < 2 ? 2 : 1)), d + 1); if (d > 2) tips.push([x1 | 0, y1 | 0]); }; br(44, 83, -1.62, 20, 7, 0); p.rect(39, 78, 11, 6, 0x6a4650); p.rect(36, 81, 17, 3, 0x553848); tips.sort((a, b) => hash2(a[0], a[1]) - hash2(b[0], b[1])); ART.tree = p.outline(C.ink).canvas(); ART.treeTips = tips.filter((t, i) => tips.findIndex(u => Math.abs(u[0] - t[0]) < 4 && Math.abs(u[1] - t[1]) < 4) === i); }
  /* balloons, one per great lamp */
  ART.balloon = [0, 1, 2, 3, 4].map(k => { const p = new Pix(30, 42), d = DYE[k], e = DYE[(k + 2) % 5]; p.ell(14.5, 14, 13.5, 13.5, (x, y) => { const s = Math.floor((Math.asin(clamp((x - 14.5) / Math.sqrt(Math.max(1, 13.5 ** 2 - (y - 14) ** 2)), -1, 1)) / Math.PI + .5) * 6), b = s % 2 ? e : d, z = Math.abs((x % 6) - 3); if (Math.abs(y - 13 - z) < 1.5) return C.wool; return x < 10 ? b[3] : x > 20 ? b[1] : b[2]; }); p.span(26, 32, y => 14.5 - (9 - (y - 26) * .9), y => 14.5 + (9 - (y - 26) * .9), (x) => x < 11 ? d[3] : x > 18 ? d[1] : d[2]); p.line(11, 33, 12, 36, C.sand); p.line(18, 33, 17, 36, C.sand); p.rect(11, 36, 8, 5, C.brass1); p.rect(11, 36, 8, 1, C.brass3); p.rect(11, 38, 8, 1, C.brass0); return p.outline(0x1a1430).canvas(); });
  /* tea table and rug by the door */
  { const p = new Pix(24, 14); p.rect(3, 4, 18, 2, C.brass1); p.rect(3, 4, 18, 1, C.brass2); p.line(6, 6, 9, 13, C.brass0); p.line(17, 6, 14, 13, C.brass0); p.rect(7, 1, 2, 3, C.madder3); p.rect(13, 1, 2, 3, C.madder3); p.rect(10, 0, 2, 4, C.steel2); ART.tea = p.outline(C.ink).canvas(); }
}

/* skies: one per great lamp lit, deep night → sunrise */
const SKY = [
  [0x0d0c24, 0x15143a, 0x211d50, 0x332a66, 0x4b3a78],
  [0x10102c, 0x1b1a47, 0x2c2660, 0x463576, 0x6b4a86],
  [0x141637, 0x242558, 0x3c3374, 0x634689, 0x95608f],
  [0x1b2148, 0x34336c, 0x5c4588, 0x945b92, 0xcf7e8c],
  [0x2a3564, 0x51508a, 0x8a629a, 0xcc7c90, 0xf3aa84],
  [0x4a6ea8, 0x86a0c8, 0xd0a9b8, 0xf6b98e, 0xffe0a0],
];
function skyCanvas(w, h, k) {
  const c = makeCanvas(w, h), id = c.g.createImageData(w, h), S = SKY[k], D = id.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = Math.pow(y / h, .85) * (S.length - 1), i = Math.min(S.length - 2, Math.floor(v)), f = v - i, col = f > .25 + BAYER[(y & 3) * 4 + (x & 3)] * .5 ? S[i + 1] : S[i], o = (y * w + x) * 4;
    D[o] = col >> 16; D[o + 1] = col >> 8 & 255; D[o + 2] = col & 255; D[o + 3] = 255;
  }
  c.g.putImageData(id, 0, 0); return c;
}
/* the twin-peaked volcano on the horizon */
function mountainCanvas(w, h) {
  const p = new Pix(w, h), f = x => { const a = 1 - Math.abs(x - w * .42) / (w * .34), b = 1 - Math.abs(x - w * .66) / (w * .22); return Math.max(0, Math.pow(Math.max(0, a), 1.25) * h * .95, Math.pow(Math.max(0, b), 1.2) * h * .62) + vnoise(x / 9, 1, 3) * 4 + 3; };
  for (let x = 0; x < w; x++) { const t = Math.round(h - f(x)); for (let y = Math.max(0, t); y < h; y++) { const d = y - t, sn = d < 9 + vnoise(x / 3, 4, 8) * 9 && t < h * .42; const lit = f(x + 2) > f(x - 1); p.set(x, y, sn ? (lit ? 0x9a94c8 : 0x6f69a8) : lit ? 0x3d3a74 : 0x302d62); } }
  return p.canvas();
}
