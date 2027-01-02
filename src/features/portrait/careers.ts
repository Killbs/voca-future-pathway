/**
 * Catálogo de carreiras das sugestões e do motor de tendências. Sem imports com
 * `@/`, porque `scripts/trends` roda este arquivo direto no Node.
 *
 * `riasec`: letras da mais forte para a mais fraca, conferidas no O*NET
 * (onetonline.org/explore/interests) em jan/2027. Engenharia e Tradução não
 * aparecem nas páginas consultadas e são uma aproximação nossa.
 */
export const CAREERS = [
  { key: 'dev_software', label: 'Desenvolvimento de Software', riasec: 'IC', about: 'Cria e conserta aplicativos, sites e sistemas.', day: ['Escrever e revisar código', 'Investigar por que algo quebrou', 'Combinar soluções com o time'], education: 'Ciência da Computação, Sistemas de Informação, tecnólogos ou cursos livres. Não exige diploma por lei.' },
  { key: 'ciencia_de_dados', label: 'Ciência de Dados', riasec: 'IC', about: 'Transforma números em respostas para decisões.', day: ['Limpar e organizar dados', 'Testar hipóteses', 'Explicar resultados para quem decide'], education: 'Estatística, Matemática, Computação ou cursos específicos de dados.' },
  { key: 'advocacia', label: 'Advocacia', riasec: 'ECI', about: 'Defende direitos e orienta pessoas e empresas.', day: ['Ler leis, contratos e provas', 'Escrever argumentos', 'Conversar com clientes e negociar'], education: 'Graduação em Direito e aprovação no Exame da OAB.' },
  { key: 'marketing', label: 'Marketing', riasec: 'EC', about: 'Entende o público e decide como apresentar produtos e ideias.', day: ['Pesquisar o público', 'Planejar campanhas', 'Medir o que funcionou'], education: 'Marketing, Publicidade, Administração ou Comunicação.' },
  { key: 'hr_manager', label: 'Recursos Humanos', riasec: 'ECS', about: 'Cuida de quem entra, cresce e trabalha em uma empresa.', day: ['Entrevistar candidatos', 'Apoiar lideranças', 'Resolver conflitos'], education: 'Administração, Psicologia ou tecnólogo em Recursos Humanos.' },
  { key: 'psicologia', label: 'Psicologia', riasec: 'SI', about: 'Ajuda pessoas a entender o que sentem, pensam e fazem.', day: ['Atender pessoas ou grupos', 'Estudar casos', 'Registrar e planejar atendimentos'], education: 'Graduação em Psicologia e registro no CRP.' },
  { key: 'empreendedorismo', label: 'Empreendedorismo', riasec: 'EC', about: 'Cria um negócio e faz ele funcionar.', day: ['Falar com clientes', 'Cuidar do dinheiro', 'Decidir com pouca certeza'], education: 'Nenhuma formação é obrigatória. Administração e cursos do Sebrae ajudam.' },
  { key: 'design', label: 'Design', riasec: 'AC', about: 'Resolve problemas com imagem, forma e boa experiência de uso.', day: ['Entender o que a pessoa precisa', 'Desenhar e testar versões', 'Ajustar com quem vai construir'], education: 'Design, Design Gráfico ou cursos de UX. O portfólio conta muito.' },
  { key: 'audiovisual', label: 'Cinema, foto e vídeo', riasec: 'AE', about: 'Conta histórias com imagem e som.', day: ['Planejar e gravar cenas', 'Editar', 'Negociar prazos e orçamentos'], education: 'Cinema, Audiovisual, Fotografia ou cursos técnicos. O portfólio conta muito.' },
  { key: 'musica', label: 'Música', riasec: 'AE', about: 'Toca, compõe, produz ou ensina música.', day: ['Praticar e ensaiar', 'Gravar ou se apresentar', 'Divulgar o próprio trabalho'], education: 'Bacharelado ou licenciatura em Música, conservatório ou formação livre.' },
  { key: 'artes_cenicas', label: 'Teatro e dança', riasec: 'ASE', about: 'Cria e apresenta histórias com o corpo e a voz.', day: ['Ensaiar', 'Estudar personagens ou coreografias', 'Apresentar e fazer testes'], education: 'Artes Cênicas, Dança ou cursos técnicos.' },
  { key: 'moda', label: 'Moda', riasec: 'ARE', about: 'Cria roupas e acessórios, da ideia à peça pronta.', day: ['Pesquisar referências', 'Desenhar e modelar', 'Acompanhar a produção'], education: 'Moda, Design de Moda ou cursos técnicos de modelagem e costura.' },
  { key: 'jornalismo', label: 'Jornalismo', riasec: 'AIE', about: 'Apura fatos e conta o que importa para as pessoas.', day: ['Entrevistar', 'Conferir informações', 'Escrever ou gravar reportagens'], education: 'Graduação em Jornalismo. O diploma não é exigido por lei, mas é comum nas vagas.' },
  { key: 'educacao', label: 'Educação', riasec: 'S', about: 'Ensina e acompanha o aprendizado de crianças, jovens ou adultos.', day: ['Preparar e dar aulas', 'Avaliar e orientar', 'Conversar com famílias e colegas'], education: 'Pedagogia ou licenciatura na matéria que quer ensinar.' },
  { key: 'enfermagem', label: 'Enfermagem', riasec: 'SCI', about: 'Cuida de pacientes e coordena o cuidado no dia a dia.', day: ['Avaliar pacientes', 'Aplicar tratamentos', 'Orientar famílias e a equipe'], education: 'Graduação em Enfermagem ou curso técnico, com registro no Coren.' },
  { key: 'educacao_fisica', label: 'Educação Física e esporte', riasec: 'SR', about: 'Ajuda pessoas a se movimentar, treinar e competir.', day: ['Montar treinos', 'Acompanhar alunos ou atletas', 'Adaptar exercícios'], education: 'Graduação em Educação Física. Fora da escola, exige registro no Cref.' },
  { key: 'gastronomia', label: 'Gastronomia', riasec: 'ERC', about: 'Cria pratos e comanda uma cozinha.', day: ['Preparar e provar', 'Controlar compras e custos', 'Coordenar a equipe sob pressão'], education: 'Gastronomia, curso técnico ou prática em cozinha.' },
  { key: 'veterinaria', label: 'Medicina Veterinária', riasec: 'IR', about: 'Cuida da saúde dos animais e protege a das pessoas.', day: ['Examinar animais', 'Fazer exames e cirurgias', 'Orientar tutores ou produtores'], education: 'Graduação em Medicina Veterinária e registro no CRMV.' },
  { key: 'meio_ambiente', label: 'Meio ambiente', riasec: 'IRC', about: 'Estuda a natureza e reduz o impacto das pessoas sobre ela.', day: ['Coletar amostras em campo', 'Analisar dados', 'Propor soluções e escrever laudos'], education: 'Biologia, Gestão Ambiental, Engenharia Ambiental ou curso técnico.' },
  { key: 'engenharia', label: 'Engenharia', riasec: 'RIC', about: 'Projeta e faz funcionar obras, máquinas e robôs.', day: ['Calcular e projetar', 'Testar protótipos', 'Acompanhar obra ou produção'], education: 'Graduação em Engenharia e registro no Crea.' },
  { key: 'turismo_eventos', label: 'Turismo e eventos', riasec: 'ECS', about: 'Organiza viagens, encontros e experiências.', day: ['Negociar com fornecedores', 'Montar roteiros e cronogramas', 'Resolver imprevistos'], education: 'Turismo, Hotelaria ou Eventos, em graduação ou curso técnico.' },
  { key: 'financas', label: 'Finanças', riasec: 'EC', about: 'Cuida do dinheiro de pessoas e empresas.', day: ['Analisar números', 'Planejar gastos e investimentos', 'Explicar riscos'], education: 'Economia, Administração ou Contabilidade. Algumas funções exigem certificação.' },
  { key: 'historia', label: 'História e patrimônio', riasec: 'IC', about: 'Investiga o passado e cuida da memória.', day: ['Pesquisar documentos', 'Escrever e publicar', 'Montar exposições ou dar aulas'], education: 'Graduação em História ou Museologia.' },
  { key: 'traducao', label: 'Tradução e idiomas', riasec: 'AS', about: 'Leva ideias de uma língua para outra.', day: ['Traduzir e revisar textos', 'Pesquisar termos', 'Interpretar conversas'], education: 'Letras, Tradução ou domínio comprovado de idiomas.' },
] as const;

export type CareerKey = (typeof CAREERS)[number]['key'];
export type Career = (typeof CAREERS)[number];
export const findCareer = (key: string | undefined): Career | undefined => CAREERS.find((career) => career.key === key);
