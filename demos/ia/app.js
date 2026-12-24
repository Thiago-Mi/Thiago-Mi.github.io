import { $, t, L, el, en, num, mount } from '../base.js';
import * as R from './rules.js';
import { library, EXAM } from './base.js';
import code from './code.js';

let mine = [], parts = [], question = '', lang, said = null;
const opt = () => ({ min: $('#min').value / 100, top: +$('#many').value }), pct = v => num(v * 100) + '%';
const TIPS = [['Qual projeto usa Playwright?', 'Which project uses Playwright?'], ['Como ele protege o acesso?', 'How does he protect access?'], ['Ele programa em COBOL?', 'Does he program in COBOL?'], ['Meu e-mail é ana@example.com. Quem usa pgvector?', 'My email is ana@example.com. Where is pgvector used?']];
const docs = () => [...library(en()), ...mine], build = () => { parts = R.index(docs()); };

function path() {
  $('#tips').replaceChildren(...TIPS.map(x => { const b = el('button', { type: 'button', textContent: L(x), onclick: () => { question = $('#q').value = L(x); path(); $('#tips').children[TIPS.indexOf(x)].focus(); } }); b.setAttribute('aria-pressed', question === L(x)); return b; }));
  if (!question.trim()) return $('#path').replaceChildren(el('li', { style: 'display:block', className: 'empty', textContent: t('Escreva uma pergunta ou escolha uma acima. A do COBOL é uma armadilha.', 'Type a question or pick one above. The COBOL one is a trap.') }));
  const r = R.answer(parts, question, opt()), go = R.route(question), all = parts.reduce((a, p) => a + R.tokens(p.text), 0), sent = r.use.reduce((a, u) => a + R.tokens(u.part.text), 0) + R.tokens(question);
  const stop = (title, ...kids) => el('li', {}, el('i'), el('div', {}, el('h3', { textContent: title }), ...kids));
  const hits = r.found.slice(0, 4).map(h => { const m = el('div', { className: 'meter' }, el('i'), el('span', { textContent: pct(h.sure) })); m.firstChild.style.setProperty('--v', h.sure); return el('li', { className: r.use.includes(h) ? 'used' : '' }, el('b', { textContent: h.part.doc }), el('p', { textContent: h.part.text }), m, el('span', { className: 'note', textContent: t(`palavras em comum ${pct(h.cover)}, semelhança ${pct(h.cos)}`, `words in common ${pct(h.cover)}, similarity ${pct(h.cos)}`) })); });
  const list = [
    stop(t('Quem pode responder', 'Who may answer'), el('p', { textContent: go.local ? t(`Modelo local. A pergunta traz ${go.why.map(L).join(' e ')}, então não sai do servidor próprio.`, `Local model. The question contains ${go.why.map(L).join(' and ')}, so it never leaves our own server.`) : t('Qualquer modelo. Nenhum dado pessoal ou assunto sensível na pergunta.', 'Any model. No personal data or sensitive subject in the question.') })),
    stop(t('O que a busca achou', 'What the search found'), hits.length ? el('ul', { className: 'hits' }, ...hits) : el('p', { textContent: t('Nada parecido na base.', 'Nothing similar in the base.') })),
    stop(t('Responder ou recusar', 'Answer or refuse'), el('p', { textContent: r.refused ? t(`Recusar. Nenhum trecho chegou a ${pct(opt().min)} de confiança.`, `Refuse. No passage reached ${pct(opt().min)} confidence.`) : t(`Responder com ${r.use.length} ${r.use.length === 1 ? 'trecho' : 'trechos'} acima de ${pct(opt().min)}. O modelo lê cerca de ${sent} tokens, em vez dos ${num(all)} da base inteira.`, `Answer with ${r.use.length} ${r.use.length === 1 ? 'passage' : 'passages'} above ${pct(opt().min)}. The model reads about ${sent} tokens instead of the ${num(all)} in the whole base.`) })),
    stop(t('Resposta', 'Answer'), ...(r.refused ? [el('p', { className: 'no-answer', textContent: t('Não sei. A base não cobre isso.', 'I don’t know. The base does not cover that.') }), el('p', { textContent: t('Recusar é melhor do que inventar.', 'Refusing beats making things up.') })] : [...r.use.map((u, i) => el('p', { className: 'final', textContent: `${u.part.text} [${i + 1}]` })), el('p', { className: 'note', textContent: t('Fontes: ', 'Sources: ') + r.use.map((u, i) => `[${i + 1}] ${u.part.doc}`).join(', ') })]))
  ];
  list.forEach((li, i) => { li.firstChild.textContent = i + 1; if (r.refused && i > 1) li.className = 'stopped'; }); $('#path').replaceChildren(...list);
}
$('#ask').onsubmit = e => { e.preventDefault(); question = $('#q').value; path(); };

