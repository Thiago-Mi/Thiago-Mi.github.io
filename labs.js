import { $, t } from './i18n.js';
import { fx as sfx } from './audio.js';
import * as L from './logic.js';
import { BOSS, ITEM, toCanvas } from './sprites.js';

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const en = () => t(0, 1);
const fx = { tap: ok => sfx(ok ? 'pick' : 'no') };
const money = c => (c / 100).toLocaleString(t('pt-BR', 'en-US'), { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const redraw = [];                                          // tudo que muda com o idioma

/* 1. Transparência */
{
  const on = L.CRITERIA.map((_, i) => ![1, 3, 6].includes(i)), list = $('#crit'), names = [['Sem selo', 'No seal'], ['Bronze', 'Bronze'], ['Prata', 'Silver'], ['Ouro', 'Gold']];
  L.CRITERIA.forEach((c, i) => {
    const box = el('input', { type: 'checkbox', checked: on[i] });
    box.onchange = () => { on[i] = box.checked; fx.tap(box.checked); show(true); };
    list.append(el('li', {}, el('label', {}, box, el('span'), el('small'))));
  });
  const show = pop => {
    const r = L.seal(on), s = $('#seal');
    [...list.children].forEach((li, i) => { const c = L.CRITERIA[i]; li.querySelector('span').textContent = c[en()]; li.querySelector('small').textContent = c[5] ? t('essencial', 'essential') : ''; });
    s.dataset.level = r.level; s.querySelector('b').textContent = t(...names[r.level]); s.querySelector('span').textContent = r.index + '%';
    if (pop) { s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); }
    $('#plan-why').textContent = r.blocked ? t('Falta um item essencial, então não há selo, qualquer que seja a nota.', 'An essential item is missing, so there is no seal, whatever the score.') : r.plan.length ? t('Itens essenciais em dia. O plano mostra o que falta para o ouro.', 'Essential items are in place. The plan shows what is left for gold.') : t('Tudo publicado. Nada a fazer até a próxima avaliação.', 'Everything is published. Nothing to do until the next review.');
    $('#plan').replaceChildren(...r.plan.map(i => el('li', {}, el('b', { textContent: L.CRITERIA[i][2 + en()] }), ' ' + t('publica', 'publishes') + ': ' + L.CRITERIA[i][en()].toLowerCase())));
  };
  redraw.push(show);
}

/* 2. Escuta */
{
  const box = $('#msg'), out = $('#msg-out'), ex = [
    ['O poste da rua da escola está apagado há um mês e o buraco na calçada só aumenta.', 'The street light by the school has been out for a month and the pothole on the sidewalk keeps growing.'],
    ['Fui ao posto e não tinha remédio. Fiquei duas horas na fila e ninguém atende o telefone.', 'I went to the clinic and there was no medicine. I spent two hours in the queue and nobody answers the phone.'],
    ['O ônibus não passa mais no bairro e o mato tomou conta do ponto.', 'The bus no longer comes to our neighbourhood and weeds have taken over the stop.'],
    ['Queria parabenizar a banda pela apresentação de domingo.', 'I would like to congratulate the band on Sunday’s concert.']];
  const pills = ex.map((x, i) => el('button', { type: 'button', className: 'pill', textContent: i + 1, onclick: () => { box.value = x[en()]; fx.tap(true); show(); } })); $('#msg-ex').append(...pills);
  const show = () => {
    const v = box.value, r = L.classify(v), nodes = []; let p = 0;
    for (const [a, z] of r.marks) { nodes.push(v.slice(p, a), el('mark', { textContent: v.slice(a, z) })); p = z; }
    out.replaceChildren(...nodes, v.slice(p));
    $('#themes').replaceChildren(...(r.found.length ? r.found.map(f => el('li', { textContent: L.THEMES[f.i][en()] })) :
      [el('li', { className: 'none', textContent: v.trim() ? t('Nenhum tema reconhecido: vai para uma pessoa ler', 'No topic recognised: goes to a person to read') : t('Escreva ou escolha um exemplo acima', 'Type something or pick an example above') })]));
  };
  box.oninput = show;
  redraw.push(() => { const k = ex.findIndex(x => x.includes(box.value)); if (!box.value || k >= 0) box.value = ex[Math.max(0, k)][en()]; pills.forEach((p, i) => { p.ariaLabel = t('Exemplo ', 'Example ') + (i + 1); }); show(); });
}

/* 3. ERP */
{
  const f = $('#erp-form'), svg = $('#erp-chart');
  const show = () => {
    const v = Object.fromEntries([...new FormData(f)].map(([k, x]) => [k, +x])), M = 36, val = m => L.contract(v, m).cents, all = Array.from({ length: M }, (_, i) => val(i + 1)), max = Math.max(...all) * 1.12;
    f.querySelectorAll('output').forEach(o => { const x = v[o.dataset.for]; o.textContent = o.dataset.for === 'base' ? money(x * 100) : ['raise', 'add'].includes(o.dataset.for) ? x.toLocaleString(t('pt-BR', 'en-US')) + '%' : t('mês ', 'month ') + x; });
    const X = m => 6 + (m - 1) / M * 588, Y = c => 190 - c / max * 170; let d = `M6 190`;
    all.forEach((c, i) => d += `V${Y(c)}H${X(i + 2)}`);
    const r = L.contract(v, v.month), x = X(v.month) + 8;
    svg.innerHTML = `<path class="area" d="${d}V190Z"/><path class="line" d="${d.replace('M6 190V', 'M6 ')}"/><path class="cursor" d="M${x} 196V10"/><circle cx="${x}" cy="${Y(r.cents)}" r="8"/>`;
    $('#erp-value').textContent = money(r.cents);
    $('#erp-trace').replaceChildren(el('li', {}, el('b', { textContent: money(v.base * 100) }), ' ' + t('valor assinado no contrato', 'amount signed in the contract')),
      ...r.steps.map(s => el('li', {}, el('b', { textContent: money(s.cents) }), ' ' + (s.kind === 'add' ? t(`depois do aditivo de ${s.pct}% no mês ${s.m}`, `after the ${s.pct}% amendment in month ${s.m}`) : t(`depois do reajuste anual de ${s.pct.toLocaleString('pt-BR')}% no mês ${s.m}`, `after the ${s.pct}% yearly adjustment in month ${s.m}`)))));
  };
  f.oninput = show; f.onsubmit = e => e.preventDefault(); redraw.push(show);
}

/* 4. IA */
{
  const f = $('#ask'), box = f.elements.q, out = $('#answer');
  const sug = [['O que é multitenant aqui?', 'Where is multitenant used?'], ['Qual é a pesquisa com ECG?', 'What is the ECG research?'], ['Quem usa pgvector?', 'Where is pgvector used?'], ['Ele programa em COBOL?', 'Does he code in COBOL?']];
  const docs = () => [...document.querySelectorAll('[data-doc]')].map(n => ({ title: n.closest('section').querySelector('h2,h3').textContent, text: (n.matches('.stack') ? t('Tecnologias: ', 'Technologies: ') : '') + n.textContent.replace(/\s+/g, ' ').trim(), id: n.closest('[id]').id }));
  const show = () => {
    const q = box.value.trim(); if (!q) return idle();
    const D = docs(), r = L.search(D, q); fx.tap(r.hits.length > 0);
    if (!r.hits.length) return out.replaceChildren(el('p', { className: 'refuse', textContent: t('Não sei. Nada nesta página responde a isso.', 'I don’t know. Nothing on this page answers that.') }), el('p', { className: 'note', textContent: t('É assim que deve ser: recusar é melhor do que inventar. Para essa, o melhor é perguntar direto ao Thiago.', 'That is by design: refusing beats making things up. For this one, better ask Thiago directly.') }));
    out.replaceChildren(...r.hits.map((h, i) => el('blockquote', {}, el('p', { textContent: D[h.i].text }), el('a', { href: '#' + D[h.i].id, textContent: `[${i + 1}] ${t('Fonte', 'Source')}: ${D[h.i].title}` }))));
  };
  const idle = () => out.replaceChildren(el('p', { className: 'note', textContent: t('Escolha uma pergunta ou escreva a sua. A última da lista é uma armadilha.', 'Pick a question or write your own. The last one is a trap.') }));
  f.onsubmit = e => { e.preventDefault(); show(); };
  redraw.push(() => { $('#ask-ex').replaceChildren(...sug.map(s => el('button', { type: 'button', className: 'pill', textContent: s[en()], onclick: () => { box.value = s[en()]; show(); } }))); box.value = ''; idle(); });
}

/* 5. Dashboards */
{
  let role = 0; const seg = $('#roles');
  const show = () => {
    const s = L.scope(role);
    seg.replaceChildren(...L.ROLES.map((r, i) => el('button', { type: 'button', textContent: r[en()], ariaPressed: String(i === role), onclick: () => { role = i; fx.tap(true); show(); seg.children[i].focus(); } })));
    $('#dash-total').textContent = s.total; $('#dash-sql').textContent = 'WHERE ' + (s.sql ? t('entidade_id ', 'entity_id ') + s.sql : '1 = 0');
    $('#bars').replaceChildren(...L.ENTITIES.map((e, i) => { const see = s.ids.includes(i), li = el('li', { className: see ? '' : 'off' }, el('span', { textContent: e[en()] }), el('i'), el('b', { textContent: see ? e[2] : t('fora do escopo', 'out of scope') })); li.style.setProperty('--v', see ? e[2] / 412 : 0); return li; }));
    $('#dash-note').textContent = s.ids.length ? t('O corte acontece no servidor. A tela nunca recebe o que não pode mostrar.', 'Filtering happens on the server. The screen never receives what it may not show.') : t('Usuário sem entidade não vê nada. O erro comum é o contrário: filtro vazio virar “vê tudo”.', 'A user with no entity sees nothing. The common bug is the opposite: an empty filter becoming “sees everything”.');
  };
  redraw.push(show);
}

/* 6. ECG */
{
  const cv = $('#ecg-cv'), c = cv.getContext('2d'); let kind = 0, f, done = false, right = 0, total = 0, t0 = 0, raf;
  const paint = now => {
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), s = getComputedStyle(document.documentElement);
    if (cv.width !== Math.round(r.width * d)) { cv.width = r.width * d; cv.height = r.height * d; }
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, r.width, r.height);
    const sec = r.width < 560 ? 3.6 : 6, p = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : Math.min(1, (now - t0) / 1300), base = r.height * .68, k = r.height * .46;
    c.strokeStyle = s.getPropertyValue('--trace'); c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath();
    for (let x = 0; x <= r.width * p; x++) c.lineTo(x, base - f(x / r.width * sec) * k); c.stroke();
    if (p < 1) { c.fillStyle = s.getPropertyValue('--red'); c.beginPath(); c.arc(r.width * p, base - f(p * sec) * k, 6, 0, 7); c.fill(); raf = requestAnimationFrame(paint); }
  };
  const start = () => { cancelAnimationFrame(raf); t0 = performance.now(); raf = requestAnimationFrame(paint); };
  const next = () => { let k; do k = Math.floor(Math.random() * 4); while (k === kind && total); kind = k; f = L.ecg(kind); done = false; start(); show(); };
  const show = () => {
    $('#ecg-opts').replaceChildren(...L.RHYTHMS.map((r, i) => el('button', { type: 'button', textContent: r[en()], disabled: done, className: done ? (i === kind ? 'right' : i === done.pick ? 'wrong' : '') : '', onclick: () => { done = { pick: i }; total++; if (i === kind) right++; fx.tap(i === kind); show(); $('#ecg-next').focus({ preventScroll: true }); } })));
    $('#ecg-say').textContent = done ? (done.pick === kind ? t('Acertou. ', 'Correct. ') : t(`Era ${L.RHYTHMS[kind][0].toLowerCase()}. `, `It was ${L.RHYTHMS[kind][1].toLowerCase()}. `)) + L.RHYTHMS[kind][2 + en()] : t('Que ritmo é este? Escolha uma opção.', 'Which rhythm is this? Pick one.');
    $('#ecg-score').textContent = total ? t(`${right} de ${total}`, `${right} of ${total}`) : '';
    $('#ecg-next').textContent = done ? t('Gerar outro exame', 'Generate another exam') : t('Pular este', 'Skip this one');
  };
  $('#ecg-next').onclick = next; redraw.push(show); next();
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { start(); o.disconnect(); } }, { threshold: .5 }).observe(cv);
  addEventListener('resize', () => { t0 = 0; raf = requestAnimationFrame(paint); }); document.addEventListener('themechange', () => { t0 = 0; raf = requestAnimationFrame(paint); });
}

