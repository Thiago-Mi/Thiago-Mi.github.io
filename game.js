import * as audio from './audio.js';
import * as B from './battle.js';
import { SCENES, cloud, ringArt } from './scenes.js';
import { showHelp } from './help.js';
import { knight, POSES, BOSS, ITEM, weaponIcon, toCanvas } from './sprites.js';
import { t, $ } from './i18n.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const L = a => t(a[0], a[1]);
// O que cada chefe guarda: um sistema real do portfólio
const PROJECT = {
  dashboards: [['Dashboards de gestão', 'Management dashboards'], ['Cada gestor abre o mesmo endereço e vê só o que é dele, atualizado.', 'Each manager opens the same address and sees only what is theirs, up to date.']],
  erp: [['ERP corporativo', 'Corporate ERP'], ['Contrato, financeiro, fiscal e comercial numa fonte única. Todo valor volta até o contrato.', 'Contracts, finance, tax and sales in a single source. Every figure traces back to its contract.']],
  ia: [['Plataforma de IA', 'AI Platform'], ['Responde sobre documentos próprios com a fonte à vista. Se a base não cobre, diz que não sabe.', 'Answers over private documents with the source in sight. If it isn’t covered, it says so.']],
  ecg: [['ECG sintético para diagnósticos raros', 'Synthetic ECG for rare diagnoses'], ['Meu trabalho de conclusão: gerar exames das doenças raras para o classificador parar de errar nelas.', 'My final thesis: generating exams of rare conditions so the classifier stops missing them.']]
};
const RELIC = { name: ['Relíquia do Pulso', 'Relic of the Pulse'], does: ['O reino volta a ter um ritmo só', 'The kingdom beats as one again'] };

const cv = $('#world'), c = cv.getContext('2d'), cmd = $('#cmd'), fxLayer = $('#fx');
let S = 4, W = 320, H = 200, G = 150, bg, flames = [], scene = 'field', mode = 'title', gen = 0, visible = true;
let now = 0, last = 0, jobs = [], tweens = [], ring = null, parts = [], shake = 0, wipe = 0, auto = false, speed = 1;
let paused = false, hero, boss, foe, phase = 0, ease = 1, seen = {};
const H0 = () => ({ pose: 'idle', weapon: 'sword', x: 0, y: 0, flash: 0, alpha: 1 });
let hv = H0(), bv = { x: 0, y: 0, flash: 0, alpha: 1, on: false };

/* ---------- relógio do jogo: para quando a cena sai da tela ---------- */
const wait = ms => new Promise(r => jobs.push([now + ms, r]));
const tween = (ms, f) => new Promise(r => tweens.push({ a: now, ms, f, r }));
const easeOut = p => 1 - (1 - p) ** 3;

