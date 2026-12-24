// O servidor do painel, sem tela: quem pede, o que pode ver, consulta, cache e recusa.
export const ENTITIES = [['Norte', 'North'], ['Sul', 'South'], ['Leste', 'East'], ['Oeste', 'West']];
export const TOPICS = [['Saúde', 'Health'], ['Vias', 'Roads'], ['Iluminação', 'Lighting'], ['Educação', 'Education']];
export const USERS = [
  { name: ['Diretoria', 'Board'], login: 'board', scope: [0, 1, 2, 3] }, { name: ['Gestor Norte', 'North manager'], login: 'north', scope: [0] },
  { name: ['Gestor Sul e Leste', 'South and East manager'], login: 'south.east', scope: [1, 2] }, { name: ['Sem entidade', 'No entity'], login: 'new.user', scope: [] }
];
// um registro por entidade, mês e tema; a semente fixa dá os mesmos números para todo mundo
export const ROWS = (() => {
  let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, out = [];
  for (let e = 0; e < 4; e++) for (let m = 0; m < 12; m++) for (let k = 0; k < 4; k++) {
    const opened = Math.round((60 - e * 9 + k * 6) * (.7 + rnd() * .6) * (1 + .25 * Math.sin((m + k) / 2)));
    out.push({ e, m, k, opened, onTime: Math.round(opened * (.62 + e * .05 + rnd() * .2)), days: 3 + rnd() * 9 - e });
  }
  return out;
})();
export function server(rows = ROWS) {
  const cache = new Map();
  return (user, q) => {
    const asked = q.entity === undefined || q.entity === null ? null : q.entity;
    if (asked !== null && !user.scope.includes(asked)) return { status: 403, sql: '', params: {}, cached: false, read: 0 };
    const ids = asked === null ? user.scope : [asked];
    const params = Object.fromEntries([...ids.map((id, i) => ['e' + i, id + 1]), ['from', q.from + 1], ['to', q.to + 1], ...(q.topic === null ? [] : [['topic', q.topic + 1]])]);
    const sql = `SELECT entity_id, month, topic_id,\n       SUM(opened) AS opened, SUM(on_time) AS on_time, AVG(days) AS days\nFROM requests\nWHERE ${ids.length ? `entity_id IN (${ids.map((_, i) => '@e' + i).join(', ')})` : '1 = 0'}\n  AND month BETWEEN @from AND @to${q.topic === null ? '' : '\n  AND topic_id = @topic'}\nGROUP BY entity_id, month, topic_id;`;
    const key = JSON.stringify([ids, q.from, q.to, q.topic]);        // o recorte faz parte da chave: cache nunca mistura perfis
    if (cache.has(key)) return { ...cache.get(key), cached: true, read: 0 };
    const hit = rows.filter(r => ids.includes(r.e) && r.m >= q.from && r.m <= q.to && (q.topic === null || r.k === q.topic));
    const sum = (list, f) => list.reduce((a, r) => a + r[f], 0), kpi = list => { const opened = sum(list, 'opened'); return { opened, onTime: opened ? sum(list, 'onTime') / opened : 0, days: opened ? list.reduce((a, r) => a + r.days * r.opened, 0) / opened : 0 }; };
    const body = { ...kpi(hit), months: Array.from({ length: q.to - q.from + 1 }, (_, i) => ({ m: q.from + i, opened: sum(hit.filter(r => r.m === q.from + i), 'opened') })),
      entities: user.scope.map(e => ({ e, ...kpi(rows.filter(r => r.e === e && r.m >= q.from && r.m <= q.to && (q.topic === null || r.k === q.topic))) })),
      table: ids.flatMap(e => [0, 1, 2, 3].filter(k => q.topic === null || k === q.topic).map(k => ({ e, k, ...kpi(hit.filter(r => r.e === e && r.k === k)) }))) };
    const res = { status: 200, sql, params, cached: false, read: hit.length, body }; cache.set(key, res); return res;
  };
}
