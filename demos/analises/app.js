import { $, t, L, el, num, seg, mount } from '../base.js';
import * as R from './rules.js';
import code from './code.js';

const small = () => innerWidth < 700, RAW = R.rawFile(), pct = v => num(v * 100) + '%', on = { repeat: true, spell: true, dates: true, order: true };
let done = R.clean(RAW, on), topic = null, spot = 8, drawn = null, odds = null, grid = R.CHARTER.map(r => [...r]);
const svgKey = (n, go) => { n.onclick = go; n.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; };

/* 1. limpeza */
const seen = new Set(), odd = RAW.map(x => { const twice = seen.has(x.id); seen.add(x.id); const o = R.dayOf(x.opened), c = x.closed && R.dayOf(x.closed); return twice || !R.DISTRICTS.includes(x.district) || !/^\d{4}/.test(x.opened) || (x.closed && c < o); });
const at = RAW.findIndex((x, i) => x.closed && R.dayOf(x.closed) < R.dayOf(x.opened) && i > 8), piece = RAW.slice(at - 8, at + 3).map((x, i) => [x, odd[at - 8 + i]]);
const STEPS = [
  ['repeat', ['Tirar protocolo repetido', 'Drop repeated records'], ['O mesmo pedido exportado duas vezes.', 'The same request exported twice.']],
  ['spell', ['Juntar as grafias do bairro', 'Merge district spellings'], ['“Sta. Rita” e “santa rita” são Santa Rita.', '“Sta. Rita” and “santa rita” are Santa Rita.']],
  ['dates', ['Ler todas as datas', 'Read every date format'], ['Três formatos viram um só.', 'Three formats become one.']],
  ['order', ['Separar data impossível', 'Set aside impossible dates'], ['Resposta antes do pedido vai para uma pessoa conferir.', 'An answer before its request goes to a person to check.']]
];
function cleaning() {
  $('#raw table').innerHTML = `<thead><tr>${[t('Protocolo', 'Record'), t('Bairro', 'District'), t('Aberto', 'Opened'), t('Respondido', 'Answered')].map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${piece.map(([x, bad]) => `<tr${bad ? ' class="bad"' : ''}><td>${x.id}</td><td>${x.district}</td><td>${x.opened}</td><td>${x.closed || '–'}</td></tr>`).join('')}</tbody>`;
  $('#steps').replaceChildren(...STEPS.map(([k, name, why]) => el('label', {}, el('input', { type: 'checkbox', checked: on[k], onchange: e => { on[k] = e.target.checked; done = R.clean(RAW, on); drawn = null; odds = null; cleaning(); mapping(); sampling(); $(`#steps label:nth-child(${STEPS.findIndex(s => s[0] === k) + 1}) input`).focus(); } }), el('div', {}, el('b', { textContent: L(name) }), el('span', { textContent: L(why) })), el('output', { textContent: on[k] ? num(done.n[k]) : t('desligada', 'off') }))));
  const n = done.n, lost = n.lostPlace + n.lostDate, bad = [];
  if (!on.repeat) bad.push(t('há pedidos contados duas vezes', 'some requests are counted twice')); if (!on.spell) bad.push(t(`o arquivo parece ter ${n.names} bairros, e ${num(n.lostPlace)} registros somem do mapa`, `the file seems to have ${n.names} districts, and ${num(n.lostPlace)} records vanish from the map`)); if (!on.dates) bad.push(t(`${num(n.lostDate)} registros ficam sem data`, `${num(n.lostDate)} records are left with no date`)); if (!on.order) bad.push(t('respostas com prazo negativo entram na conta', 'answers with negative times enter the count'));
  $('#sum').textContent = bad.length ? t('Assim ', 'This way ') + bad.join(t('; ', '; ')) + '.' : t(`De ${num(n.read)} linhas ficaram ${num(n.kept)} registros confiáveis, em ${R.DISTRICTS.length} bairros.`, `Out of ${num(n.read)} rows, ${num(n.kept)} reliable records remain, in ${R.DISTRICTS.length} districts.`);
}

