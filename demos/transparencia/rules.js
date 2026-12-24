// Plataforma sem tela: isolamento por órgão, selo por regra, plano com prazo e evidência obrigatória.
export const SECTORS = { fin: ['Finanças', 'Finance'], buy: ['Compras', 'Procurement'], hr: ['Pessoal', 'HR'], omb: ['Ouvidoria', 'Ombudsman'], it: ['Tecnologia', 'IT'] };
export const CRITERIA = [
  { name: ['Despesas com credor identificado', 'Spending with named payees'], sector: 'fin', weight: 3, essential: true },
  { name: ['Receita atualizada', 'Up-to-date revenue'], sector: 'fin', weight: 3, essential: true },
  { name: ['Editais de licitação na íntegra', 'Full tender documents'], sector: 'buy', weight: 3, essential: true },
  { name: ['Contratos e aditivos', 'Contracts and amendments'], sector: 'buy', weight: 2 },
  { name: ['Folha de pagamento', 'Payroll'], sector: 'hr', weight: 2 },
  { name: ['Canal de ouvidoria ativo', 'Active ombudsman channel'], sector: 'omb', weight: 2 },
  { name: ['Dados em formato aberto', 'Open data formats'], sector: 'it', weight: 1 }
];
export const LEVELS = [['Sem selo', 'No seal'], ['Bronze', 'Bronze'], ['Prata', 'Silver'], ['Ouro', 'Gold']];
export function seal(checked) {
  const total = CRITERIA.reduce((a, c) => a + c.weight, 0), got = CRITERIA.reduce((a, c, i) => a + (checked[i] ? c.weight : 0), 0);
  const index = Math.round(got / total * 100), blocked = CRITERIA.some((c, i) => c.essential && !checked[i]);
  return { index, blocked, level: blocked ? 0 : index === 100 ? 3 : index >= 80 ? 2 : 1 };
}
// três órgãos inventados; "age" é há quantos dias o plano começou
export const newOrgs = () => [
  { id: 1, name: ['Prefeitura de Vila Nova', 'City of Vila Nova'], age: 0, found: [true, false, true, false, true, true, false], done: {}, log: [] },
  { id: 2, name: ['Câmara de Porto Alto', 'Porto Alto Council'], age: 24, found: [true, true, false, true, false, false, false], done: {}, log: [] },
  { id: 3, name: ['Companhia de Águas', 'Water Company'], age: 70, found: [true, true, true, true, true, false, false], done: {}, log: [] }
];
export const published = o => CRITERIA.map((_, i) => o.found[i] || !!o.done[i]);
export const DAYS = c => c.essential ? 15 : c.weight > 1 ? 45 : 90;      // o que derruba o selo vence primeiro
export function plan(o) {
  return CRITERIA.map((c, i) => ({ i, ...c, left: DAYS(c) - o.age, done: o.done[i] || null })).filter(x => !o.found[x.i])
    .map(x => ({ ...x, status: x.done ? 'done' : x.left < 0 ? 'late' : 'open' })).sort((a, b) => !!a.done - !!b.done || a.left - b.left || b.weight - a.weight);
}
export function validLink(s) { try { const u = new URL(s.trim()); return u.protocol === 'https:' && /^[^.\s]+(\.[^.\s]+)+$/.test(u.hostname); } catch { return false; } }
// concluir exige prova: sem endereço válido a tarefa continua aberta
export function complete(o, i, link) {
  if (o.found[i] || o.done[i]) return { ok: false, why: 'done', org: o };
  if (!validLink(link)) return { ok: false, why: 'link', org: o };
  return { ok: true, org: { ...o, done: { ...o.done, [i]: { link: link.trim() } }, log: [...o.log, { type: 'done', i }] } };
}
export const reopen = (o, i) => { const { [i]: _, ...done } = o.done; return { ...o, done, log: [...o.log, { type: 'reopen', i }] }; };
export const assess = (o, i, yes) => { const { [i]: _, ...done } = o.done; return { ...o, done, found: o.found.map((v, k) => k === i ? yes : v), log: [...o.log, { type: yes ? 'found' : 'missing', i }] }; };
// o órgão vem da sessão. O registro de outro órgão responde "não existe", sem confirmar que existe
export const TASKS = [{ id: 101, org: 1, i: 1 }, { id: 102, org: 1, i: 3 }, { id: 201, org: 2, i: 2 }, { id: 202, org: 2, i: 4 }, { id: 301, org: 3, i: 5 }];
export function fetchTask(session, id) { const row = TASKS.find(x => x.id === id && x.org === session); return row ? { status: 200, row } : { status: 404 }; }
