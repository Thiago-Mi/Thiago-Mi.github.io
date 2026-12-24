// A base de conhecimento: os textos do próprio portfólio, em um idioma por vez.
import { PROJECTS, TECHS, SKILLS, LINES } from '../../data.js';
export const library = k => [
  ...PROJECTS.map(p => ({ id: p.id, title: p.name[k], text: `${p.does[k]} ${p.skill[k]}. ${['Tecnologias', 'Technologies'][k]}: ${TECHS.filter(x => x.used.includes(p.id)).map(x => x.name).join(', ')}.${p.before ? ` ${['Antes', 'Before'][k]}: ${p.before[k]} ${['Agora', 'Now'][k]}: ${p.after[k]}` : ''}` })),
  { id: 'strengths', title: ['Competências', 'Strengths'][k], text: SKILLS.map(s => `${s[0][k]}: ${s[1][k]}`).join(' ') },
  { id: 'areas', title: ['Áreas', 'Areas'][k], text: LINES.map(l => `${l.name[k]}: ${l.does[k]}`).join(' ') },
  { id: 'education', title: ['Formação', 'Education'][k], text: ['Engenharia de Computação no CEFET-MG, campus Divinópolis. Em conclusão, com pesquisa em exames de ECG.', 'Computer Engineering degree at CEFET-MG, Divinópolis, Brazil. Finishing now, with research on ECG exams.'][k] }
];
export const EXAM = [
  [['Quem usa pgvector?', 'Where is pgvector used?'], 'ia'], [['Qual projeto usa Playwright?', 'Which project uses Playwright?'], 'escuta'], [['Onde ele estudou engenharia?', 'Where did he study engineering?'], 'education'],
  [['O que o ERP acompanha?', 'What does the ERP follow?'], 'erp'], [['Como ele protege o acesso?', 'How does he protect access?'], 'strengths'], [['Exames sintéticos de doenças raras', 'Synthetic exams of rare conditions'], 'ecg'],
  [['Quem emite o relatório oficial?', 'What issues the official report?'], 'transparencia'], [['Que visão cada gestor tem?', 'What view does each manager get?'], 'dashboards'],
  [['Ele programa em COBOL?', 'Does he program in COBOL?'], null], [['Quanto custa o ERP?', 'How much does the ERP cost?'], null], [['Quantos clientes a plataforma de IA tem?', 'How many customers does the AI platform have?'], null], [['Ele tem carro próprio?', 'Does he own a car?'], null]
];
