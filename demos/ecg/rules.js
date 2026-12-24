// Exames sintéticos, medidas do traçado, o portão de critérios, um classificador treinado do zero e o teste A/B.
export function random(seed) { let s = seed % 2147483646 + 1; return () => (s = s * 16807 % 2147483647) / 2147483647; }
const bell = rnd => Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(6.283185 * rnd());
export const RHYTHMS = [
  { name: ['Ritmo sinusal', 'Sinus rhythm'], short: ['Sinusal', 'Sinus'], why: ['Espaço igual entre os picos e uma onda pequena antes de cada um: é o ritmo normal.', 'Even spacing and a small wave before each peak: this is the normal rhythm.'] },
  { name: ['Fibrilação atrial', 'Atrial fibrillation'], short: ['Fibrilação', 'Fibrillation'], why: ['Os picos não têm espaço regular, e a linha entre eles treme em vez de mostrar a onda P.', 'Peaks are irregularly spaced, and the line between them quivers instead of showing a P wave.'] },
  { name: ['Flutter atrial', 'Atrial flutter'], short: ['Flutter', 'Flutter'], why: ['Repare no serrote entre os picos: ondas repetidas, rápidas e todas iguais.', 'Notice the sawtooth between the peaks: fast, repeated, identical waves.'] },
  { name: ['Extrassístole ventricular', 'Ventricular ectopic beat'], short: ['Extrassístole', 'Ectopic beat'], why: ['Um dos batimentos chega antes da hora, largo e diferente dos outros, seguido de uma pausa.', 'One beat comes early, wide and unlike the others, followed by a pause.'] }
];
export const HZ = 100, SECONDS = 6;
// o traçado é uma soma de curvas em forma de sino (ondas P, Q, R, S e T), com ritmo por classe
// `slip` força um erro de gerador: tirar a onda P, igualar os intervalos, acelerar...
export function signal(kind, rnd = Math.random, noise = 0, slip = {}) {
  const g = (d, a, w) => a * Math.exp(-d * d / (2 * w * w)), beats = [], rr = slip.rr ?? .7 + rnd() * .22, odd = 2 + Math.floor(rnd() * 3), p = slip.p ?? .08 + rnd() * .07, saw = slip.saw ?? .1 + rnd() * .12, ph = rnd() * 6;
  for (let t = .35, i = 0; t < SECONDS + .6; i++) { if (kind === 3 && i === odd) { beats.push([t - rr * (.28 + rnd() * .12), !slip.narrow]); t += rr; continue; } beats.push([t, false]); t += (kind === 1 && !slip.even) || slip.uneven ? rr * (.7 + rnd() * .7) : rr * (.97 + rnd() * .06); }
  return Float64Array.from({ length: SECONDS * HZ }, (_, n) => {
    const x = n / HZ; let v = noise * bell(rnd);
    if (kind === 1) v += .045 * Math.sin(x * 41 + ph) + .035 * Math.sin(x * 57 + 2 * ph); if (kind === 2) v += saw * (.5 - (x * 4.8 + ph) % 1);
    for (const [t, wide] of beats) { const d = x - t; if (d < -.4 || d > .6) continue; v += wide ? g(d, 1.3, .055) + g(d - .2, -.5, .07) : (kind === 0 || kind === 3 || slip.p ? g(d + .17, p, .024) : 0) + g(d + .028, -.12, .009) + g(d, 1, .012) + g(d - .03, -.24, .011) + (kind === 2 ? 0 : g(d - .25, .24, .045)); }
    return v;
  });
}
export const FEATURES = [['Irregularidade entre os picos', 'Irregularity between peaks'], ['Intervalo mais curto', 'Shortest interval'], ['Intervalo mais longo', 'Longest interval'], ['Onda antes do pico', 'Wave before the peak'], ['Largura do batimento', 'Beat width'], ['Serrote', 'Sawtooth'], ['Tremor da linha', 'Baseline tremor']];
export function peaks(s) {
  const lim = .5 * Math.max(...s), out = [];
  for (let i = 1; i < s.length - 1; i++) if (s[i] > lim && s[i] >= s[i - 1] && s[i] >= s[i + 1]) { if (out.length && i - out.at(-1) < .22 * HZ) { if (s[i] > s[out.at(-1)]) out[out.length - 1] = i; } else out.push(i); }
  return out;
}
export function measure(s) {
  const p = peaks(s), rr = p.slice(1).map((x, i) => x - p[i]), avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), m = avg(rr) || 1, med = [...rr].sort((a, b) => a - b)[rr.length >> 1] || 1;
  const wave = avg(p.filter(i => i > 32).map(i => avg([...s.slice(i - 19, i - 14)]) - avg([...s.slice(i - 32, i - 27)])));
  const width = Math.max(0, ...p.map(i => { let a = i, z = i; while (a > 0 && s[a] > s[i] / 2) a--; while (z < s.length - 1 && s[z] > s[i] / 2) z++; return z - a; }));
  const calm = [...s].map((v, i) => [i, v]).filter(([i]) => !p.some(k => i > k - 24 && i < k + 40)); let re = 0, im = 0; for (const [i, v] of calm) { re += v * Math.cos(i / HZ * 4.8 * 6.283185); im += v * Math.sin(i / HZ * 4.8 * 6.283185); }
  const shake = avg(calm.slice(1).map(([i, v], k) => i - calm[k][0] === 1 ? Math.abs(v - calm[k][1]) : 0));
  return [Math.sqrt(avg(rr.map(x => (x - m) ** 2))) / m, Math.min(...rr, med) / med, Math.max(...rr, med) / med, wave, width / HZ, 2 * Math.hypot(re, im) / (calm.length || 1), shake];
}
/* portão de critérios: regras fixas, sem aprendizado. Cada ritmo tem os seus, e basta um não cumprido para barrar */
const hz = (v, d = 0) => v.toFixed(d), C = (name, test, show) => ({ name, test, show });
export const CRITERIA = [
  [C(['Frequência entre 50 e 100 por minuto', 'Rate between 50 and 100 per minute'], m => m.rate >= 50 && m.rate <= 100, m => [hz(m.rate), hz(m.rate)]), C(['Intervalos regulares', 'Regular intervals'], m => m.irregular < .045, m => [`varia ${hz(m.irregular * 100)}%`, `varies ${hz(m.irregular * 100)}%`]), C(['Onda P antes do pico', 'P wave before the peak'], m => m.wave > .04, m => m.wave > .04 ? ['presente', 'present'] : ['ausente', 'absent'])],
  [C(['Intervalos irregulares', 'Irregular intervals'], m => m.irregular >= .045, m => [`varia ${hz(m.irregular * 100)}%`, `varies ${hz(m.irregular * 100)}%`]), C(['Sem onda P', 'No P wave'], m => m.wave <= .04, m => m.wave > .04 ? ['presente', 'present'] : ['ausente', 'absent'])],
  [C(['Serrote entre os picos', 'Sawtooth between the peaks'], m => m.saw > .022, m => m.saw > .022 ? ['presente', 'present'] : ['ausente', 'absent']), C(['Batimento estreito', 'Narrow beat'], m => m.width < .08, m => m.width < .08 ? ['estreito', 'narrow'] : ['largo', 'wide'])],
  [C(['Um batimento adiantado', 'One early beat'], m => m.short < .85, m => [`${hz(m.short * 100)}% do intervalo comum`, `${hz(m.short * 100)}% of the usual interval`]), C(['Esse batimento é largo', 'That beat is wide'], m => m.width >= .08, m => m.width < .08 ? ['estreito', 'narrow'] : ['largo', 'wide']), C(['Pausa depois dele', 'A pause after it'], m => m.long > 1.15, m => [`${hz(m.long * 100)}% do intervalo comum`, `${hz(m.long * 100)}% of the usual interval`])]
];
// os erros que o gerador comete em cada ritmo
export const SLIPS = [[{ p: 0 }, { rr: .42 }, { uneven: true }], [{ even: true }, { p: .14 }], [{ saw: 0 }], [{ narrow: true }]];
export function gate(kind, s) {
  const [irregular, short, long, wave, width, saw] = measure(s), p = peaks(s), m = { irregular, short, long, wave, width, saw, rate: p.length > 1 ? 60 * HZ * (p.length - 1) / (p.at(-1) - p[0]) : 0 };
  const checks = CRITERIA[kind].map(c => ({ name: c.name, ok: c.test(m), saw: c.show(m) })); return { ok: checks.every(c => c.ok), checks };
}
// um lote do gerador: `bad` é a chance de cada exame sair com defeito
export const batch = (kind, n, bad, rnd = Math.random) => Array.from({ length: n }, () => { const list = SLIPS[kind], slip = rnd() < bad ? list[Math.floor(rnd() * list.length)] : null, s = signal(kind, rnd, .015, slip || {}); return { s, slipped: !!slip, ...gate(kind, s) }; });

