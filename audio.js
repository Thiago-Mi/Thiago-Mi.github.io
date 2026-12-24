// Trilha e efeitos sintetizados com Web Audio: nenhum arquivo de som.
let level = .6, ctx, master, dest, bus, echo, noise, song, step = 0, at = 0, timer;
export let on = false;
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = s => N[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12 * (+s.at(-1) + 1);
const hz = m => 440 * 2 ** ((m - 69) / 12);
const seq = s => s.trim().split(/[\s|]+/).map(x => x === '.' ? 0 : midi(x));

const on8 = s => [...s].map(c => c === 'x');
// Uma música por cenário. Cada uma tem tom, compasso, timbre e bateria próprios.
export const SONGS = {
  // abertura: alaúde e flauta em sol maior, valsa calma
  field: { bpm: 104, per: 6, lead: seq(`G5 . B5 A5 G5 . | F#5 . A5 . D5 . | E5 . G5 F#5 E5 . | E5 . C5 . . . | D5 . G5 A5 B5 . | A5 . F#5 . D5 . | E5 F#5 G5 . F#5 E5 | G5 . . . . .`),
    voice: ['sine', .1, 9000, .04], bass: seq('G2 D2 E2 C2 G2 D2 C2 G2'), walk: [0, , , , , ,], hold: 5, pluck: .11,
    chord: [[55, 59, 62], [54, 57, 62], [55, 59, 64], [55, 60, 64], [55, 59, 62], [54, 57, 62], [55, 60, 64], [55, 59, 62]], drum: on8('x...x.') },
  // front-end: cravo saltitante em mi menor, luz de vitral
  hall: { bpm: 144, per: 8, lead: seq(`B5 . G5 E5 F#5 G5 B5 . | C6 . B5 A5 G5 . E5 . | D5 . G5 . B5 A5 G5 A5 | F#5 . D5 . A5 . . . | B5 . G5 E5 F#5 G5 B5 C6 | E6 . D6 C6 A5 . C6 . | B5 . A5 G5 F#5 . D#5 . | F#5 . . B4 D#5 F#5 B5 .`),
    voice: ['square', .12, 4200, .004], bass: seq('E2 C2 G2 D2 E2 A1 B1 B1'), walk: [0, , 7, , 12, , 7, ,], hold: 1.4, harpsi: .05,
    chord: [[59, 64, 67], [60, 64, 67], [59, 62, 67], [57, 62, 66], [59, 64, 67], [57, 60, 64], [59, 63, 66], [59, 63, 66]], kick: on8('x...x...'), snare: on8('..x...x.'), hat: on8('xxxxxxxx') },
  // back-end: marcha pesada em dó menor, com bigorna
  dungeon: { bpm: 108, per: 8, lead: seq(`C4 . . Eb4 . . D4 C4 | G4 . . . F4 . Eb4 . | Ab4 . . G4 . . F4 Eb4 | D4 . . . . . . . | C4 . . Eb4 . . G4 . | C5 . . Bb4 . Ab4 G4 . | F4 . Eb4 . D4 . B3 . | C4 . . . . . . .`),
    voice: ['sawtooth', .17, 1500, .03], bass: seq('C2 C2 Ab1 G1 C2 Ab1 G1 C2'), walk: [0, , 0, 0, , 0, 0, ,], hold: .8, growl: true, stab: on8('....x...'),
    chord: [[55, 60, 63], [55, 60, 63], [56, 60, 63], [55, 59, 62], [55, 60, 63], [56, 60, 63], [55, 59, 62], [55, 60, 63]], kick: on8('x..xx...'), anvil: on8('..x...x.') },
  // IA: valsa de caixinha de música em si menor, que nunca parece resolver
  library: { bpm: 138, per: 6, lead: seq(`F#5 . . . D5 . | B5 . . A#5 . . | G5 . . . E5 . | F#5 . . . . . | E5 . . . G5 . | D5 . . . F#5 . | C#5 . E5 . A#4 . | B4 . . . . .`),
    voice: ['triangle', .2, 7000, .004], bass: seq('B1 F#1 E2 D2 E2 B1 F#1 B1'), walk: [0, , , , , ,], hold: 2, stab: on8('..x.x.'), bells: .06,
    chord: [[59, 62, 66], [58, 61, 66], [59, 64, 67], [57, 62, 66], [59, 64, 67], [59, 62, 66], [58, 61, 64], [59, 62, 66]], kick: on8('x.....'), hat: on8('..x.x.') },
  // ECG: corrida em ré menor sobre um coração batendo (tum-tum) e o bip do monitor
  crypt: { bpm: 172, per: 8, lead: seq(`D5 . A4 D5 F5 . E5 D5 | A5 . F5 . D5 . A4 . | Bb4 . D5 F5 Bb5 . A5 G5 | G5 . E5 . C5 D5 E5 . | F5 . E5 F5 A5 . G5 F5 | C6 . A5 . F5 . C5 . | G5 A5 Bb5 . A5 G5 F5 E5 | A5 . . C#5 E5 . A4 .`),
    voice: ['square', .15, 3200, .005], bass: seq('D2 D2 Bb1 C2 D2 F2 G2 A1'), walk: [0, 12, 0, 12, 0, 12, 0, 12], hold: .5, stab: on8('..x...x.'),
    chord: [[62, 65, 69], [62, 65, 69], [58, 62, 65], [60, 64, 67], [62, 65, 69], [60, 65, 69], [58, 62, 67], [57, 61, 64]], kick: on8('xx..xx..'), snare: on8('..x...x.'), hat: on8('xxxxxxxx'), beep: on8('x.......') }
};

function init() {
  ctx = new AudioContext(); master = ctx.createGain(); master.gain.value = 0;
  master.connect(ctx.createDynamicsCompressor()).connect(ctx.destination); dest = master;
  bus = ctx.createGain(); bus.gain.value = level; bus.connect(master);
  echo = ctx.createDelay(1); echo.delayTime.value = .19; const fb = ctx.createGain(); fb.gain.value = .36; echo.connect(fb).connect(echo); fb.connect(master);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  timer = setInterval(tick, 40);
  document.addEventListener('visibilitychange', () => document.hidden ? ctx.suspend() : on && ctx.resume());
}
export async function toggle(v = !on) {
  if (v && !ctx) init();
  on = v; if (!ctx) return on;
  if (v) await ctx.resume();
  at = 0; master.gain.setTargetAtTime(v ? .6 : 0, ctx.currentTime, .05);
  return on;
}
// volume de cada música, nivelado por medição
const GAIN = { field: .8, hall: .62, dungeon: .56, library: .67, crypt: .52 };
export function play(name) { if (song === SONGS[name]) return; song = SONGS[name]; step = 0; at = 0; level = GAIN[name] || level; bus?.gain.setTargetAtTime(level, ctx.currentTime, .05); }

function tone(f, t, dur, vol, type = 'square', { to, wet, cut, out = dest, atk = .005 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  let n = o; if (cut) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; n = o.connect(l); }
  n.connect(g).connect(out); if (wet) g.connect(echo); o.start(t); o.stop(t + dur + .02);
}
function hiss(t, dur, vol, f1, f2 = f1, type = 'bandpass', out = dest, q = 1) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * .4); s.stop(t + dur);
}
function tick() {
  if (!on || !song || ctx.state !== 'running') return;
  if (at < ctx.currentTime) at = ctx.currentTime + .05;
  const e = 30 / song.bpm;                                     // uma colcheia
  while (at < ctx.currentTime + .18) { note(step++, at, e); at += e; }
}
function note(k, t, e) {
  const s = song, i = k % s.lead.length, bar = Math.floor(i / s.per), b = i % s.per, o = { out: bus }, ch = s.chord[bar], root = hz(s.bass[bar]);
  if (s.lead[i]) {
    let n = 1; while (n < 5 && i + n < s.lead.length && !s.lead[i + n]) n++;
    const [type, vol, cut, atk] = s.voice; tone(hz(s.lead[i]), t, e * n * .98, vol, type, { ...o, cut, atk, wet: true });
    if (s.growl) tone(hz(s.lead[i]) * 1.006, t, e * n * .9, vol * .6, 'square', { ...o, cut: 900, atk });
  }
  if (s.walk[b] !== undefined) { tone(root * 2 ** (s.walk[b] / 12), t, e * s.hold, .3, 'triangle', o); if (s.growl) tone(root, t, e * .8, .13, 'sawtooth', { ...o, cut: 420 }); }
  if (s.stab?.[b]) ch.forEach(n => tone(hz(n), t, e * .8, .055, 'square', { ...o, cut: 1500 }));
  if (s.pluck) tone(hz(ch[[0, 1, 2, 1, 2, 1][b]] + 12), t, .5, s.pluck, 'triangle', { ...o, wet: true });
  if (s.harpsi) [0, .5].forEach((h, j) => tone(hz(ch[(b * 2 + j) % 3] + 12), t + h * e, .16, s.harpsi, 'sawtooth', { ...o, cut: 5200 }));
  if (s.bells) tone(hz(ch[b % 3] + 24), t + (b % 2) * .012, .7, s.bells, 'sine', { ...o, wet: true });
  if (s.kick?.[b]) tone(150, t, .14, b % 2 && s.beep ? .4 : .62, 'sine', { ...o, to: 44 });
  if (s.snare?.[b]) hiss(t, .13, .36, 1900, 1200, 'bandpass', bus, .7);
  if (s.hat?.[b]) hiss(t, .03, .09, 8000, 8000, 'highpass', bus);
  if (s.anvil?.[b]) { [880, 1397, 2217].forEach((f, j) => tone(f, t, .22 - j * .05, .06, 'square', { ...o, wet: true })); hiss(t, .09, .3, 700, 300, 'bandpass', bus); }
  if (s.beep?.[b]) tone(1976, t, .09, .07, 'sine', o);
  if (s.drum?.[b]) hiss(t, .05, .1, 400, 200, 'lowpass', bus);
}

