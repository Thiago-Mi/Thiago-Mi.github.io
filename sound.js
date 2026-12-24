// Uma nota por linha do mapa; o projeto toca o acorde das linhas que cruza. Desligado até a pessoa pedir.
let ac;
export let on = false;
export function toggle() { on = !on; ac ??= new AudioContext(); ac.resume(); chime([4, 2, 1, 0]); }
export function chime(lines) {
  if (!on) return;
  lines.forEach((l, i) => {
    const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + i * .07;
    o.type = 'triangle'; o.frequency.value = [523, 392, 330, 659, 262][l];
    g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(.07, n + .02); g.gain.exponentialRampToValueAtTime(.0001, n + .7);
    o.connect(g).connect(ac.destination); o.start(n); o.stop(n + .72);
  });
}
