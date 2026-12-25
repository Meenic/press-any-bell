'use strict';
/* Sound, all of it synthesised: plucked bağlama and kanun (Karplus–Strong),
   ney, darbuka and bendir, and a different maqam and metre for every stratum.
   Pickups play the next degree of whatever scale the music is in. */

const MAQAM = { // semitones from the tonic, with the small commas bent the right way
  ussak: [0, 1.6, 3, 5, 7, 8.4, 10], hicaz: [0, 1.12, 3.86, 5, 7, 8.05, 10], nihavent: [0, 2, 3, 5, 7, 8, 11], rast: [0, 2, 3.8, 5, 7, 9, 10.8],
};
const TONIC = 146.83;
const degFreq = (sc, d) => { const s = MAQAM[sc], o = Math.floor(d / 7); return TONIC * Math.pow(2, o + s[((d % 7) + 7) % 7] / 12); };
const N = s => s.split(' ').filter(q => q !== '|').map(q => { const [d, l] = q.split(':'); return [d === '.' ? null : +d, +l]; });
const SONGS = {
  village: { bpm: 74, bar: 8, sc: 'ussak', lead: 'ney', mel: [N('4:3 5:1 4:2 3:2 | 2:3 3:1 2:2 1:2 | 0:4 .:1 0:1 1:1 2:1 | 3:4 2:2 .:2'), N('4:2 6:2 7:3 6:1 | 5:2 4:2 5:1 4:1 3:2 | 2:2 3:1 2:1 1:2 2:2 | 0:6 .:2')], drum: ['D.....k.........', 'D.....k...t.....'], bass: '0...4...0.......', arp: '0.4.7.4.2.4.7.4.' },
  s0: { bpm: 98, bar: 8, sc: 'ussak', lead: 'saz', mel: [N('0:1 2:1 3:1 4:2 3:1 2:1 3:1 | 4:2 5:1 4:1 3:2 2:2 | 1:1 2:1 3:1 2:1 1:2 0:2 | -1:1 0:1 1:1 2:1 0:4'), N('4:1 4:1 6:1 5:1 4:2 3:2 | 3:1 3:1 5:1 4:1 3:2 2:2 | 2:1 2:1 4:1 3:1 2:1 1:1 2:1 3:1 | 1:2 0:2 0:2 .:2')], drum: ['D.t...t.D...t...', 'D.t.k.t.D.k.t.kk'], bass: '0.....0.4...0...', arp: '0.2.4.2.0.2.4.2.' },
  s1: { bpm: 102, bar: 8, sc: 'hicaz', lead: 'saz', mel: [N('0:2 1:1 2:1 3:2 2:1 1:1 | 2:3 1:1 0:2 .:2 | 3:1 4:1 5:1 4:1 3:2 2:2 | 1:1 2:1 1:1 0:1 0:4'), N('4:2 4:1 5:1 6:1 5:1 4:2 | 5:1 4:1 3:1 4:1 3:1 2:1 1:2 | 2:1 3:1 4:2 3:1 2:1 1:1 2:1 | 0:4 -1:1 0:1 .:2')], drum: ['D..tD.t.D.k.t.k.', 'D.ktD.t.D.ktt.kk'], bass: '0..0....4...0...', arp: '0.1.2.4.2.1.0.4.' },
  s2: { bpm: 84, bar: 6, sc: 'nihavent', lead: 'ney', mel: [N('0:2 2:1 4:3 | 3:2 2:1 1:3 | 2:2 3:1 4:2 5:1 | 4:6'), N('5:2 4:1 3:3 | 4:2 3:1 2:3 | 1:2 2:1 1:1 0:1 -1:1 | 0:6')], drum: ['D...k.t...k.', 'D.k.k.t.k.tk'], bass: '0.....4.....', arp: '0.2.4.7.4.2.' },
  s3: { bpm: 124, bar: 7, sc: 'hicaz', lead: 'saz', mel: [N('0:1 1:1 2:1 3:1 4:3 | 5:1 4:1 3:1 4:1 2:3 | 3:1 2:1 1:1 2:1 0:3 | 1:1 0:1 -1:1 0:1 0:3'), N('7:2 6:1 5:1 4:3 | 6:2 5:1 4:1 5:3 | 4:1 5:1 4:1 3:1 2:3 | 1:1 2:1 1:1 1:1 0:3')], drum: ['D.k.t.k.D..t.k', 'D.kkt.k.D.ktkk'], bass: '0...4...0.....', arp: '0.2.4.2.4.2.1.' },
  s4: { bpm: 88, bar: 8, sc: 'rast', lead: 'ney', mel: [N('0:2 2:2 4:3 5:1 | 4:4 .:2 2:1 3:1 | 4:2 7:2 6:1 5:1 4:2 | 2:6 .:2'), N('3:2 5:2 4:3 3:1 | 2:4 1:2 2:2 | 0:2 -1:1 0:1 1:2 2:2 | 0:6 .:2')], drum: ['D.......t...k...', 'D...k...t...k.k.'], bass: '0.......4.......', arp: '0.4.7.9.7.4.2.4.' },
};

