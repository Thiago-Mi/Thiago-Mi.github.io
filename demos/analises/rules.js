// Limpeza, medidas por bairro, sorteio de amostras e índice da carta de serviços. Sem DOM.
export function random(seed) { let s = seed % 2147483646 + 1; return () => (s = s * 16807 % 2147483647) / 2147483647; }
export const DISTRICTS = ['Alto da Serra', 'Boa Vista', 'São Pedro', 'Vila Nova', 'Centro', 'Jardim Sul', 'Santa Rita', 'Porto', 'Ribeirinha'];
const SPELL = [['alto da serra', 'Alto  da Serra', 'ALTO DA SERRA'], ['BOA VISTA', 'Boa vista ', 'B. Vista'], ['Sao Pedro', 'S. Pedro', 'SÃO PEDRO'], ['Vl. Nova', 'VILA NOVA', 'vila nova'], ['CENTRO', 'centro', 'Centro '], ['Jd. Sul', 'JARDIM SUL', 'Jardim sul'], ['Sta. Rita', 'santa rita', 'Santa  Rita'], ['PORTO', 'porto', 'Porto '], ['ribeirinha', 'RIBEIRINHA', 'Ribeirinha ']];
export const TOPICS = [['Iluminação', 'Street lighting'], ['Saúde', 'Health'], ['Buracos', 'Potholes'], ['Limpeza', 'Cleaning'], ['Transporte', 'Transport']];
export const TODAY = 365, LIMIT = 30;          // Lei 13.460/2017, art. 16: resposta em até 30 dias
const WEIGHT = [9, 14, 13, 17, 20, 12, 8, 5, 2], SLOW = [.1, .12, .16, .1, .06, .3, .14, .12, .62], TOPIC = [24, 26, 22, 17, 11];
const pickBy = (w, r) => { let x = r * w.reduce((a, b) => a + b, 0), i = 0; while ((x -= w[i]) > 0) i++; return i; };
const iso = d => new Date(Date.UTC(2025, 0, 1 + d)).toISOString().slice(0, 10), pretty = (d, k) => { const [y, m, q] = iso(d).split('-'); return [`${y}-${m}-${q}`, `${q}/${m}/${y}`, `${q}-${m}-${y.slice(2)}`][k]; };

