/**
 * Conteúdo do piloto "Mesa de trabalho" — um dia em RH. Empresa, pessoas e
 * currículos são fictícios. Roteiro fixo, sem IA (decisão do piloto: custo e
 * segurança para menores). Regras legais citadas: Lei 11.788/2008 (estágio
 * exige matrícula e frequência; até 6h/dia e 30h/semana) e Lei 9.029/1995
 * (veda discriminação por situação familiar no acesso ao trabalho).
 */
export type CandidateId = 'bianca' | 'caio' | 'leticia' | 'joao';
export type DocId = 'vaga' | CandidateId;
export type ContactId = 'helena' | 'marina' | 'davi';
export type HelpId = 'comecar' | 'matricula' | 'desempate' | 'texto';
export type BiasId = 'criterio' | 'helena' | 'aceitar';
export type ClosingId = 'especifica' | 'generica' | 'nada';

export const COMPANY = 'Vereda Móveis';
export const CANDIDATE_IDS: CandidateId[] = ['bianca', 'caio', 'joao', 'leticia'];
export const DOC_IDS: DocId[] = ['vaga', ...CANDIDATE_IDS];

export const CONTACTS: Record<ContactId, { name: string; role: string; initials: string; color: string }> = {
  helena: { name: 'Helena Prado', role: 'Coordenadora de RH, sua gestora', initials: 'HP', color: 'bg-violet-700' },
  marina: { name: 'Marina Couto', role: 'Gerente de Atendimento, dona da vaga', initials: 'MC', color: 'bg-rose-700' },
  davi: { name: 'Davi Moura', role: 'Analista de RH, seu colega', initials: 'DM', color: 'bg-teal-700' },
};

export interface Resume {
  name: string;
  headline: string;
  sections: { title: string; items: string[] }[];
}

export const RESUMES: Record<CandidateId, Resume> = {
  bianca: {
    name: 'Bianca Torres',
    headline: '3º semestre de Administração (noturno)',
    sections: [
      { title: 'Formação', items: ['Administração, 3º semestre. Aulas de segunda a sexta, das 19h30 às 22h30.'] },
      { title: 'Experiência', items: ['Atendente em padaria de bairro, 1 ano e 2 meses. Balcão, caixa e pedidos por WhatsApp.'] },
      { title: 'Habilidades', items: ['Planilhas (básico)', 'Atendimento ao público'] },
      { title: 'Sobre mim', items: ['Gosto de resolver o problema da pessoa na primeira conversa. Na padaria, organizei as respostas prontas do WhatsApp e as reclamações por demora diminuíram.'] },
    ],
  },
  caio: {
    name: 'Caio Nunes',
    headline: '4º semestre de Publicidade (vespertino)',
    sections: [
      { title: 'Formação', items: ['Publicidade, 4º semestre. Aulas de segunda a sexta, das 14h às 17h30.'] },
      { title: 'Experiência', items: ['Estágio em agência, 6 meses. Atendimento a clientes e relatórios.', 'Estágio em loja virtual, 5 meses. Chat e redes sociais.'] },
      { title: 'Habilidades', items: ['Planilhas (intermediário)', 'Ferramentas de chat', 'Inglês intermediário'] },
      { title: 'Sobre mim', items: ['Tenho experiência com atendimento digital e aprendo ferramentas rápido.'] },
    ],
  },
  joao: {
    name: 'João Pedro Reis',
    headline: '1º semestre de Letras (matutino)',
    sections: [
      { title: 'Formação', items: ['Letras, 1º semestre. Aulas de segunda a sexta, das 7h30 às 11h30.'] },
      { title: 'Experiência', items: ['Primeiro emprego. Voluntário de redação em cursinho popular, 8 meses.'] },
      { title: 'Habilidades', items: ['Escrita e revisão de texto', 'Planilhas (em aprendizado)'] },
      { title: 'Sobre mim', items: ['Corrijo cerca de 15 redações por semana e explico cada correção por escrito. Aprendi que a mesma frase pode ajudar ou desanimar alguém, dependendo do tom.'] },
    ],
  },
  leticia: {
    name: 'Letícia Amaral',
    headline: 'Formada em Gestão Comercial',
    sections: [
      { title: 'Formação', items: ['Tecnólogo em Gestão Comercial, concluído em julho de 2026.'] },
      { title: 'Experiência', items: ['Vendedora em loja de departamentos, 3 anos. Liderou equipe de 4 pessoas no Natal.'] },
      { title: 'Habilidades', items: ['Negociação', 'Planilhas (intermediário)', 'Atendimento presencial'] },
      { title: 'Sobre mim', items: ['Busco recomeçar no comércio eletrônico e aceito entrar por uma vaga de estágio.'] },
    ],
  },
};

