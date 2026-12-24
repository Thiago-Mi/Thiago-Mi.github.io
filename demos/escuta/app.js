import { $, t, L, el, en, seg, options, mount, wait } from '../base.js';
import * as R from './rules.js';
import code from './code.js';

/* importar */
const SAMPLES = [
  { name: ['Planilha da ouvidoria', 'Ombudsman spreadsheet'], text: ['canal;mensagem\nSite;O poste da rua da escola está apagado há um mês\nSite;"Fui ao posto e não tinha remédio; fiquei duas horas na fila"\nPresencial;O buraco na calçada só aumenta\nPresencial;Queria parabenizar a banda pela apresentação de domingo\nSite;O ônibus não passa mais no bairro', 'channel;message\nWebsite;The street light by the school has been out for a month\nWebsite;"The clinic had no medicine; I spent two hours in the queue"\nFront desk;The pothole on the sidewalk keeps growing\nFront desk;Congratulations to the band on Sunday’s concert\nWebsite;The bus no longer comes to our neighbourhood'] },
  { name: ['Aplicativo (JSON)', 'App (JSON)'], text: ['[\n  { "canal": "App", "texto": "Falta professor de matemática na escola do centro" },\n  { "canal": "App", "texto": "O buraco na calçada só aumenta!" },\n  { "canal": "App", "texto": "A praça virou depósito de sofá velho" },\n  { "canal": "App", "texto": "Ninguém atende o telefone da prefeitura" }\n]', '[\n  { "channel": "App", "text": "The downtown school has no maths teacher" },\n  { "channel": "App", "text": "The pothole on the sidewalk keeps growing!" },\n  { "channel": "App", "text": "The square is now a dump for old sofas" },\n  { "channel": "App", "text": "Nobody answers the phone at city hall" }\n]'] },
  { name: ['Mensagens soltas', 'Loose messages'], text: ['O mato tomou conta do ponto de ônibus\nMeu exame está marcado há seis meses\nTem uma árvore quase caindo na minha rua', 'Weeds have taken over the bus stop\nMy appointment has been pending for six months\nA tree is about to fall on my street'] }
];
let sample = 1, rules = R.RULES, list = [], topic = null, rule = 5, note = null, lang;
const used = new Set([0]);                       // exemplos já importados, para trocar de idioma sem perder nada
const load = (text, own) => { const r = R.read(text); if (r.error) return { bad: ['O texto parece JSON, mas está incompleto. Confira chaves, aspas e vírgulas.', 'This looks like JSON but it is incomplete. Check the braces, quotes and commas.'] }; const m = R.merge(list, r.rows), old = list.length; list = m.list.map((x, i) => i < old ? x : { ...x, own }); return { ...m, format: r.format }; };
function intake() {
  seg('#samples', SAMPLES.map(s => L(s.name)), sample, i => { sample = i; $('#raw').value = L(SAMPLES[i].text); intake(); });
  if (!note) return void ($('#loaded').textContent = t('A planilha já foi importada. Importe agora a do aplicativo.', 'The spreadsheet is already in. Now import the one from the app.'));
  const n = (k, one, many) => `${k} ${k === 1 ? L(one) : L(many)}`;
  $('#loaded').textContent = note.bad ? L(note.bad) : !note.format ? t('Cole algum texto antes de importar.', 'Paste some text before importing.') : `${note.format}: ` + [n(note.added, ['nova', 'new'], ['novas', 'new']), note.repeated && n(note.repeated, ['repetida, ignorada', 'repeat, skipped'], ['repetidas, ignoradas', 'repeats, skipped']), note.empty && n(note.empty, ['vazia', 'empty'], ['vazias', 'empty']), note.over && n(note.over, ['além do limite de 200', 'over the limit of 200'], ['além do limite de 200', 'over the limit of 200'])].filter(Boolean).join(', ') + '.';
}
$('#load').onclick = () => { const raw = $('#raw').value, k = SAMPLES.findIndex(s => s.text.includes(raw)); if (k >= 0) used.add(k); note = load(raw, k < 0); draw(); };