/* ---------- desenho ---------- */
const cache = new Map();
const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
const white = (k, n) => memo('w' + k, () => { const o = document.createElement('canvas'); o.width = n.width; o.height = n.height; const x = o.getContext('2d'); x.drawImage(n, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); return o; });
const P = (x, y, w, h, k, ctx = c) => { ctx.fillStyle = k; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const night = () => document.documentElement.dataset.theme === 'night';

export function resize() {
  const r = cv.getBoundingClientRect(), fight = mode !== 'title';
  S = Math.max(2, Math.min(5, Math.floor(Math.min(r.width / 260, r.height / (fight ? 195 : 170)))));
  W = Math.ceil(r.width / S); H = Math.ceil(r.height / S); cv.width = W; cv.height = H;
  G = fight ? Math.round((r.height - cmd.offsetHeight) / S) - 26 : H - (r.width < 700 ? 40 : 44);
  bg = document.createElement('canvas'); bg.width = W; bg.height = H; const x = bg.getContext('2d');
  flames = SCENES[scene]((...a) => P(...a, x), W, H, G, night());
}
const heroAt = () => [Math.round((W < 260 ? -14 : mode === 'title' && $('#end').hidden ? W * .46 : W * .1) + hv.x), Math.round(G + 14 - 53 + hv.y)];
const bossSprite = () => memo(foe.id + Math.round(1 + Math.sin(now / 420)), () => toCanvas(BOSS[foe.id](Math.round(1 + Math.sin(now / 420)))));
const bossAt = n => [Math.round(W - n.width - (W < 260 ? 0 : W * .09) + bv.x), Math.round(G + 14 - n.height + bv.y - (['oracle', 'specter'].includes(foe.id) ? 7 + Math.sin(now / 600) * 3 : 0))];

function sprite(n, key, x, y, o) { if (o.alpha <= 0) return; c.globalAlpha = o.alpha; c.drawImage(o.flash > 0 && !calm ? white(key, n) : n, x, y); c.globalAlpha = 1; }
function draw() {
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (shake > 0 && !calm) c.translate(Math.round((Math.random() - .5) * shake), Math.round((Math.random() - .5) * shake));
  c.drawImage(bg, 0, 0);
  if (scene === 'field') for (let i = 0; i < 4; i++) { const w = W + 90, x = ((i * 113 + (calm ? 0 : now * (.004 + i * .0015))) % w) - 60; cloud((...a) => P(...a), x, 10 + i * 17 % 48, i % 2 ? 1 : 1.5, night() ? '#4A4A8C' : '#FFFFFF', night() ? '#34346E' : '#CFE6F5'); }
  flames.forEach(([x, y], i) => { const f = Math.round(Math.sin(now / 90 + i * 2) + Math.sin(now / 57 + i)); c.globalAlpha = .16; P(x - 9, y - 9 - f, 19, 17, '#FFB347'); c.globalAlpha = 1; P(x - 2, y - 3, 4, 4, '#FF7A3C'); P(x - 1, y - 5 - f, 3, 5 + f, '#FFD84A'); P(x, y - 2, 1, 2, '#fff'); });
  const [hx, hy] = heroAt(), idle = hv.pose === 'idle' && Math.sin(now / 330) > 0 ? 'idle2' : hv.pose, key = idle + hv.weapon;
  P(hx + 20, G + 13, 30, 2, 'rgba(10,8,30,.35)');
  if (mode !== 'title' && bv.on) { const n = bossSprite(), [x, y] = bossAt(n); c.globalAlpha = bv.alpha; P(x + 24, G + 13, n.width - 40, 2, 'rgba(10,8,30,.35)'); sprite(n, foe.id + Math.round(1 + Math.sin(now / 420)), x, y, bv); }
  sprite(memo(key, () => toCanvas(knight({ ...POSES[idle], weapon: hv.weapon }))), key, hx, hy, hv);
  if (hero?.ward) for (let a = 0; a < 28; a++) P(hx + 34 + Math.cos(a / 28 * 6.283 + now / 500) * 30, hy + 30 + Math.sin(a / 28 * 6.283 + now / 500) * 30, 2, 2, a % 3 ? '#7DF3FF' : '#fff');
  if (hero?.power) for (let a = 0; a < 5; a++) P(hx + 24 + a * 5, hy + 48 - (now / 14 + a * 17) % 46, 2, 3, '#FFD84A');
  for (const p of parts) P(p.x, p.y, p.s, p.s, p.c);
  if (ring) drawRing();
  if (wipe > 0) { c.setTransform(1, 0, 0, 1, 0, 0); const n = 14, w = Math.ceil(W / n); for (let i = 0; i < n; i++) { const h = Math.ceil(H * Math.min(1, wipe * 1.6 - (i % 4) * .15)); if (h > 0) P(i * w, i % 2 ? 0 : H - h, w, h, '#17142E'); } }
}
function drawRing() {
  const left = Math.abs(ring.end - now); ringArt(P, ring.x, ring.y, progress(), left <= 170, left <= 75);
}
function burst(x, y, n, cs, v = 1.6) { for (let i = 0; i < (calm ? n / 3 : n); i++) { const a = Math.random() * 6.3, k = Math.random() * v; parts.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k - .7, s: 1 + Math.floor(Math.random() * 3), c: cs[i % cs.length], l: 26 + Math.random() * 26 }); } }
function pop(x, y, text, kind = '') { const n = document.createElement('b'); n.textContent = text; n.className = kind; n.style.left = x * S + 'px'; n.style.top = y * S + 'px'; fxLayer.append(n); setTimeout(() => n.remove(), 1100); }

