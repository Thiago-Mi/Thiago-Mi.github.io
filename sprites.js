// Pixel art por código: formas simples viram pixels, com luz no alto à esquerda, sombra embaixo e contorno.
// Sem DOM: o jogo desenha em canvas e tools/build_readme.py transforma o mesmo desenho em SVG.
const INK = '#17142E';
const R = {                                             // [luz, base, sombra]
  steel: ['#F4F7FF', '#B9C4DC', '#76819F'], iron: ['#8E99B8', '#5C6688', '#3A4163'], red: ['#FF7F70', '#D8304A', '#8F1B3F'],
  gold: ['#FFEB94', '#F2B82E', '#B56E1C'], blue: ['#79A8FF', '#2F56D9', '#1F2F8F'], green: ['#A6E872', '#4CAF50', '#25704A'],
  purple: ['#C79BFF', '#7C4DD6', '#452A8C'], stone: ['#CFCBDC', '#918DA8', '#5D5976'], bone: ['#FFFDEE', '#EADFC2', '#A89A86'],
  wood: ['#DDA262', '#9A5B34', '#5E3226'], teal: ['#A9F8E9', '#35BFB0', '#1B7280'], dark: ['#544F82', '#2F2B57', '#1C1939'],
  ghost: ['#F4FBFF', '#C3DAF2', '#7D97C9'], pink: ['#FFC4D6', '#F0739A', '#A83A6B']
};
const FLAT = { W: '#FFFFFF', K: INK, G: '#5CF08B', Y: '#FFD84A', X: '#FF4A5E', C: '#7DF3FF' };

export function raster(w, h, shapes) {
  const id = new Int16Array(w * h).fill(-1);
  const put = (x, y, i) => { if (x >= 0 && y >= 0 && x < w && y < h) id[y * w + x] = i; };
  shapes.forEach(([k, ...a], i) => {
    if (k === 'r') { const [x, y, W, H] = a.map(Math.round); for (let v = y; v < y + H; v++) for (let u = x; u < x + W; u++) put(u, v, i); }
    if (k === 'e') { const [cx, cy, rx, ry] = a; for (let v = Math.floor(cy - ry); v <= cy + ry; v++) for (let u = Math.floor(cx - rx); u <= cx + rx; u++) if (((u + .5 - cx) / rx) ** 2 + ((v + .5 - cy) / ry) ** 2 <= 1) put(u, v, i); }
    if (k === 'p') { const q = a[0]; for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) { let c = false; for (let m = 0, n = q.length - 2; m < q.length; n = m, m += 2) if ((q[m + 1] > v + .5) !== (q[n + 1] > v + .5) && u + .5 < (q[n] - q[m]) * (v + .5 - q[m + 1]) / (q[n + 1] - q[m + 1]) + q[m]) c = !c; if (c) put(u, v, i); } }
    if (k === 'l') { const [x1, y1, x2, y2, t] = a, L = Math.hypot(x2 - x1, y2 - y1) || 1; for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) { const s = Math.max(0, Math.min(1, ((u + .5 - x1) * (x2 - x1) + (v + .5 - y1) * (y2 - y1)) / L / L)); if (Math.hypot(u + .5 - x1 - s * (x2 - x1), v + .5 - y1 - s * (y2 - y1)) <= t / 2) put(u, v, i); } }
  });
  const at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? -1 : id[y * w + x], out = Array(w * h).fill(null);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = at(x, y);
    if (i < 0) { if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => at(x + a, y + b) >= 0)) out[y * w + x] = INK; continue; }
    const c = shapes[i].at(-1);
    out[y * w + x] = FLAT[c] || R[c][at(x - 1, y - 1) !== i ? 0 : at(x + 1, y + 1) !== i || at(x + 2, y + 2) !== i ? 2 : 1];
  }
  return { w, h, px: out };
}