/* 7. Caminho de um pedido pelas quatro camadas */
{
  const S = [
    { name: ['Abrir um painel', 'Open a dashboard'], steps: [[0, 'A tela pede os dados do mês.', 'The screen asks for this month’s data.'], [1, 'A API confere quem é a pessoa e quais entidades ela pode ver.', 'The API checks who is asking and which entities they may see.'], [2, 'Uma consulta só traz tudo, já filtrado. O resultado fica guardado para a próxima vez.', 'A single query returns everything, already filtered. The result is cached for next time.'], [0, 'O painel aparece com o recorte certo.', 'The dashboard shows up with the right scope.']] },
    { name: ['Emitir relatório em PDF', 'Issue a PDF report'], steps: [[0, 'A pessoa clica em emitir.', 'Someone clicks issue.'], [1, 'A API põe o trabalho numa fila (Celery) e responde na hora. Ninguém fica olhando a tela travada.', 'The API queues the job (Celery) and answers right away. Nobody stares at a frozen screen.'], [2, 'Em segundo plano, o servidor lê os números direto do banco.', 'In the background, the server reads the figures straight from the database.'], [1, 'O PDF é montado e registrado no histórico.', 'The PDF is built and logged in the history.'], [0, 'A tela avisa que está pronto.', 'The screen says it is ready.']] },
    { name: ['Perguntar à base de documentos', 'Ask the document base'], steps: [[0, 'A pessoa escreve a pergunta.', 'Someone writes a question.'], [1, 'A API mede o quanto o assunto é sensível.', 'The API rates how sensitive the topic is.'], [2, 'O pgvector acha os trechos mais próximos em significado.', 'pgvector finds the passages closest in meaning.'], [3, 'Assunto sensível fica no modelo local. O resto pode ir para a nuvem.', 'Sensitive topics stay on the local model. The rest may go to the cloud.'], [0, 'A resposta chega com a fonte citada, ou com um “não sei”.', 'The answer arrives with its source, or with an “I don’t know”.']] }
  ];
  let cur = 0, timer; const lay = [...document.querySelectorAll('#layers li')], log = $('#log');
  const run = (i, quick) => {
    cur = i; clearTimeout(timer); lay.forEach(l => l.classList.remove('lit', 'seen'));
    [...$('#flows').children].forEach((n, k) => n.ariaPressed = String(k === i));
    log.replaceChildren(...S[i].steps.map(s => el('li', { textContent: s[1 + en()] })));
    const go = k => { lay.forEach(l => l.classList.remove('lit')); if (k >= S[i].steps.length) return; lay[S[i].steps[k][0]].classList.add('lit', 'seen'); log.children[k].classList.add('on'); if (!quick) fx.tap(true); timer = setTimeout(go, quick ? 0 : 1100, k + 1); };
    go(0);
  };
  redraw.push(() => { $('#flows').replaceChildren(...S.map((s, i) => el('button', { type: 'button', textContent: s.name[en()], onclick: () => run(i) }))); run(cur, true); });
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { run(cur); o.disconnect(); } }, { threshold: .4 }).observe($('#layers'));
}