/* ---------- anel: apertar no momento certo ---------- */
function progress() {
  let e = now - ring.start; const f = ring.dur * .55;
  if (ring.feint && e > f) e = Math.max(f, e - 520);
  return e / ring.dur;
}
function timing(x, y, dur, feint) {
  return new Promise(done => { ring = { x, y, dur, feint, start: now, end: now + dur + (feint ? 520 : 0), done, armed: now + dur * .3 }; });
}
function settle(g) { const r = ring; ring = null; pop(r.x, r.y - 34, { perfect: t('Perfeito!', 'Perfect!'), good: t('Bom', 'Good'), miss: t('Fora do tempo', 'Off beat') }[g], g); r.done(g); }
function press() { if (!ring || auto || now < ring.armed) return !!ring; settle(B.grade(Math.abs(ring.end - now))); return true; }

/* ---------- painéis ---------- */
const say = s => { $('#talk').textContent = s; };
function panels() {
  $('#me-hp').style.setProperty('--v', hero.hp / B.HP); $('#me-num').textContent = hero.hp;
  $('#me-focus').replaceChildren(...Array.from({ length: B.FOCUS }, (_, i) => Object.assign(document.createElement('i'), { className: i < hero.focus ? 'on' : '' })));
  $('#me-focus').setAttribute('aria-label', t(`Foco: ${hero.focus} de ${B.FOCUS}`, `Focus: ${hero.focus} of ${B.FOCUS}`));
  $('#foe-name').textContent = L(foe.name); $('#foe-area').textContent = t(`Fase ${phase + 1} de 4: `, `Stage ${phase + 1} of 4: `) + L(foe.area);
  $('#foe-hp').style.setProperty('--v', boss.hp / foe.hp);
}
let pick, lastBtn = 0;
function menu(live) {
  const mv = $('#moves');
  mv.replaceChildren(...B.MOVES.map((m, i) => btn(L(m.name), seen[i] ? { weak: t('ele teme este golpe', 'it fears this move'), normal: t('faz pouco efeito', 'little effect') }[seen[i]] : L(m.tech), { move: i }, live && hero.focus > 0, 'move ' + (seen[i] || ''), hero.focus < 1 && live ? t('sem foco', 'no focus') : '')),
    btn(t('Defender', 'Defend'), t('+2 de foco, metade do dano', '+2 focus, half damage'), { guard: true }, live, 'util'),
    btn(t('Itens', 'Items'), hero.bag.length ? t(`${hero.bag.length} na mochila`, `${hero.bag.length} in the bag`) : t('mochila vazia', 'bag is empty'), { bag: true }, live && hero.bag.length > 0, 'util'));
  B.MOVES.forEach((m, i) => mv.children[i].append(toCanvas(weaponIcon(m.weapon))));
  if (live) focusBtn(lastBtn);
}
function bag() {
  $('#moves').replaceChildren(...hero.bag.map(id => { const b = btn(L(B.ITEMS[id].name), L(B.ITEMS[id].does), { item: id }, true, 'item'); b.prepend(memo('i' + id, () => toCanvas(ITEM[id](), 1))); return b; }), btn(t('Voltar', 'Back'), t('para os golpes', 'to your moves'), { back: true }, true, 'util'));
  focusBtn(0);
}
function btn(a, b, act, live, cls = '', why = '') {
  const n = document.createElement('button'), s = document.createElement('span'), m = document.createElement('small'); n.type = 'button'; n.className = cls || ''; n.disabled = !live;
  s.textContent = a; m.textContent = why || b; n.append(s, m); n.onclick = () => { const k = [...n.parentNode.children].indexOf(n); if (act.bag) { audio.fx('move'); return bag(); } if (act.back) { audio.fx('move'); return menu(true); } if (!act.item) lastBtn = k; pick?.(act); }; return n;
}
const focusBtn = i => { if (!visible) return; const b = [...$('#moves').children]; (b[i]?.disabled ? b.find(x => !x.disabled) : b[i] || b[0])?.focus({ preventScroll: true }); };
const choose = () => new Promise(r => { pick = a => { pick = null; r(a); }; menu(true); });

