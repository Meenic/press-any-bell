'use strict';
/* Particles, floating numbers, screen shake, delayed events. */

const FXS = { p: [], txt: [], rings: [], flashes: [], tiles: [], later: [], trauma: 0, stop: 0, flash: 0, flashCol: [1, .94, .8], hurt: 0 };
const shake = a => { FXS.trauma = Math.min(1, FXS.trauma + a * PREFS.shake); };
const hitstop = t => { FXS.stop = Math.max(FXS.stop, t); };
const flashScreen = (a, col) => { FXS.flash = Math.max(FXS.flash, a * PREFS.flash); if (col) FXS.flashCol = col; };
const later = (t, f) => FXS.later.push({ t, f });
function part(o) { if (FXS.p.length > 520) FXS.p.splice(0, 40); const p = Object.assign({ vx: 0, vy: 0, g: 0, life: .5, s: 1, c: '#fff', k: 'px', drag: 0, t: 0 }, o); FXS.p.push(p); return p; }
function debris(x, y, st, n, dirx = 0, diry = 0, sp = 1) { /* stone chips in the colours of the seam */
  const r = RAMP[st]; for (let i = 0; i < n; i++) part({ x: x + rand(-6, 6), y: y + rand(-6, 6), vx: rand(-70, 70) * sp - dirx * rand(20, 80), vy: rand(-120, -10) * sp - diry * rand(20, 70), g: 420, life: rand(.35, .9), s: Math.random() < .35 ? 3 : Math.random() < .5 ? 2 : 1, c: css(r[irand(1, 5)]), bounce: 1 });
}
function dust(x, y, n, c = 0xc9ab82, sp = 22) { for (let i = 0; i < n; i++) part({ k: 'puff', x: x + rand(-5, 5), y: y + rand(-3, 3), vx: rand(-sp, sp), vy: rand(-sp * .8, sp * .15), life: rand(.3, .7), s: rand(1.5, 4), c, drag: 3 }); }
function sparks(x, y, n, c = '#ffe9a8', sp = 130, dx = 0, dy = 0) { for (let i = 0; i < n; i++) { const a = rand(TAU), v = rand(sp * .3, sp); part({ k: 'spark', x, y, vx: Math.cos(a) * v + dx, vy: Math.sin(a) * v + dy, g: 160, life: rand(.15, .5), s: 1, c, drag: 2 }); } }
function embers(x, y, n, c = '#ffb04a') { for (let i = 0; i < n; i++) part({ k: 'ember', x: x + rand(-8, 8), y: y + rand(-6, 6), vx: rand(-12, 12), vy: rand(-46, -12), life: rand(.6, 1.7), s: 1, c, drag: .4, ph: rand(9) }); }
const ring = (x, y, r, life, c, w = 2) => FXS.rings.push({ x, y, r, life, t: 0, c, w });
const lightFlash = (x, y, r, g, b, life) => FXS.flashes.push({ x, y, r, g, b, life, t: 0 });
function floatText(s, x, y, c = '#f7efd9', o = {}) { /* merge same-kind numbers so pickups count up instead of piling up */
  if (o.key) { const f = FXS.txt.find(t => t.key === o.key && t.t < .8); if (f) { f.n += o.n; f.s = '+' + f.n; f.t = 0; f.x = x; f.y = Math.min(f.y, y); f.pop = 1; return; } }
  FXS.txt.push(Object.assign({ s: o.n ? '+' + o.n : s, x, y, c, t: 0, life: o.life || 1.1, pop: 1 }, o)); if (FXS.txt.length > 14) FXS.txt.shift();
}
/* a line of news above Elif; several at once stack upward instead of overlapping */
function toast(f, c, life = 2.4) { const p = G.pl, live = FXS.txt.filter(t => t.toast && t.t < t.life * .8); FXS.txt.push({ f, toast: 1, x: p.x, y: Math.min(p.y - 34, ...live.map(t => t.y - 12)), c, t: 0, life, pop: 1 }); }
function updateFx(dt, world) {
  FXS.trauma = Math.max(0, FXS.trauma - dt * 1.7); FXS.flash = Math.max(0, FXS.flash - dt * 3.2); FXS.hurt = Math.max(0, FXS.hurt - dt * 1.8);
  for (let i = FXS.later.length - 1; i >= 0; i--) { const l = FXS.later[i]; if ((l.t -= dt) <= 0) { FXS.later.splice(i, 1); l.f(); } }
  for (const a of [FXS.rings, FXS.flashes, FXS.txt, FXS.tiles]) for (let i = a.length - 1; i >= 0; i--) { a[i].t += dt; if (a[i].t > a[i].life) a.splice(i, 1); }
  for (const f of FXS.txt) { f.y -= dt * 18 * Math.max(0, 1 - f.t); f.pop = Math.max(0, f.pop - dt * 6); }
  for (let i = FXS.p.length - 1; i >= 0; i--) {
    const p = FXS.p[i]; p.t += dt; if (p.t >= p.life) { FXS.p[i] = FXS.p[FXS.p.length - 1]; FXS.p.pop(); continue; }
    p.vy += p.g * dt; if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; } if (p.ph !== undefined) p.vx += Math.sin(p.t * 5 + p.ph) * 40 * dt;
    let nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
    if (p.bounce && world) { if (world.solid(Math.floor(nx / 16), Math.floor(p.y / 16))) { p.vx *= -.35; nx = p.x; } if (world.solid(Math.floor(nx / 16), Math.floor(ny / 16))) { if (Math.abs(p.vy) > 60) p.vy *= -.32; else { p.vy = 0; p.g = 0; } p.vx *= .6; ny = p.y; } }
    p.x = nx; p.y = ny; if (p.drop && world && world.solid(Math.floor(nx / 16), Math.floor((ny + 1) / 16))) { p.life = 0; for (let k = 0; k < 3; k++) part({ x: nx, y: ny - 1, vx: rand(-24, 24), vy: rand(-36, -12), g: 200, life: .25, c: '#c2f5d2' }); if (Math.random() < .5) SFX.play('drip', { x: nx, y: ny }); }
  }
}
const puffCache = {};
function puffSprite(r, c) { r = Math.max(1, Math.round(r)); const k = r + ':' + c; if (puffCache[k]) return puffCache[k]; const p = new Pix(r * 2 + 1, r * 2 + 1); p.ell(r, r, r + .3, r + .3, (x, y) => y < r - r * .3 ? mix(c, 0xffffff, .22) : y > r + r * .4 ? mix(c, C.ink, .3) : c); return puffCache[k] = p.canvas(); }
function ringPath(g, x, y, r, w, c) { /* hard-edged pixel ring */ g.fillStyle = c; const n = Math.max(12, Math.floor(r * 5)); for (let i = 0; i < n; i++) { const a = i / n * TAU; g.fillRect(Math.round(x + Math.cos(a) * r - w / 2), Math.round(y + Math.sin(a) * r - w / 2), w, w); } }
function drawFx(g, gl, cx, cy) {
  for (const p of FXS.p) {
    const x = Math.round(p.x - cx), y = Math.round(p.y - cy), k = 1 - p.t / p.life;
    if (p.k === 'puff') { g.globalAlpha = Math.min(1, k * 1.4) * .75; const s = puffSprite(p.s * (.5 + (1 - k) * .9), p.c); g.drawImage(s, x - (s.width >> 1), y - (s.height >> 1)); g.globalAlpha = 1; }
    else if (p.k === 'spark') { gl.fillStyle = p.c; gl.fillRect(x, y, 1, 1); gl.globalAlpha = .5; gl.fillRect(Math.round(x - p.vx * .012), Math.round(y - p.vy * .012), 1, 1); gl.globalAlpha = 1; }
    else if (p.k === 'ember') { gl.globalAlpha = Math.min(1, k * 2) * (.6 + .4 * Math.sin(p.t * 20 + (p.ph || 0))); gl.fillStyle = p.c; gl.fillRect(x, y, p.s, p.s); gl.globalAlpha = 1; }
    else if (p.k === 'streak') { gl.globalAlpha = k * .7; gl.fillStyle = p.c; gl.fillRect(x, y, 1, p.s); gl.globalAlpha = 1; }
    else if (p.k === 'mote') { g.globalAlpha = Math.sin(Math.min(1, p.t / p.life) * Math.PI) * .7; g.fillStyle = p.c; g.fillRect(x, y, 1, 1); g.globalAlpha = 1; }
    else { const s = k < .3 ? Math.max(1, p.s - 1) : p.s; g.fillStyle = p.c; g.fillRect(x, y, s, s); }
  }
  for (const r of FXS.rings) { const t = r.t / r.life; gl.globalAlpha = 1 - t; ringPath(gl, r.x - cx, r.y - cy, r.r * easeOut(t), t < .4 ? r.w + 1 : r.w, r.c); gl.globalAlpha = 1; }
}