const AUDIO = {
  ctx: null, ready: false, bufs: {},
  init() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC || this.ctx) return; let c; try { c = new AC({ latencyHint: 'interactive' }); } catch (e) { return; } this.ctx = c; this.graph(c); this.build();
  },
  graph(c) {
    this.master = c.createGain(); const cp = c.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; cp.attack.value = .004; cp.release.value = .18; this.master.connect(cp); cp.connect(c.destination); this.master.gain.value = .9;
    this.mus = c.createGain(); this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 16000; this.mus.connect(this.lp); this.lp.connect(this.master); this.sfx = c.createGain(); this.sfx.connect(this.master);
    this.rev = c.createConvolver(); const rl = Math.floor(c.sampleRate * 2.1), ib = c.createBuffer(2, rl, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ib.getChannelData(ch); let lp = 0; for (let i = 0; i < rl; i++) { const t = i / rl; lp += ((Math.random() * 2 - 1) - lp) * (.5 - t * .38); d[i] = lp * Math.pow(1 - t, 2.6) * (i < 500 ? i / 500 : 1); } } this.rev.buffer = ib;
    this.revG = c.createGain(); this.revG.gain.value = .55; this.rev.connect(this.revG); this.revG.connect(this.master); this.musSend = c.createGain(); this.musSend.gain.value = .35; this.mus.connect(this.musSend); this.musSend.connect(this.rev); this.sfxSend = c.createGain(); this.sfxSend.gain.value = .22; this.sfx.connect(this.sfxSend); this.sfxSend.connect(this.rev); this.vol();
  },
  vol() { if (!this.ctx) return; const t = this.ctx.currentTime; this.mus.gain.setTargetAtTime(PREFS.music * 1.05, t, .05); this.sfx.gain.setTargetAtTime(PREFS.sfx * .85, t, .05); },
  unlock() { this.init(); if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); },
  buf(name, dur, fn, rate) { const c = this.ctx, sr = rate || c.sampleRate, n = Math.floor(dur * sr), b = c.createBuffer(1, n, sr), d = b.getChannelData(0); fn(d, sr, n); const f = Math.min(200, n >> 2); for (let i = 0; i < f; i++) d[n - 1 - i] *= i / f; (this.bufs[name] = this.bufs[name] || []).push(b); return b; },
  build() {
    const TA = Math.PI * 2, env = (t, a, d) => t < a ? t / a : Math.exp(-(t - a) / d), nz = () => Math.random() * 2 - 1;
    /* --- strings: two courses, slightly apart, excited near the bridge */
    const ks = (d, sr, n, f, bright, dec, det) => {
      for (const [k, dt] of [[.6, 1], [.45, det]]) {
        const P = sr / (f * dt) - .389, L = Math.max(4, Math.ceil(P)), fr = L - P, line = new Float32Array(L); let lp = 0; // the damping filter itself delays by .39 samples
        for (let i = 0; i < L; i++) { lp += (nz() - lp) * bright; line[i] = lp; }
        const pp = Math.max(1, Math.floor(L * .18)), ex = line.slice(); let mean = 0; for (let i = 0; i < L; i++) { line[i] = ex[i] - ex[(i + L - pp) % L] * .85; mean += line[i] / L; } for (let i = 0; i < L; i++) line[i] -= mean;
        let pos = 0, last = 0; for (let i = 0; i < n; i++) { const v = line[pos] * (1 - fr) + line[(pos + 1) % L] * fr; d[i] += v * k; last = v * .72 + last * .28; line[pos] = last * dec; pos = (pos + 1) % L; }
      }
    };
    for (let k = -7; k <= 16; k++) for (const sc of ['ussak', 'hicaz', 'nihavent', 'rast']) { const key = 'saz' + sc + k, f = degFreq(sc, k); this.lazy(key, 1.5, (d, sr, n) => { ks(d, sr, n, f, .62, .9945, 1.0035); for (let i = 0; i < n; i++) { const t = i / sr; d[i] = d[i] * .9 + Math.sin(t * TA * 210) * Math.exp(-t * 60) * .12; } }); this.lazy('kan' + sc + k, 1.1, (d, sr, n) => ks(d, sr, n, f * 2, .9, .992, 1.002));
      if (k >= -2 && k <= 10) this.lazy('ney' + sc + k, 2.6, (d, sr, n) => { let ph = 0, l1 = 0, l2 = 0; for (let i = 0; i < n; i++) { const t = i / sr, vib = Math.sin(t * TA * 5.1) * .006 * Math.min(1, Math.max(0, t - .25) * 2.5), fr = f * 2 * (1 + vib - .03 * Math.exp(-t * 26)); ph += fr / sr * TA; const e = Math.min(1, t / .07) * Math.exp(-Math.max(0, t - 1.5) * 1.5); l1 += (nz() - l1) * .22; l2 += (l1 - l2) * .1; d[i] = (Math.sin(ph) * .5 + Math.sin(ph * 2 + .4) * .16 + Math.sin(ph * 3) * .1 + (l1 - l2) * (.5 + .9 * Math.exp(-t * 18)) * (.6 + .4 * Math.sin(ph))) * e * .55; } }); }
    /* --- skins */
    this.buf('D', .5, (d, sr, n) => { let p = 0; for (let i = 0; i < n; i++) { const t = i / sr; p += (78 + 70 * Math.exp(-t * 34)) / sr * TA; d[i] = Math.sin(p) * Math.exp(-t * 9) * .95 + nz() * Math.exp(-t * 190) * .25; } });
    this.buf('t', .2, (d, sr, n) => { let h = 0; for (let i = 0; i < n; i++) { const t = i / sr, z = nz(); h += (z - h) * .3; d[i] = (z - h) * Math.exp(-t * 58) * .6 + Math.sin(t * TA * 720) * Math.exp(-t * 48) * .3 + Math.sin(t * TA * 1130) * Math.exp(-t * 66) * .18; } });
    this.buf('k', .12, (d, sr, n) => { let h = 0; for (let i = 0; i < n; i++) { const t = i / sr, z = nz(); h += (z - h) * .45; d[i] = (z - h) * Math.exp(-t * 95) * .45 + Math.sin(t * TA * 520) * Math.exp(-t * 85) * .2; } });
    this.buf('zil', .8, (d, sr, n) => { for (let i = 0; i < n; i++) { const t = i / sr; d[i] = (Math.sin(t * TA * 3120) + Math.sin(t * TA * 4710) * .7 + Math.sin(t * TA * 6340) * .5) * Math.exp(-t * 7) * .13; } });
    /* --- stone: one voice per stratum, three takes each */
    const partials = [[150, 90], [210, 130], [340, 520], [1850, 2930, 4310], [960, 2250, 3600]];
    for (let s = 0; s < 5; s++) for (let v = 0; v < 3; v++) {
      const dt = 1 + (v - 1) * .07, cut = [.12, .18, .16, .5, .4][s];
      this.buf('hit' + s, .16, (d, sr, n) => { let l = 0; for (let i = 0; i < n; i++) { const t = i / sr; l += (nz() - l) * cut; let q = l * Math.exp(-t * 55) * 1.3; partials[s].forEach((f, k) => { q += Math.sin(t * TA * f * dt) * Math.exp(-t * (s > 2 ? 38 + k * 18 : 50)) * (s > 2 ? .16 : .42); }); d[i] = q * .8; } });
      this.buf('brk' + s, .5, (d, sr, n) => { let l = 0; const gr = Array.from({ length: 9 }, () => [Math.random() * .24, rand(.3, 1), rand(.7, 1.5)]); for (let i = 0; i < n; i++) { const t = i / sr; l += (nz() - l) * cut * 1.1; let q = l * Math.exp(-t * 15) * 1.1 + Math.sin(TA * (70 * t + 6 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 20) * .7; for (const [a, g, r] of gr) if (t > a) { const u = t - a; q += (s > 2 ? Math.sin(u * TA * partials[s][1] * r) * .2 : l * 1.6) * Math.exp(-u * 60) * g; } d[i] = q * .75; } });
    }
    this.buf('step', .07, (d, sr, n) => { let l = 0; for (let i = 0; i < n; i++) { const t = i / sr; l += (nz() - l) * .16; d[i] = l * Math.exp(-t * 80) * 1.1; } });
    this.buf('clink', .5, (d, sr, n) => { for (let i = 0; i < n; i++) { const t = i / sr; d[i] = (Math.sin(t * TA * 2140) + Math.sin(t * TA * 3370) * .8 + Math.sin(t * TA * 5480) * .5) * Math.exp(-t * 17) * .2 + nz() * Math.exp(-t * 300) * .3; } });
    this.buf('boom', 1.5, (d, sr, n) => { let l = 0, l2 = 0, p = 0; for (let i = 0; i < n; i++) { const t = i / sr; l += (nz() - l) * (.35 * Math.exp(-t * 5) + .02); l2 += (l - l2) * .5; p += (38 + 90 * Math.exp(-t * 13)) / sr * TA; d[i] = Math.tanh((l2 * 2.6 * Math.exp(-t * 3.6) + Math.sin(p) * Math.exp(-t * 4) * 1.1) * 1.5) * .8; } });
    this.buf('whoosh', .5, (d, sr, n) => { let a = 0, b = 0; for (let i = 0; i < n; i++) { const t = i / n, c = .04 + .4 * Math.sin(t * Math.PI) ** 2; a += (nz() - a) * c; b += (a - b) * c * .5; d[i] = (a - b) * Math.sin(t * Math.PI) ** 1.5 * 1.2; } });
    this.buf('ignite', 1.8, (d, sr, n) => { let a = 0; for (let i = 0; i < n; i++) { const t = i / sr; a += (nz() - a) * (.05 + .25 * Math.exp(-t * 4)); d[i] = a * (1 - Math.exp(-t * 40)) * Math.exp(-t * 2.4) * 1.6 * (.8 + .2 * Math.sin(t * 60 + Math.sin(t * 17) * 3)); } });
    this.buf('fuse', .8, (d, sr, n) => { let l = 0; for (let i = 0; i < n; i++) { const t = i / n, z = nz(); l += (z - l) * .2; d[i] = (z - l) * .22 * (.5 + .5 * Math.random()) * (.5 + t * .8); } });
    this.buf('whisper', 1.1, (d, sr, n) => { let a = 0, b = 0; for (let i = 0; i < n; i++) { const t = i / sr, c = .18 + .12 * Math.sin(t * 21) + .06 * Math.sin(t * 47); a += (nz() - a) * c; b += (a - b) * c; d[i] = (a - b) * Math.sin(Math.min(1, t / 1.1) * Math.PI) * 1.1 * (.6 + .4 * Math.sin(t * 34)); } });
    this.buf('drip', .22, (d, sr, n) => { let p = 0; for (let i = 0; i < n; i++) { const t = i / sr; p += (900 + 900 * t / .1) / sr * TA; d[i] = Math.sin(p) * Math.exp(-t * 32) * .4; } });
    this.buf('thud', .3, (d, sr, n) => { let l = 0; for (let i = 0; i < n; i++) { const t = i / sr; l += (nz() - l) * .1; d[i] = Math.sin(TA * (62 * t + 4 * (1 - Math.exp(-t * 40)))) * Math.exp(-t * 18) * .9 + l * Math.exp(-t * 40) * 1.4; } });
    this.buf('beat', .5, (d, sr, n) => { for (let i = 0; i < n; i++) { const t = i / sr, h = u => u < 0 ? 0 : Math.sin(TA * (48 * u + 2.6 * (1 - Math.exp(-u * 40)))) * Math.exp(-u * 17); d[i] = h(t) + h(t - .19) * .7; } });
    /* loom: shuttle hiss and comb thump */
    this.buf('shuttle', .16, (d, sr, n) => { let a = 0, b = 0; for (let i = 0; i < n; i++) { const t = i / n; a += (nz() - a) * (.25 + t * .3); b += (a - b) * .12; d[i] = (a - b) * Math.sin(t * Math.PI) * .5; } });
    this.buf('comb', .16, (d, sr, n) => { let l = 0; for (let i = 0; i < n; i++) { const t = i / sr; l += (nz() - l) * .3; d[i] = l * Math.exp(-t * 70) * .9 + Math.sin(t * TA * 175) * Math.exp(-t * 42) * .55 + Math.sin(t * TA * 1250) * Math.exp(-t * 90) * .12; } });
    this.ready = true;
  },
  /* tuned notes are rendered on demand; only the current maqam is kept in memory */
  queue: [], warm(sc, lead) { for (const k in this.bufs) if (/^(saz|kan|ney)/.test(k) && k.slice(3, 3 + sc.length) !== sc) delete this.bufs[k]; this.queue = []; for (let d = -2; d <= 16; d++) this.queue.push('kan' + sc + d); for (let d = -7; d <= 12; d++) this.queue.push('saz' + sc + d); if (lead === 'ney') for (let d = -1; d <= 9; d++) this.queue.unshift('ney' + sc + d); },
  lz: {}, lazy(k, dur, fn) { this.lz[k] = [dur, fn]; },
  get(k) { let b = this.bufs[k]; if (!b) { const z = this.lz[k]; if (!z) return null; this.buf(k, z[0], z[1], 24000); b = this.bufs[k]; } return b[Math.floor(Math.random() * b.length)]; },
  /* start a buffer; o: g gain, r rate, at time, pan, bus, dur */
  start(k, o = {}) {
    if (!this.ready || this.ctx.state !== 'running') return; const b = this.get(k); if (!b) return; const c = this.ctx, s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = o.r || 1; const g = c.createGain(), t = o.at || c.currentTime; g.gain.value = o.g === undefined ? 1 : o.g;
    if (o.dur) { g.gain.setValueAtTime(g.gain.value, t + o.dur * .8); g.gain.linearRampToValueAtTime(0, t + o.dur + .06); }
    let last = g; if (o.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(o.pan, -.8, .8); g.connect(p); last = p; } s.connect(g); last.connect(o.bus || this.sfx); s.start(t); if (o.dur) s.stop(t + o.dur + .1); return s;
  },
  tone(f0, f1, dur, type, g, at = 0, bus) { if (!this.ready || this.ctx.state !== 'running') return; const c = this.ctx, o = c.createOscillator(), v = c.createGain(), t = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .006); v.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(v); v.connect(bus || this.sfx); o.start(t); o.stop(t + dur + .02); },
};