/* ---------- golpes ---------- */
const center = () => { const n = bossSprite(), [x, y] = bossAt(n); return [x + n.width * .46, y + n.height * .52]; };
async function heroMove(i) {
  const m = B.MOVES[i], near = ['sword', 'hammer', 'lance'].includes(m.weapon), [bx, by] = center(), go = near ? bx - 62 - heroAt()[0] : 14;
  menu(false); say(L(m.name) + '! ' + (hero.turns || auto ? '' : t('Aperte espaço, clique ou toque quando o anel fechar.', 'Press space, click or tap when the ring closes.'))); hv.weapon = m.weapon; hv.pose = near ? 'run' : 'cast'; audio.fx('pick');
  await tween(300, p => { hv.x = go * easeOut(p); hv.y = near ? -Math.sin(p * Math.PI) * 10 : 0; });
  hv.pose = near ? 'wind' : 'cast'; const g = await timing(bx, by, m.dur);
  audio.fx(m.sfx); hv.pose = near ? 'hit' : 'cast';
  if (m.weapon === 'sword') for (let k = 0; k < 22; k++) { const a = -1.9 + k * .13; parts.push({ x: bx - 6 + Math.cos(a) * 32, y: by + Math.sin(a) * 32, vx: Math.cos(a) * .3, vy: Math.sin(a) * .3, s: 3, c: k % 3 ? '#fff' : '#7DF3FF', l: 8 + k * .7 }); }
  if (m.weapon === 'hammer') { shake = 9; for (let k = -14; k <= 14; k++) parts.push({ x: bx + k * 3, y: G + 11, vx: k * .09, vy: -1.4 - Math.random() * 1.6, s: 3, c: ['#C9C6D6', '#8F8CA6', '#FFD84A'][Math.abs(k) % 3], l: 30 }); }
  if (m.weapon === 'lance') for (let k = 0; k < 16; k++) parts.push({ x: bx - 46 + k * 6, y: by + 2, vx: 1.4, vy: 0, s: k > 11 ? 4 : 2, c: k % 2 ? '#fff' : '#79A8FF', l: 10 + k * .6 });
  if (m.weapon === 'staff') { for (let q = 0; q < 6; q++) { for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + q; parts.push({ x: bx + Math.cos(a) * (44 - q * 7), y: by + Math.sin(a) * (44 - q * 7), vx: -Math.cos(a) * .8, vy: -Math.sin(a) * .8, s: 3, c: ['#C79BFF', '#7DF3FF', '#FFD84A'][k % 3], l: 16 }); } await wait(45); } shake = 6; }
  const r = B.strike(hero, boss, i, g); seen[i] = r.eff; bv.flash = 90; bv.x = 7; burst(bx, by, r.eff === 'weak' ? 34 : 14, r.eff === 'weak' ? ['#FFD84A', '#fff', '#FF7A3C'] : ['#fff', '#B9C4DC'], 2.6);
  pop(bx, by - 8, r.dmg, r.eff === 'weak' ? 'dmg big' : 'dmg'); if (r.eff === 'weak') { audio.fx('weak'); shake = Math.max(shake, 5); }
  panels(); say(r.eff === 'weak' ? t(`Em cheio! ${L(foe.name)} teme esse golpe.`, `Direct hit! ${L(foe.name)} fears that move.`) : t('Fez pouco efeito. Tente outra arma.', 'Little effect. Try another weapon.'));
  await tween(260, p => { bv.x = 7 * (1 - p); }); await wait(near ? 160 : 260);
  hv.pose = 'idle'; await tween(240, p => { hv.x = go * (1 - easeOut(p)); hv.y = near ? -Math.sin(p * Math.PI) * 8 : 0; }); hv.x = hv.y = 0; hv.weapon = 'sword';
}
async function bossMove() {
  say(L(foe.tell)); await wait(420);
  for (const h of B.order(foe)) {
    const [hx, hy] = heroAt(); tween(h.dur * .9, p => { bv.x = Math.sin(p * Math.PI / 2) * (W < 260 ? 5 : 14); });
    const g = await timing(hx + 34, hy + 30, h.dur, h.feint);
    hv.pose = g === 'miss' ? 'hurt' : 'block'; audio.fx(foe.sfx); bv.x = W < 260 ? -14 : -34;
    if (foe.id === 'oracle') for (let k = 0; k < 26; k++) parts.push({ x: hx + 60 + k * W * .016, y: hy + 28 + Math.sin(k) * 2, vx: -2.4, vy: 0, s: 4, c: ['#7DF3FF', '#C79BFF', '#fff'][k % 3], l: 13 });
    if (foe.id === 'specter') for (let k = 0; k < 30; k++) parts.push({ x: hx + 44 + k * 4, y: hy + 28 - (k % 10 === 5 ? 16 : k % 10 === 6 ? -9 : 0), vx: -1, vy: 0, s: 3, c: '#5CF08B', l: 15 });
    if (foe.id === 'golem') shake = 12;
    const d = B.suffer(hero, h.dmg, g, ease); audio.fx(hero.ward ? 'guard' : g === 'perfect' ? 'parry' : g === 'good' ? 'block' : 'hurt');
    if (g === 'miss' && !hero.ward) { hv.flash = 90; hv.x = -8; shake = Math.max(shake, 5); } else burst(hx + 50, hy + 28, 14, ['#FFD84A', '#fff'], 2);
    pop(hx + 34, hy + 6, d ? d : t('Bloqueou!', 'Blocked!'), d ? 'dmg hurt' : 'perfect'); panels();
    await tween(240, p => { bv.x = (W < 260 ? -14 : -34) * (1 - p); hv.x = hv.x * (1 - p); }); hv.x = 0; hv.pose = 'idle';
    if (hero.hp <= 0) break; await wait(130);
  }
  hero.ward = hero.guard = false;
}

