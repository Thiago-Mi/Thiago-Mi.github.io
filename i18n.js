// O inglês está no HTML e é o padrão; o português fica em data-pt. Um elemento, dois idiomas.
export const $ = s => document.querySelector(s);
export const t = (pt, en) => document.documentElement.lang === 'en' ? en : pt;
export function setLang(l) {
  const pt = l === 'pt'; document.documentElement.lang = pt ? 'pt-BR' : 'en';
  for (const n of document.querySelectorAll('[data-pt]')) { n._en ??= n.innerHTML; n.innerHTML = pt ? n.dataset.pt : n._en; }     // só texto estático deste arquivo
  for (const n of document.querySelectorAll('[data-pt-label]')) { n._enl ??= n.getAttribute('aria-label'); n.setAttribute('aria-label', pt ? n.dataset.ptLabel : n._enl); }
  document.dispatchEvent(new Event('langchange'));
}
// português só quando a pessoa pede: pelo link (?lang=pt) ou pelo botão, que vale até fechar a aba
export const firstLang = () => { const q = new URLSearchParams(location.search).get('lang'); if (q) return q; try { return sessionStorage.idioma || 'en'; } catch { return 'en'; } };