/* classificador: uma camada com saída softmax, treinada por descida de gradiente */
export function scaler(X) { const n = X[0].length, mu = Array.from({ length: n }, (_, j) => X.reduce((a, x) => a + x[j], 0) / X.length), sd = mu.map((m, j) => Math.sqrt(X.reduce((a, x) => a + (x[j] - m) ** 2, 0) / X.length) || 1); return x => x.map((v, j) => (v - mu[j]) / sd[j]); }
export const newModel = () => RHYTHMS.map(() => new Float64Array(FEATURES.length + 1));
export function predict(W, x) { const z = W.map(w => w.reduce((a, v, j) => a + v * (j ? x[j - 1] : 1), 0)), top = Math.max(...z), e = z.map(v => Math.exp(v - top)), sum = e.reduce((a, b) => a + b); return e.map(v => v / sum); }
export function epoch(W, X, Y, rnd, rate = .08) {
  const order = X.map((_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  let loss = 0; for (const i of order) { const p = predict(W, X[i]); loss -= Math.log(p[Y[i]] + 1e-12); W.forEach((w, k) => { const d = rate * (p[k] - (k === Y[i])); w[0] -= d; for (let j = 0; j < X[i].length; j++) w[j + 1] -= d * X[i][j]; }); }
  return loss / X.length;
}
export const best = p => p.indexOf(Math.max(...p));
export function confusion(W, X, Y) { const m = RHYTHMS.map(() => RHYTHMS.map(() => 0)); X.forEach((x, i) => m[Y[i]][best(predict(W, x))]++); return m; }
export const accuracy = m => m.reduce((a, r, i) => a + r[i], 0) / m.flat().reduce((a, b) => a + b, 0);
export function dataset(counts, rnd, noise) { const X = [], Y = []; counts.forEach((n, k) => { for (let i = 0; i < n; i++) { X.push(measure(signal(k, rnd, noise))); Y.push(k); } }); return { X, Y }; }

/* exame sintético: mistura dois exames raros verdadeiros. Só enxerga o que está no treino, nunca o gerador */
export function synthetic(rare, n, rnd) { return Array.from({ length: n }, () => { const a = rare[Math.floor(rnd() * rare.length)], b = rare[Math.floor(rnd() * rare.length)], k = rnd(); return a.map((v, j) => v + k * (b[j] - v)); }); }
// uma rodada: mesmo treino e mesma prova para os dois lados; a única diferença são os sintéticos
export function round(seed, { rare, few, noise, epochs = 25, many = 60 }) {
  const rnd = random(seed * 7919 + 13), train = dataset(RHYTHMS.map((_, k) => k === rare ? few : many), rnd, noise), test = dataset(RHYTHMS.map(() => 40), rnd, noise);
  const extra = synthetic(train.X.filter((_, i) => train.Y[i] === rare), many - few, rnd);
  const run = (X, Y) => { const f = scaler(X), W = newModel(), r = random(seed + 1), Z = X.map(f); for (let e = 0; e < epochs; e++) epoch(W, Z, Y, r); const m = confusion(W, test.X.map(f), test.Y); return { rare: m[rare][rare] / 40, all: accuracy(m) }; };
  return { a: run(train.X, train.Y), b: run([...train.X, ...extra], [...train.Y, ...extra.map(() => rare)]) };
}
// teste de permutação pareado: se o sintético não fizesse nada, o sinal de cada diferença seria cara ou coroa
export function chance(diffs, rnd = random(1), times = 4000) {
  const sum = a => a.reduce((x, y) => x + y, 0), real = Math.abs(sum(diffs)); let hit = 0;
  for (let i = 0; i < times; i++) if (Math.abs(sum(diffs.map(d => rnd() < .5 ? d : -d))) >= real - 1e-9) hit++;
  return (hit + 1) / (times + 1);
}