/* ler */
function reading() {
  const all = list.map(m => ({ ...m, ...R.classify(rules, m.text) })), q = R.fold($('#find').value.trim()), hand = rules.length;
  const inTopic = (m, i) => i === hand ? !m.found.length : m.found.includes(i), rows = [...rules.map(r => L(r.name)), t('Para uma pessoa', 'For a person')].map((name, i) => ({ name, i, n: all.filter(m => inTopic(m, i)).length })), top = Math.max(1, ...rows.map(r => r.n));
  $('#topics').replaceChildren(...rows.map(r => { const b = el('button', { type: 'button', onclick: () => { topic = topic === r.i ? null : r.i; reading(); $('#topics').children[r.i].focus(); } }, el('span', { textContent: r.name }), el('i'), el('b', { textContent: r.n })); b.style.setProperty('--v', r.n / top); b.setAttribute('aria-pressed', topic === r.i); return b; }));
  const hits = all.filter(m => (topic === null || inTopic(m, topic)) && (!q || R.fold(m.text).includes(q)));
  $('#shown').textContent = t(`${hits.length} de ${all.length} mensagens`, `${hits.length} of ${all.length} messages`) + (topic === null ? '' : `: ${rows[topic].name}`);
  $('#list').replaceChildren(...(hits.length ? hits.map(m => { const p = el('p'); let k = 0; for (const [a, z] of m.marks) { p.append(m.text.slice(k, a), el('mark', { textContent: m.text.slice(a, z) })); k = z; } p.append(m.text.slice(k));
    return el('li', {}, p, el('div', { className: 'tags' }, ...(m.found.length ? m.found.map(i => el('span', { className: 'tag', textContent: L(rules[i].name) })) : [el('span', { className: 'tag hand', textContent: t('Para uma pessoa', 'For a person') })]), el('span', { className: 'note', textContent: m.channel }))); })
    : [el('li', { className: 'empty', textContent: q ? t('Nenhuma mensagem com essa busca. Tente outra palavra.', 'No message matches this search. Try another word.') : t('Nenhuma mensagem neste tema. Importe mais ou escolha outro.', 'No messages on this topic. Import more or pick another one.') })]));
}
$('#find').oninput = reading;

/* regras */
const withWord = w => rules.map((r, i) => i === rule && !r.words.includes(w) ? { ...r, words: [...r.words, w] } : r);
const moves = n => n === 1 ? t('1 mensagem muda de tema.', '1 message changes topic.') : t(`${n} mensagens mudam de tema.`, `${n} messages change topic.`);
function effect(said) {
  const raw = $('#word').value, w = R.cleanWord(raw);
  $('#effect').textContent = said || (!raw.trim() ? t('Escreva uma palavra para ver o efeito.', 'Type a word to see its effect.') : !w ? t('Use de 2 a 30 letras ou números, com * só no fim.', 'Use 2 to 30 letters or numbers, with * only at the end.') : rules[rule].words.includes(w) ? t('Esta palavra já está neste tema.', 'This word is already in this topic.') : `“${w}” ` + t('em', 'in') + ` ${L(rules[rule].name)}: ` + moves(R.changed(rules, withWord(w), list)));
}
function editing(said) {
  options('#rule', rules.map(r => L(r.name)), rule);
  $('#words').replaceChildren(...rules[rule].words.map(w => el('button', { type: 'button', textContent: w, ariaLabel: t('Retirar ', 'Remove ') + w, onclick: () => { const next = rules.map((r, i) => i === rule ? { ...r, words: r.words.filter(x => x !== w) } : r), n = R.changed(rules, next, list); rules = next; reading(); editing(t(`“${w}” saiu. `, `“${w}” removed. `) + moves(n)); } })));
  effect(said);
}
$('#rule').onchange = e => { rule = +e.target.value; editing(); }; $('#word').oninput = () => effect();
$('#new').onsubmit = e => { e.preventDefault(); const w = R.cleanWord($('#word').value); if (!w || rules[rule].words.includes(w)) return effect(); const next = withWord(w), n = R.changed(rules, next, list); rules = next; $('#word').value = ''; reading(); editing(t(`“${w}” gravada. `, `“${w}” saved. `) + moves(n)); };
$('#undo').onclick = () => { rules = R.RULES; reading(); editing(t('Regras iniciais de volta.', 'Original rules restored.')); };

