// Tudo que o mapa e as listas mostram. Textos em pares [português, inglês].
export const LINES = [
  { name: ['Front-end', 'Front-end'], does: ['Telas que a pessoa entende sem treinamento, com componentes próprios e acesso por perfil.', 'Screens people understand without training, with my own components and access by role.'] },
  { name: ['Back-end', 'Back-end'], does: ['Regras de negócio em APIs testadas, com filas para o que demora.', 'Business rules in tested APIs, with queues for whatever takes long.'] },
  { name: ['Dados', 'Data'], does: ['O domínio modelado no banco: histórico, versões e consultas que aguentam uso real.', 'The domain modelled in the database: history, versions and queries that hold up in real use.'] },
  { name: ['IA', 'AI'], does: ['Modelos treinados e modelos de linguagem que mostram a fonte e sabem dizer que não sabem.', 'Trained models, and language models that show their source and can say they don’t know.'] },
  { name: ['Infra e automação', 'Infra and automation'], does: ['Contêineres, entrega contínua, login único e coleta automática.', 'Containers, continuous delivery, single sign-on and automated collection.'] }
];
// linha, trecho do mapa (0 = antes do 1º projeto) e projetos em que foi usada
export const TECHS = [
  ['Angular', 0, 0, ['dashboards', 'transparencia']], ['Django', 1, 0, ['dashboards', 'erp', 'transparencia', 'ecg']], ['SQL Server', 2, 0, ['dashboards', 'erp']],
  ['ng-zorro', 0, 1, ['dashboards']], ['FastAPI', 1, 1, ['erp', 'ia']], ['T-SQL', 2, 1, ['erp']], ['Docker', 4, 1, ['erp', 'transparencia']],
  ['React', 0, 2, ['erp', 'transparencia', 'ecg']], ['DRF', 1, 2, ['transparencia']], ['PostgreSQL', 2, 2, ['transparencia', 'escuta']], ['OAuth2/OIDC', 4, 2, ['erp']],
  ['Tailwind', 0, 3, ['transparencia']], ['Celery', 1, 3, ['transparencia']], ['Playwright', 4, 3, ['escuta']], ['Ollama', 3, 3, ['ia']],
  ['Python', 1, 4, ['escuta', 'ecg']], ['pgvector', 2, 4, ['ia']], ['GitHub Actions', 4, 4, ['ia']], ['LiteLLM', 3, 4, ['ia']],
  ['Oracle Cloud', 4, 5, ['ia']], ['DSPy', 3, 5, ['ia']],
  ['TensorFlow', 3, 6, ['ecg']], ['Keras', 3, 7, ['ecg']]
].map(([name, line, gap, used]) => ({ name, line, gap, used }));
export const PROJECTS = [
  { id: 'dashboards', lines: [0, 1, 2], name: ['Dashboards de gestão', 'Management dashboards'], short: ['Dashboards', 'Dashboards'],
    try: ['Troque de usuário, filtre, detalhe e tente ver o que não pode.', 'Switch users, filter, drill down and try to see what you may not.'],
    does: ['Junta bancos corporativos e ferramentas de gestão em uma visão por papel. Cada gestor vê só o que é dele.', 'Brings corporate databases and management tools into one view per role. Each manager sees only what is theirs.'],
    skill: ['Levar protótipo de analista à produção', 'Taking an analyst’s prototype to production'],
    before: ['O indicador chegava uma vez por mês, em relatório.', 'Indicators arrived once a month, in a report.'], after: ['Está na tela, atualizado, com acesso por perfil, testes e publicação.', 'They are on screen, up to date, with access by role, tests and deployment.'] },
  { id: 'erp', lines: [0, 1, 2, 4], name: ['ERP corporativo', 'Corporate ERP'], short: ['ERP', 'ERP'],
    try: ['Aprove um contrato, volte no tempo e compare três formas de consultar o banco.', 'Approve a contract, travel back in time and compare three ways to query the database.'],
    does: ['Acompanha contratos do início ao fim e reúne financeiro, fiscal e comercial, com login único e papéis.', 'Follows contracts from start to end and brings finance, tax and sales together, with single sign-on and roles.'],
    skill: ['Modelar um domínio inteiro, do banco à tela', 'Modelling a whole domain, from database to screen'],
    before: ['Planilhas e sistemas que não conversavam.', 'Spreadsheets and systems that didn’t talk to each other.'], after: ['Uma fonte única, em que todo lançamento leva ao contrato de origem.', 'A single source, where every entry leads back to its contract.'] },
  { id: 'transparencia', lines: [0, 1, 2, 4], name: ['Plataforma de Transparência Pública', 'Public Transparency Platform'], short: ['Transparência', 'Transparency'],
    try: ['Avalie um órgão, cumpra o plano com evidências e emita o relatório.', 'Assess a public body, carry out the plan with evidence and issue the report.'],
    does: ['Atende vários órgãos públicos, isolados entre si. Lê as avaliações, monta o plano do ano, divide tarefas e emite o relatório oficial.', 'Serves many public bodies, isolated from each other. Reads the assessments, builds the yearly plan, splits tasks and issues the official report.'],
    skill: ['Traduzir norma e lei em software', 'Translating rules and law into software'],
    before: ['Planilhas, documentos soltos e relatório escrito à mão.', 'Spreadsheets, loose documents and hand-written reports.'], after: ['Um fluxo contínuo. A equipe executa o plano, e cada decisão fica guardada.', 'One continuous flow. The team carries out the plan, and every decision is kept.'] },
  { id: 'escuta', lines: [1, 2, 4], name: ['Módulo de Escuta Social', 'Social Listening Module'], short: ['Escuta Social', 'Social Listening'],
    try: ['Importe mensagens, mude as regras e verifique um portal.', 'Import messages, change the rules and check a portal.'],
    does: ['Importa o que o cidadão relata à ouvidoria, sugere os temas e confere se os portais mostram o que a norma exige.', 'Imports what citizens report to the ombudsman, suggests topics and checks whether portals show what the law requires.'],
    skill: ['Automatizar com regras que dá para explicar', 'Automating with rules you can explain'],
    before: ['Alguém lia mensagem por mensagem para separar.', 'Someone read message after message to sort them.'], after: ['Tudo chega separado por tema, com a palavra que levou à decisão.', 'Everything arrives sorted by topic, with the word behind each decision.'] },
  { id: 'ia', lines: [1, 2, 4, 3], name: ['Plataforma de IA', 'AI Platform'], short: ['Plataforma de IA', 'AI Platform'],
    try: ['Acompanhe cada etapa de uma resposta, inclua documentos e meça a qualidade.', 'Follow each step of an answer, add documents and measure the quality.'],
    does: ['Responde perguntas sobre documentos próprios e mostra o trecho usado. Assunto sensível roda em modelo local.', 'Answers questions over private documents and shows the passage it used. Sensitive subjects run on local models.'],
    skill: ['Pôr modelo de linguagem em produção com fonte e custo sob controle', 'Running language models in production with sources and cost under control'],
    before: ['O conhecimento ficava em PDFs e na cabeça de poucos.', 'Knowledge sat in PDFs and in a few people’s heads.'], after: ['Qualquer pessoa da equipe pergunta e recebe a resposta com a fonte.', 'Anyone on the team asks and gets the answer with its source.'] },
  { id: 'ecg', lines: [0, 1, 3], name: ['Pesquisa em ECG', 'ECG research'], short: ['Pesquisa em ECG', 'ECG research'],
    try: ['Gere exames, teste seu olho e treine um classificador no navegador.', 'Generate exams, test your eye and train a classifier in the browser.'],
    does: ['Trabalho de conclusão no CEFET-MG: gerar exames sintéticos de doenças raras e medir se o classificador melhora de verdade.', 'Final thesis at CEFET-MG: generating synthetic exams of rare conditions and measuring whether the classifier really improves.'],
    skill: ['Provar resultado com teste A/B e estatística', 'Proving results with A/B and statistical tests'] }
];
export const ROLES = [
  { name: ['Full stack', 'Full stack'], lines: [0, 1, 2, 4], show: ['erp', 'transparencia', 'dashboards'], does: ['Levo o sistema do banco até a tela e coloco no ar. No ERP e na Transparência, passei pelas quatro linhas.', 'I take a system from the database to the screen and put it live. On the ERP and the Transparency platform I worked across all four lines.'] },
  { name: ['Dados', 'Data'], lines: [2, 1], show: ['erp', 'dashboards', 'escuta'], does: ['Modelo o domínio no banco, integro fontes diferentes e entrego o dado pronto para decidir, com recorte por perfil.', 'I model the domain in the database, integrate different sources and deliver data ready for decisions, filtered by role.'] },
  { name: ['IA', 'AI'], lines: [3, 2, 1], show: ['ia', 'ecg', 'escuta'], does: ['Treino e avalio modelos, e coloco IA em produção com fonte à vista. Sei também quando uma regra simples resolve melhor.', 'I train and evaluate models, and run AI in production with its sources in sight. I also know when a simple rule does it better.'] }
];
export const SKILLS = [
  [['Construir de ponta a ponta', 'Building end to end'], ['Banco, API, tela e publicação saem das mesmas mãos, então nada se perde no caminho.', 'Database, API, screen and deployment come from the same hands, so nothing gets lost on the way.'], ['erp', 'transparencia', 'dashboards']],
  [['Entender o negócio antes do código', 'Understanding the business before the code'], ['Leio a norma, o contrato e a planilha que a equipe usa hoje. O sistema nasce daí.', 'I read the law, the contract and the spreadsheet the team uses today. The system starts there.'], ['transparencia', 'erp']],
  [['Proteger o acesso', 'Protecting access'], ['Cada pessoa vê só o que pode, e isso é conferido no servidor, tela por tela.', 'People see only what they may, and that is checked on the server, screen by screen.'], ['dashboards', 'transparencia', 'erp']],
  [['Usar IA com responsabilidade', 'Using AI responsibly'], ['Resposta com fonte, recusa quando a base não cobre e regra testável onde a decisão afeta alguém.', 'Answers with sources, a refusal when the base doesn’t cover it, and testable rules where a decision affects someone.'], ['ia', 'escuta']],
  [['Provar antes de afirmar', 'Proving before claiming'], ['Dado real antes de dizer que está pronto, e teste estatístico antes de dizer que melhorou.', 'Real data before calling it done, and statistical tests before calling it better.'], ['ecg']],
  [['Achar por que está lento', 'Finding out why it’s slow'], ['Conto as idas ao banco antes de culpar a rede. Quase sempre o problema está ali.', 'I count the trips to the database before blaming the network. That is almost always where the problem is.'], ['erp', 'dashboards']]
];
// Experiência profissional, da mais recente para a mais antiga: [[período pt, en], [cargo pt, en], [organização pt, en], [o que fez pt, en]].
// Vazia, a página não mostra nada no lugar.
export const JOBS = [];
const GH = 'https://github.com/Thiago-Mi/';
export const PUBLIC = [
  ['2026', ['Reskin', 'Reskin'], ['Um jogo com três direções de arte. Animação, som e interface feitos só com código.', 'One game with three art directions. Animation, sound and interface made with code alone.'], 'https://thiago-mi.github.io/reskin/reskin.html', ['Jogar', 'Play it']],
  ['2025', ['Controle de sistemas', 'Control systems'], ['Aplicativo em Python para projetar e comparar controladores P, PI e PID.', 'A Python app to design and compare P, PI and PID controllers.'], GH + 'Projeto-Integrado-de-Controle-de-Sistemas', ['Ver o código', 'See the code']],
  ['2024', ['Diagnóstico por sintomas', 'Symptom-based diagnosis'], ['Motor de regras que infere diagnósticos possíveis e o grau de certeza de cada um.', 'A rule engine that infers possible diagnoses and how certain each one is.'], GH + 'Symptom-Based-Diagnostic-Inference-System', ['Ver o código', 'See the code']],
  ['2023', ['Resistência do concreto', 'Concrete strength'], ['Modelo de aprendizado de máquina que prevê a resistência a partir da receita.', 'A machine learning model that predicts strength from the recipe.'], GH + 'Concrete_Strengh_Prediction', ['Ver o código', 'See the code']]
];