const arm = (weapon, at) => ({
    sword: [['l', ...at(3), ...at(23), 4, 'steel'], ['l', ...at(3, -5), ...at(3, 5), 3, 'gold'], ['l', ...at(-3), ...at(2), 2.6, 'wood']],
    hammer: [['l', ...at(-5), ...at(18), 3, 'wood'], ['l', ...at(19, -7), ...at(19, 7), 10, 'stone'], ['l', ...at(19, -2), ...at(19, 2), 10, 'gold']],
    lance: [['l', ...at(-14), ...at(22), 2.6, 'wood'], ['p', [...at(20, -4), ...at(32), ...at(20, 4)], 'steel'], ['l', ...at(19, -4), ...at(19, 4), 2.4, 'red']],
    staff: [['l', ...at(-10), ...at(18), 3, 'wood'], ['e', ...at(21), 5.5, 5.5, 'purple'], ['e', ...at(22, -1), 1.6, 1.6, 'W']]
})[weapon];
export const weaponIcon = k => { const q = Math.SQRT1_2, x0 = k === 'lance' ? 12 : 8, at = (d, s = 0) => [x0 + d * q + s * q, 32 - x0 - d * q + s * q]; return raster(36, 36, arm(k, (d, s) => at(d, s).map(v => v + (k === 'lance' ? 0 : 1)))); };

/* ---------- cavaleiro (olha para a direita, pés em y=52) ---------- */
export function knight({ hand = [23, 36], ang = -100, weapon = 'sword', shield = [45, 37], bob = 0, step = 0 } = {}) {
  const a = ang * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), [hx, hy0] = hand, hy = hy0 + bob, b = bob;
  const at = (d, s = 0) => [hx + dx * d - dy * s, hy + dy * d + dx * s];
  const W = arm(weapon, at);
  const [sx, sy0] = shield, sy = sy0 + b;
  return raster(80, 56, [
    ['p', [26, 25 + b, 33, 26 + b, 28, 49, 14, 49 + step, 19, 36 + b], 'red'],
    ['r', 27 + step, 42, 6, 9, 'iron'], ['r', 35 - step, 42, 6, 9, 'iron'],
    ['r', 26 + step, 49, 9, 4, 'steel'], ['r', 34 - step, 49, 9, 4, 'steel'],
    ['e', 34, 36 + b, 9.5, 9, 'steel'], ['p', [29, 30 + b, 40, 30 + b, 41, 45 + b, 28, 45 + b], 'blue'], ['r', 27, 39 + b, 15, 3, 'gold'],
    ['p', [33, 12 + b, 24, 5 + b, 13, 8 + b, 12, 18 + b, 20, 14 + b, 30, 17 + b], 'red'],
    ['e', 35, 21 + b, 9.5, 9, 'steel'], ['r', 36, 18 + b, 9, 4, 'K'], ['r', 39, 19 + b, 2, 2, 'C'], ['r', 43, 19 + b, 2, 2, 'C'], ['r', 32, 11 + b, 4, 8, 'gold'],
    ['l', 37, 25 + b, 43, 25 + b, 1, 'iron'],
    ...W, ['l', 27, 31 + b, hx, hy, 6, 'steel'], ['e', hx, hy, 3.4, 3.4, 'iron'],
    ['p', [sx - 8, sy - 9, sx + 8, sy - 9, sx + 8, sy + 3, sx, sy + 13, sx - 8, sy + 3], 'gold'],
    ['p', [sx - 6, sy - 7, sx + 6, sy - 7, sx + 6, sy + 2, sx, sy + 10, sx - 6, sy + 2], 'blue'],
    ['r', sx - 1, sy - 6, 3, 13, 'W'], ['r', sx - 5, sy - 3, 11, 3, 'W']
  ]);
}
export const POSES = {
  idle: { bob: 0 }, idle2: { bob: 1 },
  run: { hand: [22, 38], ang: -150, step: 3 },
  wind: { hand: [22, 28], ang: -150, shield: [40, 38] },
  hit: { hand: [48, 34], ang: 12, shield: [30, 40], step: -2 },
  cast: { hand: [44, 26], ang: -70, shield: [30, 40] },
  block: { hand: [22, 40], ang: 140, shield: [50, 32], bob: 1 },
  hurt: { hand: [20, 42], ang: 120, shield: [38, 42], bob: 3 }
};