/* ---------- roteiro ---------- */
async function curtain(name, fn) { await tween(230, p => { wipe = p; }); scene = name; fn?.(); resize(); audio.play(name); await tween(230, p => { wipe = 1 - p; }); wipe = 0; }
async function fight(i) {
  phase = i; foe = B.BOSSES[i]; boss = { hp: foe.hp, weak: foe.weak }; seen = {}; lastBtn = 0; parts = [];
  await curtain(foe.scene, () => { mode = 'fight'; $('#hero').hidden = $('#loot').hidden = true; $('#battle').hidden = false; bv = { x: 80, y: 0, flash: 0, alpha: 1, on: true }; hv = H0(); panels(); menu(false); say(''); });
  tween(420, p => { bv.x = 80 * (1 - easeOut(p)); }); await wait(250);
  for (let turn = 0; ; turn++) {
    say(turn ? t('Sua vez. Qual golpe?', 'Your turn. Which move?') : L(foe.say));
    for (;;) {
      const a = await choose();
      if (a.item) { B.useItem(hero, a.item); audio.fx('item'); if (a.item === 'escuta') B.MOVES.forEach((_, k) => { if (k === foe.weak) seen[k] = 'weak'; }); lastBtn = a.item === 'escuta' ? foe.weak : lastBtn; const [x, y] = heroAt(); burst(x + 34, y + 30, 26, ['#FFD84A', '#7DF3FF', '#fff']); panels(); say(L(B.ITEMS[a.item].name) + ': ' + L(B.ITEMS[a.item].does).toLowerCase() + '.'); continue; }
      if (a.guard) { menu(false); B.defend(hero); audio.fx('guard'); hv.pose = 'block'; panels(); say(t('Escudo erguido.', 'Shield up.')); await wait(420); break; }
      await heroMove(a.move); break;
    }
    if (boss.hp <= 0) { say(t(`${L(foe.name)} caiu!`, `${L(foe.name)} is down!`)); audio.play(null); audio.fx('boom'); shake = 8; await tween(750, p => { bv.alpha = 1 - p; if (Math.random() < .35) { const [x, y] = center(); burst(x + (Math.random() - .5) * 60, y + (Math.random() - .5) * 50, 9, ['#FFD84A', '#FF7A3C', '#fff']); } }); bv.on = false; audio.fx('win'); return true; }
    await bossMove();
    if (hero.hp <= 0) { hv.pose = 'hurt'; audio.play(null); audio.fx('lose'); await wait(900); return false; }
  }
}
const click = (id, box) => new Promise(r => { const n = $(id); n.focus({ preventScroll: true }); n.onclick = () => { $(box).hidden = true; audio.fx('pick'); r(); }; });
async function loot(b) {
  const it = B.ITEMS[b.loot] || RELIC, [n, d] = PROJECT[b.loot]; B.reward(hero, b); panels(); await wait(450);
  $('#loot-pic').replaceChildren(toCanvas(ITEM[b.loot](), 3)); $('#loot-name').textContent = L(it.name); $('#loot-does').textContent = L(it.does) + '.'; $('#loot-proj').textContent = L(n); $('#loot-line').textContent = L(d);
  $('#loot-see').href = '#' + b.loot; $('#loot-go').textContent = phase < 3 ? t('Próximo chefe', 'Next boss') : t('Voltar ao reino', 'Back to the kingdom');
  $('#loot').hidden = false; await click('#loot-go', '#loot');
}
async function story(my) {
  hero = B.newHero(); ease = 1;
  for (let i = 0; i < 4; i++) {
    while (!await fight(i)) { if (my !== gen) return; $('#lost').hidden = false; await click('#retry', '#lost'); ease *= .65; hero.hp = B.HP; hero.focus = 3; hero.ward = hero.power = hero.guard = false; }
    await loot(foe);
  }
  await curtain('field', () => { mode = 'end'; $('#battle').hidden = true; bv.on = false; hv = H0(); }); mode = 'title'; resize();
  $('#end-turns').textContent = hero.turns; $('#end-crits').textContent = hero.crits; $('#end-parries').textContent = hero.parries;
  $('#end-pics').replaceChildren(...Object.keys(ITEM).map(k => toCanvas(ITEM[k](), 1))); $('#end').hidden = false; $('#end-mail').focus({ preventScroll: true });
}
function help(v) {
  paused = v; showHelp(v); audio.fx('pick');
  $('#help-go').textContent = mode === 'fight' ? t('Voltar para a luta', 'Back to the fight') : t('Jogar', 'Play'); $('#help-close').hidden = mode === 'fight';
  if (v) $('#help-go').focus({ preventScroll: true }); else if (mode === 'fight') focusBtn(lastBtn); else $('#how').focus({ preventScroll: true });
}
function clear() { paused = false; showHelp(false); gen++; jobs = []; tweens = []; ring = null; pick = null; parts = []; wipe = 0; shake = 0; }
export function play() { clear(); $('#hero').hidden = $('#end').hidden = $('#lost').hidden = $('#loot').hidden = true; scrollTo({ top: 0 }); story(gen); }
function quit() { clear(); mode = 'title'; scene = 'field'; hv = H0(); bv.on = false; hero = null; for (const k of ['#battle', '#loot', '#end', '#lost']) $(k).hidden = true; $('#hero').hidden = false; audio.play('field'); resize(); }

