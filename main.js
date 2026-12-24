import { $, t, setLang, firstLang } from './i18n.js';
import { LINES, TECHS, PROJECTS, ROLES, SKILLS, PUBLIC, JOBS, EDU, PAPER, PIPELINE, RESULTS } from './data.js';
import { RHYTHMS, signal, peaks, random } from './demos/ecg/rules.js';
import { wide, tall } from './map.js';
import { chime, toggle, on as sounding } from './sound.js';
import { L, COL, dots, langQuery } from './ui.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement, net = $('#net'), top = $('#top');
const project = id => PROJECTS.find(p => p.id === id), demo = id => `demos/${id}/${langQuery()}`;
const jump = ids => ids.map(id => `<button type="button" data-go="${id}">${L(project(id).short)}</button>`).join('');

/* ---------- mapa: a mesma rede em dois desenhos ---------- */
let sel = null;
function draw() {
  const big = innerWidth >= 1100, m = big ? wide() : tall(net.clientWidth || 320), d = p => 'M' + p.map(q => q.join(' ')).join('L');
  net.setAttribute('viewBox', `0 ${m.y0 || 0} ${m.w} ${m.h}`); if (big) net.removeAttribute('height'); else net.setAttribute('height', m.h);
  net.innerHTML = m.paths.map((p, l) => `<path id="tr${l}" class="track" data-line="${l}" pathLength="1" d="${d(p)}" stroke="${COL(l)}" style="animation-delay:${l * .12}s"/>`).join('') +
    m.paths.map((p, l) => `<rect class="train" data-line="${l}" x="-13" y="-2.5" width="26" height="5" rx="2.5"><animateMotion dur="${16 + l * 3}s" repeatCount="indefinite" rotate="auto" keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="linear"><mpath href="#tr${l}"/></animateMotion></rect>`).join('') +
    m.techs.map((s, i) => { const k = TECHS[i], hw = k.name.length * 4.3 + 12; return `<g class="stop" tabindex="0" role="button" data-tech="${i}" style="--d:${big ? .3 + s.x / 1500 : .1}s" aria-label="${k.name}, ${L(LINES[k.line].name)}"><rect class="hit" rx="6" ${big ? `x="${s.x - hw}" y="${s.ty < s.y ? s.y - 32 : s.y - 12}" width="${hw * 2}" height="44"` : `x="0" y="${s.y - 20}" width="${m.w}" height="40"`}/><circle cx="${s.x}" cy="${s.y}" r="7.5"/><text x="${s.tx}" y="${s.ty}" text-anchor="${s.a}">${k.name}</text></g>`; }).join('') +
    m.hubs.map((s, i) => { const p = PROJECTS[i]; return `<g class="stop hub" tabindex="0" role="button" data-project="${p.id}" style="--d:${big ? .3 + s.x / 1500 : .1}s" aria-label="${L(p.name)}">${s.flat ? `<rect class="hit" rx="6" x="0" y="${s.y - 20}" width="${m.w}" height="40"/><rect class="cap" x="${s.flat[0] - 12}" y="${s.y - 12}" width="${s.flat[1] - s.flat[0] + 24}" height="24" rx="12"/>` : `<rect class="hit" rx="6" x="${s.x - 72}" y="${s.y1 - 58}" width="150" height="28"/><rect class="hit" rx="6" x="${s.x - 22}" y="${s.y1 - 20}" width="44" height="${s.y2 - s.y1 + 40}"/><rect class="cap" x="${s.x - 13}" y="${s.y1 - 14}" width="26" height="${s.y2 - s.y1 + 28}" rx="13"/>`}<text x="${s.tx}" y="${s.ty}" text-anchor="${s.a}">${L(p.short)}</text></g>`; }).join('');
  light();
}