/* ---------- chefes (olham para a esquerda) ---------- */
const head = (x, y, c, s = 1) => [
  ['p', [x + 6 * s, y - 6 * s, x + 15 * s, y - 13 * s, x + 11 * s, y - 2 * s], 'gold'],
  ['e', x, y, 11 * s, 7.5 * s, c], ['p', [x - 5 * s, y - 5 * s, x - 18 * s, y - 1 * s, x - 18 * s, y + 3 * s, x - 3 * s, y + 5 * s], c],
  ['p', [x - 16 * s, y + 4 * s, x - 1, y + 5 * s, x - 1, y + 9 * s, x - 12 * s, y + 9 * s], c],
  ['p', [x - 16 * s, y + 3 * s, x - 13 * s, y + 7 * s, x - 11 * s, y + 3 * s], 'W'], ['p', [x - 9 * s, y + 3 * s, x - 7 * s, y + 7 * s, x - 5 * s, y + 3 * s], 'W'],
  ['e', x - 3 * s, y - 2 * s, 3.2 * s, 3 * s, 'Y'], ['r', x - 5 * s, y - 3 * s, 2, 4, 'K']
];
export const BOSS = {
  hydra: (f = 0) => raster(104, 92, [
    ['p', [70, 76, 102, 62, 99, 76, 80, 90], 'green'],
    ['l', 74, 66, 82, 42 + f, 11, 'purple'], ['l', 82, 42 + f, 76, 22 + f, 9, 'purple'], ...head(74, 18 + f, 'purple', .9),
    ['e', 64, 74, 25, 17, 'green'], ['e', 54, 78, 14, 12, 'bone'], ['l', 42, 75, 66, 75, 1, 'gold'], ['l', 43, 81, 65, 81, 1, 'gold'],
    ['l', 62, 64, 58, 42 - f, 12, 'green'], ['l', 58, 42 - f, 50, 32 - f, 10, 'green'], ...head(46, 28 - f, 'green', 1.05),
    ['l', 50, 70, 36, 62 + f, 11, 'teal'], ['l', 36, 62 + f, 30, 58 + f, 9, 'teal'], ...head(26, 57 + f, 'teal', 1),
    ['r', 46, 84, 14, 7, 'green'], ['r', 72, 84, 14, 7, 'green'], ['r', 45, 88, 4, 3, 'bone'], ['r', 71, 88, 4, 3, 'bone']
  ]),
  golem: (f = 0) => raster(104, 92, [
    ['r', 72, 28 + f, 18, 32, 'stone'], ['r', 68, 54 + f, 28, 22, 'stone'],
    ['r', 34, 64, 16, 26, 'stone'], ['r', 56, 64, 16, 26, 'stone'], ['r', 31, 82, 20, 9, 'iron'], ['r', 55, 82, 20, 9, 'iron'],
    ['r', 28, 22 + f, 50, 46, 'stone'], ['r', 34, 34 + f, 38, 9, 'dark'], ['r', 34, 45 + f, 38, 9, 'dark'], ['r', 34, 56 + f, 38, 9, 'dark'],
    ...[0, 1, 2].flatMap(i => [['r', 37, 37 + i * 11 + f, 3, 3, ['X', 'Y', 'X'][i]], ['r', 42, 37 + i * 11 + f, 3, 3, ['Y', 'G', 'X'][i]], ['r', 50, 38 + i * 11 + f, 18, 1, 'stone'], ['r', 50, 40 + i * 11 + f, 18, 1, 'stone']]),
    ['r', 36, 4 + f, 32, 22, 'stone'], ['r', 40, 12 + f, 22, 6, 'K'], ['r', 42, 13 + f, 5, 4, 'X'], ['r', 53, 13 + f, 5, 4, 'X'], ['p', [36, 4 + f, 52, 4 + f, 48, 9 + f, 42, 7 + f, 36, 12 + f], 'green'],
    ['r', 14, 26 + f, 18, 32, 'stone'], ['p', [14, 26 + f, 32, 26 + f, 28, 33 + f, 20, 30 + f, 14, 36 + f], 'green'], ['r', 5, 52 + f, 30, 24, 'stone'], ['l', 12, 56 + f, 17, 64 + f, 1.4, 'K'], ['l', 17, 64 + f, 14, 70 + f, 1.4, 'K'], ['r', 24, 60 + f, 1, 12, 'K'], ['r', 30, 60 + f, 1, 12, 'K']
  ]),
  oracle: (f = 0) => raster(104, 92, [
    ['p', [56, 30, 84, 48, 94, 90 - f, 82, 84, 74, 91 - f, 64, 84, 54, 91, 44, 84, 34, 90, 30, 62, 36, 42], 'purple'], ['p', [54, 44, 66, 44, 72, 86, 60, 82, 48, 87], 'dark'],
    ['p', [44, 28, 78, 28, 72, 10, 86, 2, 62, 3], 'purple'], ['e', 58, 34, 21, 15, 'purple'], ['e', 54, 37, 14, 11, 'K'],
    ['e', 52, 37, 7.5, 5.5, 'W'], ['e', 50, 37, 4, 5, 'gold'], ['r', 49, 34, 2, 6, 'K'], ['p', [41, 24, 78, 24, 80, 29, 39, 29], 'gold'],
    ['p', [66, 13, 68, 17, 72, 17, 69, 20, 70, 24, 66, 21, 62, 24, 63, 20, 60, 17, 64, 17], 'Y'],
    ['l', 70, 54, 48, 66 + f, 11, 'purple'], ['l', 44, 50, 30, 66 + f, 10, 'purple'], ['e', 28, 57 + f, 15, 15, 'teal'], ['e', 23, 51 + f, 4, 3.4, 'W'], ['l', 24, 63 + f, 34, 55 + f, 1.4, 'W'],
    ['e', 43, 66 + f, 5, 4, 'bone'], ['l', 40, 64 + f, 36, 60 + f, 2.4, 'bone'], ['l', 40, 67 + f, 35, 66 + f, 2.4, 'bone'], ['e', 20, 71 + f, 5, 3.6, 'bone']
  ]),
  specter: (f = 0) => raster(112, 96, [
    ['p', [40, 34, 86, 34, 108, 62, 104, 94 - f, 92, 86, 82, 95 - f, 70, 86, 58, 95, 46, 86, 36, 94, 26, 84, 20, 92, 24, 56], 'dark'],
    ['l', 86, 44, 100, 58 + f, 9, 'dark'], ['l', 40, 46, 20, 58 + f, 10, 'dark'],
    ['p', [44, 40, 82, 40, 78, 76, 63, 84, 48, 76], 'ghost'], ['l', 48, 49, 57, 47, 3, 'bone'], ['l', 48, 57, 55, 56, 3, 'bone'], ['l', 70, 47, 78, 49, 3, 'bone'], ['l', 72, 56, 78, 57, 3, 'bone'],
    ['e', 58, 57, 8.5, 8.5, 'red'], ['e', 69, 57, 8.5, 8.5, 'red'], ['p', [50, 60, 77, 60, 63, 78], 'red'],
    ['l', 46, 63, 56, 63, 2, 'G'], ['l', 56, 63, 60, 50 - f, 2, 'G'], ['l', 60, 50 - f, 65, 72 + f, 2, 'G'], ['l', 65, 72 + f, 68, 63, 2, 'G'], ['l', 68, 63, 80, 63, 2, 'G'],
    ['e', 60, 24, 17, 14, 'bone'], ['r', 49, 32, 20, 9, 'bone'], ['e', 52, 25, 5, 5, 'K'], ['e', 66, 25, 5, 5, 'K'], ['r', 50, 24, 3, 3, 'X'], ['r', 64, 24, 3, 3, 'X'], ['p', [58, 29, 56, 34, 61, 34], 'K'], ['r', 53, 36, 1, 5, 'K'], ['r', 57, 36, 1, 5, 'K'], ['r', 61, 36, 1, 5, 'K'], ['r', 65, 36, 1, 5, 'K'],
    ['p', [42, 16, 40, 0, 50, 8, 60, -2, 70, 8, 81, 0, 78, 16], 'gold'], ['r', 58, 9, 4, 4, 'X'], ['r', 47, 10, 3, 3, 'C'], ['r', 71, 10, 3, 3, 'C'],
    ['e', 17, 60 + f, 6, 5, 'bone'], ['l', 14, 62 + f, 6, 68 + f, 2.6, 'bone'], ['l', 17, 63 + f, 11, 73 + f, 2.6, 'bone'], ['l', 20, 63 + f, 18, 74 + f, 2.6, 'bone']
  ])
};