function base() {
  $('#docs').replaceChildren(...docs().map(d => el('li', { className: d.mine ? 'mine' : '' }, d.title, ...(d.mine ? [el('button', { type: 'button', textContent: '×', ariaLabel: t('Retirar ', 'Remove ') + d.title, onclick: () => { mine = mine.filter(x => x !== d); said = null; draw(); } })] : []))));
  $('#size').textContent = t(`${docs().length} documentos, divididos em ${parts.length} trechos.`, `${docs().length} documents, split into ${parts.length} passages.`); $('#d-msg').textContent = said ? L(said) : '';
}
const SAMPLE = { title: ['Política de férias', 'Holiday policy'], text: ['Cada pessoa tem trinta dias de férias por ano. O pedido deve ser feito com sessenta dias de antecedência. Quem trabalha em plantão combina a data com a equipe.', 'Everyone gets thirty days of holiday per year. Requests must be made sixty days in advance. People on shifts agree on the date with their team.'] };
$('#add').onsubmit = e => {
  e.preventDefault(); const title = $('#d-title').value.trim(), text = $('#d-text').value.trim();
  if (!title || R.words(text).length < 3) said = ['Faltou o título ou um texto com algumas palavras.', 'It needs a title and a text with a few words.'];
  else if (mine.length >= 10) said = ['O limite aqui são 10 textos. Retire um para incluir outro.', 'The limit here is 10 texts. Remove one to add another.'];
  else { mine = [...mine, { id: 'mine' + Date.now(), title, text, mine: true }]; said = ['Incluído. Já dá para perguntar sobre ele lá em cima.', 'Added. You can already ask about it at the top.']; $('#d-title').value = $('#d-text').value = ''; }
  draw();
};
function exam() {
  const g = R.grade(parts, EXAM.map(([q, want]) => ({ q: L(q), want })), opt()), n = k => g.rows.filter(r => r.result === k).length, name = id => docs().find(d => d.id === id)?.title;
  $('#o-min').textContent = $('#min').value + '%'; $('#o-many').textContent = $('#many').value; $('#score').textContent = `${g.right}/${g.rows.length}`;
  $('#verdict').textContent = [n('invented') && t(`Inventou ${n('invented')}.`, `Made up ${n('invented')}.`), n('wrong') && t(`Errou a fonte em ${n('wrong')}.`, `Wrong source in ${n('wrong')}.`), n('silent') && t(`Calou sem precisar em ${n('silent')}.`, `Went silent for no reason in ${n('silent')}.`)].filter(Boolean).join(' ') || t('Acertou todas, inclusive as que deveria recusar.', 'All correct, including the ones it should refuse.');
  $('#exam tbody').replaceChildren(...g.rows.map(r => { const td = el('td', { textContent: r.result === 'right' ? (r.want ? name(r.want) : t('Recusou, como devia', 'Refused, as it should')) : r.result === 'invented' ? t('Inventou: ', 'Made it up: ') + name(r.got) : r.result === 'silent' ? t('Calou: estava em ', 'Silent: it was in ') + name(r.want) : t('Fonte errada: ', 'Wrong source: ') + name(r.got) }); if (r.result !== 'right') td.style.color = '#B00020'; return el('tr', {}, el('td', { textContent: r.q }), td); }));
}
$('#min').oninput = $('#many').oninput = () => { exam(); path(); };
function draw() {
  if (lang !== en()) {
    const k = TIPS.findIndex(x => x.includes(question)); if (lang === undefined || k >= 0) question = $('#q').value = L(TIPS[Math.max(0, k)]);
    if (lang === undefined || SAMPLE.text.includes($('#d-text').value)) { $('#d-title').value = L(SAMPLE.title); $('#d-text').value = L(SAMPLE.text); } lang = en();
  }
  build(); path(); base(); exam();
}
mount('ia', code, draw);
