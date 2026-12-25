'use strict';
/* Hand-set pixel lettering with a complete Turkish alphabet.
   Every glyph is written as rows; the baseline sits under row 7 and
   descenders hang into rows 8–9. Accents are stacked on in code. */

const GLYPHS = {
  A: '.##. #..# #..# #### #..# #..# #..#', B: '###. #..# #..# ###. #..# #..# ###.', C: '.### #... #... #... #... #... .###',
  D: '###. #..# #..# #..# #..# #..# ###.', E: '#### #... #... ###. #... #... ####', F: '#### #... #... ###. #... #... #...',
  G: '.### #... #... #.## #..# #..# .###', H: '#..# #..# #..# #### #..# #..# #..#', I: '### .#. .#. .#. .#. .#. ###',
  J: '..## ...# ...# ...# ...# #..# .##.', K: '#..# #..# #.#. ##.. #.#. #..# #..#', L: '#... #... #... #... #... #... ####',
  M: '#...# ##.## #.#.# #.#.# #...# #...# #...#', N: '#...# ##..# #.#.# #.#.# #..## #...# #...#', O: '.##. #..# #..# #..# #..# #..# .##.',
  P: '###. #..# #..# ###. #... #... #...', Q: '.##. #..# #..# #..# #..# #.## .###', R: '###. #..# #..# ###. #.#. #..# #..#',
  S: '.### #... #... .##. ...# ...# ###.', T: '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..', U: '#..# #..# #..# #..# #..# #..# .##.',
  V: '#...# #...# #...# .#.#. .#.#. ..#.. ..#..', W: '#...# #...# #...# #.#.# #.#.# ##.## #...#', X: '#...# #...# .#.#. ..#.. .#.#. #...# #...#',
  Y: '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..', Z: '#### ...# ..#. .##. .#.. #... ####',
  a: '.... .... .##. ...# .### #..# .###', b: '#... #... ###. #..# #..# #..# ###.', c: '... ... .## #.. #.. #.. .##',
  d: '...# ...# .### #..# #..# #..# .###', e: '.... .... .##. #..# #### #... .###', f: '..# .#. ### .#. .#. .#. .#.',
  g: '.... .... .### #..# #..# #..# .### ...# .##.', h: '#... #... ###. #..# #..# #..# #..#', 'ı': '. . # # # # #',
  j: '.. .# .. .# .# .# .# .# #.', k: '#... #... #..# #.#. ##.. #.#. #..#', l: '#. #. #. #. #. #. .#',
  m: '..... ..... ##.#. #.#.# #.#.# #.#.# #.#.#', n: '.... .... ###. #..# #..# #..# #..#', o: '.... .... .##. #..# #..# #..# .##.',
  p: '.... .... ###. #..# #..# #..# ###. #... #...', q: '.... .... .### #..# #..# #..# .### ...# ...#', r: '... ... #.# ##. #.. #.. #..',
  s: '.... .... .### #... .##. ...# ###.', t: '.#. .#. ### .#. .#. .#. ..#', u: '.... .... #..# #..# #..# #..# .###',
  v: '..... ..... #...# #...# .#.#. .#.#. ..#..', w: '..... ..... #...# #.#.# #.#.# #.#.# .#.#.', x: '.... .... #..# #..# .##. #..# #..#',
  y: '.... .... #..# #..# #..# #..# .### ...# .##.', z: '.... .... #### ...# .##. #... ####',
  0: '.##. #..# #.## ##.# #..# #..# .##.', 1: '.#. ##. .#. .#. .#. .#. ###', 2: '.##. #..# ...# ..#. .#.. #... ####',
  3: '###. ...# ...# .##. ...# ...# ###.', 4: '#..# #..# #..# #### ...# ...# ...#', 5: '#### #... ###. ...# ...# #..# .##.',
  6: '.##. #... #... ###. #..# #..# .##.', 7: '#### ...# ...# ..#. ..#. .#.. .#..', 8: '.##. #..# #..# .##. #..# #..# .##.',
  9: '.##. #..# #..# .### ...# ...# .##.',
  '.': '. . . . . . #', ',': '.. .. .. .. .. .. .# #.', '!': '# # # # # . #', '?': '###. ...# ...# .##. .#.. .... .#..',
  "'": '# # . . . . .', '’': '.# #. .. .. .. .. ..', '“': '.#.# #.#. .... .... .... .... ....', '”': '#.#. .#.# .... .... .... .... ....', '"': '#.# #.# ... ... ... ... ...',
  ':': '. . # . . # .', ';': '.. .. .# .. .. .# #.', '-': '... ... ... ### ... ... ...', '–': '.... .... .... #### .... .... ....', '—': '..... ..... ..... ##### ..... ..... .....',
  '+': '... ... .#. ### .#. ... ...', '%': '##..# ##.#. ...#. ..#.. .#... .#.## #..##', '/': '...# ...# ..#. ..#. .#.. .#.. #...',
  '(': '.# #. #. #. #. #. .#', ')': '#. .# .# .# .# .# #.', '×': '... ... #.# .#. #.# ... ...', '·': '. . . # . . .', '=': '... ... ### ... ### ... ...',
  '&': '.##.. #..#. #..#. .##.. #..## #..#. .##.#', '<': '..# .#. #.. #.. #.. .#. ..#', '>': '#.. .#. ..# ..# ..# .#. #..', '…': '..... ..... ..... ..... ..... ..... #.#.#',
  '←': '..... ..#.. .#... ##### .#... ..#.. .....', '→': '..... ..#.. ...#. ##### ...#. ..#.. .....', '↑': '..... ..#.. .###. #.#.# ..#.. ..#.. .....', '↓': '..... ..#.. ..#.. #.#.# .###. ..#.. .....',
  '▲': '..... ..... ..#.. .###. ##### ..... .....', '▼': '..... ..... ##### .###. ..#.. ..... .....', '✓': '..... ..... ....# ...#. #.#.. .#... .....', '•': '... ... .#. ### .#. ... ...',
  '★': '..... ..#.. .###. ##### .###. .#.#. .....',
};
const FONT = {};           // char -> {w, rows:Set, top}
(function buildFont() {
  const add = (ch, rows, top = 0) => { FONT[ch] = { w: rows[0].length, rows, top }; };
  for (const ch in GLYPHS) add(ch, GLYPHS[ch].split(' '));
  const base = c => GLYPHS[c].split(' ');
  const over = (ch, from, marks) => add(ch, [...marks, ...base(from)], -marks.length);
  const under = (ch, from, tail) => { const b = base(from); while (b.length > 7) b.pop(); add(ch, [...b, ...tail]); };
  const dots4 = ['#..#', '....'];
  over('Ö', 'O', dots4); over('Ü', 'U', dots4); over('İ', 'I', ['.#.', '...']); over('Ğ', 'G', ['#..#', '.##.', '....']);
  over('Â', 'A', ['.##.', '#..#', '....']); over('Î', 'I', ['.#.', '#.#', '...']);
  under('Ş', 'S', ['.#..', '##..']); under('Ç', 'C', ['..#.', '.##.']); under('ş', 's', ['..#.', '.##.']); under('ç', 'c', ['.#.', '##.']);
  const low = (ch, from, marks) => { const b = base(from); marks.forEach((m, i) => { b[i] = m; }); add(ch, b); };
  low('ö', 'o', ['#..#', '....']); low('ü', 'u', ['#..#', '....']); low('i', 'ı', ['#', '.']);
  { const g = base('g'); add('ğ', ['#..#', '.##.', '....', ...g.slice(2)], -1); }
  { const a = base('a'); add('â', ['.##.', '#..#', '....', ...a.slice(2)], -1); add('î', ['.#.', '#.#', '...', ...base('ı').slice(2).map(r => '.' + r + '.')], -1); add('û', ['.##.', '#..#', '....', ...base('u').slice(2)], -1); }
  add(' ', ['...', '...']);
})();

