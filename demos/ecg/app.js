import { $, t, L, el, num, seg, options, mount, calm } from '../base.js';
import * as R from './rules.js';
import code from './code.js';

const pct = v => num(v * 100) + '%', breathe = () => new Promise(r => setTimeout(r, 0)), rnd = Math.random, lower = s => s[1] === ' ' ? s : s[0].toLowerCase() + s.slice(1);
function tracer(cv) {
  const c = cv.getContext('2d'); let s, t0 = 0, raf;
  const paint = now => {
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!w || !s) return;
    if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); const p = calm ? 1 : Math.max(0, Math.min(1, (now - t0) / 1200)), y = v => h * .68 - v * h * .44, n = s.length;
    c.strokeStyle = '#111'; c.lineWidth = w < 560 ? 1.8 : 2.4; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < n * p; i++) c.lineTo(i / (n - 1) * w, y(s[i])); c.stroke();
    if (p < 1) { c.fillStyle = '#E4002B'; c.beginPath(); c.arc(w * p, y(s[Math.floor(p * (n - 1))]), 6, 0, 7); c.fill(); raf = requestAnimationFrame(paint); }
  };
  addEventListener('resize', () => { t0 = -1e4; cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); });
  return x => { s = x; t0 = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); };
}

/* 1. olho */
let kind = -1, picked = null, right = 0, total = 0, trained = null; const trace = tracer($('#trace')); let shown;
function next() { let k; do k = Math.floor(rnd() * 4); while (k === kind); kind = k; picked = null; shown = R.signal(kind, rnd, .025); trace(shown); quiz(); }
function quiz() {
  const done = picked !== null, r = R.RHYTHMS[kind];
  $('#opts').replaceChildren(...R.RHYTHMS.map((x, i) => el('button', { type: 'button', textContent: L(x.name), disabled: done, className: !done ? '' : i === kind ? 'right' : i === picked ? 'wrong' : '', onclick: () => { picked = i; total++; if (i === kind) right++; quiz(); $('#next').focus({ preventScroll: true }); } })));
  const bot = done && trained ? R.best(R.predict(trained.W, trained.f(R.measure(shown)))) : null;
  $('#say').textContent = !done ? t('Que ritmo é este?', 'Which rhythm is this?') : (picked === kind ? t('Acertou. ', 'Correct. ') : t(`Era ${lower(L(r.name))}. `, `It was ${lower(L(r.name))}. `)) + L(r.why) + (bot === null ? '' : t(` O classificador diria: ${lower(L(R.RHYTHMS[bot].name))}.`, ` The classifier would say: ${lower(L(R.RHYTHMS[bot].name))}.`));
  $('#next').textContent = done ? t('Gerar outro exame', 'Generate another exam') : t('Pular este', 'Skip this one'); $('#points').textContent = total ? t(`${right} de ${total}`, `${right} of ${total}`) : '';
}
$('#next').onclick = next;

/* 2. portão */
const LOT = 40; let which = 1, lot = [], chosen = 0; const pickedTrace = tracer($('#picked'));
const mini = s => { const y = v => (36 - v * 24).toFixed(1); let d = ''; for (let i = 0; i < 400; i += 2) d += (i ? 'L' : 'M') + (i * .3).toFixed(1) + ' ' + y(s[i]); return `<svg viewBox="0 0 120 50" aria-hidden="true"><path d="${d}"/></svg>`; };
function make() { lot = R.batch(which, LOT, $('#bad').value / 100); chosen = Math.max(0, lot.findIndex(x => !x.ok)); gateView(); pickedTrace(lot[chosen].s); }
function gateView() {
  $('#o-bad').textContent = $('#bad').value + '%'; seg('#which', R.RHYTHMS.map(r => L(r.short)), which, i => { which = i; make(); });
  const out = lot.filter(x => !x.ok), slipped = lot.filter(x => x.slipped).length, wrong = lot.filter(x => x.ok === x.slipped).length, why = R.CRITERIA[which].map((c, i) => [L(c.name), out.filter(x => !x.checks[i].ok).length]).filter(x => x[1]);
  $('#tally').textContent = t(`O gerador errou em ${slipped} de ${LOT}. O portão barrou ${out.length}`, `The generator slipped on ${slipped} of ${LOT}. The gate stopped ${out.length}`) + (why.length ? t(' por falta de: ', ' for failing: ') + why.map(([n, k]) => `${lower(n)} (${k})`).join(', ') : '') + '.' + (wrong ? t(` Em ${wrong}, ele e o gerador discordam.`, ` On ${wrong}, it disagrees with the generator.`) : '');
  $('#batch').innerHTML = lot.map((x, i) => `<button type="button" data-i="${i}" class="${x.ok ? '' : 'no'}" aria-pressed="${i === chosen}" aria-label="${t('Exame', 'Exam')} ${i + 1}: ${x.ok ? t('aceito', 'accepted') : t('barrado', 'stopped')}">${mini(x.s)}</button>`).join('');
  const x = lot[chosen]; $('#checks').replaceChildren(...x.checks.map(c => el('li', {}, el('span', { className: 'status' + (c.ok ? '' : ' no'), textContent: c.ok ? t('Cumpre', 'Met') : t('Falha', 'Failed') }), el('span', { textContent: L(c.name) }), el('em', { textContent: L(c.saw) }))));
  $('#ruling').textContent = x.ok ? t('Aceito: pode entrar no treino.', 'Accepted: it may enter the training set.') : t('Barrado: não entra no treino.', 'Stopped: it stays out of the training set.');
}
$('#batch').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; chosen = +b.dataset.i; gateView(); pickedTrace(lot[chosen].s); $(`#batch [data-i="${chosen}"]`).focus({ preventScroll: true }); };
$('#make').onclick = make; $('#bad').oninput = () => { $('#o-bad').textContent = $('#bad').value + '%'; }; $('#bad').onchange = make;

