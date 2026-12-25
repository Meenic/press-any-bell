'use strict';
/* What lives in the dark. All of it wants your light, or fears it. */

class Foe {
  constructor(k, x, y, s) {
    this.k = k; this.x = x; this.y = y; this.hx = x; this.hy = y; this.s = s; this.vx = 0; this.vy = 0; this.t = rand(9); this.dead = false; this.state = 'idle'; this.st = 0; this.face = Math.random() < .5 ? -1 : 1; this.flash = 0; this.stun = 0; this.cd = 0;
    this.hp = k === 'bat' ? 1 : k === 'scorp' ? ROCKHP[s] * 1.4 * (1 + S.loom * .8) : k === 'shade' ? ROCKHP[s] * .8 : 999; this.r = k === 'kara' ? 20 : k === 'scorp' ? 9 : 7;
  }
  cy() { return this.k === 'scorp' ? this.y - 6 : this.y; }
  update(dt) {
    const p = G.pl, dx = p.x - this.x, dy = p.y - 7 - this.cy(), d = Math.hypot(dx, dy) || 1; this.t += dt; this.st += dt; this.flash -= dt; this.cd -= dt; const W = G.world;
    if (this.stun > 0) { this.stun -= dt; if (this.k === 'bat') this.y += 50 * dt; if (Math.random() < dt * 6) sparks(this.x, this.cy() - 6, 1, '#ffe9a8', 30); return; }
    if (this.k === 'bat') {
      if (this.state === 'idle') { if (d < 74 && !relic('kaval') && G.run) { this.state = 'fly'; this.st = 0; SFX.play('bat', this); } return; }
      const w = Math.sin(this.t * 5) * 34; this.vx = approach(this.vx, (this.st % 3.6 < 2.5 ? dx / d * 62 : -dx / d * 50) + w * .4, 190 * dt); this.vy = approach(this.vy, (this.st % 3.6 < 2.5 ? dy / d * 58 : -46) + w, 230 * dt);
      const nx = this.x + this.vx * dt, ny = this.y + this.vy * dt; if (W.solid(Math.floor(nx / 16), Math.floor(this.y / 16))) this.vx *= -.8; else this.x = nx; if (W.solid(Math.floor(this.x / 16), Math.floor(ny / 16))) this.vy *= -.8; else this.y = ny; this.face = sign(this.vx) || 1;
      if (d < 11) G.hurt(7, this); if (d > 230) { this.state = 'idle'; }
    } else if (this.k === 'scorp') {
      this.vy += 600 * dt; const f = Math.floor((this.y + 1) / 16), on = W.solid(Math.floor(this.x / 16), f); if (this.vy > 0 && on) { this.y = f * 16; this.vy = 0; } else this.y += Math.min(260, this.vy) * dt;
      const see = Math.abs(dy) < 20 && Math.abs(dx) < 92 && G.run; let v = 20;
      if (this.state === 'lunge') { v = 135; if (this.st > .42) { this.state = 'idle'; this.st = 0; this.cd = 1.5; } } else if (this.state === 'warn') { v = 0; if (this.st > .42) { this.state = 'lunge'; this.st = 0; SFX.play('lunge', this); } } else if (see) { this.face = sign(dx) || 1; v = 34; if (Math.abs(dx) < 46 && this.cd <= 0) { this.state = 'warn'; this.st = 0; SFX.play('rattle', this); } }
      const nx = this.x + this.face * v * dt, ahead = Math.floor((nx + this.face * 8) / 16), blocked = W.solid(ahead, Math.floor((this.y - 5) / 16)) || (!W.solid(ahead, f) && this.state !== 'lunge'); if (blocked) { if (!see) this.face *= -1; } else this.x = nx;
      if (Math.abs(dx) < 13 && Math.abs(dy) < 13) G.hurt(10, this);
    } else if (this.k === 'shade') {
      const R = G.lampR * .82; let tx = 0, ty = 0;
      if (this.state === 'idle') { const want = R + 10, k = d > want ? 1 : -1.1; tx = dx / d * 30 * k - dy / d * 22 * this.face; ty = dy / d * 30 * k + dx / d * 22 * this.face; if (d < want + 14 && this.st > 2.2) { this.state = 'warn'; this.st = 0; SFX.play('whisper', this); } }
      else if (this.state === 'warn') { if (this.st > .55) { this.state = 'dart'; this.st = 0; this.dx = dx / d; this.dy = dy / d; } }
      else if (this.state === 'dart') { tx = this.dx * 175; ty = this.dy * 175; if (this.st > .75) { this.state = 'idle'; this.st = rand(-1, .6); } }
      this.vx = approach(this.vx, tx, 520 * dt); this.vy = approach(this.vy, ty, 520 * dt); this.x += this.vx * dt; this.y += this.vy * dt;
      if (d < 12 && this.state === 'dart') { if (G.hurt(8, this)) { this.state = 'idle'; this.st = -1; } } if (d > 330 || (this.t > 60 && d > 200)) this.dead = true; if (this.y < 40) this.y = 40;
    } else if (this.k === 'kara') {
      const low = G.run && G.run.oil / G.st.oil < .3 && G.run.blaze <= 0; this.a = approach(this.a || 0, low || G.lost ? 1 : 0, dt * (low ? .8 : 1.6)); if (this.a <= 0 && !low) { this.dead = true; return; }
      const sp = this.cd > 0 ? -46 : G.lost ? 60 : 17 + (1 - (G.run ? G.run.oil / G.st.oil : 0) / .3) * 24; this.vx = approach(this.vx, dx / d * sp, 90 * dt); this.vy = approach(this.vy, dy / d * sp, 90 * dt); this.x += this.vx * dt; this.y += this.vy * dt;
      if (d < 20 && low && !G.lost && G.hurt(9, this)) this.cd = 1.8;
    }
  }
  draw(g, gl, cx, cy) {
    const x = Math.round(this.x - cx), y = Math.round(this.y - cy), fl = this.flash > 0;
    if (this.k === 'bat') { if (this.state === 'idle') { g.drawImage(ART.batHang, x - 4, y - 8); return; } const c = ART.bat[this.stun > 0 ? 2 : Math.floor(this.t * 12) % 3]; g.drawImage(c, x - 10, y - 6); gl.fillStyle = '#f8c552'; gl.globalAlpha = .7; gl.fillRect(x - 2, y - 1, 1, 1); gl.fillRect(x + 2, y - 1, 1, 1); gl.globalAlpha = 1; }
    else if (this.k === 'scorp') { const s = (fl ? ART.scorpW : ART.scorp)[this.state === 'warn' ? 0 : Math.floor(this.t * (this.state === 'lunge' ? 18 : 8)) % 4], j = this.state === 'warn' ? irand(-1, 1) : 0; g.drawImage(this.face > 0 ? s : s.flip, x - 15 + j, y - 21); if (this.state === 'warn') { gl.fillStyle = '#ffd68a'; gl.fillRect(x + (this.face > 0 ? -5 : 4), y - 19, 2, 2); } }
    else if (this.k === 'shade') { const c = Math.floor(this.t * 8) % 6, j = this.state === 'warn' ? irand(-1, 1) : 0; g.globalAlpha = .92; g.drawImage((fl ? ART.shadeW : ART.shade)[c], x - 11 + j, y - 13); g.globalAlpha = 1; gl.globalAlpha = this.state === 'idle' ? .75 : 1; gl.drawImage(ART.shadeEyes[c], x - 11 + j, y - 13); gl.globalAlpha = 1; }
    else if (this.k === 'kara') { const c = Math.floor(this.t * 6) % 6; g.globalAlpha = .85 * this.a; g.drawImage(ART.karabasan[c], x - 27, y - 34); g.globalAlpha = 1; gl.globalAlpha = this.a; gl.drawImage(ART.karaEyes[c], x - 27, y - 34); gl.globalAlpha = 1; }
  }
}