/* 2. mapa: cantos dos bairros, em uma grade torta */
const V = [[[20, 40], [196, 14], [404, 30], [584, 20]], [[12, 158], [214, 140], [388, 166], [590, 138]], [[26, 290], [190, 276], [412, 294], [578, 270]], [[16, 412], [206, 424], [396, 408], [588, 420]]];
const shape = i => { const r = i / 3 | 0, c = i % 3; return [V[r][c], V[r][c + 1], V[r + 1][c + 1], V[r + 1][c]]; };
// uma só cor, do claro ao escuro
const STOPS = [[220, 239, 228], [127, 191, 156], [0, 85, 42]], tone = v => { v = Math.min(1, v / .6) * 2; const k = Math.min(1, v | 0), f = v - k; return STOPS[k].map((a, i) => Math.round(a + (STOPS[k + 1][i] - a) * f)); };
function mapping() {
  const list = R.byDistrict(done.rows, topic), all = list.reduce((a, d) => ({ total: a.total + d.total, late: a.late + d.late }), { total: 0, late: 0 });
  seg('#topic', [t('Todos os temas', 'All topics'), ...R.TOPICS.map(L)], topic === null ? 0 : topic + 1, i => { topic = i ? i - 1 : null; mapping(); });
  $('#city').innerHTML = list.map(d => { const p = shape(d.i), [x, y] = [0, 1].map(k => p.reduce((a, q) => a + q[k], 0) / 4), c = tone(d.rate), ink = d.rate > .38 ? '#fff' : '#111'; return `<path tabindex="0" role="button" aria-pressed="${spot === d.i}" aria-label="${d.name}: ${pct(d.rate)}" d="M${p.map(q => q.join(' ')).join('L')}Z" fill="rgb(${c})"/><text x="${x}" y="${y - 4}" fill="${ink}">${d.name}</text><text class="v" x="${x}" y="${y + (small() ? 26 : 20)}" fill="${ink}">${d.total ? pct(d.rate) : '–'}</text>`; }).join('');
  $('#city').append($('#city [aria-pressed=true]').cloneNode()); const top = $('#city').lastChild; top.setAttribute('fill', 'none'); top.style.pointerEvents = 'none'; top.removeAttribute('tabindex'); top.setAttribute('aria-hidden', true);
  $('#city').querySelectorAll('path[tabindex]').forEach((n, i) => svgKey(n, () => { spot = i; mapping(); $('#city').querySelectorAll('path[tabindex]')[i].focus({ preventScroll: true }); }));
  const d = list[spot], cell = (v, name) => `<div><dt>${name}</dt><dd>${v}</dd></div>`;
  $('#who').innerHTML = `<h3>${d.name}</h3><dl>${cell(num(d.total), t('pedidos', 'requests'))}${cell(d.total ? pct(d.rate) : '–', t('fora do prazo', 'past the deadline'))}${cell(num(d.silent), t('sem resposta', 'never answered'))}${cell(d.median ?? '–', t('dias, na mediana', 'days, median'))}</dl><p class="note" style="margin-top:10px">${t(`Na cidade toda, ${pct(all.late / (all.total || 1))} saem do prazo.`, `Across the city, ${pct(all.late / (all.total || 1))} miss the deadline.`)}</p>`;
  const bins = R.histogram(done.rows.filter(r => r.district === spot && (topic === null || r.topic === topic))), max = Math.max(...bins, 1), h = v => v / max * 170;
  $('#days').setAttribute('aria-label', t(`Respostas por faixa de dias em ${d.name}`, `Answers by range of days in ${d.name}`));
  $('#days').innerHTML = bins.map((v, i) => `<g><title>${i === 9 ? t('mais de 90', 'over 90') : `${i * 10 + 1}–${i * 10 + 10}`} ${t('dias', 'days')}: ${v}</title><rect x="${i * 56}" y="20" width="56" height="190" fill="transparent"/>${v ? `<path d="M${i * 56 + 2} 210V${210 - h(v) + Math.min(4, h(v))}q0-${Math.min(4, h(v))} 4-${Math.min(4, h(v))}h44q4 0 4 ${Math.min(4, h(v))}V210z" fill="${i < 3 ? 'var(--l2)' : '#B00020'}"/>` : ''}${v ? `<text class="n" x="${i * 56 + 28}" y="${202 - h(v)}" text-anchor="middle">${v}</text>` : ''}${i ? `<text x="${i * 56}" y="236" text-anchor="middle">${i * 10}</text>` : ''}</g>`).join('') + `<path d="M0 210H560" stroke="#111" stroke-width="2"/><path d="M168 8V210" stroke="#111" stroke-width="2.5" stroke-dasharray="6 5"/><text class="n" x="176" y="16">${t('prazo legal, 30 dias', 'legal deadline, 30 days')}</text>`;
  $('#table').innerHTML = `<thead><tr><th scope="col">${t('Bairro', 'District')}</th>${[t('Pedidos', 'Requests'), t('Fora do prazo', 'Late'), t('Sem resposta', 'Unanswered')].map(x => `<th class="n" scope="col">${x}</th>`).join('')}</tr></thead><tbody>${[...list].sort((a, b) => b.rate - a.rate).map(x => `<tr><td>${x.name}</td><td class="n">${num(x.total)}</td><td class="n">${pct(x.rate)}</td><td class="n">${num(x.silent)}</td></tr>`).join('')}</tbody>`;
}