/* 3. treino */
const PASSES = 40; let losses = [], result = null, busy = false, fresh = null; const freshTrace = tracer($('#fresh'));
function curve() {
  const top = Math.max(...losses, .5), x = i => 44 + i / (PASSES - 1) * 426, y = v => 168 - v / top * 150;
  $('#loss').innerHTML = `<path d="M44 18V168H470" fill="none" stroke="#111" stroke-width="2"/><text x="36" y="26" text-anchor="end">${num(top, 1)}</text><text x="36" y="172" text-anchor="end">0</text><text x="470" y="190" text-anchor="end">${t('volta', 'pass')} ${PASSES}</text><text x="54" y="16">${t('erro', 'error')}</text>` + (losses.length > 1 ? `<path d="M${losses.map((v, i) => x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join('L')}" fill="none" stroke="#8B2FC9" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(losses.length - 1)}" cy="${y(losses.at(-1))}" r="7" fill="#fff" stroke="#111" stroke-width="3.5"/>` : '');
}
function training() {
  $('#o-noise').textContent = $('#noise').value + '%'; $('#step').textContent = busy ? t(`Volta ${losses.length} de ${PASSES}`, `Pass ${losses.length} of ${PASSES}`) : result ? t('Pronto. Mude o ruído e treine de novo.', 'Done. Change the noise and train again.') : t('Ainda não treinado.', 'Not trained yet.'); curve(); $('#after').hidden = !trained;
  $('#acc').textContent = result ? pct(R.accuracy(result.m)) : '–'; $('#acc-say').textContent = result ? t(`de acerto em exames novos, com ruído de ${result.noise}%. Cada linha é o ritmo verdadeiro, e cada coluna, o palpite.`, `right on new exams, with ${result.noise}% noise. Each row is the true rhythm, and each column is the guess.`) : t('O acerto aparece aqui depois do treino.', 'The score shows up here after training.');
  $('#matrix').replaceChildren(...(result ? [el('tr', {}, el('th'), ...R.RHYTHMS.map(r => el('th', { scope: 'col', textContent: L(r.short) }))), ...result.m.map((row, i) => el('tr', {}, el('th', { scope: 'row', textContent: L(R.RHYTHMS[i].short) }), ...row.map((n, j) => { const td = el('td', { textContent: n }), v = n / 50; td.style.cssText = `background:color-mix(in srgb,${i === j ? '#007F3F' : '#B00020'} ${n ? 15 + v * 85 : 0}%,#F1F1F4);color:${v > .45 ? '#fff' : '#111'}`; return td; })))] : []));
  if (!fresh || !trained) return; const p = R.predict(trained.W, trained.f(R.measure(fresh.s))), b = R.best(p);
  $('#guess').replaceChildren(...p.map((v, i) => { const li = el('li', {}, el('span', { textContent: L(R.RHYTHMS[i].short) }), el('i'), el('b', { textContent: pct(v) })); li.children[1].style.setProperty('--v', v); return li; }));
  $('#guess-say').textContent = b === fresh.kind ? t(`Acertou: é ${lower(L(R.RHYTHMS[b].name))}.`, `Right: it is ${lower(L(R.RHYTHMS[b].name))}.`) : t(`Errou: era ${lower(L(R.RHYTHMS[fresh.kind].name))}.`, `Wrong: it was ${lower(L(R.RHYTHMS[fresh.kind].name))}.`);
}
function newFresh() { const k = Math.floor(rnd() * 4); fresh = { kind: k, s: R.signal(k, rnd, (result?.noise ?? 0) / 100) }; training(); freshTrace(fresh.s); }
$('#train').onclick = async () => {
  if (busy) return; busy = true; $('#train').disabled = true; const noise = +$('#noise').value; losses = []; training(); await breathe();
  const r = R.random(1 + Math.floor(rnd() * 1e6)), tr = R.dataset([60, 60, 60, 60], r, noise / 100), te = R.dataset([50, 50, 50, 50], r, noise / 100), f = R.scaler(tr.X), W = R.newModel(), Z = tr.X.map(f);
  for (let i = 0; i < PASSES; i++) { losses.push(R.epoch(W, Z, tr.Y, r, .03)); $('#step').textContent = t(`Volta ${i + 1} de ${PASSES}`, `Pass ${i + 1} of ${PASSES}`); curve(); await new Promise(x => setTimeout(x, calm ? 0 : 25)); }
  trained = { W, f }; result = { m: R.confusion(W, te.X.map(f), te.Y), noise }; busy = false; $('#train').disabled = false; newFresh();
};
$('#noise').oninput = () => { $('#o-noise').textContent = $('#noise').value + '%'; }; $('#again').onclick = newFresh;