// o arquivo bruto: 2.400 registros verdadeiros, mais repetições e datas impossíveis
export function rawFile(seed = 7, size = 2400) {
  const r = random(seed), rows = [];
  for (let i = 0; i < size; i++) {
    const d = pickBy(WEIGHT, r()), topic = pickBy(TOPIC, r()), open = Math.floor(r() * 350), slow = SLOW[d] + (d === 5 && topic === 0 ? .4 : 0), late = r() < slow;
    const took = late ? 31 + Math.floor(r() * 70) : 2 + Math.floor(28 * (r() + r()) / 2), silent = late && r() < .4, closed = silent || open + took > TODAY ? null : open + took;
    rows.push({ id: '2025-' + String(i + 1).padStart(5, '0'), district: r() < .24 ? SPELL[d][Math.floor(r() * 3)] : DISTRICTS[d], topic, opened: pretty(open, r() < .7 ? 0 : r() < .6 ? 1 : 2), closed: closed === null ? '' : pretty(closed, r() < .8 ? 0 : 1) });
    if (r() < .035) rows.push({ ...rows.at(-1) });
    if (r() < .008 && closed !== null) rows.push({ id: '2025-' + String(90000 + i), district: DISTRICTS[d], topic, opened: pretty(closed, 0), closed: pretty(open, 0) });
  }
  return rows;
}
const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(), SHORT = { 'b.': 'boa', 's.': 'sao', 'sta.': 'santa', 'vl.': 'vila', 'jd.': 'jardim' };
const KNOWN = new Map(DISTRICTS.map((d, i) => [fold(d), i]));
export const districtOf = (s, merge = true) => merge ? KNOWN.get(fold(s).replace(/^\S+\./, x => SHORT[x] || x)) ?? -1 : DISTRICTS.indexOf(s);
// dias desde 1º de janeiro de 2025, ou null se a data não existe
export function dayOf(s, all = true) {
  let m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s), y, mo, d; if (m) [, y, mo, d] = m; else if (all && (m = /^(\d\d)[/-](\d\d)[/-](\d{2}|\d{4})$/.exec(s))) { [, d, mo, y] = m; if (y.length === 2) y = '20' + y; } else return null;
  const t = Date.UTC(+y, mo - 1, +d); return new Date(t).getUTCDate() === +d && new Date(t).getUTCMonth() === mo - 1 ? Math.round((t - Date.UTC(2025, 0, 1)) / 864e5) : null;
}
export const STEPS = ['repeat', 'spell', 'dates', 'order'];
export function clean(raw, on = { repeat: true, spell: true, dates: true, order: true }) {
  const seen = new Set(), rows = [], n = { read: raw.length, repeat: 0, spell: 0, dates: 0, order: 0, lostPlace: 0, lostDate: 0 }, names = new Set();
  for (const x of raw) {
    if (on.repeat) { if (seen.has(x.id)) { n.repeat++; continue; } seen.add(x.id); }
    const district = districtOf(x.district, on.spell), open = dayOf(x.opened, on.dates), close = x.closed ? dayOf(x.closed, on.dates) : undefined;
    names.add(on.spell ? district : x.district);
    if (open === null || close === null) { n.lostDate++; continue; } if (district < 0) { n.lostPlace++; continue; }
    if (on.spell && x.district !== DISTRICTS[district]) n.spell++; if (on.dates && !(/^\d{4}/.test(x.opened) && (!x.closed || /^\d{4}/.test(x.closed)))) n.dates++;
    if (on.order && close < open) { n.order++; continue; }
    rows.push({ id: x.id, district, topic: x.topic, open, days: close === undefined ? null : close - open });
  }
  return { rows, n: { ...n, kept: rows.length, names: names.size } };
}
export const isLate = r => r.days === null ? TODAY - r.open > LIMIT : r.days > LIMIT, isSilent = r => r.days === null && TODAY - r.open > LIMIT;
export function byDistrict(rows, topic = null) {
  const out = DISTRICTS.map((name, i) => ({ i, name, total: 0, late: 0, silent: 0, answered: [] }));
  for (const r of rows) if (topic === null || r.topic === topic) { const d = out[r.district]; d.total++; d.late += isLate(r); d.silent += isSilent(r); if (r.days !== null) d.answered.push(r.days); }
  return out.map(({ answered, ...d }) => ({ ...d, rate: d.total ? d.late / d.total : 0, median: answered.sort((a, b) => a - b)[answered.length >> 1] ?? null }));
}
export const worst = list => list.filter(d => d.total).reduce((a, b) => b.rate > a.rate ? b : a, { rate: -1, i: -1 });
// faixas de 10 em 10 dias, com tudo acima de 90 junto
export function histogram(rows) { const bins = Array(10).fill(0); for (const r of rows) if (r.days !== null) bins[Math.min(9, Math.floor(Math.max(0, r.days - 1) / 10))]++; return bins; }
export function sample(rows, n, rnd) { const a = [...rows]; n = Math.min(n, a.length); for (let i = 0; i < n; i++) { const j = i + Math.floor(rnd() * (a.length - i)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); }
export function missed(rows, n, times, rnd) { const real = worst(byDistrict(rows)).i; let k = 0; for (let i = 0; i < times; i++) k += worst(byDistrict(sample(rows, n, rnd))).i !== real; return k / times; }

/* carta de serviços: oito itens do artigo 7º da Lei 13.460/2017 */
export const ITEMS = [['Serviços oferecidos', 'Services offered'], ['Documentos exigidos', 'Required documents'], ['Etapas do atendimento', 'Steps of the process'], ['Prazo máximo', 'Maximum deadline'], ['Forma de prestação', 'How it is delivered'], ['Onde reclamar', 'Where to complain'], ['Prioridades', 'Priority groups'], ['Tempo de espera', 'Waiting time']];
export const OFFICES = [['Saúde', 'Health'], ['Educação', 'Education'], ['Obras', 'Public works'], ['Assistência social', 'Social services'], ['Fazenda', 'Treasury']];
export const CHARTER = [[1, 1, 1, 0, 1, 1, 1, 0], [1, 1, 0, 0, 1, 1, 0, 0], [1, 0, 0, 0, 1, 0, 0, 0], [1, 1, 1, 0, 1, 1, 1, 1], [1, 1, 1, 1, 1, 0, 0, 0]].map(r => r.map(Boolean));
export const complete = row => row.filter(Boolean).length / row.length;
// o item que falta em mais secretarias vem primeiro
export const nextItem = grid => { const gaps = ITEMS.map((_, j) => grid.filter(r => !r[j]).length), most = Math.max(...gaps); return most ? { item: gaps.indexOf(most), gaps: most } : null; };
