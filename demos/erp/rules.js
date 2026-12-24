// ERP sem tela: fluxo por papel, histórico que só cresce e custo de cada estratégia de consulta.
export const ROLES = [['Comercial', 'Sales'], ['Jurídico', 'Legal'], ['Gestão', 'Management']];
export const STATES = { draft: ['Rascunho', 'Draft'], legal: ['Em análise', 'Under review'], sign: ['Para assinar', 'To sign'], active: ['Vigente', 'Active'], closed: ['Encerrado', 'Closed'] };
export const ACTIONS = [
  { id: 'send', from: 'draft', to: 'legal', role: 0, name: ['Enviar para análise', 'Send for review'] },
  { id: 'back', from: 'legal', to: 'draft', role: 1, name: ['Devolver ao comercial', 'Return to sales'] },
  { id: 'approve', from: 'legal', to: 'sign', role: 1, name: ['Aprovar', 'Approve'], needs: 'doc' },
  { id: 'sign', from: 'sign', to: 'active', role: 2, name: ['Assinar', 'Sign'] },
  { id: 'close', from: 'active', to: 'closed', role: 2, name: ['Encerrar', 'Close'], needs: 'tasks' }
];
export const NEEDS = { doc: ['falta anexar a minuta', 'the draft document is missing'], tasks: ['há entrega em aberto', 'a delivery is still open'] };
export const newContract = () => ({ state: 'draft', doc: false, tasks: false, log: [] });
// o que cada papel pode fazer agora, e por que não pode o resto
export const allowed = (c, role) => ACTIONS.filter(a => a.from === c.state).map(a => ({ ...a, why: a.role !== role ? 'role' : a.needs && !c[a.needs] ? a.needs : null }));
export function act(c, role, id) {
  const a = allowed(c, role).find(x => x.id === id); if (!a || a.why) return { ok: false, contract: c, why: a?.why || 'state' };
  return { ok: true, contract: { ...c, state: a.to, log: [...c.log, { role, id, from: a.from, to: a.to }] } };
}
/* histórico: linha gravada não muda; correção é outra linha */
export const FIELDS = { end: ['Termina no mês', 'Ends in month'], sites: ['Unidades atendidas', 'Sites covered'], owner: ['Responsável', 'Owner'] };
export const HISTORY = [
  { month: 1, field: 'end', value: 12 }, { month: 1, field: 'sites', value: 4 }, { month: 1, field: 'owner', value: 'Ana' },
  { month: 7, field: 'sites', value: 6 }, { month: 11, field: 'end', value: 24 }, { month: 15, field: 'owner', value: 'Bruno' }, { month: 18, field: 'sites', value: 9 }
];
export function asOf(rows, month) {
  const out = {}; rows.map((r, i) => ({ ...r, i })).filter(r => r.month <= month).sort((a, b) => a.month - b.month || a.i - b.i).forEach(r => { out[r.field] = { value: r.value, since: r.month }; });
  return out;
}
/* consultas: o tempo é o número de idas ao banco vezes o tempo de cada ida */
export const trips = (rows, ms) => [{ n: rows + 1, time: (rows + 1) * ms }, { n: 2, time: 2 * ms }, { n: 1, time: ms }];