/* 4. experimento */
const ROUNDS = 20; let rounds = [], running = false, setup = null;
const mean = k => rounds.reduce((a, r) => a + r[k].rare, 0) / rounds.length;
function experiment() {
  options('#rare', R.RHYTHMS.map(r => L(r.name)), $('#rare').value === '' ? 2 : +$('#rare').value); $('#o-few').textContent = $('#few').value; $('#o-n2').textContent = $('#n2').value + '%';
  const y = v => 190 - v * 170, x = i => 58 + i * 21;
  $('#pairs').innerHTML = [0, .5, 1].map(v => `<path d="M44 ${y(v)}H470" stroke="#D9D9DE" stroke-width="1.5"/><text x="36" y="${y(v) + 4}" text-anchor="end">${pct(v)}</text>`).join('') + `<text x="470" y="214" text-anchor="end">${t('cada coluna é uma rodada', 'each column is one round')}</text>` + rounds.map((r, i) => `<path d="M${x(i)} ${y(r.a.rare)}V${y(r.b.rare)}" stroke="#8B2FC9" stroke-width="4" opacity=".4"/><circle cx="${x(i)}" cy="${y(r.a.rare)}" r="6" fill="#fff" stroke="#55555C" stroke-width="3"/><circle cx="${x(i)}" cy="${y(r.b.rare)}" r="5" fill="#8B2FC9"/>`).join('');
  $('#a').textContent = rounds.length ? pct(mean('a')) : '–'; $('#b').textContent = rounds.length ? pct(mean('b')) : '–';
  $('#prog').textContent = running ? t(`Rodada ${rounds.length} de ${ROUNDS}`, `Round ${rounds.length} of ${ROUNDS}`) : '';
  if (running || rounds.length < ROUNDS) { $('#verdict').textContent = running ? '' : t('Rode o experimento para ver o veredito.', 'Run the experiment to see the verdict.'); $('#pval').textContent = ''; return; }
  const d = rounds.map(r => r.b.rare - r.a.rare), p = R.chance(d), gain = mean('b') - mean('a'), sure = p < .05, pts = num(Math.abs(gain) * 100, 1);
  $('#verdict').textContent = !sure ? t('Não dá para dizer que mudou. A diferença cabe na sorte.', 'No claim can be made. The difference fits within luck.') : gain > 0 ? t(`Ajudou: ${pts} pontos a mais, difíceis de explicar por sorte.`, `It helped: ${pts} points more, hard to explain by luck.`) : t(`Atrapalhou: ${pts} pontos a menos, difíceis de explicar por sorte.`, `It hurt: ${pts} points fewer, hard to explain by luck.`);
  $('#pval').textContent = t(`Com ${setup.few} exames raros. Se o sintético não fizesse nada, uma diferença assim apareceria em ${p < .001 ? 'menos de 0,1' : num(p * 100, 1)}% das vezes (teste de permutação pareado). O corte usado é 5%.`, `With ${setup.few} rare exams. If synthetic exams did nothing, a gap like this would show up ${p < .001 ? 'less than 0.1' : num(p * 100, 1)}% of the time (paired permutation test). The cut-off is 5%.`);
}
$('#exp').oninput = () => { $('#o-few').textContent = $('#few').value; $('#o-n2').textContent = $('#n2').value + '%'; };
$('#exp').onsubmit = async e => {
  e.preventDefault(); if (running) return; running = true; const b = $('#exp button'); b.disabled = true; rounds = []; setup = { rare: +$('#rare').value, few: +$('#few').value, noise: $('#n2').value / 100 }; experiment();
  const seed = Math.floor(rnd() * 1e5); for (let i = 0; i < ROUNDS; i++) { await breathe(); rounds.push(R.round(seed + i, setup)); experiment(); }
  running = false; b.disabled = false; experiment();
};

mount('ecg', code, () => { if (kind < 0) next(); if (lot.length) gateView(); else make(); quiz(); training(); experiment(); });
