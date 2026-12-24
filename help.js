// Tutorial em quatro quadros animados, com os mesmos desenhos do jogo.
import { SCENES, ringArt } from './scenes.js';
import { knight, POSES, BOSS, ITEM, weaponIcon, toCanvas } from './sprites.js';
import { $ } from './i18n.js';

const W = 168, H = 92, G = 72, LOOP = 2100, HIT = 1300, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const memo = {}, art = (k, f) => memo[k] ??= toCanvas(f());
const hero = (pose, weapon = 'sword') => art(pose + weapon, () => knight({ ...POSES[pose], weapon }));
const spark = (P, x, y, q) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, d = 10 + q * 26; P(x + Math.cos(a) * d, y + Math.sin(a) * d, 3, 3, i % 2 ? '#FFD84A' : '#fff'); } };
const gem = (P, x, y, on) => { for (let i = -7; i <= 7; i++) { const k = 8 - Math.abs(i); P(x - k, y + i, k * 2, 1, '#17142E'); if (k > 2) P(x - k + 2, y + i, k * 2 - 4, 1, on ? i < 0 ? '#C9FAFF' : '#7DF3FF' : '#3A4163'); } };
const DRAW = [
  (c, P, t) => {                                             // escolher o golpe
    const k = Math.floor(t / 900) % 4, names = ['sword', 'hammer', 'lance', 'staff'];
    names.forEach((n, i) => { const x = 6 + i * 40; P(x, 4, 36, 36, i === k ? '#FFD84A' : '#6C78D6'); P(x + 2, 6, 32, 32, i === k ? '#39449F' : '#1D2160'); c.drawImage(art('w' + n, () => weaponIcon(n)), x, 4); });
    c.drawImage(hero(t % 900 > 450 ? 'hit' : 'wind', names[k]), 44, G + 12 - 53);
  },
  (c, P, t) => {                                             // atacar no tempo
    const u = t % LOOP, ok = u > HIT, near = Math.min(1, u / 400);
    c.drawImage(art('hydra', () => BOSS.hydra()), 72 + (ok && u < HIT + 160 ? 5 : 0), G + 12 - 92);
    c.drawImage(hero(ok ? 'hit' : 'wind'), -16 + near * 14, G + 12 - 53);
    ok ? spark(P, 104, 40, (u - HIT) / 800) : ringArt(P, 104, 40, u / HIT, HIT - u < 170, HIT - u < 75, 14);
  },
  (c, P, t) => {                                             // defender no tempo
    const u = t % LOOP, ok = u > HIT;
    c.drawImage(art('golem', () => BOSS.golem()), (ok && u < HIT + 260 ? 56 : 76), G + 12 - 92);
    c.drawImage(hero(ok ? 'block' : 'idle'), -10, G + 12 - 53);
    ok ? spark(P, 38, 50, (u - HIT) / 800) : ringArt(P, 26, 50, u / HIT, HIT - u < 170, HIT - u < 75, 14);
  },
  (c, P, t) => {                                             // foco e itens
    const u = Math.floor(t / 700) % 6, n = [4, 3, 2, 1, 3, 4][u];
    for (let i = 0; i < 4; i++) gem(P, 54 + i * 20, 20, i < n);
    ['escuta', 'transparencia', 'erp', 'ia'].forEach((k, i) => c.drawImage(art('i' + k, ITEM[k]), 12 + i * 38, 42 + Math.round(Math.sin(t / 260 + i) * 2)));
  }
];
let live = false;
export function showHelp(v) {
  live = v; $('#help').hidden = !v; if (!v) return;
  const cs = [...document.querySelectorAll('#help canvas')], scenes = ['field', 'hall', 'dungeon', 'library'];
  const bg = scenes.map(n => { const b = document.createElement('canvas'); b.width = W; b.height = H; const x = b.getContext('2d'); SCENES[n]((a, d, w, h, k) => { x.fillStyle = k; x.fillRect(Math.round(a), Math.round(d), Math.round(w), Math.round(h)); }, W, H, G); x.fillStyle = 'rgba(23,20,46,.35)'; x.fillRect(0, 0, W, H); return b; });
  const t0 = performance.now(), loop = now => {
    if (!live) return;
    cs.forEach((n, i) => { n.width = W; n.height = H; const c = n.getContext('2d'); c.drawImage(bg[i], 0, 0); DRAW[i](c, (x, y, w, h, k) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, calm ? HIT - 60 : now - t0); });
    if (!calm) requestAnimationFrame(loop);
  };
  loop(t0);
}
