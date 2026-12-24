// O que toda demonstração tem: placa, idioma, paradas com código e a linha para as outras.
import { $, t, setLang, firstLang } from '../i18n.js';
import { PROJECTS, TECHS } from '../data.js';
import { L, COL, dots, langQuery } from '../ui.js';
export { $, t, L };
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const en = () => t(0, 1), wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
export const num = (n, d = 0) => n.toLocaleString(t('pt-BR', 'en-US'), { minimumFractionDigits: d, maximumFractionDigits: d });
export const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// botões de escolha única: options = textos, on = índice atual
export function seg(box, options, on, pick) {
  box = $(box); if (box.children.length !== options.length) box.replaceChildren(...options.map((_, i) => el('button', { type: 'button', onclick: () => box.pick(i) })));
  box.pick = pick; [...box.children].forEach((b, i) => { b.textContent = options[i]; b.setAttribute('aria-pressed', i === on); });
}
export const options = (box, list, on) => { box = $(box); box.replaceChildren(...list.map((x, i) => el('option', { value: i, textContent: x, selected: i === on }))); };

export function mount(id, stops, draw) {
  const p = PROJECTS.find(x => x.id === id), root = document.documentElement;
  const frame = () => {
    document.title = L(p.name) + ' · Thiago Miranda';
    $('#bar').innerHTML = `<nav><a href="../../${langQuery()}#top">${t('Voltar ao mapa', 'Back to the map')}</a></nav><div class="tools"><button id="lang" type="button" lang="${t('en', 'pt-BR')}">${t('English', 'Português')}</button></div>`;
    $('#head').innerHTML = `${dots(p.lines)}<h1>${L(p.name)}</h1><p>${L(p.does)}</p><p class="can">${L(p.try)}</p><p class="small">${p.before ? t('Versão pequena, feita para esta página, com dados inventados. O sistema original é privado.', 'A small version built for this page, with invented data. The original system is private.') : t('Versão pequena, feita para esta página, com sinais criados por fórmula. Não tem uso clínico.', 'A small version built for this page, with signals created by a formula. It has no clinical use.')}</p><div class="stripes" aria-hidden="true">${p.lines.map(l => `<i style="background:${COL(l)}"></i>`).join('')}</div>`;
    $('#stops').innerHTML = `<h2>${p.before ? t('O sistema de verdade', 'The real system') : t('A pesquisa de verdade', 'The real research')}</h2><p class="lead">${L(p.how)}</p><ul class="real">${p.did.map(d => `<li>${L(d)}</li>`).join('')}</ul><h2>${t('As tecnologias, parada por parada', 'The technologies, stop by stop')}</h2><p class="lead">${t('O papel de cada uma em um sistema como este. O código é ilustrativo.', 'The part each one plays in a system like this. The code is illustrative.')}</p>` +
      stops.map(([name, what, code], i) => `<details${i ? '' : ' open'}><summary>${dots([TECHS.find(x => x.name === name).line])}<b>${name}</b><span>${L(what)}</span></summary><pre>${esc(code)}</pre></details>`).join('');
    $('#others').innerHTML = `<h2>${t('Outras estações', 'Other stations')}</h2><nav>${PROJECTS.map(x => x === p ? `<b aria-current="page">${L(x.short)}</b>` : `<a href="../${x.id}/${langQuery()}">${L(x.short)}</a>`).join('')}</nav>`;
    $('#lang').onclick = () => { const l = root.lang === 'en' ? 'pt' : 'en'; try { sessionStorage.idioma = l; } catch {} history.replaceState(null, '', location.pathname); setLang(l); frame(); draw(); $('#lang').focus(); };
  };
  setLang(firstLang()); frame(); draw();
}