const MUSIC = {
  song: 'village', want: 'village', step: 0, next: 0, part: 0, run: false, heat: 0, blaze: false, low: 0, mel: null, drone: null, quiet: false,
  set(o) { Object.assign(this, o); },
  tick() {
    const A = AUDIO, c = A.ctx; if (!A.ready || c.state !== 'running') return; const now = c.currentTime;
    if (!this.drone) { this.drone = [1, 1.5, 2].map((m, i) => { const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); o.type = i === 1 ? 'triangle' : 'sawtooth'; o.frequency.value = TONIC / 2 * m * (1 + i * .0012); f.type = 'lowpass'; f.frequency.value = 260 + i * 90; g.gain.value = 0; o.connect(f); f.connect(g); g.connect(A.mus); o.start(); return { o, g, f }; }); this.next = now + .1; A.warm(SONGS[this.song].sc, SONGS[this.song].lead); }
    if (A.queue.length) { const k = A.queue.shift(); if (!A.bufs[k]) A.get(k); }
    const cave = this.song !== 'village', dg = this.quiet ? .014 : cave ? .042 : .024; this.drone.forEach((d, i) => { d.g.gain.setTargetAtTime(dg * [1, .7, .32][i] * (1 + this.low * .8), now, .8); d.f.frequency.setTargetAtTime((this.blaze ? 900 : 260) + i * 90 + Math.sin(now * .3 + i) * 60, now, .5); });
    A.lp.frequency.setTargetAtTime(this.low > 0 ? lerp(16000, 900, this.low) : 16000, now, .25); A.revG.gain.setTargetAtTime(cave ? .6 : .32, now, 1);
    if (this.next < now - .3) this.next = now + .05;
    while (this.next < now + .16) { this.play(this.next); }
  },
  play(t) {
    const A0 = AUDIO; let S0 = SONGS[this.song]; const bars = S0.bar * 2; const at = this.step % bars;
    if (at === 0 && this.want !== this.song) { this.song = this.want; S0 = SONGS[this.song]; this.step = 0; this.mel = null; this.part = 0; A0.warm(S0.sc, S0.lead); }
    const six = 60 / S0.bpm / 4, st = this.step % (S0.bar * 2), A = AUDIO, m = A.mus, bar = Math.floor(this.step / (S0.bar * 2)), swing = 1 + (st % 2 ? .1 : 0), hum = () => rand(-.004, .004);
    /* melody: plays a phrase, rests a phrase, longer rests when the player is only listening */
    const phraseLen = 4, cyc = this.run ? 3 : 2, ph = Math.floor(bar / phraseLen) % (cyc + 1);
    if (st === 0 && bar % phraseLen === 0) { const on = this.blaze || (this.run ? ph !== 2 : ph !== 1); this.mel = on && !this.quiet ? S0.mel[Math.floor(bar / phraseLen) % 2] : null; this.mi = 0; this.mw = 0; }
    if (this.mel && st % 2 === 0) { if (this.mw <= 0 && this.mi < this.mel.length) { const [d, l] = this.mel[this.mi++]; this.mw = l; if (d !== null) { const lead = S0.lead, dur = l * six * 2; if (lead === 'ney') A.start('ney' + S0.sc + d, { at: t + hum(), g: .36, bus: m, dur: dur * 1.05 }); else { A.start('saz' + S0.sc + d, { at: t + hum(), g: .42, bus: m, r: 1 }); if (l >= 2 && Math.random() < .5) A.start('saz' + S0.sc + d, { at: t + six * 2, g: .2, bus: m }); if (Math.random() < .2) A.start('saz' + S0.sc + (d + 1), { at: t - .0 + .001, g: .14, bus: m, dur: .05 }); } if (this.blaze) A.start('kan' + S0.sc + clamp(d, -7, 16), { at: t, g: .2, bus: m }); } } this.mw--; }
    /* arpeggio: thin, then fuller with Harmony */
    const ar = S0.arp[st % S0.arp.length]; if (ar !== '.' && !this.quiet) { const g = this.blaze ? .2 : .07 + this.heat * .12; A.start((this.blaze ? 'kan' : 'saz') + S0.sc + (+ar - (this.blaze ? 0 : 7 * (st % 4 ? 0 : 1))), { at: t + hum(), g, bus: m }); if (this.blaze) A.start('kan' + S0.sc + clamp(+ar + 2, -7, 16), { at: t + six * .5, g: .1, bus: m }); }
    const bs = S0.bass[st % S0.bass.length]; if (bs !== '.') A.start('saz' + S0.sc + (+bs - 7), { at: t, g: this.run ? .42 : .22, bus: m, r: .5 });
    /* drums */
    const dr = S0.drum[this.heat > .5 || this.blaze || bar % 4 === 3 ? 1 : 0][st]; if (dr && dr !== '.' && (this.run || this.song === 'village') && !this.quiet) { const base = this.run ? .34 + this.heat * .2 : .14; A.start(dr, { at: t + hum(), g: base * (dr === 'k' ? .6 : dr === 't' ? .8 : 1.1) * rand(.85, 1.08), r: rand(.985, 1.015), bus: m }); }
    if (this.blaze && st % 4 === 2) A.start('zil', { at: t, g: .34, bus: m }); if (this.blaze && st % 4 === 0) A.start('D', { at: t, g: .4, bus: m });
    if (this.low > .3 && st % (S0.bar * 2 >> 1) === 0) A.start('beat', { at: t, g: this.low * .9, bus: A.sfx });
    this.next += six * (swing > 1 ? .92 : 1.08); this.step++;
  },
  scale() { return SONGS[this.song].sc; },
};

