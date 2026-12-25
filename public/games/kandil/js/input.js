'use strict';
/* Keyboard, pointer, touch stick and gamepad, folded into one state. */
const IN = { x: 0, y: 0, held: {}, press: {}, touch: false, mx: -1, my: -1, click: false, down: false, any: false, stick: null, btn: {}, wheel: 0, hold: {} };
const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'jump', KeyZ: 'jump', KeyK: 'jump', KeyX: 'flare', KeyJ: 'flare', KeyF: 'flare', KeyC: 'keg', KeyL: 'keg', KeyG: 'keg', ShiftLeft: 'charge', ShiftRight: 'charge', KeyV: 'charge', KeyR: 'rope', KeyE: 'use', Enter: 'ok', NumpadEnter: 'ok', Escape: 'back', KeyP: 'back', KeyM: 'map', KeyQ: 'prev', Tab: 'next' };
const IDIR = ['left', 'right', 'up', 'down'];
function initInput(cv) {
  const kd = {}, src = {}; IN._kd = kd;
  addEventListener('keydown', e => { const k = KEYMAP[e.code]; if (e.metaKey || e.ctrlKey) return; if (k) e.preventDefault(); if (e.repeat) { if (k && IDIR.includes(k)) IN.press['r' + k] = true; return; } IN.any = true; IN.touch = false; AUDIO.unlock(); if (k) { kd[k] = true; IN.press[k] = true; } });
  addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) kd[k] = false; });
  addEventListener('blur', () => { for (const k in kd) kd[k] = false; IN.stick = null; IN.btn = {}; if (typeof G !== 'undefined' && G.state === 'play' && G.run && !G.cut) G.pause(); });
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * GFX.W, (e.clientY - r.top) / r.height * GFX.H]; };
  const pts = {};
  cv.addEventListener('pointerdown', e => { e.preventDefault(); AUDIO.unlock(); window.focus(); IN.any = true; IN.touch = e.pointerType === 'touch'; const [x, y] = pos(e); IN.mx = x; IN.my = y; IN.click = true; IN.down = true; try { cv.setPointerCapture(e.pointerId); } catch (q) {}
    if (IN.touch && G.state === 'play') { const b = UI.touchHit(x, y); if (b) { pts[e.pointerId] = { b }; IN.btn[b] = true; IN.press[b] = true; if (navigator.vibrate) try { navigator.vibrate(8); } catch (q) {} } else if (x < GFX.W * .55) { pts[e.pointerId] = { stick: 1 }; IN.stick = { ox: x, oy: y, x, y }; } } });
  cv.addEventListener('pointermove', e => { const [x, y] = pos(e); if (e.pointerType !== 'touch') { IN.mx = x; IN.my = y; } const p = pts[e.pointerId]; if (p && p.stick && IN.stick) { IN.stick.x = x; IN.stick.y = y; const dx = x - IN.stick.ox, dy = y - IN.stick.oy, d = Math.hypot(dx, dy); if (d > 26) { IN.stick.ox = x - dx / d * 26; IN.stick.oy = y - dy / d * 26; } } });
  const up = e => { const p = pts[e.pointerId]; if (p) { if (p.stick) IN.stick = null; if (p.b) IN.btn[p.b] = false; delete pts[e.pointerId]; } IN.down = false; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('wheel', e => { IN.wheel += sign(e.deltaY); }, { passive: true });
}
const PADMAP = { 0: 'jump', 2: 'flare', 3: 'keg', 1: 'charge', 4: 'rope', 5: 'charge', 6: 'rope', 7: 'flare', 9: 'back', 8: 'use', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
let padPrev = {};
function pollInput() {
  const h = {}; for (const k in IN._kd) if (IN._kd[k]) h[k] = true; for (const k in IN.btn) if (IN.btn[k]) h[k] = true;
  if (IN.stick) { const dx = IN.stick.x - IN.stick.ox, dy = IN.stick.y - IN.stick.oy, d = Math.hypot(dx, dy); if (d > 7) { const a = Math.atan2(dy, dx); if (Math.abs(Math.cos(a)) > .5) h[dx < 0 ? 'left' : 'right'] = true; if (Math.abs(Math.sin(a)) > .62) h[dy < 0 ? 'up' : 'down'] = true; if (Math.abs(Math.sin(a)) > .8) { delete h.left; delete h.right; } } }
  try { const pads = navigator.getGamepads ? navigator.getGamepads() : []; for (const p of pads) if (p && p.connected) { const now = {}; for (const b in PADMAP) if (p.buttons[b] && p.buttons[b].pressed) now[PADMAP[b]] = true; if (p.axes[0] < -.45) now.left = true; if (p.axes[0] > .45) now.right = true; if (p.axes[1] < -.5) now.up = true; if (p.axes[1] > .5) now.down = true; for (const k in now) { h[k] = true; if (!padPrev[k]) { IN.press[k] = true; IN.any = true; if (k === 'jump') IN.press.ok = true; if (k === 'charge' && G.state !== 'play') IN.press.back = true; } } padPrev = now; break; } } catch (e) {}
  if (IN.stick) for (const k of IDIR) if (h[k] && !IN.held[k]) IN.press[k] = true;
  IN.held = h; IN.x = (h.right ? 1 : 0) - (h.left ? 1 : 0); IN.y = (h.down ? 1 : 0) - (h.up ? 1 : 0);
}
function clearPresses() { IN.press = {}; IN.click = false; IN.any = false; IN.wheel = 0; }
