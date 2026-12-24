// Regras puras das demonstrações: sem DOM, testadas em tools/check.mjs.
export const fold = s => Array.from(s, ch => ch.normalize('NFD')[0]).join('').toLowerCase();   // mantém o comprimento do texto

/* 1. Transparência: índice, selo e plano saem de regra, nunca de palpite */
export const CRITERIA = [
  ['Despesas com credor identificado', 'Spending with named payees', 'Finanças', 'Finance', 3, true],
  ['Receita atualizada', 'Up-to-date revenue', 'Finanças', 'Finance', 3, true],
  ['Editais de licitação na íntegra', 'Full tender documents', 'Compras', 'Procurement', 3, true],
  ['Contratos e aditivos', 'Contracts and amendments', 'Compras', 'Procurement', 2, false],
  ['Folha de pagamento', 'Payroll', 'Pessoal', 'HR', 2, false],
  ['Canal de ouvidoria ativo', 'Active ombudsman channel', 'Ouvidoria', 'Ombudsman', 2, false],
  ['Dados em formato aberto', 'Open data formats', 'Tecnologia', 'IT', 1, false]
];
export function seal(checked) {
  const total = CRITERIA.reduce((a, c) => a + c[4], 0), got = CRITERIA.reduce((a, c, i) => a + (checked[i] ? c[4] : 0), 0);
  const index = Math.round(got / total * 100), blocked = CRITERIA.some((c, i) => c[5] && !checked[i]);
  const level = blocked ? 0 : index === 100 ? 3 : index >= 80 ? 2 : 1;
  const plan = CRITERIA.map((c, i) => i).filter(i => !checked[i]).sort((a, b) => CRITERIA[b][5] - CRITERIA[a][5] || CRITERIA[b][4] - CRITERIA[a][4]);
  return { index, blocked, level, plan };
}

/* 2. Escuta: classificador por regra, com vários temas por texto, em português e inglês */
export const THEMES = [
  ['Saúde', 'Health', /\b(posto|medic\w*|remedio\w*|vacina\w*|consulta\w*|hospital|ubs|dentista|exame\w*|health|clinic\w*|doctor\w*|medicine\w*|vaccin\w*|nurse\w*|appointment\w*)\b/g],
  ['Vias e obras', 'Roads and works', /\b(buraco\w*|asfalt\w*|calcada\w*|obra\w*|ponte\w*|pavimenta\w*|pothole\w*|asphalt|sidewalk\w*|pavement\w*|bridge\w*|roadworks?|road works?)\b/g],
  ['Iluminação', 'Street lighting', /\b(poste\w*|lampada\w*|ilumina\w*|escur\w*|apagad\w*|(?:street ?)?lamps?|street ?lights?|lamp ?posts?|lighting|light bulbs?|dark)\b/g],
  ['Educação', 'Education', /\b(escola\w*|creche\w*|professor\w*|merenda|aula\w*|matricula\w*|schools?|daycare\w*|teacher\w*|classes|classroom\w*|enrol\w*)\b/g],
  ['Transporte', 'Transport', /\b(onibus|transporte|motorista\w*|passagem|horario do onibus|van|bus|buses|bus stops?|driver\w*|fares?|transit)\b/g],
  ['Limpeza', 'Sanitation', /\b(lixo\w*|coleta|entulho\w*|mato|capina|esgoto|dengue|garbage|trash|rubbish|litter|weeds?|sewage|sewers?|mosquito\w*)\b/g],
  ['Atendimento', 'Service', /\b(fila\w*|atendente\w*|atendimento|demora\w*|telefone|ninguem atende|protocolo|queue\w*|waiting|waited|phones?|nobody answers|no one answers|clerk\w*|delay\w*)\b/g]
];
export function classify(text) {
  const f = fold(text), found = [], marks = [];
  THEMES.forEach(([, , re], i) => { const m = [...f.matchAll(re)]; if (m.length) { found.push({ i, n: m.length }); m.forEach(x => marks.push([x.index, x.index + x[0].length])); } });
  marks.sort((a, b) => a[0] - b[0]);
  return { found: found.sort((a, b) => b.n - a.n), marks: marks.filter((m, i) => !i || m[0] >= marks[i - 1][1]) };
}

/* 3. ERP: conta em centavos, com a origem de cada fator */
export function contract({ base, raise, add, addMonth }, month) {
  let cents = Math.round(base * 100); const steps = [];
  for (let m = 1; m <= month; m++) {
    if (m === addMonth && add) { cents = Math.round(cents * (100 + add) / 100); steps.push({ m, kind: 'add', pct: add, cents }); }
    if (m > 1 && (m - 1) % 12 === 0 && raise) { cents = Math.round(cents * (1000 + Math.round(raise * 10)) / 1000); steps.push({ m, kind: 'raise', pct: raise, cents }); }
  }
  return { cents, steps };
}