const LINE_H = 12;
const glyphCache = new Map();
function glyphCanvas(ch, color, big) {
  const key = ch + color + (big ? 'B' : 's');
  let c = glyphCache.get(key); if (c) return c;
  const f = FONT[ch] || FONT['?'], p = new Pix(f.w, f.rows.length);
  f.rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') p.set(x, y, 0xffffff); });
  let q = p;
  if (big) { /* enlarge with EPX smoothing so diagonals stay on the same pixel grid */
    const pad = new Pix(p.w, p.h); pad.blit(p, 0, 0); q = pad.scale2x();
  }
  c = q.canvas(); c.g.globalCompositeOperation = 'source-atop';
  if (Array.isArray(big)) { /* vertical dye gradient in hard steps */
    const n = big.length; for (let y = 0; y < c.height; y++) { const yy = y + f.top * 2; c.g.fillStyle = css(big[clamp(Math.floor(yy / 14 * n), 0, n - 1)]); c.g.fillRect(0, y, c.width, 1); }
  } else { c.g.fillStyle = color; c.g.fillRect(0, 0, c.width, c.height); }
  glyphCache.set(key, c); if (glyphCache.size > 4000) glyphCache.clear();
  return c;
}
function textW(s, big) { let w = 0; for (const ch of String(s)) w += ((FONT[ch] || FONT['?']).w + 1) * (big ? 2 : 1); return Math.max(0, w - (big ? 2 : 1)); }

/* opts: color, align 'l|c|r', shadow colour|null, big gradient array|true, outline */
function text(g, s, x, y, o = {}) {
  s = String(s); const color = o.color || '#f7efd9', big = o.big, k = big ? 2 : 1, w = textW(s, big);
  x = Math.round(o.align === 'c' ? x - w / 2 : o.align === 'r' ? x - w : x); y = Math.round(y);
  const pass = (dx, dy, col, b) => { let cx = x + dx; for (const ch of s) { const f = FONT[ch] || FONT['?']; if (ch !== ' ') g.drawImage(glyphCanvas(ch, col, b), cx, y + dy + f.top * k); cx += (f.w + 1) * k; } };
  if (o.outline) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [0, 2]]) pass(dx, dy, o.outline, big ? true : false);
  else if (o.shadow !== null) pass(0, k, o.shadow || 'rgba(18,13,28,.75)', big ? true : false);
  pass(0, 0, big && Array.isArray(big) ? '#g' + big.join() : color, big);
  return w;
}
function wrap(s, width, big) {
  const out = [];
  for (const para of String(s).split('\n')) {
    let line = '';
    for (const word of para.split(' ')) { const t = line ? line + ' ' + word : word; if (textW(t, big) > width && line) { out.push(line); line = word; } else line = t; }
    out.push(line);
  }
  return out;
}
function textBlock(g, s, x, y, width, o = {}) { const L = wrap(s, width, o.big), lh = o.lh || (o.big ? 20 : LINE_H - 1); L.forEach((l, i) => text(g, l, o.align === 'c' ? x + width / 2 : x, y + i * lh, o)); return L.length * lh; }