/* 3. amostra */
const TIMES = 200;
function sampling() {
  const size = +$('#size').value, real = R.byDistrict(done.rows), bad = R.worst(real), got = drawn && R.byDistrict(drawn), guess = got && R.worst(got), left = small() ? 184 : 150, x = v => left + v * (530 - left);
  $('#o-size').textContent = t(`${num(size)} de ${num(done.rows.length)}`, `${num(size)} of ${num(done.rows.length)}`);
  $('#dots').setAttribute('aria-label', t('Parte fora do prazo em cada bairro, no total e na amostra', 'Share past the deadline in each district, overall and in the sample'));
  $('#dots').innerHTML = [0, .5, 1].map(v => `<path d="M${x(v)} 6V352" stroke="#D9D9DE" stroke-width="1.5"/><text x="${x(v)}" y="376" text-anchor="middle">${pct(v)}</text>`).join('') + real.map((d, i) => { const y = 24 + i * 38, g = got?.[i]; return `<g><title>${d.name}: ${pct(d.rate)}${g ? ` / ${g.total ? pct(g.rate) : '–'} (${g.total})` : ''}</title><rect x="0" y="${y - 19}" width="560" height="38" fill="transparent"/><text class="n" x="0" y="${y + 5}">${d.name}</text>${g?.total ? `<path d="M${x(d.rate)} ${y}H${x(g.rate)}" stroke="#111" stroke-width="2.5"/>` : ''}<circle cx="${x(d.rate)}" cy="${y}" r="8" fill="var(--l2)"/>${g ? g.total ? `<circle cx="${x(g.rate)}" cy="${y}" r="7" fill="#fff" stroke="#111" stroke-width="3.5"/>` : `<text x="560" y="${y + 5}" text-anchor="end">${t('fora do sorteio', 'not drawn')}</text>` : ''}</g>`; }).join('');
  if (!drawn) { $('#said').textContent = t('Sorteie uma amostra para comparar com o acervo inteiro.', 'Draw a sample to compare it with the whole archive.'); $('#odds').textContent = ''; return; }
  const few = got[bad.i].total, share = few === 1 ? t('1 registro', '1 record') : t(`${few} registros`, `${few} records`);
  $('#said').textContent = guess.i === bad.i ? t(`Desta vez a amostra acertou: o pior é ${bad.name}, com base em ${share}.`, `This time the sample got it right: the worst is ${bad.name}, based on ${share}.`) : t(`A amostra manda agir em ${guess.name}. O pior é ${bad.name}, que teve ${share} no sorteio.`, `The sample says to act in ${guess.name}. The worst is ${bad.name}, which had ${share} in the draw.`);
  $('#odds').textContent = t(`Em ${TIMES} sorteios deste tamanho, a amostra apontou o bairro errado em ${pct(odds)}.`, `In ${TIMES} draws of this size, the sample pointed to the wrong district ${pct(odds)} of the time.`);
}
$('#size').oninput = () => { drawn = null; sampling(); };
$('#draw').onclick = () => { const n = +$('#size').value; drawn = R.sample(done.rows, n, Math.random); odds = R.missed(done.rows, n, TIMES, R.random(n)); sampling(); };

/* 4. carta de serviços */
function charter() {
  // no celular a tabela vira de lado, para o dedo acertar cada item
  const cell = (i, j) => `<td><button type="button" data-c="${i},${j}" aria-pressed="${grid[i][j]}" aria-label="${L(R.OFFICES[i])}, ${L(R.ITEMS[j])}">${grid[i][j] ? '✓' : ''}</button></td>`;
  $('#charter').innerHTML = small() ? `<thead><tr><td></td>${R.OFFICES.map(o => `<th scope="col">${L(o)}</th>`).join('')}</tr></thead><tbody>${R.ITEMS.map((x, j) => `<tr><th scope="row">${L(x)}</th>${grid.map((_, i) => cell(i, j)).join('')}</tr>`).join('')}<tr><th scope="row">${t('Índice', 'Index')}</th>${grid.map(r => `<td class="n">${pct(R.complete(r))}</td>`).join('')}</tr></tbody>` : `<thead><tr><th scope="col">${t('Secretaria', 'Department')}</th>${R.ITEMS.map(i => `<th scope="col">${L(i)}</th>`).join('')}<th class="n" scope="col">${t('Índice', 'Index')}</th></tr></thead><tbody>${grid.map((r, i) => `<tr><th scope="row">${L(R.OFFICES[i])}</th>${r.map((_, j) => cell(i, j)).join('')}<td class="n">${pct(R.complete(r))}</td></tr>`).join('')}</tbody>`;
  const next = R.nextItem(grid), all = grid.flat().filter(Boolean).length / grid.flat().length;
  $('#advice').textContent = t(`Prefeitura: ${pct(all)} completa. `, `City hall: ${pct(all)} complete. `) + (next ? t(`Comece por “${L(R.ITEMS[next.item])}”, que falta em ${next.gaps} de ${grid.length} secretarias.`, `Start with “${L(R.ITEMS[next.item])}”, missing in ${next.gaps} of ${grid.length} departments.`) : t('Nada falta publicar.', 'Nothing left to publish.'));
}
$('#charter').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; const [i, j] = b.dataset.c.split(',').map(Number); grid[i][j] = !grid[i][j]; charter(); $(`#charter [data-c="${i},${j}"]`).focus(); };

let was = small(); addEventListener('resize', () => { if (small() !== was) { was = small(); sampling(); charter(); } });
mount('analises', code, () => { cleaning(); mapping(); sampling(); charter(); });