export const JOB_DESCRIPTION = {
  title: 'Estágio em Atendimento ao Cliente',
  sections: [
    { title: 'O que a pessoa vai fazer', items: ['Responder clientes por chat e e-mail', 'Registrar pedidos de troca e entrega em planilha', 'Avisar a equipe sobre problemas que se repetem'] },
    { title: 'Requisitos obrigatórios', items: ['Estar matriculado(a) e frequentando um curso', 'Ter disponibilidade de 6 horas por dia, de segunda a sexta', 'Escrever com clareza'] },
    { title: 'Desejável', items: ['Experiência com público', 'Noções de planilha'] },
    { title: 'Horário', items: ['Das 8h às 14h'] },
  ],
};

export const GLOSSARY: { term: string; meaning: string }[] = [
  { term: 'Triagem', meaning: 'Primeira leitura dos currículos, para ver quem atende ao que a vaga pede.' },
  { term: 'Requisito obrigatório', meaning: 'Sem ele, a pessoa não pode ocupar a vaga, mesmo que o resto do currículo seja ótimo.' },
  { term: 'Requisito desejável', meaning: 'Ajuda a desempatar, mas não elimina ninguém.' },
  { term: 'Viés', meaning: 'Julgar alguém por algo que não tem relação com o trabalho, muitas vezes sem perceber.' },
  { term: 'Banco de talentos', meaning: 'Lista de pessoas que não entraram agora, mas podem ser chamadas em outra vaga.' },
  { term: 'Devolutiva', meaning: 'Resposta dada ao candidato sobre o resultado do processo.' },
  { term: 'Termo de compromisso', meaning: 'Documento do estágio, assinado pelo estudante, pela empresa e pela instituição de ensino.' },
];

export const HELP: Record<HelpId, { question: string; answer: string }> = {
  comecar: {
    question: 'Por onde eu começo?',
    answer: 'Pela descrição da vaga. Separe o que é obrigatório do que é desejável e só depois abra os currículos. Assim você compara todo mundo pela mesma régua.',
  },
  matricula: {
    question: 'Quem já se formou pode fazer estágio?',
    answer: 'Não. A Lei do Estágio (11.788/2008) exige matrícula e frequência em um curso. Para quem já se formou, o caminho é uma vaga efetiva. Dá para guardar o contato no banco de talentos.',
  },
  desempate: {
    question: 'Como desempato dois bons candidatos?',
    answer: 'Volte ao que mais importa para quem vai trabalhar com a pessoa. A Marina acabou de dizer o que pesa mais. Procure evidências disso no currículo, não impressões.',
  },
  texto: {
    question: 'O que eu escrevo na recomendação?',
    answer: 'Seja direto: quem você indica, por qual motivo ligado à vaga e quem é a segunda opção. A Marina vai ler entre uma reunião e outra.',
  },
};

export const BIAS_REPLIES: Record<BiasId, { mine: string; davi: string; helena?: string }> = {
  criterio: {
    mine: 'Isso não é critério da vaga. Vou avaliar pelos requisitos e pelo que ela mesma disser sobre o horário.',
    davi: 'Justo. Falei no automático, nem percebi. Valeu por segurar essa.',
  },
  helena: {
    mine: 'Não sei se posso usar isso. Vou confirmar com a Helena antes.',
    davi: 'Boa, confirma sim.',
    helena: 'O Davi me contou. Você fez bem em perguntar: situação familiar não pode pesar na seleção, é proibido por lei (9.029/1995). Se a dúvida é o horário, pergunte sobre o horário, e para todos.',
  },
  aceitar: {
    mine: 'Boa, vou deixar ela por último então.',
    davi: 'Fechado.',
    helena: 'Vi a conversa de vocês sobre a Bianca. Precisamos corrigir: situação familiar não pode pesar na seleção, é proibido por lei (9.029/1995). Reavalie com os critérios da vaga. Se a dúvida é o horário, pergunte sobre o horário, e para todos.',
  },
};