/* ---------- seleção: acende o que se conecta e explica no painel ---------- */
function light() {
  const on = (q, f) => net.querySelectorAll(q).forEach(n => n.classList.toggle('on', !!f(n))), [k, v] = sel || [];
  const lines = !k ? [] : k === 'line' ? [v] : k === 'role' ? ROLES[v].lines : k === 'tech' ? [TECHS[v].line] : project(v).lines;
  const hubs = !k ? [] : k === 'line' ? PROJECTS.filter(p => p.lines.includes(v)).map(p => p.id) : k === 'role' ? ROLES[v].show : k === 'tech' ? TECHS[v].used : [v];
  net.classList.toggle('picked', !!k); top.classList.toggle('idle', !k);
  on('[data-line]', n => lines.includes(+n.dataset.line)); on('[data-project]', n => hubs.includes(n.dataset.project));
  on('[data-tech]', n => { const x = TECHS[n.dataset.tech]; return k === 'tech' ? +n.dataset.tech === v : k === 'project' ? x.used.includes(v) : lines.includes(x.line); });
  net.querySelectorAll('.stop').forEach(n => { const s = k === 'tech' ? +n.dataset.tech === v : k === 'project' && n.dataset.project === v; n.classList.toggle('sel', s); n.setAttribute('aria-pressed', s); });
  document.querySelectorAll('#legend button').forEach((b, i) => b.setAttribute('aria-pressed', k === 'line' && v === i));
  document.querySelectorAll('#roles button').forEach((b, i) => b.setAttribute('aria-pressed', k === 'role' && v === i));
}
function tell() {
  const [k, v] = sel || []; let h;
  if (!k) h = `<h2>${t('Escolha uma estação', 'Pick a station')}</h2><p>${t('Clique em uma tecnologia para ver onde usei, ou em um projeto para ver o que ele resolve.', 'Click a technology to see where I used it, or a project to see what it solves.')}</p><p class="can">${t(`${LINES.length} áreas, ${TECHS.length} tecnologias, ${PROJECTS.length} projetos.`, `${LINES.length} areas, ${TECHS.length} technologies, ${PROJECTS.length} projects.`)}</p><div class="go">${jump(['analises', 'ecg', 'ia'])}</div>`;
  if (k === 'tech') { const x = TECHS[v], n = x.used.length; h = `<h2>${dots([x.line])}${x.name}</h2><p>${n === 1 ? t('Usei em um projeto, para:', 'I used it in one project, for:') : t(`Usei em ${n} projetos, para:`, `I used it in ${n} projects, for:`)}</p><ul class="uses">${x.used.map(id => `<li><button type="button" data-go="${id}">${L(project(id).short)}</button><span>${L(project(id).skill)}</span></li>`).join('')}</ul>`; }
  if (k === 'project') { const p = project(v); h = `<h2>${dots(p.lines)}${L(p.name)}</h2><p>${L(p.does)}</p><p class="can">${TECHS.filter(x => x.used.includes(v)).map(x => x.name).join(', ')}</p><div class="go"><a href="${demo(v)}">${t('Abrir a demonstração', 'Open the demo')}</a></div>`; }
  if (k === 'line') h = `<h2>${dots([v])}${L(LINES[v].name)}</h2><p>${L(LINES[v].does)}</p><p class="can">${LINES[v].also.map(L).join(', ')}.</p><div class="go">${jump(PROJECTS.filter(p => p.lines.includes(v)).map(p => p.id))}</div>`;
  if (k === 'role') h = `<h2>${dots(ROLES[v].lines)}${L(ROLES[v].name)}</h2><p>${L(ROLES[v].does)}</p><div class="go">${jump(ROLES[v].show)}</div>`;
  $('#info').innerHTML = h;
}
function pick(k, v) {
  sel = !k || sel && sel[0] === k && sel[1] === v ? null : [k, v]; light(); tell();
  if (sel && innerWidth < 700 && (k === 'tech' || k === 'project')) keep(net.querySelector(`[data-${k}="${v}"]`));
  if (sel) chime(k === 'project' ? project(v).lines : k === 'role' ? ROLES[v].lines : [k === 'tech' ? TECHS[v].line : v]);
}
// no celular o painel sobe por cima do mapa: a estação escolhida fica sempre à vista
function keep(n) { const r = n.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - $('#board').offsetHeight - 10) scrollTo({ top: scrollY + r.top - 100 }); }
const from = n => n.dataset.tech ? ['tech', +n.dataset.tech] : ['project', n.dataset.project];
net.onclick = e => { const n = e.target.closest('.stop'); if (n) pick(...from(n)); };
net.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(...from(e.target)); } };
$('#close').onclick = () => pick();
addEventListener('keydown', e => { if (e.key === 'Escape' && sel) pick(); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go],[data-show]'); if (!b) return; const id = b.dataset.go, i = +b.dataset.show, out = !b.closest('#board'); sel = null; if (id) pick('project', id); else pick('tech', i);
  const n = net.querySelector(id ? `[data-project=${id}]` : `[data-tech="${i}"]`); n.focus({ preventScroll: true });
  if (innerWidth < 700) return; if (innerWidth < 1100) n.scrollIntoView({ block: 'center' }); else if (out) scrollTo({ top: 0 });
});

