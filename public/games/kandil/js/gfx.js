'use strict';
/* Screen, light and the final picture.
   Three layers are painted on small canvases: the lit scene, a glow layer that
   ignores darkness, and the interface. A shader then multiplies the scene by a
   propagated light field, banded and dithered per game pixel. */

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;
uniform sampler2D uScene,uGlow,uUi,uLight,uBloom;uniform vec2 uRes,uGrid,uGridOff,uLamp;uniform float uScale,uRad,uTime,uDim,uFever,uFlash,uHurt,uFade,uDeep;uniform vec3 uAmb,uLampCol,uFlashCol;
float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
float bayer(vec2 p){return b2(p*.5)*.25+b2(p);}
void main(){
  vec2 dp=vec2(gl_FragCoord.x,uRes.y*uScale-gl_FragCoord.y);vec2 px=floor(dp/uScale)+.5;vec2 uv=px/uRes;
  vec4 sc=texture2D(uScene,uv);vec3 gl=texture2D(uGlow,uv).rgb;vec3 bl=texture2D(uBloom,uv).rgb;vec4 ui=texture2D(uUi,uv);
  vec4 lf=texture2D(uLight,(px+uGridOff)/uGrid);
  float d=distance(px,uLamp)/uRad;float fall=clamp(1.-d,0.,1.);fall=fall*fall*(3.-2.*fall);fall=mix(fall,1./(1.+d*d*7.),.45)*smoothstep(1.3,.75,d);
  vec3 li=uAmb+lf.rgb*1.6+uLampCol*fall*lf.a*(.35+.65*lf.a);
  float m=max(li.r,max(li.g,li.b));float N=9.;float q=(floor(m*N+(bayer(px)-.5)*.75+.5))/N;q=max(q,min(m,.06));li*=q/max(m,.0001);li=min(li,vec3(1.38));
  float lum=clamp(q,0.,1.);vec3 cool=mix(vec3(.62,.58,1.12),vec3(1.),smoothstep(.05,.6,lum));
  vec3 c=sc.rgb*li*cool;
  c+=gl+bl*(.75+.35*uFever);
  float v=length((uv-.5)*vec2(1.,.92));
  c*=1.-smoothstep(.42,.86,v)*(.35+.5*uDim);
  c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(.8,.78,1.1),uDim*.45);
  c+=vec3(.95,.55,.12)*uFever*.10*smoothstep(.25,.75,v);
  c=mix(c,vec3(.75,.12,.10),uHurt*smoothstep(.22,.8,v)*.6);
  c=mix(c,uFlashCol,uFlash);
  c=mix(c,vec3(.05,.035,.09),uFade);
  c=mix(c,ui.rgb/max(ui.a,.001),ui.a);
  gl_FragColor=vec4(c,1.);
}`;

const GFX = {
  W: 480, H: 270, S: 4, cv: null, gl: null, touch: false,
  init(cv) {
    this.cv = cv; this.scene = makeCanvas(1, 1); this.glow = makeCanvas(1, 1); this.ui = makeCanvas(1, 1); this.b1 = makeCanvas(1, 1); this.b2 = makeCanvas(1, 1);
    let gl = null; try { gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false }); } catch (e) {}
    if (gl) this.initGL(gl); else this.c2 = cv.getContext('2d');
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; }); cv.addEventListener('webglcontextrestored', () => { this.lost = false; this.initGL(cv.getContext('webgl')); });
    this.resize(); addEventListener('resize', () => this.resize());
  },
  initGL(gl) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    this.u = {}; const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const q = gl.getActiveUniform(pr, i); this.u[q.name] = gl.getUniformLocation(pr, q.name); }
    this.tex = {}; ['uScene', 'uGlow', 'uUi', 'uLight', 'uBloom'].forEach((k, i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); const f = k === 'uLight' || k === 'uBloom' ? gl.LINEAR : gl.NEAREST; for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v); this.tex[k] = i; gl.uniform1i(this.u[k], i); });
    this.gl = gl;
  },
  resize() {
    const dpr = window.devicePixelRatio || 1, cw = Math.max(200, innerWidth), ch = Math.max(200, innerHeight), dw = Math.round(cw * dpr), dh = Math.round(ch * dpr);
    const tw = cw < 560 ? 236 : 400, S = Math.max(1, Math.round(Math.min(dw / tw, dh / 250)));
    this.S = Math.max(1, Math.min(S, Math.floor(dw / 226) || 1, Math.floor(dh / 200) || 1)); this.W = Math.ceil(dw / this.S); this.H = Math.ceil(dh / this.S); this.dpr = dpr;
    this.cv.width = this.W * this.S; this.cv.height = this.H * this.S; this.cv.style.width = this.cv.width / dpr + 'px'; this.cv.style.height = this.cv.height / dpr + 'px';
    for (const c of [this.scene, this.glow, this.ui]) { c.width = this.W; c.height = this.H; c.g.imageSmoothingEnabled = false; }
    this.b1.width = Math.ceil(this.W / 4); this.b1.height = Math.ceil(this.H / 4); this.b2.width = Math.ceil(this.W / 12); this.b2.height = Math.ceil(this.H / 12);
    this.M = 10; this.gw = Math.ceil(this.W / 8) + this.M * 2 + 1; this.gh = Math.ceil(this.H / 8) + this.M * 2 + 1; const n = this.gw * this.gh;
    this.lr = new Float32Array(n); this.lg = new Float32Array(n); this.lb = new Float32Array(n); this.lv = new Float32Array(n); this.tr = new Float32Array(n); this.tv = new Float32Array(n); this.trd = new Float32Array(n); this.tvd = new Float32Array(n); this.lbuf = new Uint8Array(n * 4);
    this.portrait = this.H > this.W * 1.15;
  },
  /* spread light through open air quickly and through stone slowly */
  computeLight(world, camX, camY, lamp, lights, sky, amb) {
    const { gw, gh, lr, lg, lb, lv, tr, tv, trd, tvd, M } = this, DA = Math.pow(.925, 1.41), DS = Math.pow(.74, 1.41), VA = Math.pow(.994, 1.41), VS = Math.pow(.86, 1.41), ox = Math.floor(camX / 8) - M, oy = Math.floor(camY / 8) - M, n = gw * gh;
    this.ox = ox; this.oy = oy; lr.fill(0); lg.fill(0); lb.fill(0); lv.fill(0);
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      const tx = (ox + x) >> 1, ty = (oy + y) >> 1, i = y * gw + x, so = world.solid(tx, ty); tr[i] = so ? .74 : .925; tv[i] = so ? .86 : .994; trd[i] = so ? DS : DA; tvd[i] = so ? VS : VA;
      if (ty < 0 && !so) { lr[i] = sky[0]; lg[i] = sky[1]; lb[i] = sky[2]; }
    }
    const put = (wx, wy, r, g, b, v) => { const x = Math.floor(wx / 8) - ox, y = Math.floor(wy / 8) - oy; if (x < 0 || y < 0 || x >= gw || y >= gh) return; const i = y * gw + x; if (r > lr[i]) lr[i] = r; if (g > lg[i]) lg[i] = g; if (b > lb[i]) lb[i] = b; if (v > lv[i]) lv[i] = v; };
    for (const q of lights) put(q[0], q[1], q[2], q[3], q[4], 0);
    if (lamp) for (const [a, b] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]]) put(lamp[0] + a, lamp[1] + b, 0, 0, 0, 1);
    const relax = (i, j, k) => { const t = k ? trd[i] : tr[i], v = k ? tvd[i] : tv[i]; let q; if ((q = lr[j] * t) > lr[i]) lr[i] = q; if ((q = lg[j] * t) > lg[i]) lg[i] = q; if ((q = lb[j] * t) > lb[i]) lb[i] = q; if ((q = lv[j] * v) > lv[i]) lv[i] = q; };
    for (let it = 0; it < 2; it++) {
      for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const i = y * gw + x; if (x) relax(i, i - 1, 0); if (y) { relax(i, i - gw, 0); if (x) relax(i, i - gw - 1, 1); if (x < gw - 1) relax(i, i - gw + 1, 1); } }
      for (let y = gh - 1; y >= 0; y--) for (let x = gw - 1; x >= 0; x--) { const i = y * gw + x; if (x < gw - 1) relax(i, i + 1, 0); if (y < gh - 1) { relax(i, i + gw, 0); if (x < gw - 1) relax(i, i + gw + 1, 1); if (x) relax(i, i + gw - 1, 1); } }
    }
    /* places already explored keep a faint glow; the unknown stays black */
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const tx = (ox + x) >> 1, ty = (oy + y) >> 1, i = y * gw + x; if (tx < 1 || tx > WW - 2 || ty < 1 || ty >= DEPTH - 1) continue; const ex = ((ox + x) & 1) * 2 - 1, ey = ((oy + y) & 1) * 2 - 1, w = amb[3] ? 1 : (world.bit(world.seen, tx, ty) * 2 + world.bit(world.seen, tx + ex, ty) + world.bit(world.seen, tx, ty + ey)) / 4; if (!w) continue; if (lr[i] < amb[0] * w) lr[i] = amb[0] * w; if (lg[i] < amb[1] * w) lg[i] = amb[1] * w; if (lb[i] < amb[2] * w) lb[i] = amb[2] * w; }
    const o = this.lbuf; for (let i = 0; i < n; i++) { o[i * 4] = Math.min(255, lr[i] * 160); o[i * 4 + 1] = Math.min(255, lg[i] * 160); o[i * 4 + 2] = Math.min(255, lb[i] * 160); o[i * 4 + 3] = lv[i] * 255; }
  },
  lightAt(wx, wy) { const x = Math.floor(wx / 8) - this.ox, y = Math.floor(wy / 8) - this.oy; if (x < 0 || y < 0 || x >= this.gw || y >= this.gh) return 0; const i = y * this.gw + x; return Math.max(this.lr[i], this.lg[i], this.lb[i]); },
  present(o) {
    const { W, H, S } = this; if (this.lost) return;
    this.b1.g.clearRect(0, 0, this.b1.width, this.b1.height); this.b1.g.imageSmoothingEnabled = true; this.b1.g.drawImage(this.glow, 0, 0, this.b1.width, this.b1.height);
    this.b2.g.clearRect(0, 0, this.b2.width, this.b2.height); this.b2.g.imageSmoothingEnabled = true; this.b2.g.drawImage(this.b1, 0, 0, this.b2.width, this.b2.height);
    if (!this.gl) return this.present2d(o);
    const gl = this.gl, u = this.u, T0 = gl.TEXTURE0; gl.viewport(0, 0, W * S, H * S);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const up = (k, c) => { gl.activeTexture(T0 + this.tex[k]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };
    up('uScene', this.scene); up('uGlow', this.glow); up('uUi', this.ui); up('uBloom', this.b2);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.activeTexture(T0 + this.tex.uLight); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.gw, this.gh, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.lbuf);
    gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uScale, S); gl.uniform2f(u.uGrid, this.gw * 8, this.gh * 8); gl.uniform2f(u.uGridOff, o.camX - this.ox * 8, o.camY - this.oy * 8);
    gl.uniform2f(u.uLamp, o.lampX, o.lampY); gl.uniform1f(u.uRad, Math.max(1, o.rad)); gl.uniform1f(u.uTime, o.time); gl.uniform1f(u.uDim, o.dim); gl.uniform1f(u.uFever, o.fever); gl.uniform1f(u.uFlash, o.flash); gl.uniform3fv(u.uFlashCol, o.flashCol); gl.uniform1f(u.uHurt, o.hurt); gl.uniform1f(u.uFade, o.fade);
    gl.uniform3fv(u.uAmb, o.amb); gl.uniform3fv(u.uLampCol, o.lampCol); gl.drawArrays(gl.TRIANGLES, 0, 3);
  },
  /* plain-canvas path for browsers without WebGL */
  present2d(o) {
    const { W, H, S } = this, g = this.scene.g, lc = this.lc || (this.lc = makeCanvas(1, 1)); lc.width = this.gw; lc.height = this.gh; const id = lc.g.createImageData(this.gw, this.gh);
    for (let y = 0, i = 0; y < this.gh; y++) for (let x = 0; x < this.gw; x++, i++) { const px = (this.ox + x) * 8 + 4 - o.camX, py = (this.oy + y) * 8 + 4 - o.camY, d = Math.hypot(px - o.lampX, py - o.lampY) / o.rad, f = Math.max(0, 1 - d) * this.lv[i]; id.data[i * 4] = 255 * Math.min(1, o.amb[0] + this.lr[i] + o.lampCol[0] * f); id.data[i * 4 + 1] = 255 * Math.min(1, o.amb[1] + this.lg[i] + o.lampCol[1] * f); id.data[i * 4 + 2] = 255 * Math.min(1, o.amb[2] + this.lb[i] + o.lampCol[2] * f); id.data[i * 4 + 3] = 255; }
    lc.g.putImageData(id, 0, 0); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.drawImage(lc, this.ox * 8 - o.camX, this.oy * 8 - o.camY, this.gw * 8, this.gh * 8);
    g.globalCompositeOperation = 'lighter'; g.drawImage(this.glow, 0, 0); g.globalAlpha = .7; g.drawImage(this.b2, 0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false;
    if (o.flash > 0) { g.fillStyle = `rgba(255,240,200,${o.flash})`; g.fillRect(0, 0, W, H); } if (o.hurt > 0) { g.fillStyle = `rgba(190,30,26,${o.hurt * .35})`; g.fillRect(0, 0, W, H); } if (o.fade > 0) { g.fillStyle = `rgba(13,9,23,${o.fade})`; g.fillRect(0, 0, W, H); }
    this.c2.imageSmoothingEnabled = false; this.c2.drawImage(this.scene, 0, 0, W * S, H * S); this.c2.drawImage(this.ui, 0, 0, W * S, H * S);
  },
};
