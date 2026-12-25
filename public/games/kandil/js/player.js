'use strict';
/* Elif: movement, climbing, digging and her three gifts. */

const GRAV = 760;
class Player {
  constructor(x, y) { this.x = x; this.y = y; this.w = 8; this.h = 13; this.vx = 0; this.vy = 0; this.face = 1; this.ground = false; this.coyote = 0; this.buffer = 0; this.climb = 0; this.inv = 0; this.anim = 'idle'; this.at = 0; this.sw = null; this.strikes = 0; this.dash = 0; this.dashDir = [1, 0]; this.dashCd = 0; this.flareCd = 0; this.kegCd = 0; this.land = 0; this.hang = 0; this.jumps = 0; this.lamp = { x, y, vx: 0, vy: 0 }; this.scarf = Array.from({ length: 7 }, () => ({ x, y })); this.stepT = 0; this.vault = 0; this.squash = 0; this.joy = 0; this.ropeT = 0; this.visible = true; }
  solidAt(px, py) { return G.world.solid(Math.floor(px / 16), Math.floor(py / 16)); }
  box(x, y) { const l = x - this.w / 2, r = x + this.w / 2 - .01, t = y - this.h, b = y - .01, m = y - this.h / 2; return this.solidAt(l, t) || this.solidAt(r, t) || this.solidAt(l, b) || this.solidAt(r, b) || this.solidAt(l, m) || this.solidAt(r, m); }
  move(dx, dy) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 4)); let hx = 0, hy = 0;
    for (let i = 0; i < n; i++) {
      const sx = dx / n, sy = dy / n;
      if (sx && !hx) { if (!this.box(this.x + sx, this.y)) this.x += sx; else { hx = sign(sx); const e = hx > 0 ? Math.floor((this.x + this.w / 2 + sx) / 16) * 16 - this.w / 2 : Math.ceil((this.x - this.w / 2 + sx) / 16) * 16 + this.w / 2; if (Math.abs(e - this.x) < 8 && !this.box(e, this.y)) this.x = e; } }
      if (sy > 0 && !hy && !G.run && this.y <= 0 && this.y + sy > 0) { this.y = 0; hy = 1; } // the village ground
      else if (sy && !hy) { if (!this.box(this.x, this.y + sy)) this.y += sy; else { hy = sign(sy); const e = hy > 0 ? Math.floor((this.y + sy) / 16) * 16 : Math.ceil((this.y - this.h + sy) / 16) * 16 + this.h; if (Math.abs(e - this.y) < 8 && !this.box(this.x, e)) this.y = e; } }
    }
    this.x = clamp(this.x, 22, WW * 16 - 22); return [hx, hy];
  }
  wallSide() { const m = this.y - this.h / 2, d = this.w / 2 + 5; const L = this.solidAt(this.x - d, m), R = this.solidAt(this.x + d, m); if (L && R) return IN.x || this.face; return L ? -1 : R ? 1 : 0; }
  quick() { return (G.run && G.run.blaze > 0 ? 1.5 : 1) * (G.run && G.run.coffee > 0 ? 1.4 : 1); }

  update(dt, control) {
    const st = G.st, run = G.run, h = control ? IN.held : {}, pr = control ? IN.press : {}, ix = control ? IN.x : 0, iy = control ? IN.y : 0;
    this.at += dt; this.inv = Math.max(0, this.inv - dt); this.flareCd -= dt; this.kegCd -= dt; this.dashCd -= dt; this.land -= dt; this.hang -= dt; this.vault -= dt; this.joy -= dt; this.squash = approach(this.squash, 0, dt * 8);
    if (G.hoist) { this.updateHoist(dt); this.trail(dt); return; }
    /* --- ram charge: a straight line through anything that breaks */
    if (this.dash > 0) {
      this.dash -= dt; const [dx, dy] = this.dashDir, sp = 330; const tx = Math.floor((this.x + dx * 10) / 16), ty = Math.floor((this.y - this.h / 2 + dy * 12) / 16);
      if (G.world.solid(tx, ty)) { const v = G.world.hit(tx, ty, st.power * 7); if (v > 0) { G.breakTile(tx, ty, v, 'dash'); shake(.16); } else { if (v < 0) SFX.play('clink'); if (v === -2) G.tooHard(tx * 16 + 8, ty * 16 + 8, stratumOf(ty)); this.dash = 0; this.vx = -dx * 90; this.vy = dy ? -dy * 60 : -90; shake(.4); hitstop(.05); } }
      if (dy) this.x = approach(this.x, tx * 16 + 8, dt * 160); else this.y = approach(this.y, Math.ceil((this.y - 1) / 16) * 16, dt * 160);
      this.move(dx * sp * dt, dy * sp * dt); this.vx = dx * 90; this.vy = dy * 60; this.anim = 'dash'; this.inv = Math.max(this.inv, .12);
      for (const f of G.foes) if (!f.dead && Math.hypot(f.x - this.x, f.y - 8 - (this.y - 8)) < 18) G.hurtFoe(f, st.power * 5, dx, dy);
      part({ k: 'puff', x: this.x - dx * 8, y: this.y - 6 - dy * 8, vx: rand(-12, 12), vy: rand(-12, 12), life: .4, s: 3, c: 0xe6d5b4, drag: 3 }); sparks(this.x, this.y - 6, 1, '#ffe9a8', 60, -dx * 80, -dy * 80); this.trail(dt); return;
    }
    if (pr.charge && gift('charge') && this.dashCd <= 0 && run) { const d = iy && !ix ? [0, iy] : ix ? [ix, 0] : [this.face, 0]; this.dashDir = d; this.dash = .27; this.dashCd = 2.6; if (d[0]) this.face = d[0]; this.sw = null; SFX.play('charge'); shake(.25); ring(this.x, this.y - 7, 18, .25, '#fff2c0'); this.trail(dt); return; }

    /* --- gifts */
    if (pr.flare && gift('flare') && this.flareCd <= 0 && run) G.flare();
    if (pr.keg && gift('keg') && this.kegCd <= 0 && run) { if (run.kegs > 0) { run.kegs--; this.kegCd = .5; G.kegs.push({ x: this.x, y: this.y - 4, vx: this.face * 34, vy: -70, t: .75 }); SFX.play('fuse'); } else { this.kegCd = .4; SFX.play('deny'); } }

    /* --- run */
    const wall = this.wallSide(), sp = 86 * st.speed * (run && (run.blaze > 0 || run.coffee > 0) ? 1.15 : 1), climbSp = 62 * st.speed * this.quick() ** .5;
    if (ix) this.face = ix; const swinging = this.sw && this.sw.t > 0, acc = this.ground ? 900 : 620;
    const goal = this.vault > 0 && !ix ? this.vaultDir * 60 : ix * sp * (swinging && this.ground ? .55 : 1);
    this.vx = approach(this.vx, goal, acc * dt * (ix || this.vault > 0 ? 1 : 1.35));
    /* --- jump */
    this.coyote = this.ground || this.climb ? .1 : this.coyote - dt; this.buffer = pr.jump ? .12 : this.buffer - dt; if (this.ground || this.climb) this.jumps = 1;
    const above = this.solidAt(this.x, this.y - this.h - 4), upJump = pr.up && this.ground && !wall && !above; if (upJump) this.buffer = .1;
    if (this.buffer > 0) {
      if (this.coyote > 0) { this.vy = -238; if (this.climb && wall) { this.vx = -wall * 120; this.face = -wall; } this.coyote = 0; this.buffer = 0; this.climb = 0; this.noClimb = .16; this.ground = false; SFX.play('jump'); dust(this.x, this.y, 4); this.cut = 1; }
      else if (wall && !this.ground) { this.vy = -222; this.vx = -wall * 125; this.face = -wall; this.buffer = 0; this.noClimb = .16; SFX.play('jump'); dust(this.x + wall * 5, this.y - 6, 4); this.cut = 1; }
      else if (st.doubleJump && this.jumps > 0) { this.jumps--; this.vy = -225; this.buffer = 0; SFX.play('jump2'); ring(this.x, this.y, 13, .25, '#f8c552'); embers(this.x, this.y, 5); this.cut = 1; }
    }
    if (this.cut && this.vy < -70 && !h.jump && !h.up) { this.vy *= .5; this.cut = 0; } if (this.vy > 0) this.cut = 0;
    this.noClimb = (this.noClimb || 0) - dt;

    /* --- choose a stone to strike: down, then up, then sideways */
    let dir = null; const W = G.world, cx = Math.floor(this.x / 16), cy = Math.floor((this.y - this.h / 2) / 16);
    if (iy > 0 && this.ground && W.solid(cx, Math.floor((this.y + 3) / 16))) dir = [cx, Math.floor((this.y + 3) / 16), 0, 1];
    else if (iy < 0 && W.solid(cx, cy - 1) && this.y - this.h - cy * 16 < 7) dir = [cx, cy - 1, 0, -1];
    else if (ix && iy >= 0 && W.solid(cx + ix, cy) && Math.abs((cx + (ix > 0 ? 1 : 0)) * 16 - (this.x + ix * this.w / 2)) < 4 && (this.ground || wall)) dir = [cx + ix, cy, ix, 0];
    /* swing at creatures within reach first */
    const foe = control && (ix || iy) && G.foes.find(f => !f.dead && f.hp < 900 && Math.abs(f.x - (this.x + (iy && !ix ? 0 : this.face * 12))) < 13 + f.r && Math.abs(f.cy() - (this.y - 7 + (iy && !ix ? iy * 14 : 0))) < 13 + f.r * .5);
    if (!this.sw && (dir || foe) && run) {
      const d = foe && !dir ? (iy && !ix ? [0, iy] : [this.face, 0]) : [dir[2], dir[3]], per = st.period / this.quick();
      this.sw = { t: per, per, dir: d, tile: dir, hit: false }; if (d[0]) this.face = d[0];
    }
    if (iy > 0 && !ix && this.ground && !W.solid(cx, Math.floor((this.y + 3) / 16))) this.x = approach(this.x, cx * 16 + 8, dt * 80); // slip off a lip into the hole below
    if (this.sw) {
      const s = this.sw; s.t -= dt; const isDown = s.dir[1] > 0;
      if (isDown && this.ground) this.x = approach(this.x, cx * 16 + 8, dt * 90);
      if (!this.ground && (s.dir[0] || (s.dir[1] < 0 && s.tile))) this.hang = .06;
      if (!s.hit && s.t < s.per * .55) { s.hit = true; this.strike(s, dir); }
      if (s.t <= 0) this.sw = null;
    }

    /* --- climb */
    const wantClimb = iy < 0 && wall && this.noClimb <= 0 && !(dir && dir[3] === -1);
    if (wantClimb || (this.climb && iy < 0 && dir && dir[3] === -1)) {
      this.climb = 1; this.vy = dir && dir[3] === -1 ? 0 : -climbSp; const tx = wall > 0 ? Math.floor((this.x + this.w / 2 + 5) / 16) * 16 - this.w / 2 : (Math.floor((this.x - this.w / 2 - 5) / 16) + 1) * 16 + this.w / 2; if (wall) { this.x = approach(this.x, tx, 90 * dt); this.wallS = wall; if (!ix) this.face = wall; }
      this.stepT -= dt; if (this.vy < 0 && this.stepT <= 0) { this.stepT = .17; SFX.play('climb'); if (Math.random() < .5) dust(this.x + this.wallS * 4, this.y - 4, 1); }
    } else {
      if (this.climb && iy < 0 && !wall && this.noClimb <= 0) { this.vy = -150; this.vault = .28; this.vaultDir = this.wallS || this.face; } // over the lip
      this.climb = 0;
      if (this.hang > 0) this.vy = Math.min(this.vy, 0) * .5; else this.vy += GRAV * dt * (iy > 0 && !this.ground ? 1.35 : this.vy > 0 ? 1.1 : 1);
      if (wall && ix === wall && this.vy > 46 && !this.ground) { this.vy = 46; this.sliding = true; if (Math.random() < dt * 14) dust(this.x + wall * 4, this.y - 2, 1); } else this.sliding = false;
    }
    this.vy = Math.min(this.vy, 330);
    const v0 = this.vy, was = this.ground, [hx, hy] = this.move(this.vx * dt, this.vy * dt); if (hx) this.vx = 0;
    if (hy > 0) { if (!was && v0 > 90) { this.land = .1; SFX.play('land', { v: clamp(v0 / 330, .2, 1), st: stratumOf(cy) }); dust(this.x, this.y, v0 > 220 ? 7 : 3); if (v0 > 280) shake(.12); } this.vy = 0; this.ground = true; } else { if (hy < 0) this.vy = Math.max(this.vy, 0); this.ground = (!G.run && this.y === 0) || this.solidAt(this.x - 3, this.y + 1) || this.solidAt(this.x + 3, this.y + 1) ? this.vy >= 0 : false; }
    if (this.ground && Math.abs(this.vx) > 20) { this.stepT -= dt * Math.abs(this.vx) / 86; if (this.stepT <= 0) { this.stepT = .19; SFX.play('step', { st: stratumOf(cy) }); if (Math.random() < .4) dust(this.x - this.face * 3, this.y, 1); } }

    /* --- animation */
    let a = 'idle';
    if (this.sw) a = this.sw.dir[1] > 0 ? 'down' : this.sw.dir[1] < 0 ? 'up' : 'side'; else if (this.climb) a = 'climb'; else if (!this.ground) a = this.sliding ? 'slide' : this.vy < 0 ? 'jump' : 'fall'; else if (Math.abs(this.vx) > 14) a = 'run'; else if (this.joy > 0) a = 'cheer'; else if (this.land > 0) a = 'land';
    if (this.inv > .75) a = 'hurt'; if (a !== this.anim) { this.anim = a; this.at = 0; }
    this.trail(dt);
  }
  strike(s, live) {
    const st = G.st, tg = live || s.tile, [dx, dy] = s.dir; this.strikes++; G.hitFoesAt(this.x + dx * 13, this.y - 7 + dy * 13, dx, dy);
    if (!tg) { SFX.play('whiff'); return; } const [tx, ty] = tg; if (!G.world.solid(tx, ty)) return;
    G.strikeTile(tx, ty, st.power, dx, dy);
    if (relic('mirror') && this.strikes % 6 === 0) { ring(tx * 16 + 8, ty * 16 + 8, 26, .3, '#a7b0dc'); SFX.play('mirror'); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (G.world.solid(tx + a, ty + b) && !(tx + a === Math.floor(this.x / 16) && ty + b === Math.floor((this.y - 6) / 16))) G.strikeTile(tx + a, ty + b, st.power, a, b, true); }
  }
  updateHoist(dt) { const H = G.hoist; H.t += dt; H.v = Math.min(420, H.v + 520 * dt); if (H.t > .3) this.y -= H.v * dt; this.x = approach(this.x, H.x, 40 * dt); this.anim = 'hoist'; if (Math.random() < .7) part({ k: 'streak', x: this.x + rand(-60, 60), y: this.y + rand(-120, 60), vy: 160, life: .3, s: irand(6, 16), c: '#c9ab82' }); }
  /* scarf and lantern hang behind and swing with her */
  trail(dt) {
    const s = this.scarf, ax = this.x - this.face * 3, ay = this.y - 11 + (this.anim === 'land' ? 2 : 0); s[0].x = ax; s[0].y = ay;
    const wind = G.camY < -20 ? Math.sin(G.time * 2.2) * 14 + 20 : Math.sin(G.time * 3) * 5;
    for (let i = 1; i < s.length; i++) { const p = s[i], q = s[i - 1]; p.x += (-this.face * 16 - this.vx * .16 + wind * (G.camY < -20 ? -1 : 0) * .6) * dt * 2; p.y += (26 - this.vy * .12 + Math.sin(G.time * 7 + i) * 14) * dt * 2; const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1, m = 2.3; if (d > m) { p.x = q.x + dx / d * m; p.y = q.y + dy / d * m; } }
    const l = this.lamp, tx = this.x - this.face * 7, ty = this.y - 4; l.vx += ((tx - l.x) * 210 - l.vx * 13) * dt; l.vy += ((ty - l.y) * 260 - l.vy * 16) * dt; l.x += l.vx * dt; l.y += l.vy * dt; if (Math.hypot(tx - l.x, ty - l.y) > 14) { l.x = tx; l.y = ty; l.vx = l.vy = 0; }
  }
  frame() {
    const A = ART.elif[this.anim], n = A.length; let i = 0;
    if (this.sw && (this.anim === 'side' || this.anim === 'down' || this.anim === 'up')) { const u = 1 - this.sw.t / this.sw.per; i = u < .2 ? 0 : u < .45 ? 1 : u < .62 ? 2 : u < .82 ? 3 : 4; }
    else if (this.anim === 'idle') { const u = this.at % 3.2; i = u < .8 ? 0 : u < 1.6 ? 2 : u < 2.4 ? 1 : u < 2.52 ? 3 : 2; } else if (this.anim === 'run') i = Math.floor(this.at * 13 * clamp(Math.abs(this.vx) / 86, .5, 1.6)) % n; else if (this.anim === 'climb') i = this.vy < 0 ? Math.floor(this.at * 11) % n : 0; else i = Math.floor(this.at * 8) % n;
    return i;
  }
  draw(g, gl, cx, cy) {
    if (!this.visible) return; const f = this.frame(), blink = this.inv > 0 && this.inv < .75 && this.dash <= 0 && Math.floor(this.inv * 18) % 2, set = this.inv > .92 ? ART.elifW : ART.elif, spr = set[this.anim][f], x = Math.round(this.x - cx), y = Math.round(this.y - cy);
    /* rope first */
    if (G.hoist) { const top = -10; g.fillStyle = '#c9ab82'; g.fillRect(x + 1, top, 1, y - 20 - top); g.fillStyle = '#9a7b62'; for (let q = top; q < y - 20; q += 4) g.fillRect(x + 1, q + (Math.floor(this.y) % 4), 1, 2); }
    /* scarf */
    const s = this.scarf; for (let i = s.length - 1; i > 0; i--) { g.fillStyle = i > 4 ? '#e5694a' : i % 2 ? '#bf3f38' : '#8a2733'; g.fillRect(Math.round(s[i].x - cx) - 1, Math.round(s[i].y - cy) - 1, 3, i > 4 ? 2 : 3); }
    if (blink) return;
    const lx = Math.round(this.lamp.x - cx) - 4, ly = Math.round(this.lamp.y - cy) - 5; g.drawImage(ART.lantern, lx, ly);
    const oil = G.run ? G.run.oil / G.st.oil : 1; gl.globalAlpha = .55 + .45 * Math.min(1, oil * 3); gl.fillStyle = G.run && G.run.blaze > 0 ? '#ffd68a' : '#e08a30'; gl.fillRect(lx + 3, ly + 4, 3, 3); gl.globalAlpha = 1;
    const flip = this.face < 0; g.drawImage(flip ? spr.flip : spr, x - (flip ? EW - EX - 1 : EX), y - EY);
    if (G.run && G.run.blaze > 0 && Math.random() < .5) embers(this.x, this.y - 8, 1, pick(['#ffb04a', '#ffe9a8', '#f47a3a']));
  }
}