function step(ms) {
  now += ms;
  for (const w of tweens.slice()) { const p = Math.min(1, (now - w.a) / w.ms); w.f(p); if (p >= 1) { tweens.splice(tweens.indexOf(w), 1); w.r(); } }
  const due = jobs.filter(j => j[0] <= now); if (due.length) { jobs = jobs.filter(j => j[0] > now); due.forEach(j => j[1]()); }
  if (ring && auto && now >= ring.end) settle('good'); else if (ring && now > ring.end + 175) settle('miss');
  const k = ms / 16.7; parts = parts.filter(p => (p.l -= k) > 0); for (const p of parts) { p.x += p.vx * k; p.y += p.vy * k; p.vy += .05 * k; }
  shake = Math.max(0, shake - ms * .025); hv.flash -= ms; bv.flash -= ms;
}
function frame(ts) { requestAnimationFrame(frame); const ms = Math.min(50, ts - last || 0); last = ts; if (!visible || paused) return; for (let i = 0; i < speed; i++) step(ms); draw(); }

export async function setSound(v) { const s = await audio.toggle(v), n = $('#sound'); n.setAttribute('aria-pressed', s); n.querySelector('span').textContent = s ? t('Som ligado', 'Sound on') : t('Som desligado', 'Sound off'); }
export function boot() {
  resize(); audio.play('field'); addEventListener('resize', resize);
  document.addEventListener('langchange', () => { if (hero && mode === 'fight') { panels(); menu(!!pick); } });
  document.addEventListener('themechange', resize);
  new IntersectionObserver(([e]) => { visible = e.intersectionRatio > .3; }, { threshold: [0, .3, .6] }).observe(cv);
  $('#topo').addEventListener('pointerdown', e => { if (!paused && !e.target.closest('button,a,label')) press(); });
  addEventListener('keydown', e => {
    if (visible && paused) { if (e.key === 'Escape') help(false); return; }
    if (visible && mode === 'title' && !$('#hero').hidden && ['ArrowDown', 'ArrowUp'].includes(e.key) && document.activeElement.closest('#menu')) { e.preventDefault(); const m = [...$('#menu').children]; m[(m.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : m.length - 1)) % m.length].focus(); return audio.fx('move'); }
    if (!visible || mode !== 'fight' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') return quit();
    if ([' ', 'Enter'].includes(e.key) && ring) { e.preventDefault(); if (!e.repeat) press(); return; }
    if (!pick) return;
    const b = [...$('#moves').children], i = b.indexOf(document.activeElement), d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: getComputedStyle($('#moves')).gridTemplateColumns.split(' ').length, ArrowUp: -getComputedStyle($('#moves')).gridTemplateColumns.split(' ').length }[e.key];
    if (d) { e.preventDefault(); const n = b[i + d]; if (n && !n.disabled) { n.focus(); audio.fx('move'); } }
    if (/^[1-6]$/.test(e.key) && b[e.key - 1] && !b[e.key - 1].disabled) b[e.key - 1].click();
  });
  const start = async () => { await setSound(true); play(); };
  $('#play').onclick = start; $('#how').onclick = $('#how2').onclick = () => help(true); $('#help-close').onclick = () => help(false); $('#help-go').onclick = () => mode === 'fight' ? help(false) : start(); $('#play-mute').onclick = play; $('#again').onclick = play; $('#quit').onclick = quit;
  $('#auto').onchange = e => { auto = e.target.checked; };
  requestAnimationFrame(frame);
}
export const debug = { get s() { return { mode, phase, hp: hero?.hp, foe: boss?.hp, turns: hero?.turns, crits: hero?.crits, parries: hero?.parries, time: Math.round(now), ring: ring && ring.end - now, pick: !!pick }; }, set speed(v) { speed = v; }, set auto(v) { auto = v; }, press, play, jump(i) { clear(); hero = B.newHero(); fight(i); } };
