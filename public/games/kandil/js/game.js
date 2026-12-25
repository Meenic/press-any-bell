'use strict';
/* The game itself: descents, digging outcomes, lamps, camera, drawing, flow. */

const discSprite = (r, c) => { const k = 'd' + r; return puffCache[k] || (puffCache[k] = (() => { const p = new Pix(r * 2 + 1, r * 2 + 1); p.ell(r, r, r + .3, r + .3, c); return p.canvas(); })()); };
const WELLX = 30 * 16 + 8, NANAX = 23 * 16 + 6;
/* where each neighbour stands once they have moved in */
const FOLKX = [['zehra', 13.4], ['kemal', 27], ['defne', 33.4], ['hatice', 35.4], ['yusuf', 43.4], ['ali', 46.4]];
const G = {
  state: 'title', sub: null, time: 0, camX: 0, camY: -200, world: null, pl: null, run: null, st: null, foes: [], kegs: [], ores: [], gas: [], rocks: [], cardQ: [], cardBack: null, dlg: null, tally: null, fin: null, hoist: null, lost: null, lampR: 60, goal: -1, mult: 1, fly: null, cut: 0, fade: 0, fadeT: null, ending: null, strat: -1, reveal: null, holdLamp: 0, amb: [.05, .045, .09],

  /* ------------------------------------------------------------- set-up */
  init() {
    GFX.init(document.getElementById('game')); initInput(GFX.cv);
    buildElif(); buildCreatures(); buildNana(); buildFolk(); buildSahmaran(); buildTextures(); buildOres(); buildProps(); buildIcons(); buildLogo();
    { const p = new Pix(20, 20); p.ell(10, 10, 8, 8, 0x5a6a34); p.ell(10, 10, 5.5, 5.5, C.leaf3); p.ell(10, 10, 3, 3, 0xfbffc8); p.ell(4, 7, 3, 2, C.moon2); p.ell(16, 7, 3, 2, C.moon2); ART.fireflyBig = p.outline(C.ink).canvas(); }
    { const s = ART.sahmaran[0], c = makeCanvas(40, 40); c.g.drawImage(s, 55, 0, 40, 40, 0, 0, 40, 40); ART.sahFace = c; }
    const l = loadLocal(); if (l) S = l; let lg = PREFS.lang; if (!lg) { try { lg = /^tr/i.test(navigator.language || '') ? 'tr' : 'en'; } catch (e) { lg = 'en'; } } setLang(lg);
    this.boot();
    addEventListener('pagehide', () => this.stash()); document.addEventListener('visibilitychange', () => { if (document.hidden) { this.stash(); if (AUDIO.ctx) AUDIO.ctx.suspend(); if (this.state === 'play' && this.run && !this.cut && !this.lost && !this.hoist) this.pause(); } else if (AUDIO.ctx) AUDIO.ctx.resume(); });
    setTimeout(() => { try { AUDIO.init(); } catch (e) {} }, 400); GFX.cv.focus(); let last = performance.now(); const loop = now => { requestAnimationFrame(loop); if (this.manual) return; const dt = clamp((now - last) / 1000, 0, .05); last = now;
      try { this.frame(dt); this.errs = 0; } catch (e) { if (!this.errs) console.error(e); this.errs = (this.errs || 0) + 1; clearPresses(); if (this.errs > 12) { this.errs = 0; this.recover(); } } }; requestAnimationFrame(loop);
  },
  boot() {
    if (S.pend) { S.pend.forEach((n, k) => { S.bank[k] += n; }); delete S.pend; }
    this.world = new World(S.seed); this.world.restore(S); this.pl = new Player(WELLX - 60, 0); this.st = stats(); this.run = null; this.foes = []; this.ores = []; this.camX = this.homeCam(); this.camY = -GFX.H * .74; this.goal = nextGoal(); this.mult = this.baseMult(); fillWishes();
  },
  /* last resort: keep the haul and walk out of the well */
  recover() { if (this.run) S.pend = this.run.haul.slice(); FXS.later.length = 0; this.run = this.dlg = this.tally = this.hoist = this.lost = this.fadeT = this.ending = this.fin = null; this.cut = this.fade = 0; this.cardQ.length = 0; UI.weave = null; this.world.store(S); this.boot(); this.state = 'play'; },
  homeCam() { return clamp(WELLX - 40 - GFX.W / 2, 0, Math.max(0, WW * 16 - GFX.W)); },
  stash() { if (this.run && !this.tally) { S.pend = this.run.haul.map(n => Math.round(n)); } this.world.store(S); persist(); delete S.pend; },
  save() { this.world.store(S); persist(); },
  baseMult() { const b = haulBonus(); return 1 + b.beads + b.loom + b.master; },
  toggleLang() { setLang(LANG === 'en' ? 'tr' : 'en'); PREFS.lang = LANG; savePrefs(); SFX.play('ui'); },
  newGame() { const p = freshSave(); S = p; this.boot(); this.start(); },
  start() {
    AUDIO.unlock(); this.state = 'play'; this.sub = null; SFX.play('arrive');
    if (!S.started) { S.started = true; fillWishes(); this.pl.x = NANAX + 44; this.pl.face = -1; this.talk({ lines: () => L('intro'), count: 3, face: ART.nanaFace, name: () => L('folk.nur'), done: () => { this.state = 'play'; this.save(); UI.say('walk', 9); } }); }
  },
  toTitle() { this.state = 'title'; this.sub = null; },
  talk(d) { d.i = 0; d.n = 0; this.dlg = d; this.state = 'dialog'; },
  card(c) { this.cardQ.push(c); if (this.state !== 'card') { this.cardBack = this.state; this.state = 'card'; } SFX.play(c.kind === 'relic' ? 'relic' : 'enough'); },
  pause() { this.state = 'pause'; this.sub = null; UI.focus = null; },
  trans(fn, t = .3) { this.fadeT = { t: 0, d: t, fn, k: 0 }; },

  /* ----------------------------------------------------------- descents */
  askDescend() { IN.press = {}; if (S.lamps > 0) { this.state = 'descend'; UI.focus = null; } else this.goDown(0); },
  goDown(i) {
    this.state = 'play'; this.cut = .6; SFX.play('rope');
    if (i === 0) { const go = () => { this.pl.x = WELLX; this.pl.y = Math.min(this.pl.y, 0); this.beginRun(0); this.pl.vy = 30; }; if (Math.abs(this.pl.x - WELLX) < 18) go(); else this.trans(go, .16); return; }
    this.trans(() => { const l = this.world.lampPos[i - 1]; this.pl.x = l.x + 34; this.pl.y = l.y - 84; this.pl.vx = 0; this.pl.vy = 40; this.beginRun(i); this.snapCam(); this.pl.trail(.016); this.pl.scarf.forEach(p => { p.x = this.pl.x; p.y = this.pl.y - 10; }); });
  },
  beginRun(from) {
    const st = this.st = stats(); this.run = { t: 0, oil: st.oil, haul: [0, 0, 0, 0, 0], beads: 0, beadT: 0, beadPop: 0, chain: 0, maxChain: 0, blaze: 0, blazes: 0, kegs: st.kegs, stones: 0, jars: 0, foes: 0, lamps: 0, blasts: 0, olives: 0, depth: 0, coffee: relic('cezve') ? 20 : 0, free: st.freeOil, from, spawned: new Set(), shadeT: 8, fueled: from ? { [from - 1]: 1 } : {}, ready: [], cheer: null, scale: false };
    this.pl.ropeReady = false; this.pl.ropeT = 0; this.wishReady = new Set(); this.wishT = 0; this.foes = []; this.kegs = []; this.ores = []; this.gas = []; this.rocks = []; this.lost = null; this.reveal = null; this.fly = gift('firefly') ? new Firefly(this.pl.x, this.pl.y - 30) : null; this.goal = nextGoal(); this.mult = this.baseMult(); this.strat = -1; S.descents++; this.enoughCheck(true);
    UI.tip = null; UI.tipQ.length = 0; UI.say('dig', 5);
  },
  goHome() { if (this.hoist || this.lost || !this.run) return; this.pl.ropeT = 0; this.hoist = { t: 0, v: 0, x: this.pl.x }; this.pl.vx = this.pl.vy = 0; this.pl.sw = null; SFX.play('hoist'); shake(.2); if (this.run.oil < this.st.oil * .15 && this.run.haul.some(n => n)) { SFX.play('enough'); toast(() => L('closeCall'), COL.amber, 1.4); } later(1.05, () => this.trans(() => this.arrive(false), .22)); },
  fail() { if (this.lost || this.hoist || !this.run) return; this.lost = { t: 0 }; this.run.blaze = 0; SFX.play('fail'); shake(.5); for (let i = 0; i < 18; i++) part({ k: 'puff', x: this.pl.lamp.x, y: this.pl.lamp.y, vx: rand(-16, 16), vy: rand(-40, -8), life: rand(.6, 1.4), s: rand(2, 5), c: 0x5b5280, drag: 1.5 }); later(2.1, () => this.trans(() => this.arrive(true), .4)); },
  arrive(lost) {
    if (!this.run) return; const r = this.run, p = this.pl, frac = clamp(r.oil / this.st.oil, 0, 1); this.hoist = null; this.lost = null; p.x = WELLX; p.y = -4; p.vx = lost ? -40 : -58; p.vy = lost ? -120 : -210; p.sw = null; p.climb = 0; p.inv = 0; p.face = -1; p.anim = 'jump'; this.foes = []; this.fly = null; this.rocks = []; this.kegs = []; this.gas = []; this.ores = [];
    const b = haulBonus(), bonus = [], any = r.haul.some(n => n > 0); if (!any) b.beads = b.loom = b.master = 0; if (b.beads) bonus.push(['beads', b.beads]); if (b.loom) bonus.push(['loom', b.loom]); if (any && !lost && relic('bell') && frac < .25) bonus.push(['bell', .3]); if (any && !lost && frac < .15) bonus.push(['brink', .15]); if (b.master) bonus.push(['master', 1]);
    const m = 1 + bonus.reduce((a, q) => a + q[1], 0), keep = lost ? this.st.keep : 1, gain = r.haul.map(n => Math.round(n * keep * m)), rec = r.depth > S.maxDepth && S.maxDepth > 0; const best = gain.map((n, k) => n > S.best[k] && S.best[k] > 0); gain.forEach((n, k) => { S.bank[k] += n; S.total[k] += n; S.best[k] = Math.max(S.best[k], n); }); S.maxDepth = Math.max(S.maxDepth, r.depth); S.stones += r.stones;
    /* wishes */
    const done = []; for (const w of S.wishes) { const v = this.wishGain(w, r, lost, frac); w.h = perDescent[w.k] ? v : w.h + v; if (w.h >= w.n) done.push(w); } for (const w of done) { const who = STR.en.wish[w.k][w.v][0]; if (who !== 'nur' && !S.folk.includes(who)) S.folk.push(who); S.beads++; S.bank[w.rd] += w.rn; S.total[w.rd] += w.rn; S.wishes.splice(S.wishes.indexOf(w), 1); } fillWishes();
    UI.tip = null; UI.tipQ.length = 0; this.run = null; this.st = stats(); this.goal = nextGoal(); this.mult = this.baseMult(); this.world.ensureSupply(S); this.world.store(S); persist(); this.snapCam();
    for (let i = 0; i < 26; i++) { const ks = r.haul.map((n, k) => n ? k : -1).filter(k => k >= 0); if (!ks.length) break; const d = DYE[pick(ks)]; part({ x: WELLX + rand(-5, 5), y: -4, vx: rand(-70, 70), vy: rand(-260, -120), g: 420, life: rand(.7, 1.3), s: irand(1, 3), c: css(d[irand(2, 4)]) }); } if (!lost) { SFX.play('arrive'); p.joy = 1.4; }
    this.cut = 1.05; later(1.0, () => { this.tally = { haul: r.haul, gain, best, bonus, lost, keep, depth: r.depth, stones: r.stones, record: rec, wishes: done, t: 0, shown: {}, end: 9 }; this.state = 'tally'; UI.focus = null; this.cut = 0; });
  },
  /* what this descent has added to a wish so far */
  wishGain(w, r, lost, frac) { switch (w.k) { case 'gather': return lost ? 0 : r.haul[w.d]; case 'depth': return r.depth; case 'blaze': return r.blazes; case 'brink': return !lost && frac < .15 ? 1 : 0; case 'dig': return r.stones; case 'chain': return r.maxChain; case 'jars': return r.jars; case 'foes': return r.foes; case 'lamps': return r.lamps; case 'blast': return r.blasts; default: return r.olives; } },
  wishNow(w) { const v = this.run ? this.wishGain(w, this.run, false, 1) : 0; return this.run ? (perDescent[w.k] ? v : w.h + v) : perDescent[w.k] ? 0 : w.h; },
  watchWishes(dt) { if ((this.wishT -= dt) > 0) return; this.wishT = .3; for (const w of S.wishes) if (!this.wishReady.has(w) && this.wishNow(w) >= w.n) { this.wishReady.add(w); SFX.play('bead'); UI.wishPop = 1; const who = STR.en.wish[w.k][w.v][0]; toast(() => L('wishReady', { who: L('folk.' + who) }), css(C.ind3)); } },
  afterTally() {
    this.tally = null; const k = 'nana' + S.lamps; const go = () => { UI.openHome('loom'); };
    if (S.lamps > 0 && S.lamps < 5 && !S.tips[k] && S.loom === 0) { S.tips[k] = 1; this.talk({ lines: () => [L('nana')[S.lamps - 1]], count: 1, face: ART.nanaFace, name: () => L('folk.nur'), done: go }); } else go();
  },

  /* ------------------------------------------------------ digging results */
  strikeTile(tx, ty, pw, dx, dy, quiet) {
    const W = this.world, v = W.get(tx, ty), s = stratumOf(ty), x = tx * 16 + 8, y = ty * 16 + 8, hx = x - dx * 8, hy = y - dy * 8, r = W.hit(tx, ty, pw);
    if (r === -2) { SFX.play('clink'); sparks(hx, hy, 6, '#f4f8f6', 120, -dx * 50, -dy * 50); shake(.08); FXS.tiles.push({ x: tx, y: ty, dx, dy, t: 0, life: .08 }); this.tooHard(x, y, s); return; }
    if (r === -1) { if (v === T.MAGMA) { this.hurt(6, { x, y }); sparks(hx, hy, 8, '#ff9a3c'); } else { SFX.play('clink'); sparks(hx, hy, 5, '#f4f8f6', 110, -dx * 50, -dy * 50); shake(.06); } return; }
    if (r > 0) { this.breakTile(tx, ty, r, 'pick', dx, dy); hitstop(r >= T.ORE0 && r <= T.ORE4 ? .04 : .014); shake(r >= T.ORE0 && r <= T.ORE4 ? .13 : .07); return; }
    const f = (W.dmg.get(W.idx(tx, ty)) || 0) / W.hpOf(tx, ty); FXS.tiles.push({ x: tx, y: ty, dx, dy, t: 0, life: .1 }); if (v >= T.ORE0 && v <= T.ORE4) { SFX.play('oreHit', { st: s, n: this.run ? this.run.beads : 0 }); sparks(hx, hy, 3, css(DYE[v - T.ORE0][3]), 80, -dx * 40, -dy * 40); } else SFX.play('hit', { st: s, f });
    for (let i = 0; i < 4; i++) part({ x: hx + rand(-3, 3), y: hy + rand(-3, 3), vx: -dx * rand(20, 90) + rand(-40, 40), vy: -dy * rand(20, 90) + rand(-60, 10), g: 420, life: rand(.2, .5), s: irand(1, 2), c: css(RAMP[s][irand(2, 5)]), bounce: 1 }); shake(.03);
  },
  tooHard(x, y, s) { if (this.hardT > this.time) return; this.hardT = this.time + 2.2; const n = MOTIFS.filter(o => o.fx === 'power')[s - 1]; FXS.txt.push({ f: () => L('tooHard', { x: motifName(n) }), x, y: y - 14, c: COL.red, t: 0, life: 2, pop: 1 }); if (this.goal !== n.i && !has(n.i) && n.band < openRows() && !this.run.ready.includes(n.i)) { this.goal = S.goal = n.i; this.enoughCheck(); } },
  breakTile(tx, ty, v, src, dx = 0, dy = 0) {
    const s = stratumOf(ty), x = tx * 16 + 8, y = ty * 16 + 8, r = this.run, st = this.st, blast = src === 'blast' || src === 'sun'; if (!r) return;
    debris(x, y, s, blast ? 5 : src === 'loose' ? 6 : 11, dx, dy, blast ? 1.6 : 1); dust(x, y, blast ? 1 : 3, RAMP[s][4]); if (!blast || Math.random() < .3) SFX.play('brk', { st: s, x, y }); r.stones++; if (blast) r.blasts++; if (r.beads && r.blaze <= 0) r.beadT = Math.min(3.6, r.beadT + .45);
    if (v >= T.ORE0 && v <= T.ORE4) {
      const k = v - T.ORE0, dbl = Math.random() < st.yield, n = dbl ? 4 : 2; this.bead(); SFX.play('note', { n: r.blaze > 0 ? 6 + r.chain % 8 : r.beads, big: dbl }); this.spill(x, y, k, n); const c = DYE[k][3]; lightFlash(x, y, (c >> 16 & 255) / 200, (c >> 8 & 255) / 200, (c & 255) / 200, .3); sparks(x, y, dbl ? 14 : 8, css(DYE[k][4]), 120); if (dbl) ring(x, y, 17, .28, css(DYE[k][3])); if (!S.tips.ore) UI.say('ore', 4);
    } else if (v === T.OLIVE) { r.olives++; this.bead(); this.gainOil(7, x, y); for (let i = 0; i < 6; i++) part({ x, y, vx: rand(-60, 60), vy: rand(-110, -20), g: 380, life: .7, s: 2, c: pick(['#7f9444', '#c2c560', '#44603a']), bounce: 1 }); UI.say('olive', 4); }
    else if (v === T.GAS) { this.gas.push({ x, y, t: blast ? .13 : .55, d: blast ? .13 : .55 }); SFX.play('hiss', { x, y }); if (!S.tips.gas) UI.say('gas', 3); }
    if (st.loose && (src === 'pick' || src === 'dash')) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = tx + a, Y = ty + b, q = this.world.get(X, Y); if (!this.world.solid(X, Y) || q === T.MAGMA || q === T.SEAL || q === T.GAS) continue; const u = this.world.hit(X, Y, st.power * .5); if (u > 0) this.breakTile(X, Y, u, 'loose', a, b); else FXS.tiles.push({ x: X, y: Y, dx: a, dy: b, t: 0, life: .12 }); }
    this.checkFall(tx, ty - 1);
  },
  spill(x, y, k, n) { for (let i = 0; i < n; i++) this.ores.push({ x: x + rand(-4, 4), y: y + rand(-4, 4), vx: rand(-80, 80), vy: rand(-140, -40), k, t: -i * .035 }); },
  gainOil(n, x, y) { const r = this.run; if (!r) return; n = Math.round(n * this.st.oilGain); r.oil = Math.min(this.st.oil, r.oil + n); SFX.play('oil'); floatText('+' + n, x, y - 6, '#f8c552'); embers(x, y, 6); },
  bead(n = 1) { const r = this.run; if (!r) return; r.beadT = 3.6; r.beadPop = 0; r.chain += n; r.maxChain = Math.max(r.maxChain, r.chain); if (r.blaze > 0) return; r.beads += n; if (r.beads === 3 && !S.tips.bead) UI.say('bead', 6); if (r.beads >= this.st.beads) this.ablaze(); },
  ablaze() { const r = this.run, p = this.pl; r.blaze = this.st.blaze; r.blazes++; r.beads = 0; SFX.play('blaze'); flashScreen(.45, [1, .82, .45]); shake(.5); hitstop(.09); ring(p.x, p.y - 7, 70, .5, '#ffe9a8', 3); ring(p.x, p.y - 7, 44, .35, '#f47a3a', 2); embers(p.x, p.y - 7, 30); if (this.st.sunburst) this.explode(p.x, p.y - 7, 2.7, 'sun'); },
  checkFall(x, y) { const W = this.world; if (W.get(x, y) !== T.BOULDER || W.solid(x, y + 1)) return; W.clear(x, y); this.rocks.push({ x: x * 16 + 8, y: y * 16 + 8, vy: 0, t: 0 }); SFX.play('fall', { x: x * 16, y: y * 16 }); this.checkFall(x, y - 1); },
  explode(x, y, r, src) {
    const W = this.world, sun = src === 'sun', cx = Math.floor(x / 16), cy = Math.floor(y / 16), R = Math.ceil(r), list = []; if (!sun) { SFX.play('boom', { x, y, big: src === 'keg' }); shake(src === 'keg' ? .8 : .55); hitstop(.05); flashScreen(.3, [1, .8, .5]); lightFlash(x, y, 2.4, 1.5, .7, .5); ring(x, y, r * 17, .35, '#ffe9a8', 3); for (let i = 0; i < 16; i++) part({ k: 'puff', x: x + rand(-r * 9, r * 9), y: y + rand(-r * 9, r * 9), vx: rand(-40, 40), vy: rand(-60, 10), life: rand(.4, 1), s: rand(4, 8), c: pick([0xe59a2f, 0x6a4a42, 0xbf3f38, 0x9a7b62]), drag: 3 }); sparks(x, y, 26, '#ffb04a', 260); }
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j); if (d <= r && W.solid(cx + i, cy + j)) list.push([cx + i, cy + j, d]); }
    for (const [a, b, d] of list) later(d * .045, () => { if (!this.run) return; const v = W.hit(a, b, 1e6); if (v > 0) this.breakTile(a, b, v, sun ? 'sun' : 'blast', sign(cx - a), sign(cy - b)); });
    for (const f of this.foes) if (!f.dead && Math.hypot(f.x - x, f.cy() - y) < r * 17) this.hurtFoe(f, sun ? 60 : 1e4, sign(f.x - x), -1); this.breakJars(x, y, r * 16);
    if (src === 'gas') { if (relic('ember')) { if (Math.hypot(this.pl.x - x, this.pl.y - 7 - y) < 90) this.gainOil(6, x, y); } else if (Math.hypot(this.pl.x - x, this.pl.y - 7 - y) < r * 15) this.hurt(12, { x, y }); } if (src === 'keg') { const dx = this.pl.x - x, dy = this.pl.y - 7 - y, d = Math.hypot(dx, dy) || 1; if (d < r * 16) { this.pl.vx += dx / d * 140; this.pl.vy = -130; } }
  },
  flare() {
    const r = this.run, p = this.pl, R = this.st.flareR, free = relic('tears') && r.oil > this.st.oil * .5; if (!free && r.oil <= this.st.flareCost) { SFX.play('deny'); return; } if (!free) r.oil -= this.st.flareCost; p.flareCd = .7; const x = p.x, y = p.y - 7; SFX.play('flare'); flashScreen(.4, [1, .95, .78]); shake(.22); ring(x, y, R, .4, '#fff6d0', 3); ring(x, y, R * .7, .32, '#f8c552', 2); lightFlash(x, y, 2.6, 2.2, 1.4, .7); sparks(x, y, 30, '#fff0a8', 240); this.reveal = { x, y, r: R * 1.7, t: 5 };
    for (const f of this.foes) { const d = Math.hypot(f.x - x, f.cy() - y); if (f.dead || d > R + 8) continue; if (f.k === 'kara') { f.cd = 5; f.vx = (f.x - x) / d * 120; f.vy = (f.y - y) / d * 120; } else if (f.k === 'scorp') { f.stun = 2.8; f.state = 'idle'; this.hurtFoe(f, this.st.power, sign(f.x - x), 0); } else this.hurtFoe(f, 999, sign(f.x - x), 0); }
    const W = this.world, n = Math.ceil(R / 16), cx = Math.floor(x / 16), cy = Math.floor(y / 16); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (W.get(cx + i, cy + j) === T.GAS) { const d = Math.hypot(i, j) * 16; if (d < R * .8) later(.15 + d / 500, () => { if (this.run && W.get(cx + i, cy + j) === T.GAS) { W.clear(cx + i, cy + j); this.breakTile(cx + i, cy + j, T.GAS, 'blast'); } }); }
    for (const q of W.props) if (q.type === 'sconce' && !q.used && Math.hypot(q.x - x, q.y - y) < R * .7) this.wake(q);
  },

  /* ----------------------------------------------------- harm and creatures */
  hurt(n, from) {
    const r = this.run, p = this.pl; if (!r || p.inv > 0 || p.dash > 0 || this.hoist || this.lost || this.cut > 0) return false; n = Math.max(1, Math.round(n * this.st.armor)); if (r.blaze <= 0) r.oil -= n; p.inv = 1.1; p.vx = sign(p.x - from.x || -p.face) * 130; p.vy = -110; p.climb = 0; p.sw = null; FXS.hurt = 1; shake(.5); hitstop(.07); SFX.play('hurt'); floatText('-' + n, p.x, p.y - 22, '#e5694a'); sparks(p.lamp.x, p.lamp.y, 10, '#ffb04a', 100); return true;
  },
  hitFoesAt(x, y, dx, dy) { for (const f of this.foes) if (!f.dead && f.k !== 'kara' && Math.abs(f.x - x) < 11 + f.r && Math.abs(f.cy() - y) < 11 + f.r * .6) this.hurtFoe(f, this.st.power, dx, dy); this.breakJars(x, y, 13); },
  hurtFoe(f, n, dx, dy, byFly) {
    if (f.dead || f.k === 'kara') return; if (f.k === 'bat' && f.state === 'idle') { f.state = 'fly'; f.st = 0; } f.hp -= n; f.flash = .1; f.x += dx * 4; f.vx = dx * 90; hitstop(.03); shake(.12); SFX.play('foeHit'); sparks(f.x, f.cy(), 6, '#fff0c8', 110, dx * 40, dy * 40); if (f.hp > 0) { if (f.k === 'scorp') { f.state = 'idle'; f.st = 0; f.cd = .5; } return; }
    f.dead = true; const r = this.run; if (!r) return; r.foes++; if (!byFly) this.bead(2); SFX.play('foeDie', { x: f.x, y: f.y }); hitstop(.05); const cy = f.cy(); ring(f.x, cy, 18, .3, '#c3bcdc'); if (f.k === 'shade') for (let i = 0; i < 16; i++) part({ k: 'ember', x: f.x + rand(-8, 8), y: cy + rand(-10, 10), vx: rand(-30, 30), vy: rand(-60, -10), life: rand(.5, 1.2), s: 1, c: pick(['#8e86b4', '#f8c552', '#c3bcdc']), ph: rand(9) }); else for (let i = 0; i < 12; i++) part({ x: f.x, y: cy, vx: rand(-90, 90), vy: rand(-140, -20), g: 420, life: .7, s: irand(1, 3), c: f.k === 'bat' ? pick(['#643a5a', '#9a5a72']) : pick(['#8a2733', '#bf3f38', '#e59a2f']), bounce: 1 });
    if (!byFly) this.gainOil({ bat: 2, scorp: 5, shade: 4 }[f.k] * this.st.foeOil, f.x, cy); if (f.k === 'scorp') this.spill(f.x, cy, Math.min(4, f.s), 3);
  },
  breakJars(x, y, d) { for (const p of this.world.props) if (p.type === 'jar' && !p.used && Math.abs(p.x - x) < d + 6 && Math.abs(p.y - 8 - y) < d + 6) this.smash(p); },
  smash(p) { p.used = true; const r = this.run; if (!r) return; r.jars++; this.bead(); SFX.play('jar', { x: p.x, y: p.y }); const c = [[0x521a2c, 0x8a2733, 0xe5694a], [0x0f3844, 0x176468, 0x66d1ac], [0x6b3d24, 0xa9692a, 0xfbdc7c]][p.k]; for (let i = 0; i < 14; i++) part({ x: p.x + rand(-5, 5), y: p.y - rand(2, 14), vx: rand(-90, 90), vy: rand(-140, -20), g: 460, life: rand(.5, 1), s: irand(1, 3), c: css(pick(c)), bounce: 1 }); shake(.1); if (p.oil) this.gainOil(9, p.x, p.y - 10); else this.spill(p.x, p.y - 8, p.s, 4 + (Math.random() < this.st.yield ? 4 : 0)); },
  wake(q) { q.used = true; const r = this.run; if (r) { r.lamps++; this.bead(); this.gainOil(6, q.x, q.y - 6); } SFX.play('lampS'); ring(q.x, q.y - 4, 26, .4, '#ffe9a8'); lightFlash(q.x, q.y, 1.6, 1.1, .6, .5); embers(q.x, q.y - 4, 12); },

  /* ------------------------------------------------------- things to touch */
  touchProps(dt) {
    const p = this.pl, r = this.run; let near = null;
    for (const q of this.world.props) {
      if (Math.abs(q.y - p.y) > 60 || Math.abs(q.x - p.x) > 60) continue; const dx = Math.abs(q.x - p.x);
      if (q.type === 'jar' && !q.used && dx < 10 && Math.abs(q.y - p.y) < 14) this.smash(q);
      else if (q.type === 'sconce' && !q.used) { if (dx < 14 && p.y > q.y - 10 && p.y < q.y + 44) this.wake(q); else if (!S.tips.sconce) UI.say('sconce', 4); }
      else if (q.type === 'relic' && !q.used && dx < 12 && Math.abs(q.y - p.y) < 20) { q.used = true; const k = RELICS[q.r]; flashScreen(.35, [.8, 1, .9]); ring(q.x, q.y - 26, 40, .6, '#c2f5d2', 3); embers(q.x, q.y - 26, 26, '#c2f5d2'); if (relic(k)) { this.spill(q.x, q.y - 26, relicStratum(q.r), 14); SFX.play('relic'); } else { S.relics.push(k); this.st = stats(); p.joy = 1.5; this.cut = .7; later(.6, () => { this.cut = 0; this.card({ kind: 'relic', k }); }); this.save(); } }
      else if (q.type === 'great' && dx < 26 && Math.abs(q.y - p.y) < 20) near = q;
    }
    if (!near) { this.holdLamp = 0; this.nearLamp = null; return; } this.nearLamp = near; const s = near.s;
    if (s < S.lamps) { if (!r.fueled[s] || r.oil < this.st.oil * .5 && !r.fueled['b' + s]) { if (r.fueled[s]) r.fueled['b' + s] = 1; r.fueled[s] = 1; r.oil = this.st.oil; r.kegs = this.st.kegs; SFX.play('lampS'); SFX.play('oil'); toast(() => L('full'), COL.amber, 1.4); embers(p.x, p.y - 8, 16); ring(near.x, near.y - 32, 40, .5, '#ffe9a8'); } return; }
    const need = WICK[s], have = S.bank[s] + r.haul[s]; if (have >= need && p.ground) { if (IN.held.down) { this.holdLamp += dt; if (Math.random() < .5) embers(near.x, near.y - 30, 1); if (this.holdLamp > .7) this.lightLamp(near); } else this.holdLamp = Math.max(0, this.holdLamp - dt * 2); } else this.holdLamp = 0;
  },
  lightLamp(q) {
    const s = q.s, p = this.pl, r = this.run; let n = WICK[s]; const b = Math.min(n, S.bank[s]); S.bank[s] -= b; n -= b; r.haul[s] -= n; q.used = true; S.lamps = S.from = s + 1; this.holdLamp = 0; this.cut = 3.2; p.vx = 0; p.sw = null; p.joy = 3.2; p.face = sign(q.x - p.x) || 1; r.oil = this.st.oil; r.kegs = this.st.kegs; r.fueled[s] = 1; this.foes = this.foes.filter(f => f.k === 'scorp' || f.k === 'bat');
    SFX.play('lampBig'); flashScreen(.8, [1, .93, .7]); shake(.7); hitstop(.12); for (let i = 0; i < 5; i++) later(i * .22, () => { ring(q.x, q.y - 32, 90 + i * 34, .9, i % 2 ? '#f8c552' : '#fff6d0', 3); lightFlash(q.x, q.y - 32, 2.6, 2, 1.1, .9); }); for (let i = 0; i < 40; i++) later(rand(1.6), () => embers(q.x + rand(-26, 26), q.y - rand(10, 60), 2)); UI.showBanner(() => L('lampLit')[s], s < 4 ? () => L('lampSub') : null, .7);
    const g = this.world.lampPos[s].gate; if (g) later(1.7, () => { SFX.play('gate'); shake(.8); this.world.openGate(s); for (let y = g[1]; y < g[1] + g[3]; y++) for (let x = g[0]; x < g[0] + g[2]; x++) { this.world.mark(this.world.dug, x, y); this.world.repaint(x, y); debris(x * 16 + 8, y * 16 + 8, s, 8); dust(x * 16 + 8, y * 16 + 8, 3); } });
    this.regoal(); this.save();
    if (s < 4) later(3.1, () => { this.cut = 0; const k = GIFTS[s]; if (S.loom === 0) { this.card({ kind: 'gift', k }); if (k === 'firefly') this.fly = new Firefly(p.x, p.y - 40); if (STR.en.tip[k]) later(.4, () => UI.say(k, 7)); } later(1.2, () => { toast(() => L('bandOpen'), COL.teal, 2.8); }); });
    else later(3.4, () => { this.cut = 0; this.talk({ lines: () => L('end'), count: 3, face: ART.sahFace, st: 2, name: () => 'Şahmaran', done: () => this.beginEnding() }); });
  },
  /* what could be spent right now: store, plus this haul with its bonuses, minus motifs already covered */
  holding() { const r = this.run, a = S.bank.map((n, k) => n + (r ? Math.floor(r.haul[k] * this.mult) : 0)); if (r) for (const i of r.ready) MOTIFS[i].c.forEach((c, k) => { a[k] -= c; }); return a; },
  /* every time the haul covers the goal, the next goal steps up, so there is always one more thing within reach */
  enoughCheck(quiet) {
    const r = this.run; if (!r) return; let hit = -1; for (;;) { const i = this.goal; if (i < 0 || r.ready.includes(i)) { this.goal = nextGoal(this.holding(), r.ready); if (this.goal < 0 || this.goal === i) break; continue; } const h = this.holding(); if (!MOTIFS[i].c.every((c, k) => h[k] >= c)) break; r.ready.push(i); hit = i; this.goal = nextGoal(this.holding(), r.ready); if (this.goal < 0) break; }
    if (hit < 0 || quiet) return; r.cheer = { i: hit, t: 1.7 }; SFX.play('enough'); toast(() => L('enough', { x: motifName(MOTIFS[hit]) }), COL.amber);
  },
  regoal() { if (!this.run) return; this.run.ready = []; this.goal = nextGoal(); this.enoughCheck(true); },

  /* ------------------------------------------------------------- finale */
  beginEnding() { this.state = 'ending'; const r = this.run; r.haul.forEach((n, k) => { S.bank[k] += Math.round(n * this.mult); }); S.maxDepth = Math.max(S.maxDepth, r.depth); S.stones += r.stones; this.ending = { t: 0, y0: this.camY, x0: this.camX }; this.pl.visible = false; this.foes = []; this.fly = null; S.ended = true; this.save(); },
  updateEnding(dt) {
    const E = this.ending; E.t += dt; const D = 17, u = clamp((E.t - .6) / D, 0, 1), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, y1 = -GFX.H * .74; this.camY = lerp(E.y0, y1, e); this.camX = lerp(E.x0, this.homeCam(), Math.min(1, e * 1.4)); const b = .5 * Math.min(1, E.t / 4); this.amb = [.13 + b, .11 + b * .85, .17 + b * .75];
    for (const q of this.world.props) if (q.type === 'sconce' && !q.used && q.y > this.camY + 20 && q.y < this.camY + GFX.H - 20) { q.used = true; SFX.play('lampS'); ring(q.x, q.y - 4, 24, .4, '#ffe9a8'); } if (Math.random() < .5) embers(this.camX + rand(GFX.W), this.camY + GFX.H + 5, 1);
    if (u >= 1 && !E.up) { E.up = 1; this.run = null; const p = this.pl; p.visible = true; p.x = WELLX - 44; p.y = 0; p.vx = p.vy = 0; p.face = 1; p.joy = 30; SFX.play('row'); for (let i = 0; i < 60; i++) later(rand(3), () => part({ x: this.camX + rand(GFX.W), y: this.camY - 4, vx: rand(-14, 14), vy: rand(16, 40), life: 5, s: irand(1, 2), c: css(pick([C.madder3, C.amber3, C.teal3, C.wool, C.ind3])), ph: rand(9) })); }
    if (E.t > D + 4.5) { this.ending = null; this.fin = { t: 0 }; this.state = 'fin'; this.world.store(S); persist(); }
  },
  nextLoom() { const o = S, n = freshSave(); Object.assign(n, { loom: o.loom + 1, relics: o.relics, beads: o.beads, folk: o.folk, tips: o.tips, total: o.total, started: true, ended: true, descents: o.descents, stones: o.stones, time: o.time, wishN: o.wishN }); this.trans(() => { S = n; this.fin = null; this.state = 'play'; UI.showBanner(() => L('kilimN', { n: S.loom + 1 })); this.boot(); this.pl.visible = true; this.save(); }, .5); },

  /* --------------------------------------------------------------- update */
  snapCam() { const c = this.camGoal(); this.camX = c[0]; this.camY = c[1]; },
  camGoal() { const { W, H } = GFX, p = this.pl, mx = WW * 16 - W; let x = p.x + p.face * 16 + p.vx * .1 - W / 2, y; if (!this.run) { x = p.x + 6 - W / 2; y = -H * .74; } else y = p.y - 8 - H * .5 + (IN.held.down && p.ground ? 12 : 0) + clamp(p.vy * .06, -10, 16); if (this.run && this.hoist) y -= 30; else if (this.run && p.y > (STRATA_END[4] - 13) * 16 && Math.abs(p.x - 30 * 16) < 14 * 16) { x = (this.state === 'dialog' ? 33 : 29.5 + (p.x / 16 - 30) * .35) * 16 - W / 2; y = this.world.lampPos[4].y - H * .74; } return [mx > 0 ? clamp(x, 0, mx) : mx / 2, Math.min(y, DEPTH * 16 - H)]; },
  frame(dt) {
    pollInput(); this.time += dt; UI.t += dt; if (this.state !== 'title' && this.state !== 'pause') S.time += dt; const real = dt;
    if (IN.press.back && this.state === 'play' && !this.cut && !this.hoist && !this.lost) { IN.press.back = false; this.pause(); }
    if (FXS.stop > 0) { FXS.stop -= dt; dt *= .06; }
    if (this.state === 'play') this.updatePlay(dt); else if (this.state === 'ending') this.updateEnding(dt); else if (this.state !== 'pause') { if (!this.run || this.state === 'dialog') this.pl.update(dt, false); }
    if (this.state !== 'pause' && !(this.state === 'card' && this.run)) updateFx(dt, this.world);
    if (this.fadeT) { const f = this.fadeT; f.t += real; if (f.k === 0) { this.fade = Math.min(1, f.t / f.d); if (f.t >= f.d) { f.k = 1; f.t = 0; f.fn(); } } else { this.fade = 1 - Math.min(1, f.t / f.d); if (f.t >= f.d) { this.fade = 0; if (this.fadeT === f) this.fadeT = null; } } }
    if (this.state === 'title') { this.camX = damp(this.camX, this.homeCam() + Math.sin(this.time * .12) * 14, 2, dt); this.camY = damp(this.camY, -GFX.H * (GFX.portrait ? .74 : .64), 3, dt); } else if (this.state !== 'ending') { const c = this.camGoal(), k = this.hoist ? 14 : this.run ? 7.5 : 4.5; this.camX = damp(this.camX, c[0], k, real); this.camY = damp(this.camY, c[1], this.run && this.pl.vy > 200 ? 12 : k, real); }
    this.audio(real); this.draw(real); clearPresses();
  },
  audio(dt) {
    const r = this.run, under = r && this.pl.y > 12, s = this.ending ? 's4' : under ? 's' + stratumOf(Math.floor(this.pl.y / 16)) : 'village', low = r && !this.hoist ? clamp(1 - (r.oil / this.st.oil) / .22, 0, 1) * (r.blaze > 0 ? 0 : 1) : 0; MUSIC.set({ want: this.ending && this.ending.up || this.state === 'fin' ? 'village' : s, run: !!r && !this.lost, heat: r ? r.beads / this.st.beads : 0, blaze: !!(r && r.blaze > 0) || !!(this.ending && !this.ending.up), low: this.lost ? 1 : low, quiet: !!this.lost || (this.cut > 2) }); void dt;
  },
  updatePlay(dt) {
    const p = this.pl, r = this.run, st = this.st, W = this.world; this.cut = Math.max(0, this.cut - dt); const ctl = this.cut <= 0 && !this.hoist && !this.lost; const n = Math.max(1, Math.ceil(dt / .0111)); for (let i = 0; i < n; i++) { p.update(dt / n, ctl); if (i === 0) for (const k of ['jump', 'flare', 'keg', 'charge', 'up']) IN.press[k] = false; }
    if (!r) { /* the village */
      this.lampR = 46; if (!ctl) return; if (IN.press.use || (IN.press.ok)) { UI.openHome(); return; } if (IN.press.map) { UI.openHome('map'); return; } if (Math.abs(p.x - WELLX) < 15 && (IN.press.down || IN.press.rdown) && p.ground || IN.press.rope) this.askDescend(); return;
    }
    r.t += dt; if (r.cheer && (r.cheer.t -= dt) <= 0) r.cheer = null; if (IN.press.map && ctl) { UI.openHome('map'); }
    const frac = r.oil / st.oil; if (r.blaze > 0) { r.blaze -= dt; if (r.blaze <= 0) { r.beadT = 0; SFX.play('blazeEnd'); } } else { r.beadT -= dt; if (r.beadT <= 0 && (r.beads || r.chain)) { r.beads = 0; r.chain = 0; } } r.beadPop += dt; r.coffee = Math.max(0, r.coffee - dt); r.free = Math.max(0, r.free - dt);
    if (!this.hoist && !this.lost && this.cut <= 0 && r.blaze <= 0 && r.free <= 0) r.oil -= dt; r.depth = Math.max(r.depth, Math.floor(p.y / 16));
    if (r.oil <= 0 && !this.lost && !this.hoist) { if (relic('scale') && !r.scale) { r.scale = true; r.oil = st.oil * .4; SFX.play('lampBig'); flashScreen(.6, [.7, 1, .85]); ring(p.x, p.y - 7, 80, .6, '#c2f5d2', 3); embers(p.x, p.y - 7, 30, '#c2f5d2'); for (const f of this.foes) if (f.k === 'kara') f.cd = 6; } else { r.oil = 0; this.fail(); } }
    if (this.lost) this.lost.t += dt; const fl = 1 + Math.sin(this.time * 13) * .012 + Math.sin(this.time * 31) * .01, want = (this.lost ? Math.max(0, 1 - this.lost.t * 1.6) * .5 : frac > .35 ? 1 : lerp(.52, 1, clamp(frac / .35, 0, 1))) * st.light * (r.blaze > 0 ? 1.35 : 1); this.lampR = damp(this.lampR, want, 6, dt) * fl;
    /* rope */
    if (!IN.held.rope) p.ropeReady = true; if (ctl && IN.held.rope && p.ropeReady) { p.ropeT += dt; if (Math.random() < .3) SFX.play('rope'); if (p.ropeT > .6) this.goHome(); } else p.ropeT = Math.max(0, p.ropeT - dt * 3);
    if (ctl && p.y <= 0 && p.ground && r.t > 2 && !this.fadeT) { this.cut = 1; this.trans(() => this.arrive(false), .15); return; }
    /* new ground */
    const s = stratumOf(Math.floor(p.y / 16)); if (p.y > 30 && s !== this.strat) { if (this.strat !== -1 || r.t > .4 || s) { if (r.t > .3) { const k = s; if (!S.tips['st' + k + S.loom] || this.strat !== -1) { S.tips['st' + k + S.loom] = 1; UI.showBanner(() => L('strata')[k], () => L('strataSub')[k]); } this.strat = s; } } }
    /* seen */
    const R = Math.ceil(this.lampR / 16), tx = Math.floor(p.x / 16), ty = Math.floor((p.y - 7) / 16); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= R * R) W.mark(W.seen, tx + i, ty + j);
    this.touchProps(dt); this.watchWishes(dt); if (p.ground && W.get(tx, Math.floor((p.y + 3) / 16)) === T.MAGMA) this.hurt(6, { x: p.x + 1 });
    /* hints, each shown once, when they matter */
    if (r.t > 9 && !S.tips.climb) UI.say('climb', 6); if (r.t > 22 && !S.tips.oil) UI.say('oil', 5); if (frac < .42 && !S.tips.rope) UI.say('rope', 7); if (frac < .2 && !S.tips.low && S.tips.rope) UI.say('low', 5);
    /* creatures */
    W.spawns.forEach((q, i) => { if (r.spawned.has(i)) return; if (Math.abs(q.x - p.x) < GFX.W * .7 && Math.abs(q.y - p.y) < GFX.H * .75) { r.spawned.add(i); if (q.k === 'scorp' ? W.solid(Math.floor(q.x / 16), Math.floor(q.y / 16)) : W.solid(Math.floor(q.x / 16), Math.floor(q.y / 16) - 1)) this.foes.push(new Foe(q.k, q.x, q.y, q.s)); } });
    if (ty > 46) { r.shadeT -= dt * (this.nearLamp ? .2 : 1); if (r.shadeT <= 0) { r.shadeT = rand(11, 17) - s; if (this.foes.filter(f => f.k === 'shade' && !f.dead).length < 1 + Math.ceil(s * .75)) { const a = rand(TAU), d = this.lampR + 120; this.foes.push(new Foe('shade', p.x + Math.cos(a) * d, Math.max(60, p.y + Math.sin(a) * d), s)); } } }
    if (frac < .22 && r.blaze <= 0 && !this.hoist && !this.foes.some(f => f.k === 'kara' && !f.dead) && ty > 12) { const a = rand(TAU); this.foes.push(new Foe('kara', p.x + Math.cos(a) * 175, p.y + Math.sin(a) * 130, s)); SFX.play('whisper'); if (!S.tips.kara) { S.tips.kara = 1; UI.showBanner(() => L('danger')); } }
    for (const f of this.foes) f.update(dt); this.foes = this.foes.filter(f => !f.dead); if (this.fly) this.fly.update(dt);
    /* loose stones fly home to her */
    for (let i = this.ores.length - 1; i >= 0; i--) { const o = this.ores[i]; o.t += dt; if (o.t < .2) { o.vy += 420 * dt; const nx = o.x + o.vx * dt, ny = o.y + o.vy * dt; if (!W.solid(Math.floor(nx / 16), Math.floor(o.y / 16))) o.x = nx; if (!W.solid(Math.floor(o.x / 16), Math.floor(ny / 16))) o.y = ny; else o.vy *= -.4; } else { const dx = p.x - o.x, dy = p.y - 8 - o.y, d = Math.hypot(dx, dy) || 1, sp = 90 + (o.t - .2) * 900; o.vx = damp(o.vx, dx / d * sp, 14, dt); o.vy = damp(o.vy, dy / d * sp, 14, dt); o.x += o.vx * dt; o.y += o.vy * dt; if (d < 9 || o.t > 2.4) { this.ores.splice(i, 1); r.haul[o.k]++; UI.hudPop[o.k] = 1; SFX.play('chunk', { n: r.beads + (i % 3) }); floatText('', p.x, p.y - 22, DYEC[o.k], { key: 'o' + o.k, n: 1, life: .9 }); part({ k: 'spark', x: o.x, y: o.y, vx: 0, vy: -30, life: .25, c: css(DYE[o.k][4]) }); this.enoughCheck(); } } }
    for (let i = this.kegs.length - 1; i >= 0; i--) { const k = this.kegs[i]; k.t -= dt; k.vy += 500 * dt; if (W.solid(Math.floor((k.x + sign(k.vx) * 6) / 16), Math.floor(k.y / 16))) k.vx = 0; k.x += k.vx * dt; if (W.solid(Math.floor(k.x / 16), Math.floor((k.y + 6 + k.vy * dt) / 16))) { k.vy = 0; k.vx *= .8; } else k.y += k.vy * dt; sparks(k.x + 3, k.y - 8, 1, '#ffe9a8', 50); if (k.t <= 0) { this.kegs.splice(i, 1); this.explode(k.x, k.y, st.kegR, 'keg'); } }
    for (let i = this.gas.length - 1; i >= 0; i--) { const q = this.gas[i]; q.t -= dt; if (Math.random() < .6) part({ k: 'puff', x: q.x + rand(-5, 5), y: q.y + rand(-5, 5), vx: rand(-20, 20), vy: rand(-26, 0), life: .5, s: rand(2, 5), c: pick([0x8fae3a, 0xd8ea6a, 0x5f7a2a]), drag: 2 }); if (q.t <= 0) { this.gas.splice(i, 1); this.explode(q.x, q.y, 2.3, 'gas'); } }
    for (let i = this.rocks.length - 1; i >= 0; i--) { const q = this.rocks[i]; q.t += dt; if (q.t < .38) { if (Math.random() < .4) dust(q.x, q.y + 8, 1); continue; } q.vy = Math.min(300, q.vy + 620 * dt); q.y += q.vy * dt; const hitP = Math.abs(q.x - p.x) < 11 && Math.abs(q.y - (p.y - 7)) < 13, tyy = Math.floor((q.y + 7) / 16), land = W.solid(Math.floor(q.x / 16), tyy); if (hitP && !land) { if (relic('millstone')) this.spill(q.x, q.y, s, 5); else this.hurt(13, q); } for (const f of this.foes) if (Math.abs(q.x - f.x) < 14 && Math.abs(q.y - f.cy()) < 12) this.hurtFoe(f, 999, 0, 1); if (hitP || land) { this.rocks.splice(i, 1); debris(q.x, q.y, s, 16); dust(q.x, q.y + 6, 7); shake(.3); SFX.play('brk', { st: s, x: q.x, y: q.y }); SFX.play('land', { v: 1 }); } }
    if (this.reveal && (this.reveal.t -= dt) <= 0) this.reveal = null; this.ambience(dt, s);
  },
  ambience(dt, s) {
    const { W, H } = GFX, x = this.camX + rand(W), y = this.camY + rand(H), sol = this.world.solid(Math.floor(x / 16), Math.floor(y / 16)); if (y < 0 || sol) return; if (Math.random() < dt * 14) part({ k: 'mote', x, y, vx: rand(-5, 5), vy: rand(-6, 3), life: rand(1.5, 3.5), c: s === 4 ? '#f3ebef' : s === 2 ? '#b5dcb8' : '#ecc98a' });
    if (s === 2 && Math.random() < dt * 5 && this.world.solid(Math.floor(x / 16), Math.floor(y / 16) - 1)) part({ x, y: Math.floor(y / 16) * 16 + 2, vy: 0, g: 330, life: 3, s: 1, c: '#c2f5d2', drop: 1 }); if (s === 4 && Math.random() < dt * 9) part({ k: 'ember', x, y, vx: rand(-8, 8), vy: rand(-12, -2), life: rand(1.5, 3), s: 1, c: pick(['#66d1ac', '#f7a072', '#fff0a8']), ph: rand(9), drag: .2 }); if (s === 3 && Math.random() < dt * 6) part({ k: 'ember', x, y, vx: 0, vy: rand(-26, -10), life: rand(1, 2), s: 1, c: '#e5694a', ph: rand(9), drag: .2 });
  },

  /* ----------------------------------------------------------------- draw */
  draw(dt) {
    this.dtDraw = dt;
    const { W, H } = GFX, g = GFX.scene.g, gl = GFX.glow.g, u = GFX.ui.g; const tr = FXS.trauma * FXS.trauma, sx = tr * 7 * Math.sin(this.time * 71 + 1) , sy = tr * 7 * Math.sin(this.time * 83 + 4); const cx = Math.round(this.camX + sx), cy = Math.round(this.camY + sy);
    gl.globalCompositeOperation = 'source-over'; gl.clearRect(0, 0, W, H); gl.globalCompositeOperation = 'lighter'; u.clearRect(0, 0, W, H); g.fillStyle = '#120d1c'; g.fillRect(0, 0, W, H);
    const lights = []; if (cy < 0) this.drawSky(g, gl, cx, cy, W, H); this.world.draw(g, cx, cy, W, H);
    for (const t of FXS.tiles) { const k = 1 - t.t / t.life, c = this.world.chunk(Math.floor(t.x / CH), Math.floor(t.y / CH)), a = ((t.x % CH) + CH) % CH, b = ((t.y % CH) + CH) % CH, X = t.x * 16 - cx, Y = t.y * 16 - cy; if (this.world.solid(t.x, t.y)) { g.drawImage(c, a * 16, b * 16, 16, 16, X + Math.round(t.dx * 2 * k), Y + Math.round(t.dy * 2 * k), 16, 16); g.globalAlpha = .4 * k; g.fillStyle = '#fff'; g.fillRect(X + 1, Y + 1, 14, 14); g.globalAlpha = 1; } }
    this.tileLights(gl, lights, cx, cy, W, H); this.drawProps(g, gl, lights, cx, cy, W, H);
    for (const q of this.rocks) g.drawImage(ART.boulder, Math.round(q.x - 8 - cx + (q.t < .38 ? irand(-1, 1) : 0)), Math.round(q.y - 8 - cy)); for (const k of this.kegs) g.drawImage(ART.keg, Math.round(k.x - 7 - cx), Math.round(k.y - 9 - cy) + (k.t < .3 && Math.floor(this.time * 30) % 2 ? -1 : 0));
    for (const q of this.gas) { const f = Math.floor(this.time * 14) % 4; g.drawImage(ART.gas[f], Math.round(q.x - 8 - cx), Math.round(q.y - 8 - cy)); lights.push([q.x, q.y, .5, .7, .2]); }
    for (const f of this.foes) f.draw(g, gl, cx, cy); for (const o of this.ores) { const s = ART.oreSolo[o.k]; g.drawImage(s, Math.round(o.x - 4 - cx), Math.round(o.y - 4 - cy)); gl.globalAlpha = .4; gl.drawImage(s, Math.round(o.x - 4 - cx), Math.round(o.y - 4 - cy)); gl.globalAlpha = 1; }
    if (this.pl.visible) this.pl.draw(g, gl, cx, cy); if (this.fly) { this.fly.draw(gl, cx, cy); lights.push([this.fly.x, this.fly.y, .75, .85, .4]); } drawFx(g, gl, cx, cy);
    if (this.run && this.lost) this.drawEyes(gl, cx, cy);
    /* light */
    for (const f of FXS.flashes) { const k = 1 - f.t / f.life; lights.push([f.x, f.y, f.r * k, f.g * k, f.b * k]); } const r = this.run, p = this.pl, lampOn = p.visible, sk = [[.72, .68, .95], [.76, .71, .95], [.82, .76, .95], [.9, .8, .92], [.98, .88, .9], [1.02, .98, .94]][this.skyK()];
    if (r && r.blaze > 0) lights.push([p.x, p.y - 8, 1.1, .7, .3]); GFX.computeLight(this.world, cx, cy, lampOn ? [p.lamp.x, p.lamp.y - 2] : null, lights, sk, this.state === 'ending' ? [...this.amb, 1] : this.amb);
    const frac = r ? clamp(r.oil / this.st.oil, 0, 1) : 1, surf = !r, s = stratumOf(clamp(Math.floor((cy + H / 2) / 16), 0, 267)); if (this.state !== 'ending') { const a = [[.13, .1, .17], [.14, .095, .16], [.075, .13, .17], [.11, .095, .2], [.17, .15, .24]][s]; this.amb = this.amb.map((v, i) => damp(v, a[i], 3, dt)); }
    this.drawUi(dt, cx, cy);
    const d = this.pl.lamp, near = p.y < 0 || surf; GFX.present({ camX: cx, camY: cy, lampX: d.x - cx, lampY: d.y - 2 - cy, rad: (surf ? 60 : this.lampR) * 1.45, time: this.time, dim: r && r.blaze <= 0 ? clamp(1 - frac / .24, 0, 1) * (this.hoist ? 0 : 1) : 0, fever: r && r.blaze > 0 ? Math.min(1, r.blaze * 2) : 0, flash: Math.min(.9, FXS.flash), flashCol: FXS.flashCol, hurt: FXS.hurt, fade: this.fade, amb: [.012, .01, .022], lampCol: near ? [.34, .22, .1] : r && r.blaze > 0 ? [1.5, 1.12, .66] : [1.28, 1.0, .7] });
  },
  skyK() { return S.ended && S.lamps >= 5 ? 5 : Math.min(4, S.lamps); },
  drawSky(g, gl, cx, cy, W, H) {
    const k = this.skyK(), key = W + 'x' + H + ':' + k, V = ART.village, gy = -cy; if (this.skyKey !== key) { this.skyKey = key; this.skyCv = skyCanvas(W, Math.ceil(H * .82), k); this.mtCv = this.mtCv || mountainCanvas(320, 74); } const oy = Math.round((gy - H * .74) * .35); g.drawImage(this.skyCv, 0, oy); g.fillStyle = css(SKY[k][4]); g.fillRect(0, oy + this.skyCv.height, W, H);
    const st = [1, .9, .7, .4, .15, 0][k]; if (st) for (let i = 0; i < 90; i++) { const x = Math.floor(hash2(i, 1, 3) * W * 1.1 - cx * .02), y = Math.floor(hash2(i, 2, 3) * H * .62) + oy; const tw = .35 + .65 * Math.abs(Math.sin(this.time * (.5 + hash2(i, 3)) + i)); g.globalAlpha = tw * st; g.fillStyle = i % 7 === 0 ? '#ffe0b0' : '#e6ecff'; g.fillRect(x, y, 1, 1); if (i % 17 === 0) { g.globalAlpha *= .4; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } g.globalAlpha = 1; }
    if (k < 5) { if (!this.moonCv) { const p = new Pix(25, 25); p.ell(12, 12, 10.5, 10.5, (x, y) => Math.hypot(x - 16.5, y - 9) < 9 ? -1 : x < 6 ? 0xd8d0ea : 0xfdf6e0); this.moonCv = p.canvas(); } const mx = Math.round(W * .78 - cx * .03), my = Math.round(H * ((GFX.portrait ? .33 : .13) + k * .055)) + oy; g.drawImage(this.moonCv, mx, my); gl.globalAlpha = .5; gl.drawImage(this.moonCv, mx, my); gl.globalAlpha = 1; } else { const sx = Math.round(W * .62), sy = Math.round(gy - 58 + (gy - H * .74) * -.2); for (const [r, c, a] of [[33, 0xffd9a0, .35], [25, 0xffe6ae, .7], [18, 0xfff6d8, 1]]) { g.globalAlpha = a; g.drawImage(discSprite(r, c), sx - r, sy - r); } g.globalAlpha = 1; gl.globalAlpha = .22; gl.drawImage(discSprite(18, 0xffe6ae), sx - 18, sy - 18); gl.globalAlpha = 1; }
    const par = (f, y) => Math.round(-cx * f) , base = q => Math.round(lerp(gy, H * .74, 1 - q)); const mt = this.mtCv; g.drawImage(mt, Math.round(W * .5 - 150 - (cx - 200) * .06), base(.55) - 74 - 8); const tint = [0x302d62, 0x3a2e62]; g.fillStyle = css(tint[0]); g.fillRect(0, base(.55) - 9, W, 60); for (let i = -1; i < 14; i++) { const c = V.farC[((i % 4) + 4) % 4], x = i * 47 + par(.14) + 60; g.drawImage(c, x, base(.62) - c.height + 4); } g.fillStyle = '#2f2d5e'; g.fillRect(0, base(.62), W, 60);
    for (let i = 0; i < Math.min(5, S.lamps); i++) { const e = this.ending ? clamp((this.ending.t - 14) / 6, 0, 1) : 1, x = Math.round(W * (.12 + i * .185) - (cx - 200) * .2 + Math.sin(this.time * .11 + i * 2) * 14), y = Math.round(H * (.16 + ((i * 37) % 23) / 100) + Math.sin(this.time * .35 + i) * 4 + (1 - e) * 160 + oy); g.drawImage(ART.balloon[i], x, y); const b = Math.sin(this.time * .9 + i * 1.7); if (b > .55) { gl.globalAlpha = (b - .55) * 1.4; gl.drawImage(ART.flameS[Math.floor(this.time * 14) % 4], x + 13, y + 29); gl.fillStyle = '#5a3414'; gl.fillRect(x + 8, y + 12, 14, 14); gl.globalAlpha = 1; } }
    for (let i = -1; i < 12; i++) { const j = ((i % 5) + 5) % 5, c = V.midC[j], x = i * 83 + par(.4) + 40, y = base(.86) - c.height + 8; g.drawImage(c, x, y); if (S.lamps >= 1) for (const [n, w] of V.mid[j].wins.entries()) if (hash2(i, n, 7) < .2 + S.lamps * .16) { gl.fillStyle = '#a8683a'; gl.fillRect(x + w[0], y + w[1], w[2], w[3]); } } g.fillStyle = '#2b2350'; g.fillRect(0, base(.86) + 6, W, 80);
    /* the village stands on the ground itself */
    const lit = S.woven.length + S.lamps * 2, put = (c, wx, wy) => { const x = Math.round(wx - cx), y = Math.round(wy - cy); if (x < W && x + c.width > 0) g.drawImage(c, x, y); return [x, y]; }; let wn = 0; for (const [i, tx] of [[2, 1.2], [3, 6.6], [0, 9.6], [1, 44], [2, 47.4], [3, 52], [0, 56]]) { const c = V.nearC[i], [x, y] = put(c, tx * 16, -c.height + 6); V.near[i].wins.forEach(w => { wn++; if (wn * 1.6 < lit) { gl.fillStyle = Math.sin(this.time * 3 + wn * 5) > -.96 ? '#e0903c' : '#a8602a'; gl.fillRect(x + w[0], y + w[1], w[2], w[3]); } }); }
    { const [x, y] = put(V.houseC, 14.6 * 16, -V.houseC.height + 6); V.house.wins.forEach((w, i) => { gl.fillStyle = i === 1 ? '#c87a30' : '#e0903c'; gl.globalAlpha = .9; gl.fillRect(x + w[0], y + w[1], w[2], w[3]); gl.globalAlpha = 1; }); const d = V.house.door; gl.globalAlpha = .55 + Math.sin(this.time * 7) * .05; gl.fillStyle = '#8a4a1c'; gl.fillRect(x + d[0], y + d[1], d[2], d[3] - 7); gl.globalAlpha = 1; if (S.woven.length) { const kc = this.kilimMini(); g.drawImage(kc, x + d[0] + 2, y + d[1] + 6); } }
    { /* a lantern is strung up for every finished row, then the neighbours whose wishes came true */
      const x0 = 20.4 * 16, y0 = -66, x1 = WELLX + 22, y1 = -36, sag = u => lerp(y0, y1, u) + Math.sin(u * Math.PI) * 22, rows = [0, 1, 2, 3, 4].filter(b => rowDone(b)); if (rows.length) { g.fillStyle = '#6a4a42'; for (let i = 0; i <= 120; i++) { const u = i / 120; g.fillRect(Math.round(lerp(x0, x1, u) - cx), Math.round(sag(u) - cy), 1, 1); } rows.forEach(b => { const u = (b + .7) / 5.4, x = Math.round(lerp(x0, x1, u) - cx + Math.sin(this.time * 1.6 + b) * .7), y = Math.round(sag(u) - cy), d = DYE[b]; g.fillStyle = css(C.ink); g.fillRect(x - 3, y + 1, 7, 9); g.fillStyle = css(d[2]); g.fillRect(x - 2, y + 2, 5, 7); g.fillStyle = css(d[4]); g.fillRect(x - 1, y + 3, 2, 5); g.fillStyle = css(C.brass2); g.fillRect(x - 1, y + 1, 3, 1); g.fillRect(x - 1, y + 9, 3, 1); gl.globalAlpha = .34 + Math.sin(this.time * 3 + b * 2) * .06; gl.fillStyle = css(d[2]); gl.fillRect(x - 2, y + 2, 5, 7); gl.globalAlpha = 1; }); }
      for (const [id, tx] of FOLKX) if (S.folk.includes(id)) { const x = this.folkX(id, tx), hop = id === 'defne' ? Math.max(0, Math.sin(this.time * 5)) * 3 : 0, c = ART.folk[id][Math.floor(this.time * 1.4 + tx) % 2], l = this.pl.x < x; put(l ? c.flip : c, x - 12, -27 - hop); if (id === 'ali') for (const [k, sx] of [[0, 30], [1, 54]]) { const s = ART.sheep[Math.floor(this.time * .4 + k * .5) % 2]; put(k ? s.flip : s, x + sx, -17); } } }
    put(ART.tea, NANAX + 13, -13); put(ART.nana[Math.floor(this.time * 1.6) % 4], NANAX - 13, -25); { const x = Math.round(36.4 * 16 - cx), y = -84 - cy; if (x < W && x > -100) UI.tree(g, x, y, S.beads); } put(ART.kerb, 29 * 16 - 3, -9); put(ART.kerb, 31 * 16 + 1, -9); put(ART.well, WELLX - 24, -39); { const x = WELLX - cx, y = -cy; g.fillStyle = '#c9ab82'; if (!this.run) { g.fillRect(x, y - 26, 1, 14); g.drawImage(ART.lantern, x - 4, y - 13); gl.fillStyle = '#c87a30'; gl.globalAlpha = .8; gl.fillRect(x - 1, y - 9, 3, 3); gl.globalAlpha = 1; } }
  },
  folkX(id, tx) { return tx * 16 + (id === 'defne' ? Math.sin(this.time * .7) * 12 : 0); },
  nearFolk() { const p = this.pl; for (const [id, tx] of FOLKX) if (S.folk.includes(id) && Math.abs(p.x - this.folkX(id, tx)) < 17) return id; return null; },
  kilimMini() { const k = S.woven.length + ':' + S.loom; if (this.kmK === k) return this.kmC; this.kmK = k; const c = makeCanvas(15, 21); c.g.fillStyle = '#bfae92'; c.g.fillRect(0, 0, 15, 21); for (const o of MOTIFS) if (has(o.i)) { c.g.fillStyle = css(BANDPAL[o.band].g); c.g.fillRect((o.i % 5) * 3, 1 + o.band * 4, 3, 3); c.g.fillStyle = css(BANDPAL[o.band].a); c.g.fillRect((o.i % 5) * 3 + 1, 2 + o.band * 4, 1, 1); } return this.kmC = c; },
  tileLights(gl, lights, cx, cy, W, H) {
    const w = this.world, x0 = Math.floor(cx / 16) - 3, x1 = Math.floor((cx + W) / 16) + 3, y0 = Math.max(0, Math.floor(cy / 16) - 3), y1 = Math.floor((cy + H) / 16) + 3, rv = this.reveal, sight = this.run && this.st.sight, px = this.pl.x, py = this.pl.y - 7, g = GFX.scene.g;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const t = w.get(x, y); if (t === T.AIR || t === T.ROCK) continue; const X = x * 16 - cx, Y = y * 16 - cy, wx = x * 16 + 8, wy = y * 16 + 8;
      if (t === T.MAGMA) { const f = .8 + Math.sin(this.time * 2 + x + y) * .15; lights.push([wx - 4, wy, 1.05 * f, .4 * f, .13 * f], [wx + 4, wy, 1.05 * f, .4 * f, .13 * f]); gl.globalAlpha = .22 * f; gl.fillStyle = '#c8421c'; gl.fillRect(X, Y, 16, 16); gl.globalAlpha = 1; }
      else if (t === T.CRYSTAL) { g.drawImage(ART.crystal, X, Y); const f = .7 + Math.sin(this.time * 1.4 + x * 3) * .2; lights.push([wx, wy, .16 * f, .62 * f, .5 * f]); gl.globalAlpha = .28 * f; gl.drawImage(ART.crystal, X, Y); gl.globalAlpha = 1; }
      else if (t === T.GAS) { const c = ART.gas[Math.floor(this.time * 3 + x) % 4]; g.drawImage(c, X, Y); lights.push([wx, wy, .12, .17, .04]); }
      else if (t === T.BOULDER) g.drawImage(ART.boulder, X, Y);
      else if (t === T.OLIVE) { if (hash2(x, y, 2) > .3) { const tw = Math.sin(this.time * 2 + x * 5) * .5 + .5; gl.globalAlpha = tw * .25; gl.fillStyle = '#c2c560'; gl.fillRect(X + 4, Y + 3, 1, 1); gl.globalAlpha = 1; } }
      else if (t >= T.ORE0 && t <= T.ORE4) { const k = t - T.ORE0, ph = (this.time * .8 + hash2(x, y) * 5) % 2.4, d = Math.hypot(wx - px, wy - py); let a = 0; if (rv && Math.hypot(wx - rv.x, wy - rv.y) < rv.r) a = Math.min(1, rv.t); if (sight && d < 136) a = Math.max(a, .8 * (1 - d / 170)); const near = d < this.lampR * .95; if (a > 0) { gl.globalAlpha = a * (.35 + .2 * Math.sin(this.time * 5 + x)); gl.drawImage(ART.ore[k][Math.floor(hash2(x, y, 1) * 3)], X, Y); gl.globalAlpha = 1; } if ((near || a > 0) && ph < .5) { const s = Math.sin(ph / .5 * Math.PI), qx = X + 3 + Math.floor(hash2(x, y, 4) * 10), qy = Y + 3 + Math.floor(hash2(x, y, 5) * 10), n = Math.round(s * 3); gl.fillStyle = css(DYE[k][4]); gl.globalAlpha = s * .9; gl.fillRect(qx - n, qy, n * 2 + 1, 1); gl.fillRect(qx, qy - n, 1, n * 2 + 1); gl.globalAlpha = 1; } }
    }
  },
  drawProps(g, gl, lights, cx, cy, W, H) {
    const t = this.time; for (const p of this.world.props) { const x = Math.round(p.x - cx), y = Math.round(p.y - cy); if (x < -120 || x > W + 120 || y < -60 || y > H + 170) continue;
      switch (p.type) {
        case 'banner': g.drawImage(ART.banner[p.k], x - 8, y); break;
        case 'col': for (let i = 0; i < p.h; i++) g.drawImage(ART.colMid, x - 8, y - 16 * (i + 1)); g.drawImage(ART.colCap, x - 11, y - p.h * 16); break;
        case 'wheel': g.drawImage(ART.door, x - 17, y - 33); break;
        case 'jar': if (!p.used) g.drawImage(ART.jar[p.k], x - 9, y - 18); break;
        case 'sconce': g.drawImage(ART.sconce[p.used ? 1 : 0], x - 7, y - 8); if (p.used) { const f = ART.flameS[Math.floor(t * 9 + p.id) % 4]; gl.drawImage(f, x - 3, y - 8); const k = .92 + Math.sin(t * 9 + p.id) * .06; lights.push([p.x, p.y - 4, 1.0 * k, .66 * k, .32 * k]); } break;
        case 'relic': g.drawImage(ART.pedestal, x - 13, y - 23); if (!p.used) { const k = RELICS[p.r], ic = ART.relic[k], b = Math.round(Math.sin(t * 2) * 2); g.drawImage(ic, x - 9, y - 42 + b); gl.globalAlpha = .3 + Math.sin(t * 3) * .1; gl.drawImage(ic, x - 9, y - 42 + b); gl.globalAlpha = 1; lights.push([p.x, p.y - 32, .3, .7, .55]); if (Math.random() < .06) embers(p.x, p.y - 26, 1, '#c2f5d2'); } break;
        case 'door': { const k = p.used ? (p.roll = Math.min(1, (p.roll === undefined ? (this.cut > 0 ? 0 : 1)   : p.roll) + this.dtDraw * .75)) : 0, dx = Math.round(easeInOut(k) * 36) * (p.s % 2 ? 1 : -1); g.save(); g.translate(x + dx, y - 17); g.rotate(Math.round(k * 8) * Math.PI / 8 * (p.s % 2 ? 1 : -1)); g.drawImage(ART.door, -18, -18); g.restore(); break; }
        case 'great': { const lit = p.used || p.s < S.lamps; g.drawImage(ART.great[lit ? 1 : 0], x - 23, y - 65); if (lit) { gl.globalAlpha = .34 + Math.sin(t * 5) * .04; gl.drawImage(ART.great[1], x - 23, y - 65); gl.globalAlpha = 1; const f = ART.flame[Math.floor(t * 11) % 6]; gl.drawImage(f, x - 5, y - 63); lights.push([p.x, p.y - 34, 1.7, 1.25, .75], [p.x, p.y - 58, 1.6, 1.15, .65]); if (Math.random() < .12) embers(p.x, p.y - 58, 1); }
          else if (this.nearLamp === p && this.run) { const s = p.s, need = WICK[s], have = Math.min(need, S.bank[s] + this.run.haul[s]), u = GFX.ui.g, yy = y - 84; this.lampHint = () => { if (have < need) { text(u, L('needWick', { n: need - have, dye: L('dye.' + s) }), x, yy, { align: 'c', color: DYEC[s], outline: '#1a1022' }); UI.bar(x - 24, yy + 11, 48, 2, have / need, DYEC[s]); } else { text(u, IN.touch ? L('lightItT') : L('lightIt'), x, yy, { align: 'c', color: COL.amber, outline: '#1a1022' }); UI.bar(x - 24, yy + 11, 48, 3, this.holdLamp / .7, '#fff0a8'); } }; } break; }
        case 'queen': { const f = ART.sahmaran[Math.floor(t * 5) % 6]; g.drawImage(f, x - 75, y - 94); lights.push([p.x, p.y - 60, .28, .5, .45], [p.x - 40, p.y - 20, .15, .4, .32], [p.x + 40, p.y - 20, .15, .4, .32]); break; }
      } }
  },
  drawEyes(gl, cx, cy) { const p = this.pl, a = clamp(this.lost.t - .5, 0, 1); gl.globalAlpha = a; for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + .3, r = 60 + (i % 3) * 26 - this.lost.t * 9, x = Math.round(p.x + Math.cos(an) * r - cx), y = Math.round(p.y - 8 + Math.sin(an) * r * .75 - cy); if (Math.sin(this.time * 2 + i * 4) < -.9) continue; gl.fillStyle = '#f8a53a'; gl.fillRect(x - 4, y, 2, 1); gl.fillRect(x + 3, y, 2, 1); gl.fillStyle = '#bf3f38'; gl.fillRect(x - 4, y + 1, 1, 1); gl.fillRect(x + 4, y + 1, 1, 1); } gl.globalAlpha = 1; },
  drawUi(dt, cx, cy) {
    const st = this.state; if (st === 'play' || st === 'card' || st === 'dialog') { if (this.lampHint) { this.lampHint(); this.lampHint = null; } UI.floats(cx, cy); } this.lampHint = null; if (st === 'play' && !this.hoist && !this.lost && this.fade < .5 && !this.fin) { UI.begin('hud'); UI.hud(dt); if (!this.run && this.cut <= 0) { const p = this.pl, g = UI.g, t = (s, wx, wy) => text(g, s, wx - cx, wy - cy, { align: 'c', color: COL.amber, outline: '#1a1022' }); const near = this.nearFolk(); if (near) UI.bubble(L('folk.' + near), L('thanks.' + near), p.x - cx, -33 - cy); else if (Math.abs(p.x - WELLX) < 26) t(L('tip.well'), WELLX, -54); else if (Math.abs(p.x - NANAX) < 60) { if (!IN.touch) t(L('tip.loom'), NANAX, -42); } } }
    else if (st === 'title') UI.title(dt); else if (st === 'home') UI.home(dt); else if (st === 'tally') UI.tally(dt); else if (st === 'card') UI.card(dt); else if (st === 'dialog') UI.dialog(dt); else if (st === 'descend') UI.descend(); else if (st === 'pause') UI.pause(dt); else if (st === 'fin') { UI.finale(dt); } if (st === 'ending' && this.ending && this.ending.up) { const g = UI.g, a = clamp((this.ending.t - 17.6) * .8, 0, 1); g.globalAlpha = a; const lx = (GFX.W - ART.logo.width) >> 1, ly = Math.round(GFX.H * .12); g.drawImage(ART.logo, lx, ly); g.drawImage(ART.flame[Math.floor(this.time * 11) % 6], lx + ART.logoDot - 4, ly - 9); g.globalAlpha = 1; }
    GFX.cv.style.cursor = st === 'play' ? 'none' : 'default';
  },
};
