// Regras da batalha, sem DOM. Testadas em tools/check.mjs.
export const MOVES = [
  { id: 'front', weapon: 'sword', sfx: 'slash', dur: 760, name: ['Corte Angular', 'Angular Slash'], tech: ['Angular e React', 'Angular and React'] },
  { id: 'back', weapon: 'hammer', sfx: 'hammer', dur: 1050, name: ['Martelo Django', 'Django Hammer'], tech: ['Django e FastAPI', 'Django and FastAPI'] },
  { id: 'data', weapon: 'lance', sfx: 'lance', dur: 640, name: ['Estocada SQL', 'SQL Thrust'], tech: ['PostgreSQL e SQL Server', 'PostgreSQL and SQL Server'] },
  { id: 'ml', weapon: 'staff', sfx: 'magic', dur: 900, name: ['Magia Neural', 'Neural Spell'], tech: ['Python e TensorFlow', 'Python and TensorFlow'] }
];
// hits: cada golpe do chefe é um anel com tempo próprio, e é isso que muda a luta de uma fase para a outra
export const BOSSES = [
  { id: 'hydra', scene: 'hall', hp: 110, weak: 0, sfx: 'bite', area: ['Front-end', 'Front-end'], name: ['Hidra do Layout', 'Layout Hydra'],
    say: ['Cada cabeça aparece de um tamanho em cada tela.', 'Each head shows up at a different size on every screen.'], tell: ['A hidra morde duas vezes!', 'The hydra bites twice!'],
    hits: [{ dur: 850, dmg: 14 }, { dur: 620, dmg: 14 }], loot: 'dashboards' },
  { id: 'golem', scene: 'dungeon', hp: 110, weak: 1, sfx: 'slam', area: ['Back-end', 'Back-end'], name: ['Golem da Fila Travada', 'Golem of the Stuck Queue'],
    say: ['Vai ao banco 101 vezes antes de cada soco.', 'Makes 101 trips to the database before every punch.'], tell: ['O golem ergue o punho, bem devagar…', 'The golem raises its fist, very slowly…'],
    hits: [{ dur: 1300, dmg: 30 }], loot: 'erp' },
  { id: 'oracle', scene: 'library', hp: 110, weak: 2, sfx: 'beam', area: ['Inteligência artificial', 'Artificial intelligence'], name: ['Oráculo Mentiroso', 'Lying Oracle'],
    say: ['Responde tudo com certeza e nunca mostra a fonte. Só dado de verdade o derruba.', 'Answers with total confidence and never shows a source. Only real data brings it down.'], tell: ['O oráculo finge que ataca. Espere!', 'The oracle fakes its attack. Wait for it!'],
    hits: [{ dur: 900, dmg: 30, feint: true }], loot: 'ia' },
  { id: 'specter', scene: 'crypt', hp: 150, weak: 3, sfx: 'pulse', area: ['Pesquisa em ECG', 'ECG research'], name: ['Espectro da Arritmia', 'Arrhythmia Specter'],
    say: ['Uma doença tão rara que a máquina nunca aprendeu a ver.', 'A condition so rare the machine never learned to see it.'], tell: ['O pulso dele é irregular. Três golpes!', 'Its pulse is irregular. Three strikes!'],
    hits: [{ dur: 680, dmg: 13 }, { dur: 1050, dmg: 13 }, { dur: 540, dmg: 13 }], shuffle: true, loot: 'ecg' }
];
export const ITEMS = {
  escuta: { name: ['Trompa da Escuta', 'Listening Horn'], does: ['Revela o golpe que o chefe teme', 'Reveals the move the boss fears'] },
  transparencia: { name: ['Escudo da Transparência', 'Transparency Shield'], does: ['Anula o próximo ataque inteiro', 'Cancels the next attack entirely'] },
  dashboards: { name: ['Luneta dos Dashboards', 'Dashboard Spyglass'], does: ['Enche o seu foco', 'Refills your focus'] },
  erp: { name: ['Baú do ERP', 'ERP Chest'], does: ['Recupera 60 de vida', 'Restores 60 health'] },
  ia: { name: ['Grimório da IA', 'AI Grimoire'], does: ['Dobra a força do próximo golpe', 'Doubles your next move'] }
};
export const HP = 100, FOCUS = 4;
export const newHero = () => ({ hp: HP, focus: 3, bag: ['escuta', 'transparencia'], ward: false, power: false, guard: false, turns: 0, crits: 0, parries: 0 });
export const grade = err => err <= 75 ? 'perfect' : err <= 170 ? 'good' : 'miss';     // milissegundos de distância do momento certo

export function strike(hero, boss, move, g) {
  const eff = move === boss.weak ? 'weak' : 'normal';
  const dmg = Math.round(30 * (eff === 'weak' ? 2 : 1) * { perfect: 1.5, good: 1.25, miss: 1 }[g] * (hero.power ? 2 : 1));
  hero.focus = Math.min(FOCUS, hero.focus - 1 + (g === 'perfect')); hero.power = false; hero.turns++; if (g === 'perfect') hero.crits++;
  boss.hp = Math.max(0, boss.hp - dmg);
  return { dmg, eff };
}
export function suffer(hero, dmg, g, ease = 1) {
  if (g === 'perfect') hero.parries++;
  const d = hero.ward ? 0 : Math.round(dmg * ease * { perfect: 0, good: .4, miss: 1 }[g] * (hero.guard ? .5 : 1));
  hero.hp = Math.max(0, hero.hp - d); return d;
}
export const defend = h => { h.guard = true; h.focus = Math.min(FOCUS, h.focus + 2); h.turns++; };
export function useItem(h, id) {
  h.bag = h.bag.filter(x => x !== id);
  if (id === 'erp') h.hp = Math.min(HP, h.hp + 60); if (id === 'dashboards') h.focus = FOCUS;
  if (id === 'transparencia') h.ward = true; if (id === 'ia') h.power = true;
}
export function reward(h, boss) { if (ITEMS[boss.loot]) h.bag.push(boss.loot); h.hp = Math.min(HP, h.hp + 50); h.focus = 3; h.ward = h.power = h.guard = false; }
export const order = b => b.shuffle ? [...b.hits].sort(() => Math.random() - .5) : b.hits;