/* ---------- efeitos: cada golpe tem o seu ---------- */
const clang = (t, v, k = 1) => [523, 1187, 1733, 2491].forEach((f, i) => tone(f * k, t, .34 - i * .05, v / (i + 1), 'square', { wet: true }));
const FX = {
  move: t => tone(660, t, .05, .09), pick: t => { tone(660, t, .05, .11); tone(990, t + .05, .09, .11); }, no: t => tone(150, t, .16, .14),
  slash: t => { hiss(t, .2, .8, 5200, 700, 'bandpass', dest, 2); clang(t + .1, .11, 1.5); },
  hammer: t => { hiss(t, .1, .3, 500, 1500); tone(170, t + .1, .5, .95, 'sine', { to: 32 }); hiss(t + .1, .36, .8, 900, 120, 'lowpass'); tone(70, t + .1, .3, .2, 'sawtooth', { to: 30, cut: 400 }); },
  lance: t => { tone(320, t, .1, .2, 'sawtooth', { to: 2200, cut: 4000 }); hiss(t + .08, .1, .7, 3500, 6000, 'highpass'); tone(1560, t + .09, .22, .16, 'triangle', { wet: true }); tone(120, t + .09, .16, .5, 'sine', { to: 50 }); },
  magic: t => { [62, 66, 69, 74, 78, 81, 86, 90].forEach((n, i) => tone(hz(n), t + i * .035, .24, .11, 'triangle', { wet: true })); hiss(t, .4, .16, 3000, 9000, 'highpass'); tone(90, t + .26, .5, .6, 'sine', { to: 36 }); hiss(t + .26, .4, .34, 2400, 300); },
  weak: t => { tone(hz(81), t, .1, .12, 'square', { wet: true }); tone(hz(88), t + .07, .22, .12, 'square', { wet: true }); },
  bite: t => { hiss(t, .06, .6, 1400, 600); tone(240, t + .03, .16, .28, 'sawtooth', { to: 80, cut: 1200 }); },
  slam: t => { tone(120, t, .55, 1, 'sine', { to: 28 }); hiss(t, .45, .8, 700, 90, 'lowpass'); },
  beam: t => { [0, 7, 11].forEach((d, i) => tone(hz(80 + d), t + i * .02, .42, .1, 'sawtooth', { to: hz(50 + d), cut: 2600, wet: true })); },
  pulse: t => { tone(988, t, .13, .2, 'sine'); tone(130, t, .24, .75, 'sine', { to: 42 }); },
  block: t => { clang(t, .13); hiss(t, .07, .4, 2600); }, parry: t => { clang(t, .17, 1.9); tone(hz(93), t + .05, .4, .1, 'triangle', { wet: true }); },
  hurt: t => { tone(300, t, .22, .24, 'square', { to: 90, cut: 1400 }); hiss(t, .1, .4, 1000); },
  guard: t => { tone(330, t, .1, .13, 'triangle'); tone(494, t + .08, .2, .13, 'triangle', { wet: true }); },
  item: t => [72, 76, 79, 84, 88].forEach((n, i) => tone(hz(n), t + i * .055, .22, .12, 'triangle', { wet: true })),
  boom: t => { for (let i = 0; i < 5; i++) { hiss(t + i * .11, .25, .6, 900 - i * 120, 80, 'lowpass'); tone(110 - i * 12, t + i * .11, .25, .5, 'sine', { to: 30 }); } },
  win: t => [[67, 0, .12], [67, .13, .12], [67, .26, .12], [72, .39, .34], [68, .75, .3], [70, 1.07, .3], [72, 1.4, .8]].forEach(([n, d, l]) => { tone(hz(n + 5), t + d, l, .15, 'square', { cut: 3500, wet: true }); tone(hz(n - 7), t + d, l, .16, 'triangle'); }),
  lose: t => [62, 60, 58, 57].forEach((n, i) => tone(hz(n), t + i * .24, .4, .17, 'square', { cut: 1400 }))
};
// volume de cada efeito, nivelado por medição para nenhum golpe sumir sob a música
const LEVEL = { move: 5, pick: 3, no: 5, slash: 4, lance: 2, magic: 1.2, weak: 3, bite: 5, slam: 1.8, beam: 4.5, pulse: 3, block: 5, parry: 3.5, hurt: 6, guard: 3.5, item: 2.2, boom: 1.2, win: 1.6, lose: 1.8 };
export const fx = name => {
  if (!on || ctx.state !== 'running') return;
  dest = ctx.createGain(); dest.gain.value = LEVEL[name] || 1; dest.connect(master);
  FX[name](ctx.currentTime + .005); dest = master;
};
export const FX_NAMES = Object.keys(FX);
