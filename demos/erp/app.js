import { $, t, L, num, el, seg, options, mount, calm } from '../base.js';
import * as R from './rules.js';
import code from './code.js';

/* fluxo */
let role = 0, c = R.newContract();
function flow() {
  $('#flow').replaceChildren(...Object.entries(R.STATES).map(([k, n]) => { const li = el('li', { className: k === c.state ? 'on' : '' }, el('i'), L(n)); if (k === c.state) li.setAttribute('aria-current', 'step'); return li; }));
  seg('#roles', R.ROLES.map(L), role, i => { role = i; flow(); }); $('#doc').checked = c.doc; $('#tasks').checked = c.tasks;
  const list = R.allowed(c, role);
  $('#acts').replaceChildren(...(list.length ? list.map(a => el('div', {}, el('button', { type: 'button', className: 'main', textContent: L(a.name), disabled: !!a.why, onclick: () => { c = R.act(c, role, a.id).contract; flow(); $('#acts button:not(:disabled)')?.focus(); } }),
    a.why ? el('span', { className: 'note', textContent: a.why === 'role' ? t(`só ${L(R.ROLES[a.role])} pode`, `only ${L(R.ROLES[a.role])} can do this`) : L(R.NEEDS[a.why]) }) : '')) : [el('p', { className: 'empty', textContent: t('Contrato encerrado. O registro ao lado conta a história inteira.', 'Contract closed. The log alongside tells the whole story.') })]));
  $('#log').replaceChildren(...(c.log.length ? c.log.map(x => el('li', {}, el('b', { textContent: L(R.ROLES[x.role]) }), ': ' + L(R.ACTIONS.find(a => a.id === x.id).name).toLowerCase() + ` (${L(R.STATES[x.from])} → ${L(R.STATES[x.to])})`)) : [el('li', { textContent: t('Nada ainda. Envie o rascunho para análise.', 'Nothing yet. Send the draft for review.') })]));
}
$('#doc').onchange = e => { c = { ...c, doc: e.target.checked }; flow(); }; $('#tasks').onchange = e => { c = { ...c, tasks: e.target.checked }; flow(); };
$('#reset').onclick = () => { c = R.newContract(); role = 0; flow(); };

/* histórico */
let rows = [...R.HISTORY], msg = null;
function past() {
  const m = +$('#month').value, now = R.asOf(rows, m); $('#o-month').textContent = m;
  $('#now').replaceChildren(...Object.entries(R.FIELDS).map(([k, n]) => el('p', {}, L(n), el('b', { textContent: now[k]?.value ?? '–' }), el('span', { className: 'note', textContent: now[k] ? t(`desde o mês ${now[k].since}`, `since month ${now[k].since}`) : '' }))));
  $('#hist tbody').replaceChildren(...rows.map((r, i) => el('tr', { className: r.month > m ? 'future' : '' }, ...[i + 1, r.month, L(R.FIELDS[r.field]), r.value].map(v => el('td', { textContent: v })))));
  $('#a-msg').textContent = msg ? L(msg) : t('Grave uma mudança em um mês antigo e veja o passado se corrigir sem perder a linha original.', 'Save a change in an earlier month and watch the past correct itself without losing the original row.');
}
$('#month').oninput = past;
$('#add').onsubmit = e => {
  e.preventDefault(); const month = +$('#a-month').value + 1, field = Object.keys(R.FIELDS)[$('#a-field').value], raw = $('#a-value').value.trim(), value = field === 'owner' ? raw : +raw;
  if (!raw || field !== 'owner' && !(Number.isInteger(value) && value > 0 && value < 1000)) msg = ['Este campo pede um número inteiro maior que zero.', 'This field needs a whole number above zero.'];
  else { rows = [...rows, { month, field, value }]; msg = [`Linha ${rows.length} gravada. As anteriores continuam lá.`, `Row ${rows.length} saved. The earlier ones are still there.`]; $('#a-value').value = ''; if (+$('#month').value < month) $('#month').value = month; }
  past();
};

/* corrida */
const WAYS = [
  { name: ['Uma ida por linha', 'One trip per row'], color: 1, code: 'contracts = Contract.objects.all()\n\nfor c in contracts:\n    print(c.customer.name)      # asks the database again', calls: n => ['SELECT * FROM contract', 'SELECT * FROM customer WHERE id = 1', 'SELECT * FROM customer WHERE id = 2', 'SELECT * FROM customer WHERE id = 3', `… +${n - 3}`] },
  { name: ['Duas idas', 'Two trips'], color: 4, code: 'contracts = (Contract.objects\n             .prefetch_related("customer"))', calls: () => ['SELECT * FROM contract', 'SELECT * FROM customer WHERE id IN (1, 2, 3, …)'] },
  { name: ['Uma ida só', 'One single trip'], color: 2, code: 'contracts = (Contract.objects\n             .select_related("customer"))', calls: () => ['SELECT … FROM contract\n  JOIN customer ON customer.id = contract.customer_id'] }
];
let way = 0; const ms = v => v >= 1000 ? num(v / 1000, 1) + ' s' : num(v) + ' ms';
function race() {
  const n = +$('#r-rows').value, d = +$('#r-ms').value, r = R.trips(n, d); $('#o-rows').textContent = n; $('#o-ms').textContent = d + ' ms';
  $('#lanes').replaceChildren(...WAYS.map((w, i) => { const bar = el('i'); bar.style.cssText = `background:var(--l${w.color});width:${r[i].time / r[0].time * 100}%`; return el('div', { className: 'lane' }, el('p', {}, `${L(w.name)}: ${r[i].n}`, el('b', { textContent: ms(r[i].time) })), bar); }));
  seg('#ways', WAYS.map(w => L(w.name)), way, i => { way = i; race(); }); $('#way').textContent = WAYS[way].code; $('#calls').textContent = WAYS[way].calls(n).join('\n');
}
$('#race').oninput = race;
$('#race').onsubmit = e => { e.preventDefault(); race(); if (calm) return; const r = R.trips(+$('#r-rows').value, +$('#r-ms').value); document.querySelectorAll('.lane i').forEach((b, i) => b.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: r[i].time })); };

mount('erp', code, () => { options('#a-month', Array.from({ length: 24 }, (_, i) => i + 1), +$('#a-month').value || 4); options('#a-field', Object.values(R.FIELDS).map(L), $('#a-field').value === '' ? 1 : +$('#a-field').value); flow(); past(); race(); });