/* 4. IA: BM25 sobre o texto desta página, com recusa quando a base não cobre */
const STOP = new Set(`a o as os um uma de da do das dos em no na nos nas por para com sem que qual quais quem como onde quando e ou se ele ela dele dela seu sua ja foi ser sao tem usa usar sobre voce me the an of in on at to for with without what which who how where when and or if he she his her is are was be does do did has have use uses used about you it this that can thiago miranda trabalhou worked work trabalha trabalho sabe know knows faz fez isso esse essa mais aqui here code codes programa programar`.split(/\s+/));
const stem = w => w.length > 5 ? w.slice(0, 5) : w.replace(/s$/, '');
export const words = s => (fold(s).match(/[a-z0-9][a-z0-9+#]*/g) || []).filter(w => !STOP.has(w) && w.length > 1).map(stem);
export function search(docs, query) {
  const D = docs.map(d => words(d.title + ' ' + d.text)), avg = D.reduce((a, d) => a + d.length, 0) / D.length, q = [...new Set(words(query))];
  const idf = w => { const n = D.filter(d => d.includes(w)).length; return Math.log(1 + (D.length - n + .5) / (n + .5)); };
  const need = q.reduce((a, w) => a + idf(w), 0);
  const hits = D.map((d, i) => {
    let s = 0, cov = 0;
    for (const w of q) { const f = d.filter(x => x === w).length; if (f) { s += idf(w) * f * 2.2 / (f + 1.2 * (.25 + .75 * d.length / avg)); cov += idf(w); } }
    return { i, s, cover: need ? cov / need : 0 };
  }).filter(h => h.s > 0).sort((a, b) => b.s - a.s);
  return { hits: hits.filter(h => h.cover >= .45).slice(0, 2), empty: !q.length };
}

/* 5. Dashboards: recorte por papel; sem entidade é zero linha, nunca todas */
export const ENTITIES = [['Norte', 'North', 412], ['Sul', 'South', 287], ['Leste', 'East', 346], ['Oeste', 'West', 198]];
export const ROLES = [['Diretoria', 'Board', [0, 1, 2, 3]], ['Gestor Norte', 'North manager', [0]], ['Gestor Sul e Leste', 'South and East manager', [1, 2]], ['Sem entidade', 'No entity', []]];
export const scope = role => { const ids = ROLES[role][2]; return { ids, sql: ids.length ? `IN (${ids.map(i => i + 1).join(', ')})` : '', total: ids.reduce((a, i) => a + ENTITIES[i][2], 0) }; };

/* 6. ECG sintético: soma de gaussianas P-QRS-T com ritmo por classe */
export const RHYTHMS = [
  ['Ritmo sinusal', 'Sinus rhythm', 'Espaço igual entre os picos e uma onda pequena antes de cada um: é o ritmo normal.', 'Even spacing and a small wave before each peak: this is the normal rhythm.'],
  ['Fibrilação atrial', 'Atrial fibrillation', 'Os picos não têm espaço regular, e a linha entre eles treme em vez de mostrar a onda P.', 'Peaks are irregularly spaced, and the line between them quivers instead of showing a P wave.'],
  ['Flutter atrial', 'Atrial flutter', 'Repare no serrote entre os picos: ondas repetidas, rápidas e todas iguais.', 'Notice the sawtooth between the peaks: fast, repeated, identical waves.'],
  ['Extrassístole ventricular', 'Ventricular ectopic beat', 'Um dos batimentos chega antes da hora, largo e diferente dos outros, seguido de uma pausa.', 'One beat comes early, wide and unlike the others, followed by a pause.']
];
export function ecg(kind, rnd = Math.random) {
  const g = (d, a, w) => a * Math.exp(-d * d / (2 * w * w)), beats = [], rr = .74 + rnd() * .16, odd = 2 + Math.floor(rnd() * 3);
  for (let t = .35, i = 0; t < 6.6; i++) {
    if (kind === 3 && i === odd) { beats.push([t - rr * .36, true]); t += rr; continue; }
    beats.push([t, false]); t += kind === 1 ? .48 + rnd() * .62 : rr;
  }
  const ph = rnd() * 6;
  return x => {
    let v = kind === 1 ? .045 * Math.sin(x * 41 + ph) + .035 * Math.sin(x * 57 + 2 * ph) + .02 * Math.sin(x * 73) : 0;
    if (kind === 2) v += .2 * (.5 - ((x * 4.8 + ph) % 1));
    for (const [t, wide] of beats) { const d = x - t; if (d < -.4 || d > .6) continue;
      v += wide ? g(d, 1.35, .055) + g(d - .2, -.5, .07) : (kind === 0 || kind === 3 ? g(d + .17, .13, .024) : 0) + g(d + .028, -.12, .009) + g(d, 1, .011) + g(d - .03, -.24, .011) + (kind === 2 ? 0 : g(d - .25, .24, .045)); }
    return v;
  };
}