/* Idas ao banco */
{
  const f = $('#trips'); const show = () => { const n = +f.elements.rows.value, ms = +f.elements.ms.value, a = (n + 1) * ms, fmt = v => v >= 1000 ? (v / 1000).toLocaleString(t('pt-BR', 'en-US'), { maximumFractionDigits: 1 }) + ' s' : v + ' ms';
    f.querySelector('[data-o=rows]').textContent = n; f.querySelector('[data-o=ms]').textContent = ms + ' ms'; $('#trip-a').textContent = fmt(a); $('#trip-b').textContent = fmt(ms); $('#trip-an').textContent = n + 1;
    $('#trip-bar').style.setProperty('--v', Math.max(.004, ms / a)); };
  f.oninput = show; f.onsubmit = e => e.preventDefault(); redraw.push(show);
}

document.addEventListener('langchange', () => redraw.forEach(r => r()));

/* Os itens do jogo, ao lado de cada demonstração */
for (const s of document.querySelectorAll('.say')) { const n = toCanvas(ITEM[s.parentElement.id](), 1); n.className = 'relic'; n.ariaHidden = 'true'; s.prepend(n); }
for (const n of document.querySelectorAll('[data-boss]')) { const k = toCanvas(BOSS[n.dataset.boss](), 1); k.className = 'foe'; k.ariaHidden = 'true'; n.append(k); }
