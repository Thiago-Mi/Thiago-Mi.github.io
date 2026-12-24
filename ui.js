// Peças pequenas usadas pela página inicial e pelas demonstrações.
import './stats.js';
import { t } from './i18n.js';
export const L = a => t(a[0], a[1]), COL = i => `var(--l${i})`;
export const dots = ls => `<span class="dots" aria-hidden="true">${ls.map(i => `<i class="dot" style="--c:${COL(i)}">${i + 1}</i>`).join('')}</span>`;
export const langQuery = () => t('?lang=pt', '');
