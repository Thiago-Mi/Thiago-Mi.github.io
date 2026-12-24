// Cenários em pixel art. Só usam P(x, y, largura, altura, cor), então rodam no jogo e no gerador do README.
const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const bands = (P, W, y0, y1, cs) => { const n = cs.length, h = (y1 - y0) / n; cs.forEach((c, i) => { const y = Math.round(y0 + i * h); P(0, y, W, Math.ceil(h) + 1, c); if (i) for (let x = 0; x < W; x += 2) { P(x, y - 1, 1, 1, c); P(x + 1, y - 3, 1, 1, i % 2 ? c : cs[i - 1]); } }); };
const tri = (P, cx, y, w, h, c, d) => { for (let i = 0; i < h; i++) { const k = Math.round(w * (i + 1) / h / 2); P(cx - k, y + i, k * 2, 1, c); if (d) P(cx + Math.round(k * .3), y + i, k - Math.round(k * .3), 1, d); } };
const hill = (P, W, base, f, c, top) => { for (let x = 0; x < W; x++) { const y = Math.round(f(x)); P(x, y, 1, base - y, c); if (top) P(x, y, 1, 2, top); } };
export function cloud(P, x, y, s, c, d) { P(x, y + 6 * s, 34 * s, 5 * s, c); P(x + 5 * s, y + 2 * s, 14 * s, 6 * s, c); P(x + 14 * s, y, 12 * s, 8 * s, c); P(x + 2 * s, y + 10 * s, 30 * s, s, d); }

function castle(P, x, g, n) {
  const w = n ? '#4B4F82' : '#E8E3F0', d = n ? '#34376A' : '#B9B2CF', r = n ? '#7A2F63' : '#D8304A', rd = n ? '#542049' : '#9E1F42', win = n ? '#FFD84A' : '#4A4672';
  const tower = (tx, tw, th, roof) => { P(tx, g - th, tw, th, w); P(tx + tw * .62, g - th, tw * .38, th, d); for (let i = 0; i < tw; i += 4) P(tx + i - 1, g - th - 3, 3, 3, w); if (roof) { tri(P, tx + tw / 2, g - th - 3 - roof, tw + 6, roof, r, rd); P(tx + tw / 2, g - th - roof - 11, 1, 9, '#17142E'); P(tx + tw / 2 + 1, g - th - roof - 11, 7, 4, '#F2B82E'); } P(tx + tw / 2 - 1, g - th + 8, 3, 6, win); if (th > 50) P(tx + tw / 2 - 1, g - th + 24, 3, 6, win); };
  tower(x + 34, 20, 84, 22); P(x + 8, g - 40, 74, 40, w); P(x + 8, g - 40, 74, 2, d); for (let i = 0; i < 74; i += 6) P(x + 8 + i, g - 44, 4, 4, w);
  tower(x, 16, 58, 16); tower(x + 74, 16, 58, 16); tower(x + 22, 12, 50); tower(x + 56, 12, 50);
  P(x + 37, g - 20, 14, 20, '#5E3226'); P(x + 39, g - 23, 10, 3, '#5E3226'); P(x + 43, g - 22, 1, 22, '#2F1A16');
}
function torch(P, x, y, L) { P(x - 1, y, 3, 9, '#5E3226'); P(x - 2, y - 1, 5, 2, '#F2B82E'); L.push([x, y - 2]); }
const arch = (P, x, y, w, h, c) => { for (let i = 0; i < w / 2; i++) { const t = Math.round(h * .45 * (1 - Math.sqrt(1 - ((w / 2 - i) / (w / 2)) ** 2) * .9 - .1)); P(x + i, y + t + 0, 1, h - t, c); P(x + w - 1 - i, y + t, 1, h - t, c); } };