/* ---------- itens: os sistemas do portfólio ---------- */
export const ITEM = {
  transparencia: () => raster(32, 32, [['p', [4, 4, 28, 4, 28, 17, 16, 30, 4, 17], 'gold'], ['p', [7, 7, 25, 7, 25, 16, 16, 26, 7, 16], 'teal'], ['e', 16, 14, 7, 4.4, 'W'], ['e', 16, 14, 2.8, 3, 'blue'], ['r', 9, 8, 6, 1, 'W']]),
  escuta: () => raster(32, 32, [['p', [2, 25, 4, 29, 16, 25, 24, 16, 30, 13, 22, 2, 18, 12, 11, 20], 'gold'], ['e', 26, 8, 4, 7, 'dark'], ['l', 8, 22, 11, 27, 3, 'red'], ['l', 15, 16, 21, 21, 3, 'red']]),
  erp: () => raster(32, 32, [['r', 3, 13, 26, 16, 'wood'], ['p', [3, 13, 5, 6, 10, 3, 22, 3, 27, 6, 29, 13], 'wood'], ['r', 3, 13, 26, 3, 'gold'], ['r', 6, 4, 3, 25, 'gold'], ['r', 23, 4, 3, 25, 'gold'], ['r', 13, 12, 6, 8, 'gold'], ['r', 15, 15, 2, 3, 'K']]),
  ia: () => raster(32, 32, [['r', 5, 3, 22, 26, 'purple'], ['r', 8, 25, 19, 3, 'bone'], ['r', 5, 3, 4, 26, 'dark'], ['p', [18, 6, 20, 12, 26, 13, 21, 16, 22, 22, 18, 18, 13, 22, 14, 16, 10, 13, 16, 12], 'gold'], ['r', 17, 14, 2, 2, 'W']]),
  dashboards: () => raster(32, 32, [['l', 6, 26, 14, 18, 7, 'wood'], ['l', 14, 18, 21, 11, 9, 'gold'], ['l', 20, 12, 26, 6, 11, 'wood'], ['l', 23, 3, 29, 9, 4, 'gold'], ['l', 12, 15, 17, 20, 2, 'red']]),
  ecg: () => raster(32, 32, [['e', 10.5, 11, 8, 8, 'red'], ['e', 21.5, 11, 8, 8, 'red'], ['p', [3, 14, 29, 14, 16, 30], 'red'], ['r', 6, 7, 3, 3, 'W'], ['l', 3, 16, 11, 16, 1.8, 'W'], ['l', 11, 16, 14, 8, 1.8, 'W'], ['l', 14, 8, 18, 22, 1.8, 'W'], ['l', 18, 22, 20, 16, 1.8, 'W'], ['l', 20, 16, 28, 16, 1.8, 'W']])
};

export function toCanvas(s, scale = 1) {
  const n = document.createElement('canvas'); n.width = s.w * scale; n.height = s.h * scale;
  const c = n.getContext('2d'); s.px.forEach((k, i) => { if (k) { c.fillStyle = k; c.fillRect(i % s.w * scale, (i / s.w | 0) * scale, scale, scale); } });
  return n;
}
