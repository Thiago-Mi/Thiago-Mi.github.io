// Geometria do mapa, sem DOM: usada pelo site e pelo gerador do README.
import { LINES, TECHS, PROJECTS } from './data.js';
// largo: altura de cada linha em cada projeto; null = a linha não chega ali
const X = [196, 368, 540, 712, 884, 1056, 1232];
const Y = [[126, 86, 126, 86, 44, 44, 126], [178, 138, 178, 138, 178, 178, 178], [230, 190, 230, 190, 230, 230, 230], [null, null, null, 372, 372, 334, 282], [null, null, 282, 242, 282, 282, null]];
const START = [14, 14, 14, 746, 402], END = [1232, 1232, 1232, 1384, 1124];
const slot = g => g < 1 ? 128 + g * 88 : g > 6 ? 1306 + (g - 7) * 78 : X[g - 1] + 74;       // onde cai a estação de cada trecho
export function wide() {
  const paths = Y.map((ys, l) => {
    const pts = [], first = ys.findIndex(y => y !== null); let y = ys[first]; pts.push([START[l], y]);
    for (let i = first + 1; i < X.length && ys[i] !== null; i++) if (ys[i] !== y) { const x = X[i] - 22; pts.push([x - Math.abs(ys[i] - y), y], [x, ys[i]]); y = ys[i]; }
    pts.push([END[l], y]); return pts;
  });
  const at = (l, x) => { const p = paths[l]; for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const [a, b] = [p[i - 1], p[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return p.at(-1)[1]; };
  return { w: 1410, y0: 26, h: 380, paths,
    techs: TECHS.map(k => { const x = slot(k.gap), y = at(k.line, x), under = k.line === 3; return { x, y, tx: x - (k.gap === 3 ? 6 : 0), ty: y + (under ? 27 : -15), a: 'middle' }; }),
    hubs: PROJECTS.map((p, i) => { const ys = p.lines.map(l => Y[l][i]); return { x: X[i], y1: Math.min(...ys), y2: Math.max(...ys), tx: X[i] - (['escuta', 'ia', 'ecg'].includes(p.id) ? 16 : 0), ty: Math.min(...ys) - 37, a: ['escuta', 'ia', 'ecg'].includes(p.id) ? 'start' : 'middle' }; }) };
}
// estreito: cada parada é uma linha da régua
export function tall(w) {
  const lane = l => 14 + [0, 1, 2, 4, 3][l] * 25, step = 40, rows = [], tx = 142;
  for (let g = -1; g < 9; g++) { TECHS.forEach((k, i) => k.gap === g && rows.push(['t', i])); if (PROJECTS[g]) rows.push(['p', g]); }
  const y = (k, i) => 24 + rows.findIndex(r => r[0] === k && r[1] === i) * step;
  const paths = LINES.map((_, l) => { const ys = [...TECHS.flatMap((k, i) => k.line === l ? [y('t', i)] : []), ...PROJECTS.flatMap((p, i) => p.lines.includes(l) ? [y('p', i)] : [])]; return [[lane(l), Math.min(...ys)], [lane(l), Math.max(...ys)]]; });
  return { w, h: rows.length * step + 8, paths,
    techs: TECHS.map((k, i) => ({ x: lane(k.line), y: y('t', i), tx, ty: y('t', i) + 5, a: 'start' })),
    hubs: PROJECTS.map((p, i) => { const xs = p.lines.map(lane); return { flat: [Math.min(...xs), Math.max(...xs)], y: y('p', i), tx, ty: y('p', i) + 6, a: 'start' }; }) };
}