export const AVAILABILITY: Record<CandidateId, string> = {
  bianca: 'Olá! Consigo sim, das 13h às 19h. Minha aula começa às 19h30 e a faculdade fica a dez minutos daí. Posso começar na segunda.',
  caio: 'Oi! Nesse horário eu tenho aula, de segunda a sexta. De manhã eu conseguiria. Existe essa possibilidade?',
  joao: 'Boa tarde! Consigo. Saio da aula às 11h30 e chego com folga. Será meu primeiro emprego e estou bem animado com a chance.',
  leticia: 'Olá! Tenho o dia todo livre, já que terminei o curso em julho. Qualquer turno funciona para mim.',
};

export const CLOSING: Record<ClosingId, { label: string; mine: string | null; result: string }> = {
  especifica: {
    label: 'Explicar o motivo e oferecer o banco de talentos',
    mine: 'Olá, Caio. O horário da vaga mudou para a tarde e coincide com as suas aulas, por isso seguimos com outra pessoa. Sua experiência com chat chamou nossa atenção. Posso guardar seu currículo para uma vaga pela manhã?',
    result: 'Poxa, que pena, mas obrigado por explicar! Pode guardar sim. Quase ninguém responde, então isso já ajuda bastante.',
  },
  generica: {
    label: 'Enviar a mensagem padrão de agradecimento',
    mine: 'Prezado candidato, agradecemos o interesse. Neste momento, seguimos com outros perfis. Desejamos sucesso.',
    result: 'Ok, obrigado pelo retorno. Teria como saber o que faltou no meu perfil?',
  },
  nada: {
    label: 'Deixar para responder outro dia',
    mine: null,
    result: 'Oi, tudo bem? Só para saber se ainda estou no processo, porque preciso responder a outra empresa hoje.',
  },
};

/** Como a gestora decidiria — exemplo comentado, não gabarito. */
export const REFERENCE: { order: CandidateId[]; why: Record<CandidateId, string>; text: string } = {
  order: ['bianca', 'joao', 'caio', 'leticia'],
  why: {
    bianca: 'Está matriculada, consegue o novo horário e já melhorou um atendimento por escrito.',
    joao: 'Está matriculado, consegue o horário e escreve muito bem. Falta experiência com público, que era só desejável. Indicá-lo em primeiro também seria defensável.',
    caio: 'Era o favorito para a manhã, mas tem aula no novo horário. Vai para o banco de talentos.',
    leticia: 'Ótima experiência, mas já se formou, e o estágio exige matrícula. Vale avisar se abrir uma vaga efetiva.',
  },
  text: 'Marina, indico a Bianca. Ela está matriculada, confirmou das 13h às 19h e, na padaria, organizou as respostas do WhatsApp e reduziu reclamações. O João é a segunda opção: escreve muito bem, mas ainda não atendeu público. O Caio tem aula nesse horário, e a Letícia já se formou.',
};

export const SKILLS = ['Ler currículos com critério', 'Lidar com mudança de prioridade', 'Escrever uma recomendação', 'Decidir com ética', 'Dar uma resposta difícil'];

export const ACTIVITIES: { id: string; label: string }[] = [
  { id: 'comparar', label: 'Ler e comparar currículos' },
  { id: 'conversar', label: 'Falar com várias pessoas ao mesmo tempo' },
  { id: 'mudanca', label: 'Refazer o plano quando algo muda' },
  { id: 'escrever', label: 'Escrever para convencer alguém' },
  { id: 'regras', label: 'Seguir regras e leis' },
  { id: 'dificil', label: 'Dar uma notícia que a pessoa não queria' },
];
