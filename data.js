// Tudo que o mapa e as listas mostram. Textos em pares [português, inglês].
// Fonte dos fatos: LinkedIn e repositórios públicos do Thiago (dezembro de 2026).
export const LINES = [
  { name: ['Front-end', 'Front-end'], does: ['Telas e painéis que a pessoa entende sem treinamento, com acesso por perfil.', 'Screens and dashboards people understand without training, with access by role.'],
    also: [['Painéis interativos', 'Interactive dashboards'], ['Mapas e gráficos', 'Maps and charts'], ['Personas, wireframes e protótipo', 'Personas, wireframes and prototypes'], ['JavaScript', 'JavaScript'], ['Vue.js', 'Vue.js']] },
  { name: ['Back-end', 'Back-end'], does: ['Regras de negócio em APIs testadas, com filas para o que demora.', 'Business rules in tested APIs, with queues for whatever takes long.'],
    also: [['APIs REST', 'REST APIs'], ['Relatórios em PDF, XLSX e CSV', 'PDF, XLSX and CSV reports'], ['Migração de sistema legado', 'Legacy migration'], ['Permissões por perfil', 'Permissions by role']] },
  { name: ['Dados', 'Data'], does: ['Do dado bruto à decisão: extração, limpeza, modelagem e análise.', 'From raw data to a decision: extraction, cleaning, modelling and analysis.'],
    also: [['ETL', 'ETL'], ['Análise exploratória', 'Exploratory analysis'], ['Estatística', 'Statistics'], ['Modelagem de dados', 'Data modelling'], ['Stored procedures', 'Stored procedures']] },
  { name: ['IA', 'AI'], does: ['Modelos treinados e modelos de linguagem que mostram a fonte e sabem dizer que não sabem.', 'Trained models, and language models that show their source and can say they don’t know.'],
    also: [['Machine learning', 'Machine learning'], ['Deep learning', 'Deep learning'], ['Visão computacional', 'Computer vision'], ['Imagem médica', 'Medical imaging'], ['Interpretabilidade (Grad-CAM)', 'Interpretability (Grad-CAM)'], ['Busca semântica e RAG', 'Semantic search and RAG']] },
  { name: ['Infra e automação', 'Infra and automation'], does: ['Contêineres, entrega contínua, login único e coleta automática.', 'Containers, continuous delivery, single sign-on and automated collection.'],
    also: [['Web scraping', 'Web scraping'], ['Entrega contínua', 'Continuous delivery'], ['Login único', 'Single sign-on'], ['Trilha de auditoria', 'Audit trail']] }
];
// linha, trecho do mapa (-1 e 0 = antes do 1º projeto) e projetos em que foi usada
export const TECHS = [
  ['Plotly', 0, -1, ['analises']], ['Pandas', 2, -1, ['analises']],
  ['Folium', 0, 0, ['analises']], ['Python', 1, 0, ['analises', 'escuta', 'ia', 'ecg']], ['SQLAlchemy', 2, 0, ['analises', 'dashboards']],
  ['Streamlit', 0, 1, ['analises', 'dashboards']], ['Django', 1, 1, ['dashboards', 'erp', 'transparencia', 'ecg']], ['SQL Server', 2, 1, ['dashboards', 'erp']],
  ['Angular', 0, 2, ['dashboards', 'transparencia']], ['FastAPI', 1, 2, ['erp', 'ia']], ['T-SQL', 2, 2, ['erp']], ['Docker', 4, 2, ['erp', 'transparencia']],
  ['React', 0, 3, ['erp', 'transparencia', 'ecg']], ['DRF', 1, 3, ['dashboards', 'transparencia']], ['PostgreSQL', 2, 3, ['transparencia', 'escuta']], ['OAuth2/OIDC', 4, 3, ['erp']],
  ['Tailwind', 0, 4, ['transparencia']], ['Celery', 1, 4, ['transparencia']], ['Playwright', 4, 4, ['escuta']], ['Ollama', 3, 4, ['ia']],
  ['pgvector', 2, 5, ['ia']], ['GitHub Actions', 4, 5, ['ia']], ['LiteLLM', 3, 5, ['ia']],
  ['NeuroKit2', 2, 6, ['ecg']], ['Oracle Cloud', 4, 6, ['ia']], ['DSPy', 3, 6, ['ia']],
  ['TensorFlow', 3, 7, ['ecg']], ['Keras', 3, 8, ['ecg']]
].map(([name, line, gap, used]) => ({ name, line, gap, used }));
export const PROJECTS = [
  { id: 'analises', lines: [0, 1, 2], name: ['Análises de dados para gestão pública', 'Data analysis for public management'], short: ['Análise de dados', 'Data analysis'],
    try: ['Limpe um arquivo bruto, ache onde o prazo estoura e veja o que uma amostra esconde.', 'Clean a raw file, find where deadlines slip and see what a sample hides.'],
    does: ['Análises sobre dados reais de portais, ouvidorias e cartas de serviços municipais, para o gestor saber onde agir primeiro.', 'Analyses of real data from city portals, ombudsman offices and service charters, so managers know where to act first.'],
    skill: ['Transformar dado bagunçado em decisão', 'Turning messy data into a decision'],
    how: ['Python e SQL sobre os dados dos portais e das ouvidorias, com o domínio modelado antes da conta: prazos, prorrogações e pedidos de informação (SIC).', 'Python and SQL over data from portals and ombudsman offices, with the domain modelled before the maths: deadlines, extensions and information requests (SIC).'],
    did: [['Diagnóstico de ouvidoria sobre o acervo inteiro, sem amostragem: tema, território, prazo de resposta e o que ficou sem resposta.', 'Ombudsman diagnosis over the whole archive, with no sampling: topic, territory, response time and what was never answered.'], ['Sonda automática que avalia portais pelos critérios do programa nacional de transparência (PNTP) e aponta divergências com o resultado oficial.', 'Automated probe that checks portals against the national transparency programme (PNTP) and flags differences from the official result.'], ['Carta de serviços medida contra a Lei 13.460/2017, com índice de completude por secretaria.', 'Service charters measured against Law 13.460/2017, with a completeness index per department.']],
    before: ['Milhares de registros que ninguém conseguia ler por inteiro.', 'Thousands of records nobody could read in full.'], after: ['Um retrato por tema, território e prazo, feito com todos os registros.', 'One picture by topic, territory and deadline, built from every record.'] },
  { id: 'dashboards', lines: [0, 1, 2], name: ['Dashboards de gestão', 'Management dashboards'], short: ['Dashboards', 'Dashboards'],
    try: ['Troque de usuário, filtre, detalhe e tente ver o que não pode.', 'Switch users, filter, drill down and try to see what you may not.'],
    does: ['Junta bancos corporativos e ferramentas de gestão em uma visão por papel. Cada gestor vê só o que é dele.', 'Brings corporate databases and management tools into one view per role. Each manager sees only what is theirs.'],
    skill: ['Levar protótipo de analista à produção', 'Taking an analyst’s prototype to production'],
    how: ['Autorização por papel e por entidade no servidor, cache das consultas pesadas, tudo em contêiner e integrado a APIs de terceiros.', 'Authorisation by role and entity on the server, caching of heavy queries, fully containerised and integrated with third-party APIs.'],
    did: [['Dashboards interativos em Python com análise de desempenho, planos de ação e simuladores para governos locais.', 'Interactive Python dashboards with performance analysis, action plans and simulators for local governments.'], ['Pipelines ETL que ligam bancos SQL Server à aplicação web, via SQLAlchemy.', 'ETL pipelines that connect SQL Server databases to the web application through SQLAlchemy.'], ['Motores que geram relatórios executivos em PDF a partir de dados que mudam.', 'Engines that generate executive PDF reports from changing data.']],
    before: ['O indicador chegava uma vez por mês, em relatório.', 'Indicators arrived once a month, in a report.'], after: ['Está na tela, atualizado, com acesso por perfil, testes e publicação.', 'They are on screen, up to date, with access by role, tests and deployment.'] },
  { id: 'erp', lines: [0, 1, 2, 4], name: ['ERP corporativo', 'Corporate ERP'], short: ['ERP', 'ERP'],
    try: ['Aprove um contrato, volte no tempo e compare três formas de consultar o banco.', 'Approve a contract, travel back in time and compare three ways to query the database.'],
    does: ['Acompanha contratos do início ao fim e reúne financeiro, fiscal e comercial, com login único e papéis.', 'Follows contracts from start to end and brings finance, tax and sales together, with single sign-on and roles.'],
    skill: ['Modelar um domínio inteiro, do banco à tela', 'Modelling a whole domain, from database to screen'],
    how: ['Domínio modelado no banco com scripts versionados, API em camadas, ambientes separados e esteira de publicação.', 'Domain modelled in the database with versioned scripts, a layered API, separate environments and a deployment pipeline.'],
    did: [['Módulos em React com APIs em Django e FastAPI sobre SQL Server.', 'React modules with Django and FastAPI services on SQL Server.'], ['Migração de telas ColdFusion para React, com escrita por stored procedures, permissões por perfil e log de auditoria.', 'Migration of ColdFusion screens to React, writing through stored procedures, with permissions by role and an audit log.'], ['Tela que substitui a planilha da área comercial, com indicadores por produto, consultor e tipo de cliente público.', 'A screen that replaces the sales team’s spreadsheet, with indicators by product, consultant and type of public client.'], ['Entrada pelo servidor de identidade da empresa, com OAuth2/OIDC.', 'Sign-in through the company’s identity server, with OAuth2/OIDC.']],
    before: ['Planilhas e sistemas que não conversavam.', 'Spreadsheets and systems that didn’t talk to each other.'], after: ['Uma fonte única, em que todo lançamento leva ao contrato de origem.', 'A single source, where every entry leads back to its contract.'] },
  { id: 'transparencia', lines: [0, 1, 2, 4], name: ['Plataforma de Transparência Pública', 'Public Transparency Platform'], short: ['Transparência', 'Transparency'],
    try: ['Avalie um órgão, cumpra o plano com evidências e emita o relatório.', 'Assess a public body, carry out the plan with evidence and issue the report.'],
    does: ['Atende vários órgãos públicos, isolados entre si. Lê as avaliações, monta o plano do ano, divide tarefas e emite o relatório oficial.', 'Serves many public bodies, isolated from each other. Reads the assessments, builds the yearly plan, splits tasks and issues the official report.'],
    skill: ['Traduzir norma e lei em software', 'Translating rules and law into software'],
    how: ['Isolamento por organização, filas para o trabalho pesado, documentos gerados no servidor, dados sensíveis cifrados e design system próprio.', 'Isolation per organisation, queues for heavy work, documents generated on the server, sensitive data encrypted and an in-house design system.'],
    did: [['Diagnóstico do órgão, plano de ação por setor e prazo, e relatórios oficiais em PDF.', 'Assessment of the public body, action plan by department and deadline, and official PDF reports.'], ['Um só sistema para vários órgãos, com os dados de cada um isolados.', 'One system for many public bodies, with each one’s data kept apart.'], ['Redesenho da experiência: personas, arquitetura de informação, wireframes e protótipo navegável.', 'Redesign of the experience: personas, information architecture, wireframes and a clickable prototype.']],
    before: ['Planilhas, documentos soltos e relatório escrito à mão.', 'Spreadsheets, loose documents and hand-written reports.'], after: ['Um fluxo contínuo. A equipe executa o plano, e cada decisão fica guardada.', 'One continuous flow. The team carries out the plan, and every decision is kept.'] },
  { id: 'escuta', lines: [1, 2, 4], name: ['Módulo de Escuta Social', 'Social Listening Module'], short: ['Escuta Social', 'Social Listening'],
    try: ['Importe mensagens, mude as regras e verifique um portal.', 'Import messages, change the rules and check a portal.'],
    does: ['Importa o que o cidadão relata à ouvidoria, sugere os temas e confere se os portais mostram o que a norma exige.', 'Imports what citizens report to the ombudsman, suggests topics and checks whether portals show what the law requires.'],
    skill: ['Automatizar com regras que dá para explicar', 'Automating with rules you can explain'],
    how: ['Entrada que normaliza formatos diferentes, vários temas por texto e histórico de cada verificação dos portais.', 'Intake that normalises different formats, several topics per text and a history of every portal check.'],
    did: [['Importação de manifestações vindas de canais e formatos diferentes.', 'Import of citizen reports from different channels and formats.'], ['Classificador por tema com regras fixas: a mesma mensagem dá sempre o mesmo resultado.', 'Topic classifier built on fixed rules: the same message always gives the same result.'], ['Monitoramento de portais públicos com navegador automático (Playwright).', 'Monitoring of public portals with an automated browser (Playwright).']],
    before: ['Alguém lia mensagem por mensagem para separar.', 'Someone read message after message to sort them.'], after: ['Tudo chega separado por tema, com a palavra que levou à decisão.', 'Everything arrives sorted by topic, with the word behind each decision.'] },
  { id: 'ia', lines: [1, 2, 4, 3], name: ['Plataforma de IA', 'AI Platform'], short: ['Plataforma de IA', 'AI Platform'],
    try: ['Acompanhe cada etapa de uma resposta, inclua documentos e meça a qualidade.', 'Follow each step of an answer, add documents and measure the quality.'],
    does: ['Responde perguntas sobre documentos próprios e mostra o trecho usado. Assunto sensível roda em modelo local.', 'Answers questions over private documents and shows the passage it used. Sensitive subjects run on local models.'],
    skill: ['Pôr modelo de linguagem em produção com fonte e custo sob controle', 'Running language models in production with sources and cost under control'],
    how: ['Banco vetorial, modelos locais em servidores ARM, escolha do modelo pelo sigilo do dado e avaliação automática das respostas.', 'Vector database, local models on ARM servers, model choice by data sensitivity and automatic evaluation of answers.'],
    did: [['Busca semântica: os documentos viram vetores, e a pergunta acha o trecho pelo sentido.', 'Semantic search: documents become vectors, and a question finds the passage by meaning.'], ['Resposta que cita a fonte e reconhece quando a base não cobre o assunto.', 'Answers that cite the source and recognise when the base doesn’t cover the subject.'], ['Publicação na Oracle Cloud, com entrega contínua por GitHub Actions.', 'Deployed on Oracle Cloud, with continuous delivery through GitHub Actions.']],
    before: ['O conhecimento ficava em PDFs e na cabeça de poucos.', 'Knowledge sat in PDFs and in a few people’s heads.'], after: ['Qualquer pessoa da equipe pergunta e recebe a resposta com a fonte.', 'Anyone on the team asks and gets the answer with its source.'] },
  { id: 'ecg', lines: [0, 1, 2, 3], name: ['Pesquisa em ECG', 'ECG research'], short: ['Pesquisa em ECG', 'ECG research'],
    try: ['Teste seu olho, barre exames sintéticos ruins e treine um classificador no navegador.', 'Test your eye, stop bad synthetic exams and train a classifier in the browser.'],
    does: ['Redes neurais que leem exames de coração e um portão de regras que só aceita exame sintético se ele cumprir os critérios médicos.', 'Neural networks that read heart exams, and a rule gate that accepts a synthetic exam only if it meets the medical criteria.'],
    skill: ['Medir a qualidade clínica do dado que a IA cria', 'Measuring the clinical quality of data that AI creates'],
    how: ['Exame de 12 derivações lido como imagem, mecanismos de atenção, perda focal para as classes raras e painel próprio para comparar experimentos.', '12-lead exams read as images, attention mechanisms, focal loss for the rare classes and an in-house dashboard to compare experiments.'],
    did: [['Portão de Aderência a Critérios (PAC): regras fixas conferem se o exame sintético segue a diretriz da Sociedade Brasileira de Cardiologia.', 'Criteria Adherence Gate (PAC): fixed rules check whether a synthetic exam follows the Brazilian Society of Cardiology guideline.'], ['Duas bases públicas, PTB-XL e Chapman-Shaoxing, unificadas em um processo que transforma o sinal em imagem.', 'Two public databases, PTB-XL and Chapman-Shaoxing, merged into one pipeline that turns the signal into an image.'], ['Comparação de classificadores e de geradores (ACGAN e difusão), com Grad-CAM para mostrar onde a rede olhou.', 'Comparison of classifiers and generators (ACGAN and diffusion), with Grad-CAM to show where the network looked.']] }
];
export const ROLES = [
  { name: ['Dados', 'Data'], lines: [2, 1, 0], show: ['analises', 'dashboards', 'escuta'], does: ['Extraio, limpo e modelo o dado, faço a análise e entrego o painel que o gestor usa para decidir.', 'I extract, clean and model the data, run the analysis and deliver the dashboard managers use to decide.'] },
  { name: ['IA', 'AI'], lines: [3, 2, 1], show: ['ecg', 'ia', 'escuta'], does: ['Treino e avalio redes neurais, e coloco IA em produção com fonte à vista. Sei também quando uma regra simples resolve melhor.', 'I train and evaluate neural networks, and run AI in production with its sources in sight. I also know when a simple rule does it better.'] },
  { name: ['Full stack', 'Full stack'], lines: [0, 1, 2, 4], show: ['erp', 'transparencia', 'dashboards'], does: ['Levo o sistema do banco até a tela e coloco no ar. No ERP e na Transparência, passei pelas quatro linhas.', 'I take a system from the database to the screen and put it live. On the ERP and the Transparency platform I worked across all four lines.'] }
];
export const SKILLS = [
  [['Do dado bruto à decisão', 'From raw data to a decision'], ['Limpo, cruzo e analiso o acervo inteiro, e entrego o resultado no lugar em que a decisão é tomada.', 'I clean, join and analyse the whole archive, and deliver the result where the decision is made.'], ['analises', 'dashboards']],
  [['Construir de ponta a ponta', 'Building end to end'], ['Banco, API, tela e publicação saem das mesmas mãos, então nada se perde no caminho.', 'Database, API, screen and deployment come from the same hands, so nothing gets lost on the way.'], ['erp', 'transparencia', 'dashboards']],
  [['Provar antes de afirmar', 'Proving before claiming'], ['Dado real antes de dizer que está pronto, e teste estatístico antes de dizer que melhorou.', 'Real data before calling it done, and statistical tests before calling it better.'], ['ecg', 'analises']],
  [['Usar IA com responsabilidade', 'Using AI responsibly'], ['Resposta com fonte, recusa quando a base não cobre e regra testável onde a decisão afeta alguém.', 'Answers with sources, a refusal when the base doesn’t cover it, and testable rules where a decision affects someone.'], ['ia', 'escuta', 'ecg']],
  [['Entender o negócio antes do código', 'Understanding the business before the code'], ['Leio a norma, o contrato e a planilha que a equipe usa hoje. O sistema nasce daí.', 'I read the law, the contract and the spreadsheet the team uses today. The system starts there.'], ['transparencia', 'erp', 'analises']],
  [['Explicar para quem não é da área', 'Explaining to people outside the field'], ['Dei aula de robótica e Python no ensino médio. Levo o mesmo cuidado para telas, relatórios e reuniões.', 'I taught robotics and Python in high school. I bring the same care to screens, reports and meetings.'], ['transparencia', 'dashboards']],
  [['Proteger o acesso', 'Protecting access'], ['Cada pessoa vê só o que pode, e isso é conferido no servidor, tela por tela.', 'People see only what they may, and that is checked on the server, screen by screen.'], ['dashboards', 'transparencia', 'erp']],
  [['Achar por que está lento', 'Finding out why it’s slow'], ['Conto as idas ao banco antes de culpar a rede. Quase sempre o problema está ali.', 'I count the trips to the database before blaming the network. That is almost always where the problem is.'], ['erp', 'dashboards']]
];
// Experiência, da mais recente para a mais antiga. Cada item de `did` começa pelo número da linha do mapa.
export const JOBS = [
  { when: ['Desde março de 2025', 'Since March 2025'], role: ['Cientista de dados', 'Data scientist'], org: 'IMAP, Instituto Municipal de Administração Pública', where: ['Salvador, remoto', 'Salvador, Brazil, remote'],
    sum: ['Produtos de dados de ponta a ponta para o setor público, da extração em SQL Server ao painel usado para decidir.', 'End-to-end data products for the public sector, from extraction in SQL Server to the dashboard used to decide.'],
    did: [[0, ['Lume, plataforma de análise da transparência pública: dashboards em Python, aplicação em Django e Angular, com nota, selo e ranking.', 'Lume, an analytics platform for public transparency: Python dashboards and a Django and Angular application, with score, seal and ranking.']],
      [2, ['Pipelines ETL entre bancos SQL Server e a aplicação web, com SQLAlchemy.', 'ETL pipelines between SQL Server databases and the web application, with SQLAlchemy.']],
      [1, ['Relatórios executivos em PDF, XLSX e CSV, gerados a partir de dados dinâmicos.', 'Executive reports in PDF, XLSX and CSV, generated from dynamic data.']],
      [0, ['Módulos do ERP em React: contratos, financeiro e comercial.', 'ERP modules in React: contracts, finance and sales.']],
      [1, ['Migração de telas ColdFusion, com permissões por perfil e log de auditoria.', 'Migration of ColdFusion screens, with permissions by role and an audit log.']],
      [4, ['Login único pelo servidor de identidade, com OAuth2/OIDC.', 'Single sign-on through the identity server, with OAuth2/OIDC.']]] },
  { when: ['Março a julho de 2023', 'March to July 2023'], role: ['Professor de robótica e programação em Python', 'Robotics and Python teacher'], org: 'Governo do Estado da Bahia', where: ['Itabuna, presencial', 'Itabuna, Brazil, on site'],
    sum: ['Elaborei e dei aulas de robótica e de programação em Python para turmas do ensino médio.', 'I planned and taught robotics and Python programming to high school classes.'], did: [] },
  { when: ['Março a junho de 2020', 'March to June 2020'], role: ['Desenvolvedor web, estágio', 'Web developer, internship'], org: 'FUSION Tecnologia', where: ['Divinópolis, híbrido', 'Divinópolis, Brazil, hybrid'],
    sum: ['Desenvolvimento web com JavaScript e Vue.js.', 'Web development with JavaScript and Vue.js.'], did: [] }
];
export const EDU = [
  { when: ['2024 a 2026', '2024 to 2026'], what: ['Engenharia de Computação', 'Computer Engineering'], org: ['UFCI-MG (antigo CEFET-⁠MG), Divinópolis', 'UFCI-MG (formerly CEFET-MG), Divinópolis, Brazil'], more: ['Bacharelado em conclusão. Projeto final sobre exames de ECG sintéticos, em parceria com a área médica da UFSJ.', 'Bachelor’s degree, finishing now. Final project on synthetic ECG exams, in partnership with the medical field at UFSJ.'] },
  { when: ['2019 a 2023', '2019 to 2023'], what: ['Engenharia da Computação', 'Computer Engineering'], org: ['UEMG, Universidade do Estado de Minas Gerais', 'UEMG, Minas Gerais State University'], more: null }
];
export const PAPER = 'https://www.researchgate.net/publication/400962964_MODELOS_DE_INTELIGENCIA_ARTIFICIAL_PARA_ANALISE_AUTOMATIZADA_DE_IMAGENS_DE_ELETROCARDIOGRAMAS_AVANCOS_DESAFIOS_E_APLICABILIDADE_CLINICA';
// o caminho da pesquisa, estação por estação
export const PIPELINE = [
  [['Bases públicas', 'Public databases'], ['PTB-XL e Chapman-Shaoxing, unificadas.', 'PTB-XL and Chapman-Shaoxing, merged.']],
  [['Sinal vira imagem', 'Signal becomes image'], ['O traçado é desenhado como o médico o vê.', 'The trace is drawn the way a doctor sees it.']],
  [['Exames sintéticos', 'Synthetic exams'], ['ACGAN e difusão criam as classes raras.', 'ACGAN and diffusion create the rare classes.']],
  [['Portão de critérios', 'Criteria gate'], ['Regras fixas barram o exame que foge da diretriz.', 'Fixed rules stop exams that stray from the guideline.']],
  [['Leitura explicada', 'Explained reading'], ['Grad-CAM mostra onde a rede olhou.', 'Grad-CAM shows where the network looked.']]
];
export const RESULTS = [
  [['89,75%', '89.75%'], ['de acurácia ao classificar ECG por imagem', 'accuracy classifying ECG images']],
  [['0,94', '0.94'], ['de AUROC, em que 1 seria separar tudo certo', 'AUROC, where 1 would be perfect separation']],
  [['97,01%', '97.01%'], ['de sensibilidade para o ritmo sinusal, o normal', 'sensitivity for sinus rhythm, the normal one']]
];
const GH = 'https://github.com/Thiago-Mi/', CODE = ['Ver o código', 'See the code'];
export const PUBLIC = [
  ['2026', ['Reskin', 'Reskin'], ['Um jogo com três direções de arte. Animação, som e interface feitos só com código.', 'One game with three art directions. Animation, sound and interface made with code alone.'], 'https://thiago-mi.github.io/reskin/reskin.html', ['Jogar', 'Play it'], ['JavaScript']],
  ['2025', ['Controle de sistemas', 'Control systems'], ['Projeta controladores P, PI, PD e PID, contínuos ou discretos. A evolução diferencial acha os ajustes, e o app mostra resposta ao degrau, Bode e lugar das raízes.', 'Designs P, PI, PD and PID controllers, continuous or discrete. Differential evolution finds the settings, and the app plots step response, Bode and root locus.'], GH + 'Projeto-Integrado-de-Controle-de-Sistemas', CODE, ['Python', 'SciPy', 'Streamlit']],
  ['2024', ['Diagnóstico por sintomas', 'Symptom-based diagnosis'], ['Motor de inferência em lógica de primeira ordem: 98 regras ligam sintomas a doenças, cada uma com seu grau de certeza.', 'First-order logic inference engine: 98 rules link symptoms to diseases, each with its degree of certainty.'], GH + 'Symptom-Based-Diagnostic-Inference-System', CODE, ['Python', 'Streamlit']],
  ['2024', ['Mochila múltipla', 'Multiple knapsack'], ['Problema de otimização resolvido com programação linear inteira: o que levar, e em qual mochila, para ganhar mais.', 'An optimisation problem solved with integer linear programming: what to pack, and in which bag, to gain the most.'], GH + 'mochila_po', CODE, ['Python', 'Gurobi']],
  ['2024', ['Ordenação em quatro linguagens', 'Sorting in four languages'], ['Oito algoritmos medidos em C, C++, Python e JavaScript, para separar o custo do algoritmo do custo da linguagem.', 'Eight algorithms timed in C, C++, Python and JavaScript, to tell the cost of the algorithm from the cost of the language.'], GH + 'Trabalho_3', CODE, ['C', 'C++', 'Python', 'JavaScript']],
  ['2023', ['Resistência do concreto', 'Concrete strength'], ['Prevê a resistência a partir da receita. Entre seis modelos, o XGBoost foi o melhor, com erro médio de 3,3 MPa em validação cruzada.', 'Predicts strength from the recipe. XGBoost was the best of six models, with a mean error of 3.3 MPa in cross-validation.'], GH + 'Concrete_Strengh_Prediction', CODE, ['Python', 'XGBoost', 'scikit-learn']]
];
