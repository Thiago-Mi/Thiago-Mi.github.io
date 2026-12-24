import { $, t, L, en, num, el, seg, options, mount } from '../base.js';
import { ENTITIES, TOPICS, USERS, server } from './rules.js';
import code from './code.js';

const ask = server(), MONTHS = () => Array.from({ length: 12 }, (_, i) => new Date(2026, i, 1).toLocaleDateString(t('pt-BR', 'en-US'), { month: 'short' }).replace('.', ''));
let user = 0, from = 0, to = 11, topic = null, entity = null, sort = ['opened', -1], attack = 0;
const query = () => ({ from, to, topic, entity });

function draw() {
  const r = ask(USERS[user], query()), b = r.body, months = MONTHS();
  seg('#users', USERS.map(u => L(u.name)), user, i => { user = i; entity = null; draw(); });
  options('#from', months, from); options('#to', months, to); options('#topic', [t('Todos', 'All'), ...TOPICS.map(L)], topic === null ? 0 : topic + 1);
  $('#k1').textContent = num(b.opened); $('#k2').textContent = num(b.onTime * 100) + '%'; $('#k3').textContent = num(b.days, 1);
  const nobody = !USERS[user].scope.length; $('#charts').hidden = nobody; $('#none').hidden = !nobody;
  $('#none').textContent = t('Este usuário ainda não tem entidade, então não vê nada. O erro comum é o contrário: filtro vazio virar “vê tudo”.', 'This user has no entity yet, so they see nothing. The common bug is the opposite: an empty filter becoming “sees everything”.');
  const top = Math.max(1, ...b.months.map(m => m.opened));
  $('#months').replaceChildren(...b.months.map(m => { const d = el('div', {}, el('i'), el('b', { textContent: num(m.opened) }), el('span', { textContent: months[m.m] })); d.style.setProperty('--v', m.opened / top); return d; }));
  const wide = Math.max(1, ...b.entities.map(e => e.opened));
  $('#ents').replaceChildren(...b.entities.map(e => { const n = el('button', { type: 'button', onclick: () => { entity = entity === e.e ? null : e.e; draw(); $('#ents').children[b.entities.indexOf(e)].focus(); } }, el('span', { textContent: L(ENTITIES[e.e]) }), el('i'), el('b', { textContent: num(e.opened) })); n.style.setProperty('--v', e.opened / wide); n.setAttribute('aria-pressed', entity === e.e); return n; }));
  const cols = [['e', t('Entidade', 'Entity')], ['k', t('Tema', 'Topic')], ['opened', t('Total', 'Total')], ['onTime', t('No prazo', 'On time')], ['days', t('Dias', 'Days')]];
  $('#cols').replaceChildren(...cols.map(([k, name], i) => { const th = el('th', { className: i > 1 ? 'n' : '' }, el('button', { type: 'button', textContent: name + (sort[0] === k ? (sort[1] > 0 ? ' ↑' : ' ↓') : ''), onclick: () => { sort = [k, sort[0] === k ? -sort[1] : i > 1 ? -1 : 1]; draw(); $('#cols').children[i].firstChild.focus(); } })); th.setAttribute('aria-sort', sort[0] === k ? (sort[1] > 0 ? 'ascending' : 'descending') : 'none'); return th; }));
  $('#rows').replaceChildren(...[...b.table].sort((x, y) => (x[sort[0]] - y[sort[0]]) * sort[1]).map(x => el('tr', {}, ...[L(ENTITIES[x.e]), L(TOPICS[x.k]), num(x.opened), num(x.onTime * 100) + '%', num(x.days, 1)].map((v, i) => el('td', { textContent: v, className: i > 1 ? 'n' : '' })))));
  $('#st').textContent = '200 OK'; $('#how').textContent = r.cached ? t('Pergunta repetida: respondeu da memória, sem ir ao banco.', 'Repeated question: answered from memory, without touching the database.') : t(`Foi ao banco e leu ${r.read} de 192 registros.`, `Went to the database and read ${r.read} of 192 records.`);
  $('#sql').textContent = r.sql; $('#par').textContent = JSON.stringify(r.params, null, 1).replace(/\n\s*/g, ' ');
  hack();
}
const ATTACKS = [
  { name: ['Gestor Sul pede o Norte', 'South manager asks for North'], u: 2, q: { entity: 0 }, url: 'GET /panel?entity=1', why: ['Recusado. O servidor compara o pedido com as entidades do usuário, não com o que a tela mostra.', 'Refused. The server checks the request against the user’s entities, not against what the screen shows.'] },
  { name: ['Gestor Sul apaga o filtro', 'South manager drops the filter'], u: 2, q: {}, url: 'GET /panel', why: ['Respondeu, mas só com Sul e Leste. Sem filtro, vale o recorte do usuário.', 'It answered, but only with South and East. With no filter, the user’s own scope applies.'] },
  { name: ['Usuário sem entidade pede tudo', 'User with no entity asks for all'], u: 3, q: {}, url: 'GET /panel', why: ['Zero registros. Lista vazia de entidades vira “nenhuma”, nunca “todas”.', 'Zero records. An empty list of entities means “none”, never “all”.'] },
  { name: ['Repete o pedido da diretoria', 'Repeats the board’s request'], u: 1, q: {}, url: 'GET /panel', why: ['A diretoria acabou de fazer o mesmo pedido, mas a memória é separada por recorte. O Norte só recebe o Norte.', 'The board has just made the same request, but memory is kept per scope. North only gets North.'], warm: 0 }
];
function hack() {
  const a = ATTACKS[attack], q = { from: 0, to: 11, topic: null, entity: null, ...a.q }; if (a.warm !== undefined) ask(USERS[a.warm], q); const r = ask(USERS[a.u], q);
  seg('#attacks', ATTACKS.map(x => L(x.name)), attack, i => { attack = i; hack(); });
  $('#req').textContent = `${a.url}\nAuthorization: Bearer <${USERS[a.u].login}>`; $('#ast').textContent = r.status === 403 ? '403 Forbidden' : '200 OK'; $('#ast').className = 'status' + (r.status === 403 ? ' no' : '');
  $('#awhy').textContent = L(a.why) + (r.body ? t(` Recebeu ${num(r.body.opened)} solicitações.`, ` It received ${num(r.body.opened)} requests.`) : '');
}
$('#from').onchange = e => { from = +e.target.value; if (to < from) to = from; draw(); }; $('#to').onchange = e => { to = +e.target.value; if (from > to) from = to; draw(); };
$('#topic').onchange = e => { topic = +e.target.value ? e.target.value - 1 : null; draw(); };
mount('dashboards', code, draw);