/* ---------- traçado da pesquisa: a faixa marca o que o critério olha ---------- */
let beat = 0;
function heart() {
  $('#rhythm').innerHTML = RHYTHMS.map((r, i) => `<button type="button" data-b="${i}" aria-pressed="${i === beat}">${L(r.short)}</button>`).join('');
  const s = signal(beat, random(41 + beat), .012), x = i => (i / (s.length - 1) * 600).toFixed(1), y = v => (160 - v * 105).toFixed(1), p = peaks(s), gap = p.slice(1).map((k, i) => k - p[i]);
  const early = gap.indexOf(Math.min(...gap)) + 1;                                       // o batimento que chegou antes da hora
  const bands = beat === 0 ? p.filter(k => k > 26).map(k => [k - 25, k - 9]) : beat === 3 ? [[p[early] - 14, p[early] + 16]] : p.slice(1).map((k, i) => beat === 1 ? [p[i], k] : [p[i] + 8, k - 8]);
  $('#ecg').setAttribute('aria-label', L(RHYTHMS[beat].name));
  $('#ecg').innerHTML = `<g class="paper">${Array.from({ length: 31 }, (_, i) => `<path d="M${i * 20} 0V230"${i % 5 ? '' : ' class="big"'}/>`).join('')}${Array.from({ length: 12 }, (_, i) => `<path d="M0 ${i * 20 + 5}H600"${i % 5 ? '' : ' class="big"'}/>`).join('')}</g>${bands.map(([a, z], i) => `<rect class="band" x="${x(a)}" y="${beat === 1 ? 206 : 0}" width="${Math.max(0, x(z) - x(a) - (beat === 1 ? 4 : 0))}" height="${beat === 1 ? 12 : 230}" style="--d:${(1 + i * .08).toFixed(2)}s"/>`).join('')}<path class="wave" pathLength="1" d="M${[...s].map((v, i) => x(i) + ' ' + y(v)).join('L')}"/>`;
  $('#why').textContent = L(RHYTHMS[beat].why);
}
$('#rhythm').onclick = e => { const b = e.target.closest('[data-b]'); if (b) { beat = +b.dataset.b; heart(); $(`#rhythm [data-b="${beat}"]`).focus(); } };

const label = () => { $('#sound').textContent = sounding ? t('Som ligado', 'Sound on') : t('Som desligado', 'Sound off'); $('#sound').setAttribute('aria-pressed', sounding); };