export const SCENES = {
  field(P, W, H, G, n) {
    bands(P, W, 0, G - 14, n ? ['#0E1034', '#171A4C', '#262A6B', '#3D3A86', '#6A4C93'] : ['#4AA7EC', '#6DBDF3', '#94D2F7', '#BDE5F8', '#E4F5F2']);
    const r = rng(7); if (n) { for (let i = 0; i < W / 5; i++) P(r() * W, r() * G * .6, 1, 1, i % 4 ? '#A9B4FF' : '#fff'); }
    const sx = W * .56, sy = G * .22; for (const [q, c] of n ? [[11, '#F4F1D6']] : [[15, '#FFF3B8'], [11, '#FFFDEB']]) for (let y = -q; y <= q; y++) { const k = Math.round(Math.sqrt(q * q - y * y)); P(sx - k, sy + y, k * 2, 1, c); } if (n) { P(sx - 4, sy - 5, 4, 3, '#D8D2B0'); P(sx + 3, sy + 2, 3, 3, '#D8D2B0'); }
    hill(P, W, G, x => G - 44 - 16 * Math.abs(((x + 30) % 92) / 46 - 1) - 5 * Math.sin(x * .3), n ? '#2B2C66' : '#8FB9DD', n ? '#3A3C80' : '#C5E0F2');
    hill(P, W, G, x => G - 24 - 11 * Math.sin(x * .022 + 1.2) - 4 * Math.sin(x * .07), n ? '#1F3B5C' : '#6CC17A', n ? '#2E5674' : '#9BE08F');
    castle(P, Math.round(W * .66), G - 20, n);
    hill(P, W, H, x => G - 9 - 7 * Math.sin(x * .017 + 4) - 2 * Math.sin(x * .09), n ? '#18304A' : '#43A65A', n ? '#24506A' : '#7FD873');
    for (let i = 0; i < W / 26; i++) { const x = r() * W, y = G - 6 + r() * 4; if (x > W * .6 && x < W * .95) continue; P(x, y - 3, 3, 8, n ? '#241A2E' : '#6B4030'); for (let k = 0; k < 3; k++) tri(P, Math.round(x) + 1, Math.round(y - 20 + k * 6), 10 + k * 4, 8, n ? '#12283C' : '#25704A', n ? '#0D1E30' : '#1B5A42'); }
    P(0, G, W, H - G, n ? '#1D3A40' : '#5CBF5F'); P(0, G, W, 2, n ? '#33646A' : '#A6E872'); P(0, G + 14, W, 12, n ? '#4A3F58' : '#E3C58C'); P(0, G + 14, W, 1, n ? '#6A5C78' : '#F7E3B5'); P(0, G + 25, W, 1, n ? '#2F2740' : '#B08F5B');
    for (let i = 0; i < W / 3; i++) { const x = r() * W, y = G + 3 + r() * (H - G); if (y > G + 12 && y < G + 27) P(x, y, 2, 1, n ? '#3A3048' : '#C9A76C'); else { P(x, y, 1, 3, n ? '#142C30' : '#3A9A50'); if (i % 7 === 0) P(x, y - 1, 2, 2, ['#fff', '#FFD84A', '#FF7F9A'][i % 3]); } }
    return [];
  },
  hall(P, W, H, G) {
    const L = []; bands(P, W, 0, G, ['#241F4D', '#2E2860', '#393273', '#443B84']);
    const cs = ['#FF5D73', '#FFD84A', '#4FC3F7', '#66D17A', '#B388FF', '#FF9F5A'], r = rng(11);
    for (let x = 18; x < W; x += 74) { const h = Math.min(86, G - 34), y = G - h - 26; arch(P, x - 3, y - 3, 46, h + 6, '#17142E'); arch(P, x, y, 40, h, '#17142E');
      for (let v = 0; v < h - 12; v += 11) for (let u = 0; u < 36; u += 9) { const off = r() > .78 ? 2 : 0; P(x + 3 + u + off, y + 12 + v + off, 8, 10, cs[Math.floor(r() * 6)]); P(x + 3 + u + off, y + 12 + v + off, 8, 2, 'rgba(255,255,255,.4)'); }
      P(x + 52, 0, 12, G, '#6B64A0'); P(x + 52, 0, 4, G, '#8F88C4'); P(x + 61, 0, 3, G, '#4A4479'); P(x + 49, G - 8, 18, 8, '#8F88C4'); P(x + 49, 12, 18, 5, '#8F88C4'); torch(P, x + 58, G - 58, L); }
    P(0, G, W, H - G, '#5A5390'); for (let v = 0, k = 0; G + v < H; k++) { const h = 5 + k * 2; for (let x = (k % 2) * 14; x < W; x += 28) P(x, G + v, 14, h, '#736BAE'); v += h; } P(0, G, W, 1, '#A79FE0'); return L;
  },
  dungeon(P, W, H, G) {
    const L = [], r = rng(5); P(0, 0, W, G, '#262B40'); for (let y = 0, k = 0; y < G; y += 9, k++) for (let x = -(k % 2) * 9; x < W; x += 18) { const c = r(); P(x, y, 17, 8, c > .8 ? '#3D4562' : c > .3 ? '#343B55' : '#2E344C'); P(x, y, 17, 1, '#4A5374'); }
    const gear = (cx, cy, q, c, d) => { for (let a = 0; a < 8; a++) P(cx + Math.cos(a * Math.PI / 4) * q - 3, cy + Math.sin(a * Math.PI / 4) * q - 3, 7, 7, c); for (let y = -q; y <= q; y++) { const k = Math.round(Math.sqrt(q * q - y * y)); P(cx - k, cy + y, 2 * k, 1, c); } for (let y = -q / 2; y <= q / 2; y++) { const k = Math.round(Math.sqrt(q * q / 4 - y * y)); P(cx - k, cy + y, 2 * k, 1, d); } };
    gear(W * .3, G * .3, 20, '#565F80', '#262B40'); gear(W * .3 + 33, G * .3 + 17, 12, '#6D769A', '#2E344C'); gear(W * .88, G * .24, 15, '#565F80', '#262B40');
    for (const x of [W * .12, W * .55, W * .72]) for (let y = 0; y < G * .5; y += 6) { P(x, y, 3, 5, '#7E88AC'); P(x + 1, y + 1, 1, 3, '#262B40'); }
    for (let x = 34; x < W; x += 96) torch(P, x, G - 50, L);
    P(0, G, W, H - G, '#3F4460'); P(0, G, W, 2, '#6D769A'); for (let i = 0; i < W / 4; i++) P(r() * W, G + 4 + r() * (H - G), 4 + r() * 10, 1, r() > .5 ? '#525978' : '#2E344C'); for (let i = 0; i < 9; i++) P(r() * W, G - 1, 8 + r() * 14, 2, '#4C8F5A'); return L;
  },
  library(P, W, H, G) {
    const L = [], r = rng(23), cs = ['#C7243E', '#2F56D9', '#2F8F5B', '#F2B82E', '#7C4DD6', '#D98032', '#E7DCC0']; P(0, 0, W, G, '#2B1A33');
    for (let x = 0; x < W; x += 58) { P(x, 0, 6, G, '#6B3F2C'); P(x, 0, 2, G, '#93603E'); for (let y = 8; y < G - 4; y += 24) { P(x + 6, y + 18, 52, 4, '#83502F'); P(x + 6, y + 18, 52, 1, '#B27A48'); let u = x + 7; while (u < x + 55) { const w = 3 + Math.floor(r() * 4), h = 11 + Math.floor(r() * 6); if (r() > .1) { const c = cs[Math.floor(r() * 7)]; P(u, y + 18 - h, w, h, c); P(u, y + 18 - h, 1, h, 'rgba(255,255,255,.35)'); P(u, y + 21 - h, w, 1, 'rgba(0,0,0,.35)'); } u += w + (r() > .85 ? 4 : 0); } } }
    const cx = W * .5, cy = G * .38, q = Math.min(34, G * .3); for (let y = -q - 4; y <= q + 4; y++) { const k = Math.round(Math.sqrt((q + 4) ** 2 - y * y)); P(cx - k, cy + y, 2 * k, 1, '#17142E'); } for (let y = -q; y <= q; y++) { const k = Math.round(Math.sqrt(q * q - y * y)); P(cx - k, cy + y, 2 * k, 1, y < 0 ? '#1C2466' : '#2B3585'); }
    for (let y = -10; y <= 10; y++) { const k = Math.round(Math.sqrt(100 - y * y)); P(cx + 8 - k, cy - 6 + y, 2 * k, 1, '#FFF6CF'); } for (let i = 0; i < 16; i++) { const a = r() * 6.3, d = r() * (q - 4); P(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1, 1, '#fff'); } P(cx - 1, cy - q, 2, q * 2, '#17142E'); P(cx - q, cy - 1, q * 2, 2, '#17142E'); P(0, 0, cx - q - 5, G, 'rgba(24,10,40,.42)'); P(cx + q + 5, 0, W, G, 'rgba(24,10,40,.42)');
    for (const x of [W * .2, W * .8]) { P(x - 2, G - 30, 4, 30, '#B27A48'); torch(P, Math.round(x), G - 36, L); }
    P(0, G, W, H - G, '#7A4A2E'); for (let y = G; y < H; y += 7) { P(0, y, W, 1, '#A66C40'); for (let i = 0; i < W / 40; i++) P(r() * W, y, 1, 7, '#55301F'); } P(W * .1, G + 8, W * .8, 14, '#8E2347'); P(W * .1, G + 8, W * .8, 1, '#F2B82E'); P(W * .1, G + 21, W * .8, 1, '#F2B82E'); return L;
  },
  crypt(P, W, H, G) {
    const L = [], r = rng(31); bands(P, W, 0, G, ['#1A0B22', '#2A0F2F', '#40143A', '#5E1B40']);
    const cx = W * .5, cy = G * .4, q = Math.min(40, G * .34); for (const [k0, c] of [[q + 5, '#7E2444'], [q, '#E2455A'], [q - 7, '#F5715F']]) for (let y = -k0; y <= k0; y++) { const k = Math.round(Math.sqrt(k0 * k0 - y * y)); P(cx - k, cy + y, 2 * k, 1, c); } P(cx - 14, cy - 10, 8, 5, '#D8384F'); P(cx + 6, cy + 6, 10, 5, '#D8384F');
    for (let x = (W * .5 % 84) - 84 - 0; x < W; x += 84) { P(x + 34, 0, 16, G, '#24112E'); P(x + 34, 0, 4, G, '#4B2452'); P(x + 30, G - 10, 24, 10, '#3A1B42'); P(x + 30, 10, 24, 6, '#3A1B42'); for (let i = 0; i < 14; i++) { P(x + 20 + i, 0, 1, 14 - i, '#24112E'); P(x + 50 + i, 0, 1, 14 - i, '#24112E'); } }
    for (let x = 6; x < W; x += 84) { P(x, G - 20, 14, 20, '#5A4A6B'); P(x + 2, G - 23, 10, 3, '#5A4A6B'); P(x + 6, G - 17, 2, 9, '#2A1B38'); P(x + 3, G - 14, 8, 2, '#2A1B38'); for (const k of [22, 29]) { P(x + k, G - 8 - (k % 5), 3, 8 + (k % 5), '#F3E7CC'); L.push([x + k + 1, G - 9 - (k % 5)]); } }
    P(0, G, W, H - G, '#301637'); P(0, G, W, 2, '#7E2F5E'); for (let i = 0; i < W / 3; i++) P(r() * W, G + 4 + r() * (H - G), 5 + r() * 12, 1, r() > .5 ? '#472050' : '#200E28'); return L;
  }
};

// O anel de tempo: encolhe até o alvo (p de 0 a 1). hot = dentro da janela, best = momento perfeito
export function ringArt(P, x, y, p, hot, best, R = 17) {
  const r = R + 46 * Math.max(0, 1 - p), loop = (q, k, s) => { const n = Math.ceil(q * 2.6); for (let i = 0; i < n; i++) { const a = i / n * 6.2832; P(x + Math.cos(a) * q - s / 2, y + Math.sin(a) * q - s / 2, s, s, k); } };
  loop(R, '#17142E', 5); loop(R, hot ? '#FFD84A' : '#fff', 3); loop(r, '#17142E', 4); loop(r, best ? '#fff' : hot ? '#FFD84A' : '#FF4A5E', 2);
}
