// Resposta com fonte, sem tela: divide documentos, busca de dois jeitos, decide se responde e mede a qualidade.
const fold = s => Array.from(s, ch => ch.normalize('NFD')[0]).join('').toLowerCase();
const STOP = new Set(`a o as os um uma de da do das dos em no na nos nas por para com sem que qual quais quem como onde quando e ou se ele ela dele dela seu sua ja foi ser sao esta tem usa usar usou sobre voce me the an of in on at to for with without what which who how where when and or if he she his her is are was be does do did has have use used uses about you it this that can thiago miranda trabalhou worked work trabalha trabalho sabe know knows faz fez isso esse essa mais aqui here projeto projetos project projects meu minha my mail email cpf telefone phone number`.split(' '));
const stem = w => w.length > 5 ? w.slice(0, 5) : w.replace(/s$/, '');
export const words = s => (fold(s).match(/[a-z0-9][a-z0-9+#]*/g) || []).filter(w => !STOP.has(w) && w.length > 1).map(stem);

// corta em frases e junta até o tamanho pedido: nenhum trecho perde o documento de origem
export function split(doc, max = 45) {
  const out = []; let cur = [];
  for (const s of doc.text.replace(/\s+/g, ' ').trim().match(/.+?(?:[.!?]+(?=\s|$)\s*|$)/g) || []) { const w = s.trim().split(' '); if (cur.length && cur.length + w.length > max) { out.push(cur); cur = []; } cur = cur.concat(w); while (cur.length > max * 2) { out.push(cur.slice(0, max)); cur = cur.slice(max); } }
  if (cur.length) out.push(cur); return out.map(w => ({ doc: doc.title, id: doc.id, text: w.join(' ') }));
}
// ponytail: vetor de grupos de 3 letras no lugar de um modelo de embeddings; tolera erro de digitação, não entende sinônimo
export function vector(s) { const v = new Map(), x = ` ${words(s).join(' ')} `; for (let i = 0; i < x.length - 2; i++) { const g = x.slice(i, i + 3); v.set(g, (v.get(g) || 0) + 1); } return v; }
export function cosine(a, b) { let d = 0; for (const [k, n] of a) d += n * (b.get(k) || 0); const len = v => Math.sqrt([...v.values()].reduce((s, n) => s + n * n, 0)); return d ? d / (len(a) * len(b)) : 0; }

export function index(docs) { const parts = docs.flatMap(d => split(d)); return parts.map(p => ({ ...p, words: words(p.doc + ' ' + p.text), vec: vector(p.doc + ' ' + p.text) })); }
export function retrieve(parts, question) {
  question = mask(question);
  const q = [...new Set(words(question))], qv = vector(question), avg = parts.reduce((a, p) => a + p.words.length, 0) / (parts.length || 1);
  const idf = new Map(q.map(w => { const n = parts.filter(p => p.words.includes(w)).length; return [w, Math.log(1 + (parts.length - n + .5) / (n + .5))]; })), need = [...idf.values()].reduce((a, b) => a + b, 0);
  const all = parts.map((p, i) => { let bm = 0, cov = 0; for (const [w, v] of idf) { const f = p.words.filter(x => x === w).length; if (f) { bm += v * f * 2.2 / (f + 1.2 * (.25 + .75 * p.words.length / avg)); cov += v; } } return { i, bm, cover: need ? cov / need : 0, cos: cosine(qv, p.vec) }; });
  const place = k => new Map([...all].sort((a, b) => b[k] - a[k]).map((x, n) => [x.i, n])), byWord = place('bm'), byVec = place('cos');
  // cada busca vota pela posição; quem vai bem nas duas sobe
  return all.map(x => ({ ...x, part: parts[x.i], rank: 1 / (10 + byWord.get(x.i)) + 1 / (10 + byVec.get(x.i)), sure: Math.min(1, .7 * x.cover + .6 * x.cos) })).filter(x => x.bm > 0 || x.cos > .2).sort((a, b) => b.rank - a.rank);
}
// dado pessoal ou assunto sensível nunca sai de casa: vai para o modelo local
const PRIVATE = [[/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/, ['CPF', 'an ID number']], [/[^\s@]+@[^\s@]+\.\w+/, ['e-mail', 'an email address']], [/\(?\b\d{2}\)?\s?9?\d{4}-?\d{4}\b/, ['telefone', 'a phone number']], [/\b(salario|diagnostico|prontuario|senha|doenca|salary|medical|patient|password|illness)/, ['assunto sensível', 'a sensitive subject']]];
const mask = s => PRIVATE.slice(0, 3).reduce((x, [re]) => x.replace(re, ' '), s);      // o dado pessoal não entra na busca
export const route = s => { const why = PRIVATE.filter(([re]) => re.test(fold(s))).map(x => x[1]); return { local: why.length > 0, why }; };
export const tokens = s => Math.ceil(s.length / 4);      // estimativa comum: 4 letras por token
export function answer(parts, question, { min, top }) {
  const found = retrieve(parts, question), use = found.filter(x => x.sure >= min).slice(0, top);
  return { found, use, refused: !use.length };
}
// prova: pergunta com o documento esperado, ou null quando o certo é recusar
export function grade(parts, exam, opt) {
  const rows = exam.map(x => { const r = answer(parts, x.q, opt), hit = r.use.some(u => u.part.id === x.want); return { ...x, got: r.use[0]?.part.id ?? null, result: x.want === null ? (r.refused ? 'right' : 'invented') : r.refused ? 'silent' : hit ? 'right' : 'wrong' }; });
  return { rows, right: rows.filter(r => r.result === 'right').length };
}