const SFX = {
  last: {},
  play(k, o = {}) {
    const A = AUDIO; if (!A.ready || A.ctx.state !== 'running') return; const now = A.ctx.currentTime, gap = { hit: .02, brk: .03, land: .05, step: .05, drip: .2, clink: .05, tick: .02 }[k] || .012; if (this.last[k] && now - this.last[k] < gap) return; this.last[k] = now;
    let g = 1, pan = 0; if (o.x !== undefined && typeof G !== 'undefined') { const dx = o.x - (G.camX + GFX.W / 2), dy = (o.y || 0) - (G.camY + GFX.H / 2), d = Math.hypot(dx, dy); g = clamp(1.25 - d / 330, 0, 1); pan = dx / 320; if (g <= .02) return; }
    const st = o.st || 0, sc = MUSIC.scale(), v = rand(.95, 1.06), nt = (d, gg = .4, at = 0, ins = 'kan') => A.start(ins + sc + clamp(d, -7, 16), { g: gg * g, at: now + at, pan });
    switch (k) {
      case 'hit': A.start('hit' + st, { g: .5 * g, r: v * (1 + (o.f || 0) * .25), pan }); break;
      case 'brk': A.start('brk' + st, { g: .55 * g, r: v, pan }); break;
      case 'oreHit': A.start('hit' + st, { g: .35 * g, r: v, pan }); A.start('kan' + sc + clamp(7 + (o.n || 0), 0, 16), { g: .12 * g, dur: .09 }); break;
      case 'note': nt((o.n || 0) - 2, .42, 0); if (o.big) nt((o.n || 0) + 2, .26, .045); break;
      case 'chunk': nt(clamp((o.n || 0) + 3, 0, 16), .13); break;
      case 'clink': A.start('clink', { g: .4, r: v }); break;
      case 'whiff': A.start('whoosh', { g: .16, r: 2 * v }); break;
      case 'step': A.start('step', { g: .24, r: v * (st > 2 ? 1.5 : 1) }); break;
      case 'climb': A.start('step', { g: .2, r: 1.5 * v }); break;
      case 'jump': A.start('whoosh', { g: .2, r: 1.7 * v }); A.tone(190, 330, .09, 'sine', .1); break;
      case 'jump2': A.start('whoosh', { g: .28, r: 1.3 }); nt(7, .2); nt(9, .16, .04); break;
      case 'land': A.start('thud', { g: .5 * (o.v || .5), r: v * 1.1 }); break;
      case 'flare': A.start('ignite', { g: .8, r: 1.5 }); A.start('whoosh', { g: .7, r: .9 }); [0, 2, 4, 7].forEach((d, i) => nt(d + 7, .22, i * .03)); break;
      case 'fuse': A.start('fuse', { g: .6 }); break; case 'hiss': A.start('fuse', { g: .8 * g, r: 1.5, pan }); break;
      case 'boom': A.start('boom', { g: 1 * g, r: v * (o.big ? .85 : 1.1), pan }); break;
      case 'charge': A.start('whoosh', { g: .9, r: .8 }); A.tone(110, 60, .3, 'sawtooth', .16); break;
      case 'bat': A.tone(2600, 1700, .07, 'square', .035 * g); A.tone(2900, 2000, .06, 'square', .03 * g, .09); break;
      case 'rattle': for (let i = 0; i < 6; i++) A.start('k', { g: .28 * g, r: 1.7, at: now + i * .05, pan }); break; case 'lunge': A.start('whoosh', { g: .35 * g, r: 1.5, pan }); break;
      case 'whisper': A.start('whisper', { g: .6 * g, r: v, pan }); break;
      case 'foeHit': A.start('hit1', { g: .5, r: .8 }); A.start('k', { g: .4, r: .7 }); break;
      case 'foeDie': A.start('brk1', { g: .4, r: 1.3 }); A.start('whisper', { g: .35, r: 1.7 }); nt(4, .22); nt(8, .22, .06); break;
      case 'hurt': A.start('thud', { g: .9, r: .8 }); A.tone(240, 90, .22, 'sawtooth', .13); A.start('clink', { g: .25, r: .6 }); break;
      case 'oil': A.tone(300, 520, .08, 'sine', .18); A.tone(420, 720, .09, 'sine', .16, .07); break;
      case 'lampS': A.start('ignite', { g: .45, r: 1.9 }); nt(7, .3, .02); nt(11, .24, .1); break;
      case 'lampBig': A.start('ignite', { g: 1.1, r: .7 }); A.start('boom', { g: .5, r: .55 }); [0, 2, 4, 7, 9, 11, 14].forEach((d, i) => { nt(d, .34, .15 + i * .11); A.start('saz' + sc + clamp(d - 7, -7, 16), { g: .3, at: now + .15 + i * .11 }); }); A.start('ney' + sc + 4, { g: .35, at: now + 1 }); A.start('ney' + sc + 7, { g: .28, at: now + 1.1 }); A.start('zil', { g: .5, at: now + .9 }); break;
      case 'blaze': A.start('ignite', { g: .8, r: 1.1 }); [0, 2, 4, 7, 9, 11, 14].forEach((d, i) => nt(d, .34, i * .045)); A.start('zil', { g: .6, at: now + .3 }); A.start('D', { g: .9 }); break;
      case 'blazeEnd': [7, 4, 2, 0].forEach((d, i) => nt(d, .2, i * .06)); break;
      case 'jar': A.start('hit4', { g: .6 * g, r: 1.1 * v, pan }); A.start('brk4', { g: .6 * g, r: 1.25 * v, pan }); break;
      case 'relic': [0, 4, 7, 11, 14].forEach((d, i) => { nt(d, .32, i * .13); }); A.start('ney' + sc + 7, { g: .4, at: now + .5 }); A.start('zil', { g: .5, at: now + .65 }); break;
      case 'enough': [4, 7, 9].forEach((d, i) => nt(d, .34, i * .09)); A.start('zil', { g: .4, at: now + .2 }); break;
      case 'rope': A.start('fuse', { g: .2, r: .5 }); A.start('step', { g: .3, r: .7 }); break; case 'hoist': A.start('whoosh', { g: .8, r: .55 }); nt(0, .3); nt(4, .3, .08); nt(7, .3, .16); break;
      case 'tick': A.start('kan' + sc + clamp((o.n || 0) % 15, 0, 16), { g: .16, dur: .12 }); A.start('k', { g: .16, r: 1.6 }); break;
      case 'stamp': A.start('comb', { g: .8, r: .8 }); A.start('thud', { g: .5 }); break;
      case 'ui': A.start('k', { g: .3, r: 1.3 }); break; case 'uiOk': A.start('comb', { g: .4, r: 1.3 }); nt(4, .18); break; case 'deny': A.start('thud', { g: .35, r: 1.6 }); A.start('k', { g: .3, r: .7 }); break;
      case 'shuttle': A.start('shuttle', { g: .55, r: v * (1 + (o.n || 0) * .02) }); break;
      case 'comb': A.start('comb', { g: .6, r: 1 + (o.n || 0) * .012 }); if ((o.n || 0) % 3 === 0) nt(clamp(Math.floor((o.n || 0) / 3) + 2, 0, 16), .16); break;
      case 'woven': [0, 2, 4, 7].forEach((d, i) => { nt(d + 7, .3, i * .07); A.start('saz' + sc + d, { g: .35, at: now + i * .07 }); }); A.start('D', { g: .8 }); A.start('zil', { g: .5, at: now + .28 }); break;
      case 'row': [0, 2, 4, 7, 9, 11, 14].forEach((d, i) => { nt(d, .36, i * .09); }); A.start('ney' + sc + 4, { g: .4, at: now + .3 }); A.start('ney' + sc + 9, { g: .3, at: now + .7 }); A.start('zil', { g: .6, at: now + .1 }); A.start('zil', { g: .6, at: now + .65 }); A.start('D', { g: 1 }); break;
      case 'bead': nt(9, .3); nt(13, .3, .07); A.start('hit4', { g: .4, r: 1.5 }); break;
      case 'mirror': A.start('hit3', { g: .8, r: .7 }); A.start('zil', { g: .3 }); break; case 'zap': A.start('ignite', { g: .3 * g, r: 2.4, pan }); nt(10, .16); break;
      case 'drip': A.start('drip', { g: .25 * g, r: rand(.8, 1.5), pan }); break; case 'fall': A.start('brk1', { g: .4 * g, r: .7, pan }); break;
      case 'fail': A.start('boom', { g: .5, r: .5 }); A.start('whisper', { g: .7, r: .6 }); [4, 3, 1, 0].forEach((d, i) => A.start('saz' + sc + (d - 7), { g: .4, at: now + i * .24 })); break;
      case 'arrive': [0, 4, 7].forEach((d, i) => A.start('saz' + sc + d, { g: .4, at: now + i * .08 })); break;
      case 'gate': A.start('boom', { g: .7, r: .6 }); A.start('brk1', { g: .8, r: .6 }); break;
      case 'talk': A.tone(rand(260, 330), rand(240, 300), .05, 'triangle', .07); break;
    }
  },
};
setInterval(() => MUSIC.tick(), 30);
