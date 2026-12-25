'use strict';
/* Everything but the recordings in snd/ is synthesised here. The floorboards, the birds, the ghost and the score share one seven-note tune. */
const NOTES = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84];     // the eleven floorboards
const TUNE = [4, 7, 6, 5, 6, 3, 4];                               // A E D C D G A
const mf = m => 440 * Math.pow(2, (m - 69) / 12);
/* Real recordings: how many seconds repeat, after .15 s of lead-in. 0 plays once. */
const REC = { fire: 24, pour: 10, drain: 11, steam: 10, sizzle: 0 };
/* Wind, air and splash, drawn once into stereo buffers with no hiss in them. */
const nature = (() => {
  const TAU = Math.PI * 2, SIN = Float32Array.from({ length: 4096 }, (_, i) => Math.sin(i / 4096 * TAU)), rr = (a, b) => a * Math.pow(b / a, Math.random());
  /* a slow curve, 0 to 1, that meets itself at the loop point; k = turns per loop */
  const drift = (...k) => u => { let s = 0; k.forEach((q, i) => s += Math.sin(TAU * q * u + i * 2.4 + 1)); return Math.min(1, Math.max(0, .5 + s / k.length * .8)); };
  /* a soft hollow "hoo", filtered twice so no hiss is left; fn(u) gives [frequency, q, gain] */
  const hoo = (d, sr, fn) => {
    const n = d.length, w = new Float32Array(n); for (let i = 0; i < n; i++) w[i] = Math.random() * 2 - 1; let p = 0, q = 0, P = 0, O = 0;
    for (let s = -8192; s < n; s += 64) {      // starts early, so the seam is already ringing
      const o = (s + n) % n, [f, Q, G] = fn(o / n), g = Math.tan(Math.PI * f / sr), k = 1 / Q, a = 1 / (1 + g * (g + k)), b = g * a, c = g * b;
      for (let j = o, e = Math.min(n, o + 64); j < e; j++) { let x = w[j] - q, y = a * p + b * x, z = q + b * p + c * x; p = 2 * y - p; q = 2 * z - q; x = y * k - O; y = a * P + b * x; z = O + b * P + c * x; P = 2 * y - P; O = 2 * z - O; if (s >= 0) d[j] += G * k * y; }
    }
  };
  /* one damped ring, somewhere left to right */
  const ring = (ch, sr, at, f, dec, v, rise) => {
    const [L, R] = ch, n = L.length, m = Math.min(n, Math.log(Math.max(2, v / .002)) / dec * sr | 0), pan = Math.random(), l = v * Math.sqrt(1 - pan), r = v * Math.sqrt(pan), k = Math.exp(-dec / sr); let j = Math.floor(at * n) % n, ph = 0, e = 1, w = f / sr * 4096; const dw = w * rise * dec / sr;
    for (let i = 0; i < m; i++) { const y = SIN[ph & 4095] * e; L[j] += y * l; R[j] += y * r; e *= k; ph += w; w += dw; if (++j === n) j = 0; }
  };
  const near = e => Math.sqrt(e / (Math.random() + e));      // few close and loud, many far and faint
  const many = (n, fn) => { for (let i = 0; i < n; i++) fn(Math.random(), i); };
  const bubble = (ch, sr, at, f, v) => ring(ch, sr, at, f, .043 * f + .0014 * Math.pow(f, 1.5), v, Math.random() < .6 ? .1 : .02);
  const KIND = {      // seconds, sample rate, loudness, how to draw it
    wind: [17, 24000, .15, (ch, sr) => {
      const g = drift(1, 2, 3, 5), h = drift(1, 3, 4, 7); ch.forEach((d, c) => {      // the right ear hears each gust a little later
        const G = u => g(u - c * .012), H = u => h(u - c * .012); hoo(d, sr, u => [115 + 60 * G(u), 2.5, .5 + 1.4 * G(u)]); hoo(d, sr, u => [215 + 125 * G(u), 4.5, .12 + 1.7 * G(u) ** 1.6]); hoo(d, sr, u => [370 + 160 * H(u), 7, .5 * H(u) ** 2.5]);
      });
    }],
    air: [8, 24000, .2, (ch, sr) => { const f = drift(7, 11, 17), g = drift(1, 3, 5); ch.forEach((d, c) => { const F = u => f(u + c * .37); hoo(d, sr, u => [170 + 50 * g(u), 2.5, .5 + F(u)]); hoo(d, sr, u => [310 + 130 * g(u), 4.5, .4 + F(u)]); }); }],
    splash: [1.5, 32000, .028, (ch, sr) => { many(16, t => bubble(ch, sr, t * .05, rr(260, 900), rr(.5, 1))); many(110, r => { const t = r ** 1.7 * .9; bubble(ch, sr, (.02 + t) / 1.5, rr(550, 2500), .8 * near(.1) * Math.exp(-t * 3)); }); }],
  };
  return (ac, name) => {
    const [secs, sr, rms, fill] = KIND[name], b = ac.createBuffer(2, secs * sr, sr), ch = [b.getChannelData(0), b.getChannelData(1)]; fill(ch, sr);
    let s = 0; for (const d of ch) for (let i = 0; i < d.length; i++) s += d[i] * d[i]; s = rms / Math.sqrt(s / 2 / ch[0].length); for (const d of ch) for (let i = 0; i < d.length; i++) d[i] *= s; return b;
  };
})();
const Snd = {
  ac: null, on: false, mv: .8, sv: .9, loops: {}, layers: { box: 0, pad: 0, tick: 0, bass: 0, harp: 0, flute: 0, all: 0 }, tgt: { box: .5, pad: .4, tick: 0, bass: 0, harp: 0, flute: 0, all: 0 }, duck: 0, tiny: 0, flip: 0, ghost: 0, pos: 0, next: 0,
  init(ctx) {
    if (this.ac) return; try { this.ac = ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } const a = this.ac;
    this.out = a.createDynamicsCompressor(); this.out.threshold.value = -16; this.out.ratio.value = 5; this.out.attack.value = .004; this.out.release.value = .2; const mg = a.createGain(); mg.gain.value = 1.5; this.out.connect(mg); mg.connect(a.destination);
    this.lp = a.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 18000; this.lp.connect(this.out);
    this.sfx = a.createGain(); this.sfx.gain.value = this.sv; this.sfx.connect(this.lp); this.mus = a.createGain(); this.mus.gain.value = this.mv; this.mus.connect(this.lp);
    const len = a.sampleRate * 2.6 | 0, ir = a.createBuffer(2, len, a.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < len; i++) { const t = i / len; l += ((Math.random() * 2 - 1) - l) * (.55 - t * .45); d[i] = l * Math.pow(1 - t, 2.6); } }
    this.rev = a.createConvolver(); this.rev.buffer = ir; const rg = a.createGain(); rg.gain.value = .9; this.rev.connect(rg); rg.connect(this.lp);
    this.ms = a.createGain(); this.ms.gain.value = .4; this.mus.connect(this.ms); this.ms.connect(this.rev); this.ss = a.createGain(); this.ss.gain.value = .16; this.sfx.connect(this.ss); this.ss.connect(this.rev);
    const nb = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; this.nb = nb;
    for (const n in REC) fetch('snd/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => a.decodeAudioData(b)).then(b => { this.wild[n] = b; }).catch(() => { });
    for (const n of ['wind', 'fire', 'pour', 'drain', 'steam', 'air']) { const g = a.createGain(); g.gain.value = 0; g.connect(this.sfx); this.loops[n] = { g, v: 0, idle: 1 }; }
    const po = a.createOscillator(); po.type = 'sawtooth'; po.frequency.value = 26; const pf = a.createBiquadFilter(); pf.type = 'lowpass'; pf.frequency.value = 190; const pg = a.createGain(); pg.gain.value = 0; const pa = a.createGain(); pa.gain.value = .6; const pl = a.createOscillator(); pl.frequency.value = .55; const plg = a.createGain(); plg.gain.value = .35; pl.connect(plg); plg.connect(pa.gain); po.connect(pf); pf.connect(pa); pa.connect(pg); pg.connect(this.sfx); po.start(); pl.start(); this.loops.purr = { g: pg, v: 0 };
    this.on = true; this.next = a.currentTime + .15; this.pos = 0;
  },
  wild: {}, play(n) { const s = this.ac.createBufferSource(), r = REC[n]; s.buffer = this.wild[n] || (r === undefined ? this.wild[n] = nature(this.ac, n) : null); if (r) { s.loopStart = .15; s.loopEnd = .15 + r; } s.start(); return s; },
  setLoop(n, v) { const l = this.loops[n]; if (!l || Math.abs(l.v - v) <= .004) return; if (l.idle) { if (REC[n] && !this.wild[n]) return; l.idle = 0; const s = this.play(n); s.loop = true; s.connect(l.g); } l.v = v; l.g.gain.setTargetAtTime(v, this.ac.currentTime, .18); },
  tone(f, t0, d, v, type = 'sine', o = {}) { // enveloped oscillator
    if (!this.on) return; const a = this.ac, os = a.createOscillator(), g = a.createGain(), t = Math.max(a.currentTime, t0); os.type = type; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + (o.td || d)); if (o.vib) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = o.vib; lg.gain.value = f * (o.vd || .006); l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(t + d + .1); }
    if (!o.bus) v *= this.k; const at = o.a ?? .004; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); if (o.sus) { g.gain.setValueAtTime(v, t + Math.max(at, d - (o.rel || .3))); g.gain.linearRampToValueAtTime(0, t + d); } else g.gain.exponentialRampToValueAtTime(.0004, t + d);
    let n = os; if (o.lp) { const b = a.createBiquadFilter(); b.type = 'lowpass'; b.frequency.setValueAtTime(o.lp, t); if (o.lpto) b.frequency.exponentialRampToValueAtTime(o.lpto, t + d); b.Q.value = o.q || .7; os.connect(b); n = b; } n.connect(g); let dst = o.bus || this.sfx; if (o.pan !== undefined && a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1); g.connect(p); p.connect(dst); } else g.connect(dst); os.start(t); os.stop(t + d + .05);
  },
  noise(t0, d, v, type, f, q = 1, o = {}) { if (!this.on) return; if (!o.bus) v *= this.k; const a = this.ac, s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(), t = Math.max(a.currentTime, t0); s.buffer = this.nb; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + d); b.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (o.a || .003)); g.gain.exponentialRampToValueAtTime(.0004, t + d); s.connect(b); b.connect(g); g.connect(o.bus || this.sfx); s.start(t, Math.random() * 1.5); s.stop(t + d + .05); },
  /* instruments */
  box(m, t, v, bus) { const f = mf(m); this.tone(f, t, 1.9, v, 'sine', { bus }); this.tone(f * 3.01, t, .7, v * .28, 'sine', { bus }); this.tone(f * 5.42, t, .22, v * .16, 'sine', { bus }); this.noise(t, .02, v * .12, 'highpass', 5200, 1, { bus }); },
  board(k, v = 1, soft = false) { if (!this.on) return; const t = this.ac.currentTime, f = mf(NOTES[k]); this.tone(f, t, soft ? .5 : 1.7, .2 * v, 'sine'); this.tone(f * 2, t, soft ? .2 : .8, .07 * v, 'triangle'); this.tone(f * 3.98, t, .16, .05 * v, 'sine'); this.tone(105, t, .09, .22 * v, 'sine', { to: 55 }); this.noise(t, .05, .08 * v, 'bandpass', 480, 1.2); if (!soft) this.duck = 150; },
  chirp(k) { const f = mf(NOTES[k]) * 2, t = this.ac ? this.ac.currentTime : 0; this.tone(f * .94, t, .09, .1, 'sine', { to: f * 1.12 }); this.tone(f, t + .09, .5, .11, 'sine', { vib: 17, vd: .018 }); },
  /* quiet by nature, so each effect is trimmed to sit with the others */
  TRIM: { jumpB: 3, jumpT: 3.6, landB: 2.3, landT: 5, stepT: 6, click: 4, pick: 3, drop: 3.4, clunk: 1.2, creak: 2.6, lit: 3, whoosh: 2, splash: 3.6, plop: 3.4, stitch: 3.4, tug: 2, no: 1.8, meow: 1.7, squeak: 2.6, bounce: 3, crash: 1.4, tick: 9, wind: 4, flutter: 4.5, bonk: 3.4, page: 5, eat: 4.5, nibble: 4, glide: 2.4, shrink: .7, bolt: .85, hand: .85, roar: .9 }, k: 1,
  fx(n, o = {}) {
    if (!this.on) return; this.k = this.TRIM[n] || 1; this.fx_(n, o); this.k = 1;
  },
  fx_(n, o) {
    const t = this.ac.currentTime, T = (...a) => this.tone(...a), N = (...a) => this.noise(...a), v = o.v ?? 1;
    switch (n) {
      case 'jumpB': T(150, t, .16, .12, 'sine', { to: 260 }); N(t, .08, .04, 'bandpass', 900); break;
      case 'jumpT': T(520, t, .1, .06, 'triangle', { to: 860 }); break;
      case 'landB': T(92, t, .14, .28, 'sine', { to: 44 }); N(t, .08, .08, 'lowpass', 700); break;
      case 'landT': N(t, .035, .05, 'bandpass', 1700, 1.4); T(300, t, .04, .03, 'sine', { to: 160 }); break;
      case 'stepT': N(t, .02, .022, 'bandpass', 2200 + rnd(700), 2); break;
      case 'click': N(t, .02, .2, 'bandpass', 2600, 3); T(880, t, .05, .06, 'square', { to: 400 }); N(t + .07, .02, .12, 'bandpass', 1800, 3); break;
      case 'pick': T(440, t, .1, .09, 'triangle', { to: 660 }); T(880, t + .05, .16, .05, 'sine'); break;
      case 'drop': T(210, t, .12, .13, 'sine', { to: 95 }); N(t, .06, .07, 'lowpass', 1300); break;
      case 'thud': T(62, t, .55, .6 * v, 'sine', { to: 26 }); N(t, .32, .4 * v, 'lowpass', 340); N(t, .12, .18 * v, 'bandpass', 900); break;
      case 'clunk': T(130, t, .2, .34, 'square', { to: 62, lp: 900 }); N(t, .07, .32, 'bandpass', 1200, 2); T(1500, t, .3, .04, 'sine'); N(t + .13, .06, .2, 'bandpass', 700, 2); T(88, t + .13, .3, .3, 'sine', { to: 48 }); break;
      case 'creak': for (let i = 0; i < 9; i++) T(170 + i * 13 + rnd(20), t + i * .055, .06, .04, 'sawtooth', { lp: 900, q: 5 }); break;
      case 'lit': N(t, .35, .12, 'bandpass', 1300, .8, { to: 3400 }); T(240, t, .3, .06, 'sine', { to: 420 }); break;
      case 'sizzle': { const g = this.ac.createGain(); g.gain.value = .15; this.play('sizzle').connect(g); g.connect(this.sfx); break; }
      case 'whoosh': N(t, .9, .22, 'bandpass', 300, .8, { to: 2200, a: .25 }); break;
      case 'hand': N(t, 1.1, .3, 'lowpass', 160, .8, { to: 700, a: .5 }); T(46, t, 1.1, .3, 'sine', { a: .3, to: 58 }); break;
      case 'roar': N(t, 1.7, .4, 'lowpass', 220, .6, { to: 1600, a: .3 }); T(60, t, 1.4, .3, 'sine', { a: .2, to: 90 }); break;
      case 'splash': { const g = this.ac.createGain(); g.gain.value = v; this.play('splash').connect(g); g.connect(this.sfx); T(300, t, .18, .07 * v, 'sine', { to: 90 }); break; }
      case 'plop': T(260, t, .1, .1 * v, 'sine', { to: 620 }); break;
      case 'stitch': N(t, .012, .03, 'highpass', 5400, 1); break;
      case 'tug': T(330, t, .12, .04, 'triangle', { to: 500 }); break;
      case 'no': T(175, t, .12, .09, 'triangle', { to: 150 }); T(150, t + .1, .16, .09, 'triangle', { to: 125 }); break;
      case 'meow': { const f = o.small ? 900 : 520; T(f, t, .45, .09, 'sawtooth', { to: f * 1.35, td: .16, lp: 1900, lpto: 800, q: 3, a: .04 }); T(f * 1.32, t + .16, .36, .08, 'sawtooth', { to: f * .8, lp: 1700, lpto: 600, q: 3, a: .03 }); break; }
      case 'squeak': T(2100, t, .07, .05, 'sine', { to: 2900 }); T(2500, t + .1, .08, .05, 'sine', { to: 1900 }); break;
      case 'nibble': N(t, .03, .06, 'bandpass', 2600 + rnd(800), 3); break;
      case 'bounce': T(170, t, .22, .16, 'sine', { to: 420 + (o.k || 0) * 90 }); T(340, t, .12, .04, 'triangle', { to: 700 }); break;
      case 'flip': T(700, t, 1, .12, 'sine', { to: 90 }); T(90, t, 1, .12, 'sine', { to: 700 }); N(t, .9, .16, 'bandpass', 500, 1, { to: 1800, a: .4 }); break;
      case 'crash': T(70, t, .7, .6, 'sine', { to: 26 }); N(t, .6, .5, 'lowpass', 1100, .6, { to: 180 }); for (let i = 0; i < 7; i++) N(t + .05 + rnd(.4), .08, .1, 'bandpass', 700 + rnd(2400), 5); break;
      case 'chime': { const k = o.k ?? 1; for (let i = 0; i < k; i++) { for (const [r, g] of [[1, .16], [2.76, .06], [5.4, .03], [.5, .1]]) T(220 * r, t + i * 1.1, 2.6, g, 'sine'); } break; }
      case 'tick': N(t, .012, .05 * v, 'bandpass', o.k ? 2100 : 2900, 6); break;
      case 'wind': for (let i = 0; i < 7; i++) N(t + i * .12, .03, .12, 'bandpass', 1500 + i * 90, 6); break;
      case 'bolt': this.duck = 200; T(110, t, .4, .5, 'sawtooth', { to: 40, lp: 700 }); N(t, .2, .4, 'bandpass', 800, 1.5); for (let i = 0; i < 6; i++) N(t + .25 + i * .1, .05, .16, 'bandpass', 1100 + i * 150, 5); T(55, t + .9, 1.1, .6, 'sine', { to: 30 }); N(t + .9, .5, .4, 'lowpass', 500); [69, 76, 74, 81].forEach((m, i) => this.box(m, t + 1.15 + i * .14, .13, this.sfx)); break;
      case 'secret': [76, 81, 84, 88].forEach((m, i) => this.box(m, t + i * .085, .11, this.sfx)); break;
      case 'star': this.box(81 + (o.k || 0) * 2, t, .13, this.sfx); this.box(93 + (o.k || 0) * 2, t + .05, .05, this.sfx); break;
      case 'shrink': T(880, t, 1.5, .1, 'sine', { to: 110 }); T(440, t, 1.7, .1, 'triangle', { to: 1760 }); for (let i = 0; i < 9; i++) this.box(93 - i * 3, t + i * .1, .045, this.sfx); break;
      case 'grow': T(110, t, 1.1, .12, 'sine', { to: 440 }); for (let i = 0; i < 6; i++) this.box(64 + i * 4, t + i * .08, .06, this.sfx); break;
      case 'ghost': for (const f of [440, 554, 659]) T(f, t, 2.6, .04, 'sine', { a: .9, vib: 5, vd: .012 }); break;
      case 'flutter': for (let i = 0; i < 9; i++) N(t + i * .055 + rnd(.02), .03, .06, 'bandpass', 1500, 1); break;
      case 'rumble': N(t, 1.2, .5 * v, 'lowpass', 90, 1, { a: .15 }); T(38, t, 1.2, .4 * v, 'sine', { a: .1, to: 30 }); break;
      case 'bonk': T(420, t, .13, .2, 'sine', { to: 170 }); N(t, .04, .16, 'bandpass', 700, 2); break;
      case 'glide': N(t, .2, .07, 'bandpass', 1400, 1, { to: 700 }); break;
      case 'page': N(t, .16, .09, 'bandpass', 3000, .8, { to: 5200 }); break;
      case 'signal': this.box(88, t, .1, this.sfx); this.box(93, t + .22, .08, this.sfx); break;
      case 'eat': for (let i = 0; i < 5; i++) N(t + i * .17, .05, .09, 'bandpass', 900 + rnd(400), 2); break;
    }
  },
  /* ---- score: a sixteen-bar waltz that gathers players as the room wakes ---- */
  music() {
    if (!this.on) return; const a = this.ac, L = this.layers, spb = 60 / 86 / 2; if (this.duck > 0) this.duck--; const dk = this.duck > 0 ? .22 : 1; this.dk = lerp(this.dk ?? 1, dk, .06);
    for (const k in L) L[k] = approach(L[k], this.tgt[k], .004); this.mus.gain.value = this.mv * this.dk;
    if (this.next < a.currentTime - .5) this.next = a.currentTime + .05;
    while (this.next < a.currentTime + .14) { this.play8(this.pos, this.next); this.next += spb; this.pos = (this.pos + 1) % (16 * 6); }
  },
  CH: [[45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 60, 62], [45, 57, 60, 64], [36, 55, 60, 64], [43, 55, 59, 62], [45, 57, 60, 64], [38, 57, 60, 65], [45, 57, 60, 64], [36, 55, 60, 67], [41, 57, 60, 65], [40, 55, 60, 64], [38, 57, 62, 65], [41, 57, 60, 65], [43, 55, 59, 62], [45, 57, 60, 64]],
  MEL: { 0: 69, 4: 76, 8: 74, 10: 72, 12: 74, 16: 67, 18: 69, 24: 72, 28: 79, 32: 76, 34: 74, 36: 76, 40: 72, 42: 74, 48: 69, 52: 76, 54: 79, 56: 76, 58: 74, 60: 72, 64: 74, 66: 76, 72: 74, 76: 72, 78: 69, 82: 72, 84: 67, 88: 69, 90: 69 },
  play8(pos, t) {
    const L = this.layers, bar = pos / 6 | 0, b = pos % 6, ch = this.CH[bar], M = this.mus, up = this.tiny ? 12 : 0; const human = () => rnd(-.006, .008);
    if (b === 0 && L.pad > .02) for (let i = 1; i < 4; i++) { this.tone(mf(ch[i]), t, 2.6, .026 * L.pad, 'triangle', { a: .7, sus: 1, rel: 1, lp: 900, bus: M }); this.tone(mf(ch[i]) * 1.004, t, 2.6, .014 * L.pad, 'sawtooth', { a: .9, sus: 1, rel: 1, lp: 520, bus: M }); }
    let m = this.MEL[this.flip ? (95 - pos) : pos]; if (m && L.box > .02 && !(this.sparse && bar > 3)) this.box(m + up, t + human(), .1 * L.box, M);
    if (m && L.flute > .02) this.tone(mf(m + (L.all > .5 ? 12 : 0)), t, .85, .055 * L.flute, 'sine', { a: .08, sus: 1, rel: .3, vib: 5.2, vd: .007, bus: M });
    if (L.harp > .02) { const pat = [0, 1, 2, 3, 2, 1][b]; this.tone(mf((pat ? ch[pat] : ch[0] + 12) + 12), t + human(), .8, .05 * L.harp, 'triangle', { lp: 2400, bus: M }); }
    if (L.bass > .02) { if (b === 0) { this.tone(mf(ch[0]), t, 1.3, .17 * L.bass, 'triangle', { a: .01, lp: 500, bus: M }); this.tone(mf(ch[0] + 12), t, 2, .045 * L.bass, 'sawtooth', { a: .3, sus: 1, rel: .5, lp: 420, vib: 4.6, vd: .005, bus: M }); } if (b === 2 || b === 4) for (let i = 1; i < 3; i++) this.tone(mf(ch[i]), t, .24, .03 * L.bass, 'triangle', { lp: 1100, bus: M }); }
    if (L.tick > .02 && b % 2 === 0) this.noise(t, .014, .05 * L.tick, 'bandpass', b ? 2100 : 3000, 6, { bus: M });
    if (L.all > .05) { if (b === 0) { this.tone(mf(ch[0] - 12), t, 1.4, .2 * L.all, 'sine', { bus: M }); this.noise(t, .25, .06 * L.all, 'lowpass', 160, 1, { bus: M }); } if (b % 2 === 0) for (let i = 1; i < 4; i++) this.tone(mf(ch[i] + 12), t, .7, .02 * L.all, 'sawtooth', { a: .06, lp: 1500, bus: M }); if (m) this.tone(mf(m), t, .9, .035 * L.all, 'sawtooth', { a: .07, sus: 1, rel: .3, lp: 1700, vib: 5.4, vd: .006, bus: M }); }
  },
};