/* ---------- textos ---------- */
function write() {
  label(); $('#lang').textContent = t('English', 'Português'); $('#lang').lang = t('en', 'pt-BR');
  $('#legend').innerHTML = LINES.map((l, i) => `<button type="button" data-l="${i}">${dots([i])}${L(l.name)}</button>`).join('');
  $('#roles').querySelectorAll('button').forEach(b => b.remove()); $('#roles').insertAdjacentHTML('beforeend', ROLES.map((r, i) => `<button type="button" data-r="${i}">${L(r.name)}</button>`).join(''));
  $('#skill-list').innerHTML = SKILLS.map(([n, d, ids]) => `<li><div class="bars" aria-hidden="true">${[...new Set(ids.flatMap(id => project(id).lines))].sort().map(l => `<i style="--c:${COL(l)}"></i>`).join('')}</div><h3>${L(n)}</h3><p>${L(d)}</p><div class="go">${jump(ids)}</div></li>`).join('');
  $('#jobs').innerHTML = JOBS.map(j => `<li><p class="when">${L(j.when)}</p><div><h3>${L(j.role)}</h3><p class="org">${j.org}<span>${L(j.where)}</span></p><p>${L(j.sum)}</p>${j.did.length ? `<ul class="did">${j.did.map(([l, d]) => `<li>${dots([l])}<span>${L(d)}</span></li>`).join('')}</ul>` : ''}</div></li>`).join('');
  $('#results').innerHTML = RESULTS.map(([n, d]) => `<div><dt>${L(n)}</dt><dd>${L(d)}</dd></div>`).join('');
  $('#pipeline').innerHTML = PIPELINE.map(([n, d]) => `<li><b>${L(n)}</b><span>${L(d)}</span></li>`).join('');
  $('#ecg-demo').textContent = t('Testar o portão de critérios', 'Try the criteria gate'); $('#ecg-demo').href = demo('ecg'); $('#paper').href = PAPER; heart();
  $('#strips').innerHTML = LINES.map((l, i) => `<li style="--c:${COL(i)}"><div class="sign"><b>${i + 1}</b><h3>${L(l.name)}</h3><p>${L(l.does)}</p></div><ul>${l.also.map(a => `<li><span>${L(a)}</span></li>`).join('')}${TECHS.map((x, k) => x.line === i ? `<li><button type="button" data-show="${k}">${x.name}</button></li>` : '').join('')}</ul></li>`).join('');
  $('#demos').innerHTML = PROJECTS.map(p => `<li><div class="bars" aria-hidden="true">${p.lines.map(l => `<i style="--c:${COL(l)}"></i>`).join('')}</div><div class="plate"><div>${dots(p.lines)}<h3>${L(p.name)}</h3><p>${L(p.does)}</p><a class="main" href="${demo(p.id)}">${t('Abrir a demonstração', 'Open the demo')}</a><p class="fine">${L(p.try)}</p></div>
    <div><h4>${t('O que fiz', 'What I did')}</h4><ul class="did">${p.did.map(d => `<li>${L(d)}</li>`).join('')}</ul>${p.before ? `<div class="turn"><p class="was"><small>${t('Antes', 'Before')}</small>${L(p.before)}</p><p class="is"><small>${t('Agora', 'Now')}</small>${L(p.after)}</p></div>` : ''}<p class="tech">${TECHS.map((x, k) => x.used.includes(p.id) ? `<button type="button" data-show="${k}">${x.name}</button>` : '').join('')}</p></div></div></li>`).join('');
  $('#edu').innerHTML = EDU.map(e => `<li><p class="when">${L(e.when)}</p><div><h3>${L(e.what)}</h3><p class="org">${L(e.org)}</p>${e.more ? `<p>${L(e.more)}</p>` : ''}</div></li>`).join('');
  $('#public').innerHTML = PUBLIC.map(([y, n, d, u, a, k]) => `<li><h3>${L(n)}<span>${y}</span></h3><p>${L(d)}</p><p class="fine">${k.join(', ')}</p><a href="${u}">${L(a)}</a></li>`).join('');
  draw(); tell();
}
$('#legend').onclick = e => { const b = e.target.closest('[data-l]'); if (b) pick('line', +b.dataset.l); };
$('#roles').onclick = e => { const b = e.target.closest('[data-r]'); if (b) pick('role', +b.dataset.r); };
$('#lang').onclick = () => { const l = root.lang === 'en' ? 'pt' : 'en'; setLang(l); write(); try { sessionStorage.idioma = l; } catch {} history.replaceState(null, '', location.pathname + location.hash); };
$('#sound').onclick = () => { toggle(); label(); };
let was = innerWidth; addEventListener('resize', () => { if (innerWidth !== was) { was = innerWidth; draw(); } });
// links antigos (#erp, #ia...) levam à página de cada demonstração
function route() { const id = location.hash.slice(1); if (project(id)) location.replace(demo(id)); else if (id === 'sistemas') $('#try').scrollIntoView(); }
addEventListener('hashchange', route);
setLang(firstLang()); write(); route();