/* portal: a página abaixo é HTML de verdade, e a verificação procura nela */
const FAULTS = [['Esconder o link de despesas', 'Hide the spending link'], ['Deixar a receita desatualizada', 'Leave revenue out of date'], ['Trocar a tabela de contratos por imagem', 'Replace the contracts table with an image'], ['Tirar o contato da ouvidoria', 'Remove the ombudsman contact']];
const faults = [false, true, true, false]; let last = null, now = null, turn = 0, busy = false;
const iso = ago => new Date(Date.now() - ago * 864e5).toISOString().slice(0, 10), date = s => new Date(s + 'T12:00').toLocaleDateString(t('pt-BR', 'en-US'));
const CHECKS = [
  { name: ['Despesas a um clique', 'Spending one click away'], find: p => p.querySelector('nav a[href*="spending"]'), ok: n => !!n, say: n => n ? t('link encontrado no menu', 'link found in the menu') : t('nenhum link no menu', 'no link in the menu') },
  { name: ['Receita dos últimos 30 dias', 'Revenue from the last 30 days'], find: p => p.querySelector('[data-block=revenue] time'), ok: n => !!n && Date.now() - new Date(n.dateTime) < 31 * 864e5, say: n => n ? t('última data: ', 'last date: ') + n.textContent : t('sem data', 'no date') },
  { name: ['Contratos em texto pesquisável', 'Contracts as searchable text'], find: p => p.querySelector('[data-block=contracts] :is(table,svg)'), ok: n => n?.matches('table') && n.rows.length > 1, say: n => n?.matches('table') ? t(`${n.rows.length - 1} contratos em tabela`, `${n.rows.length - 1} contracts in a table`) : t('é uma imagem: ninguém pesquisa nem copia', 'it is an image: nobody can search or copy it') },
  { name: ['Contato da ouvidoria', 'Ombudsman contact'], find: p => p.querySelector('a[href^="tel:"]'), ok: n => !!n, say: n => n ? n.textContent : t('nenhum telefone na página', 'no phone number on the page') }
];
function portal() {
  $('#faults').replaceChildren(...FAULTS.map((f, i) => el('label', { className: 'check' }, el('input', { type: 'checkbox', checked: faults[i], onchange: e => { faults[i] = e.target.checked; now = null; site(); outcome(); } }), el('span', { textContent: L(f) })))); site(); outcome();
}
function site() {
  const seen = iso(faults[1] ? 74 : 3), row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
  $('#portal').innerHTML = `<header>${t('Portal da Transparência de Vila Nova', 'Vila Nova Transparency Portal')}</header><nav>${faults[0] ? '' : `<a href="#spending">${t('Despesas', 'Spending')}</a>`}<a href="#people">${t('Servidores', 'Staff')}</a><a href="#tenders">${t('Licitações', 'Tenders')}</a></nav><div><p data-block="revenue">${t('Receita atualizada em', 'Revenue updated on')} <time datetime="${seen}">${date(seen)}</time></p><div data-block="contracts"><b>${t('Contratos', 'Contracts')}</b>${faults[2] ? `<svg viewBox="0 0 300 64" width="100%" role="img" aria-label="${t('Foto de uma tabela', 'Photo of a table')}"><rect width="300" height="64" fill="#DDD9CF"/><g fill="#A9A59A">${[12, 28, 44].map(y => `<rect x="14" y="${y}" width="${120 - y}" height="6"/><rect x="160" y="${y}" width="${60 + y}" height="6"/>`).join('')}</g></svg>` : `<table><thead>${row(t('Número', 'Number'), t('Objeto', 'Subject'))}</thead><tbody>${row('014/2026', t('Transporte escolar', 'School transport'))}${row('021/2026', t('Iluminação pública', 'Street lighting'))}</tbody></table>`}</div>${faults[3] ? '' : `<p>${t('Ouvidoria', 'Ombudsman')}: <a href="tel:162">${t('ligue 162', 'call 162')}</a></p>`}</div>`;
}
$('#portal').onclick = e => { if (e.target.closest('a')) e.preventDefault(); };
function outcome(upTo = CHECKS.length) {
  const diff = now && R.compare(last, now.map(x => x.ok));
  $('#round').textContent = busy ? t('Verificando...', 'Checking...') : now ? t(`Verificação ${turn}: ${now.filter(x => x.ok).length} de ${CHECKS.length} itens em ordem.`, `Check ${turn}: ${now.filter(x => x.ok).length} of ${CHECKS.length} items in order.`) : turn ? t('O portal mudou. Verifique de novo para comparar.', 'The portal changed. Check again to compare.') : t('Ainda não verificado.', 'Not checked yet.');
  $('#result').replaceChildren(...(now || []).slice(0, upTo).map((x, i) => el('li', {}, el('span', { className: 'status' + (x.ok ? '' : ' no'), textContent: x.ok ? t('Passou', 'Passed') : t('Falhou', 'Failed') }), el('div', {}, el('b', { textContent: L(CHECKS[i].name) }), el('small', { textContent: x.say() })), el('em', { textContent: diff[i] === 'fixed' ? t('corrigido', 'fixed') : diff[i] === 'broke' ? t('piorou', 'got worse') : '' }))));
}
let before = null;
$('#run').onclick = async () => {
  if (busy) return; busy = true; $('#run').disabled = true; last = before; turn++;
  now = CHECKS.map(c => { const n = c.find($('#portal')); return { n, ok: !!c.ok(n), say: () => c.say(c.find($('#portal'))) }; });
  for (let i = 0; i < CHECKS.length; i++) { now[i].n?.classList.add('hit'); outcome(i); await wait(420); now[i].n?.classList.remove('hit'); }
  before = now.map(x => x.ok); busy = false; $('#run').disabled = false; outcome();
};

// ao trocar o idioma, os exemplos trocam junto; o que a pessoa colou fica
function draw() {
  if (lang !== en()) { const mine = lang !== undefined && !SAMPLES.some(s => s.text.includes($('#raw').value)); if (!mine) $('#raw').value = L(SAMPLES[sample].text); lang = en(); list = list.filter(m => m.own); note = null; used.forEach(i => load(L(SAMPLES[i].text))); }
  intake(); reading(); editing(); portal();
}
mount('escuta', code, draw);