/* the firefly gift: a small hunter with a light of its own */
class Firefly {
  constructor(x, y) { this.x = x; this.y = y; this.t = 0; this.cd = 2; this.tg = null; }
  update(dt) {
    const p = G.pl; this.t += dt; this.cd -= dt; let tx = p.x + p.face * 26 + Math.sin(this.t * 1.7) * 14, ty = p.y - 24 + Math.sin(this.t * 2.6) * 9, k = 4;
    if (this.cd <= 0 && !this.tg && G.run) this.tg = G.foes.find(f => !f.dead && f.k !== 'kara' && !(f.k === 'bat' && f.state === 'idle') && Math.hypot(f.x - p.x, f.y - p.y) < 105);
    if (this.tg) { if (this.tg.dead) this.tg = null; else { tx = this.tg.x; ty = this.tg.cy(); k = 9; if (Math.hypot(tx - this.x, ty - this.y) < 9) { G.hurtFoe(this.tg, this.tg.k === 'shade' ? 999 : G.st.power * 3, sign(tx - p.x), 0, true); this.tg.stun = Math.max(this.tg.stun, 1.4); ring(this.x, this.y, 16, .3, '#d8ea6a'); SFX.play('zap', this); this.tg = null; this.cd = 2.6; } } }
    this.x = damp(this.x, tx, k, dt); this.y = damp(this.y, ty, k, dt); if (Math.random() < dt * 16) part({ k: 'ember', x: this.x, y: this.y, vx: rand(-6, 6), vy: rand(-6, 6), life: .6, s: 1, c: '#c2d060', ph: 1 });
  }
  draw(gl, cx, cy) { const x = Math.round(this.x - cx), y = Math.round(this.y - cy), b = Math.sin(this.t * 9) > 0; gl.fillStyle = '#7f9444'; gl.fillRect(x - 1, y - 1, 3, 3); gl.fillStyle = '#fbffc8'; gl.fillRect(x, y, 1, 1); gl.fillStyle = 'rgba(210,225,150,.6)'; gl.fillRect(x - 2, y - (b ? 2 : 1), 1, 1); gl.fillRect(x + 2, y - (b ? 2 : 1), 1, 1); }
}
