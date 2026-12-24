// Escuta sem tela: entrada em vários formatos, regras editáveis e comparação entre verificações.
export const fold = s => Array.from(s, ch => ch.normalize('NFD')[0]).join('').toLowerCase();   // mantém o comprimento do texto
// "buraco*" aceita qualquer final; palavras em português e inglês na mesma lista
export const RULES = [
  { name: ['Saúde', 'Health'], words: 'posto, medic*, remedio*, vacina*, consulta*, hospital, dentista, exame*, health, clinic*, doctor*, vaccin*, nurse*, appointment*' },
  { name: ['Vias e obras', 'Roads and works'], words: 'buraco*, asfalt*, calcada*, obra*, ponte*, pothole*, asphalt, sidewalk*, pavement*, bridge*, road works' },
  { name: ['Iluminação', 'Street lighting'], words: 'poste*, lampada*, ilumina*, escur*, apagad*, street light*, lamp*, light bulb*, dark' },
  { name: ['Educação', 'Education'], words: 'escola*, creche*, professor*, merenda, aula*, matricula*, school*, daycare*, teacher*, classroom*' },
  { name: ['Transporte', 'Transport'], words: 'onibus, motorista*, passagem, bus, buses, bus stop*, driver*, fare*' },
  { name: ['Limpeza', 'Sanitation'], words: 'lixo*, coleta, entulho*, mato, esgoto, dengue, garbage, trash, litter, weed*, sewage, mosquito*' },
  { name: ['Atendimento', 'Service'], words: 'fila*, atendente*, atendimento, demora*, telefone, protocolo, queue*, waiting, phone*, nobody answers, delay*' }
].map(r => ({ ...r, words: r.words.split(', ') }));
const cache = new Map();
const re = w => { if (!cache.has(w)) cache.set(w, new RegExp('(?<![a-z0-9])' + w.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+').replace(/\*/g, '[a-z0-9]*') + '(?![a-z0-9])', 'g')); return cache.get(w); };
// palavra nova: sem acento, só letras, números, espaço e um * no fim, para uma regra nunca pegar tudo
export function cleanWord(s) { const w = fold(s).trim().replace(/\s+/g, ' '); return /^[a-z0-9]{2}[a-z0-9 ]{0,28}\*?$/.test(w) && !/ \*$/.test(w) ? w : null; }
export function classify(rules, text) {
  const f = fold(text), found = [], marks = [];
  rules.forEach((r, i) => { const m = r.words.flatMap(w => [...f.matchAll(re(w))]); if (m.length) { found.push(i); m.forEach(x => marks.push([x.index, x.index + x[0].length])); } });
  marks.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const flat = []; for (const m of marks) if (!flat.length || m[0] >= flat.at(-1)[1]) flat.push(m);
  return { found, marks: flat };
}
export const changed = (before, after, list) => list.filter(m => classify(before, m.text).found.join() !== classify(after, m.text).found.join()).length;

/* entrada: planilha (CSV), JSON ou uma mensagem por linha, tudo vira o mesmo formato */
function csv(text, sep) {
  const rows = [[]]; let cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"' && !cell) q = true; else if (c === sep) { rows.at(-1).push(cell); cell = ''; } else if (c === '\n') { rows.at(-1).push(cell); cell = ''; rows.push([]); } else if (c !== '\r') cell += c;
  }
  rows.at(-1).push(cell); return rows.filter(r => r.some(x => x.trim()));
}
const KEYS = { text: ['text', 'texto', 'mensagem', 'message', 'relato', 'descricao'], channel: ['channel', 'canal', 'origem', 'source'] };
const key = (names, k) => names.findIndex(n => KEYS[k].includes(fold(String(n)).trim()));
export function read(text) {
  const raw = text.trim(); if (!raw) return { format: null, rows: [] };
  if (/^[[{]/.test(raw)) {
    let j; try { j = JSON.parse(raw); } catch { return { format: 'JSON', error: 'json', rows: [] }; }
    const list = Array.isArray(j) ? j : Object.values(j).find(Array.isArray) || [j];
    return { format: 'JSON', rows: list.map(x => { if (typeof x === 'string') return { text: x, channel: '' }; const n = Object.keys(x || {}), a = key(n, 'text'), b = key(n, 'channel'); return { text: a < 0 ? '' : String(x[n[a]] ?? ''), channel: b < 0 ? '' : String(x[n[b]] ?? '') }; }) };
  }
  const first = raw.split('\n')[0];
  for (const sep of [';', ',', '\t']) { const names = csv(first, sep)[0], a = key(names, 'text'); if (a < 0 || names.length < 2) continue; const b = key(names, 'channel'); return { format: 'CSV', rows: csv(raw, sep).slice(1).map(r => ({ text: r[a] || '', channel: b < 0 ? '' : r[b] || '' })) }; }
  return { format: 'TXT', rows: raw.split(/\r?\n/).filter(x => x.trim()).map(x => ({ text: x, channel: '' })) };
}
// junta sem duplicar: mesma mensagem com outra pontuação ou acento conta como repetida
const same = s => fold(s).replace(/[^a-z0-9]+/g, ' ').trim();
export function merge(list, rows, max = 200) {
  const seen = new Set(list.map(m => same(m.text))), out = [...list]; let repeated = 0, empty = 0, over = 0;
  for (const r of rows) { const k = same(r.text); if (!k) empty++; else if (seen.has(k)) repeated++; else if (out.length >= max) over++; else { seen.add(k); out.push({ text: r.text.trim().slice(0, 600), channel: r.channel.trim().slice(0, 24) }); } }
  return { list: out, added: out.length - list.length, repeated, empty, over };
}
/* o que mudou entre duas verificações do portal */
export const compare = (prev, now) => prev ? now.map((ok, i) => ok === prev[i] ? '' : ok ? 'fixed' : 'broke') : now.map(() => '');
