import { $, t, L, el, seg, options, mount } from '../base.js';
import * as R from './rules.js';
import code from './code.js';

let orgs = R.newOrgs(), at = 0, sector = 0, err = null, who = 0, ask = 2;
const org = () => orgs[at], put = o => { orgs = orgs.map((x, i) => i === at ? o : x); draw(); };
const day = left => new Date(Date.now() + left * 864e5).toLocaleDateString(t('pt-BR', 'en-US'), { day: 'numeric', month: 'short', year: 'numeric' });
const lower = s => s[0].toLowerCase() + s.slice(1), days = n => Math.abs(n) === 1 ? t('1 dia', '1 day') : t(`${Math.abs(n)} dias`, `${Math.abs(n)} days`);

function assess() {
  const o = org(), done = R.published(o), r = R.seal(done), left = done.filter(x => !x).length;
  seg('#orgs', orgs.map(x => L(x.name)), at, i => { at = i; err = null; draw(); });
  $('#crit').replaceChildren(...R.CRITERIA.map((c, i) => el('li', {}, el('label', {}, el('input', { type: 'checkbox', checked: done[i], onchange: e => { put(R.assess(o, i, e.target.checked)); $('#crit').children[i].querySelector('input').focus(); } }), el('span', { textContent: L(c.name) }), el('small', { textContent: c.essential ? t('essencial', 'essential') : '' })))));
  $('#seal').dataset.level = r.level; $('#seal b').textContent = L(R.LEVELS[r.level]); $('#seal span').textContent = r.index + '%';
  $('#why').textContent = r.blocked ? t('Falta um item essencial. Enquanto isso, não há selo.', 'An essential item is missing. Until then, there is no seal.') : left ? t('Essenciais em dia. O plano mostra o que falta para o ouro.', 'Essential items are in place. The plan shows what is left for gold.') : t('Tudo publicado. Nada a fazer até a próxima avaliação.', 'Everything is published. Nothing to do until the next review.');
}
function tasks() {
  const o = org(), all = R.plan(o), keys = Object.keys(R.SECTORS), list = all.filter(x => !sector || x.sector === keys[sector - 1]);
  options('#sector', [t('Todos', 'All'), ...Object.values(R.SECTORS).map(L)], sector);
  const open = all.filter(x => !x.done).length, late = all.filter(x => x.status === 'late').length;
  $('#count').textContent = `${L(o.name)}: ${open} ${open === 1 ? t('aberta', 'open') : t('abertas', 'open')}, ${late} ${late === 1 ? t('atrasada', 'overdue') : t('atrasadas', 'overdue')}, ${all.length - open} ${all.length - open === 1 ? t('concluída', 'done') : t('concluídas', 'done')}`;
  $('#tasks').replaceChildren(...(list.length ? list.map(x => {
    const text = x.status === 'done' ? t('Concluída', 'Done') : x.status === 'late' ? t(`Atrasada ${days(x.left)}`, `${days(x.left)} overdue`) : t(`Faltam ${days(x.left)}`, `${days(x.left)} left`);
    const li = el('li', {}, el('div', { className: 'top' }, el('b', { textContent: L(x.name) }), el('span', { className: 'tag', textContent: L(R.SECTORS[x.sector]) }), el('span', { className: 'note', textContent: t('até ', 'due ') + day(x.left) }), el('span', { className: 'status' + (x.status === 'late' ? ' no' : x.status === 'open' ? ' wait' : ''), textContent: text })));
    if (x.done) li.append(el('p', { className: 'proof', textContent: t('Prova: ', 'Evidence: ') + x.done.link }), el('button', { type: 'button', className: 'pill', style: 'justify-self:start', textContent: t('Reabrir', 'Reopen'), onclick: () => put(R.reopen(o, x.i)) }));
    else {
      const box = el('input', { type: 'text', inputMode: 'url', maxLength: 200, value: err?.i === x.i ? err.text : `https://transparencia.example.gov.br/${x.i + 1}` });
      li.append(el('form', { noValidate: true, onsubmit: e => { e.preventDefault(); const r = R.complete(o, x.i, box.value); err = r.ok ? null : { i: x.i, text: box.value }; put(r.org); if (!r.ok) $('#tasks .err').previousSibling.querySelector('input').focus(); } },
        el('label', {}, t('Endereço da publicação (já preenchido para o teste)', 'Address of the publication (already filled in for this test)'), box), el('button', { type: 'submit', className: 'main', textContent: t('Concluir', 'Complete') })));
      if (err?.i === x.i) { box.setAttribute('aria-invalid', 'true'); li.append(el('p', { className: 'err', role: 'alert', textContent: t('A tarefa continua aberta: falta um endereço completo, começando com https://', 'The task stays open: it needs a full address, starting with https://') })); }
    }
    return li;
  }) : [el('li', { className: 'empty', textContent: all.length ? t('Nenhuma tarefa deste setor. Escolha outro ou “Todos”.', 'No tasks for this department. Pick another one or “All”.') : t('Nada pendente. Desmarque um item na avaliação para criar uma tarefa.', 'Nothing pending. Untick an item in the assessment to create a task.') })]));
}
function report() {
  const o = org(), r = R.seal(R.published(o)), p = R.plan(o), say = { done: ['concluiu', 'completed'], reopen: ['reabriu', 'reopened'], found: ['marcou como publicado', 'marked as published'], missing: ['marcou como faltante', 'marked as missing'] };
  const table = (head, rows) => el('div', { className: 'scroll' }, el('table', {}, el('thead', {}, el('tr', {}, ...head.map(h => el('th', { textContent: h })))), el('tbody', {}, ...rows.map(c => el('tr', {}, ...c.map(v => el('td', { textContent: v })))))));
  const done = p.filter(x => x.done), open = p.filter(x => !x.done), kept = R.CRITERIA.filter((_, i) => o.found[i]).length;
  $('#paper').replaceChildren(el('h3', { textContent: t('Relatório de transparência', 'Transparency report') }), el('p', { textContent: `${L(o.name)}, ${day(0)}` }),
    el('p', { className: 'sum', textContent: t(`Índice de ${r.index}%. Situação: ${lower(L(R.LEVELS[r.level]))}. ${kept} de ${R.CRITERIA.length} itens já estavam publicados na avaliação.`, `Score of ${r.index}%. Status: ${lower(L(R.LEVELS[r.level]))}. ${kept} of ${R.CRITERIA.length} items were already published at the assessment.`) }),
    el('h4', { textContent: t('Cumprido no período', 'Completed in the period') }), done.length ? table([t('Item', 'Item'), t('Setor', 'Department'), t('Prova', 'Evidence')], done.map(x => [L(x.name), L(R.SECTORS[x.sector]), x.done.link])) : el('p', { className: 'note', textContent: t('Nenhuma tarefa concluída ainda.', 'No tasks completed yet.') }),
    el('h4', { textContent: t('Pendente', 'Pending') }), open.length ? table([t('Item', 'Item'), t('Setor', 'Department'), t('Prazo', 'Deadline')], open.map(x => [L(x.name), L(R.SECTORS[x.sector]), day(x.left) + (x.status === 'late' ? t(' (atrasada)', ' (overdue)') : '')])) : el('p', { className: 'note', textContent: t('Nada pendente.', 'Nothing pending.') }),
    el('h4', { textContent: t('Decisões registradas', 'Recorded decisions') }), o.log.length ? el('ol', { className: 'log' }, ...o.log.map((x, k) => el('li', { textContent: `${k + 1}. ${t('Você', 'You')} ${L(say[x.type])}: ${lower(L(R.CRITERIA[x.i].name))}` }))) : el('p', { className: 'note', textContent: t('Nenhuma ainda. Tudo que você mudar aparece aqui.', 'None yet. Everything you change shows up here.') }));
}
function peek() {
  const rows = R.TASKS.map(x => x.id), r = R.fetchTask(orgs[who].id, rows[ask]), owner = orgs.find(o => o.id === R.TASKS[ask].org);
  seg('#who', orgs.map(o => L(o.name)), who, i => { who = i; peek(); }); seg('#ids', rows, ask, i => { ask = i; peek(); });
  $('#req').textContent = `GET /tasks/${rows[ask]}\n\nSELECT * FROM task\nWHERE id = ${rows[ask]} AND org_id = ${orgs[who].id};`; $('#st').textContent = r.status === 200 ? '200 OK' : '404 Not Found'; $('#st').className = 'status' + (r.status === 200 ? '' : ' no');
  $('#st-why').textContent = r.row ? t(`Tarefa do próprio órgão: ${lower(L(R.CRITERIA[r.row.i].name))}.`, `The body’s own task: ${lower(L(R.CRITERIA[r.row.i].name))}.`) : t(`Essa tarefa é de ${L(owner.name)}. A resposta é “não encontrada”, e não “proibida”: dizer que é proibida já confirmaria que ela existe.`, `This task belongs to ${L(owner.name)}. The answer is “not found” rather than “forbidden”: saying forbidden would already confirm that it exists.`);
}
$('#sector').onchange = e => { sector = +e.target.value; tasks(); }; $('#print').onclick = () => print();
function draw() { assess(); tasks(); report(); peek(); }
mount('transparencia', code, draw);
