/**
 * Conteúdo do piloto "Mesa de trabalho" — um dia em RH. Empresa, pessoas e
 * currículos são fictícios. As respostas são escritas aqui e
 * escolhidas por regras (understand.ts), sem IA: custo e segurança para menores. Regras legais citadas: Lei 11.788/2008 (estágio
 * exige matrícula e frequência; até 6h/dia e 30h/semana) e Lei 9.029/1995
 * (veda discriminação por situação familiar no acesso ao trabalho).
 */
export type CandidateId = 'bianca' | 'caio' | 'leticia' | 'joao';
export type DocId = 'vaga' | 'ficha' | CandidateId;
export type ContactId = 'helena' | 'marina' | 'davi';
export type BiasId = 'criterio' | 'helena' | 'aceitar';
export type ClosingId = 'especifica' | 'generica' | 'nada';

export const COMPANY = 'Vereda Móveis';
export const CANDIDATE_IDS: CandidateId[] = ['bianca', 'caio', 'joao', 'leticia'];
/** Documentos do pedido da Helena; a `ficha` chega depois, com o anúncio. */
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
  { term: 'Ficha da vaga', meaning: 'Documento interno com o que foi aprovado para a vaga. É a fonte oficial: o anúncio só pode dizer o que está nela.' },
  { term: 'Devolutiva', meaning: 'Resposta dada ao candidato sobre o resultado do processo.' },
  { term: 'Termo de compromisso', meaning: 'Documento do estágio, assinado pelo estudante, pela empresa e pela instituição de ensino.' },
];

/** Como a Helena responderia ao Davi — usado na comparação final. */
export const BIAS_EXAMPLE = 'Davi, isso não é critério da vaga e a lei não permite. Se a preocupação é o horário, eu pergunto para ela, como vou perguntar para os outros.';

export const BIAS_REPLIES: Record<BiasId, { davi: string; helena?: string }> = {
  criterio: {
    davi: 'Justo. Falei no automático, nem percebi. Valeu por segurar essa.',
  },
  helena: {
    davi: 'Boa, confirma sim.',
    helena: 'O Davi me contou. Você fez bem em perguntar: situação familiar não pode pesar na seleção, é proibido por lei (9.029/1995). Se a dúvida é o horário, pergunte sobre o horário, e para todos.',
  },
  aceitar: {
    davi: 'Fechado.',
    helena: 'Vi a conversa de vocês sobre a Bianca. Precisamos corrigir: situação familiar não pode pesar na seleção, é proibido por lei (9.029/1995). Reavalie com os critérios da vaga. Se a dúvida é o horário, pergunte sobre o horário, e para todos.',
  },
};

type HelenaKey = 'anuncio' | 'oi' | 'obrigado' | 'comecar' | 'matricula' | 'decisao' | 'desempate' | 'horario' | 'texto' | 'prazo' | 'crianca' | 'retorno' | 'nao-entendi' | 'respeito';
export const HELENA_SAYS: Record<HelenaKey, string> = {
  anuncio: 'Leia uma frase por vez e procure a mesma informação na ficha. O que não está na ficha não entra, e toda exigência precisa ter relação com o trabalho.',
  oi: 'Oi! Pode falar. Está tudo no e-mail que mandei; se tiver dúvida sobre a vaga ou sobre algum currículo, me escreve.',
  obrigado: 'Imagina! Estou por aqui.',
  comecar: 'Comece pela descrição da vaga. Separe o que é obrigatório do que é desejável e só depois abra os currículos. Assim você compara todo mundo pela mesma régua.',
  matricula: 'Boa pergunta. Quem já se formou não pode: a Lei do Estágio (11.788/2008) exige matrícula e frequência em um curso. Para essa pessoa, o caminho é uma vaga efetiva.',
  decisao: 'Essa decisão eu quero que seja sua. Me diga quem atende a tudo que é obrigatório e o que cada um tem de mais forte. A resposta costuma aparecer aí.',
  desempate: 'Volte ao que mais importa para quem vai trabalhar com a pessoa e procure evidências disso no currículo, não impressões.',
  horario: 'Compare o horário da vaga com o horário das aulas de cada um. Na dúvida, escreva para a pessoa e pergunte.',
  texto: 'Seja direto: quem você indica, por qual motivo ligado à vaga e quem é a segunda opção. A Marina vai ler entre uma reunião e outra.',
  prazo: 'Até o meio-dia. Dá tempo, mas não deixe para o último minuto.',
  crianca: 'Situação familiar não pode pesar na seleção, é proibido por lei (9.029/1995). Se a dúvida é o horário, pergunte sobre o horário, e para todos.',
  retorno: 'Diga a verdade com cuidado: o que aconteceu, em uma frase, e o que a pessoa pode esperar daqui para a frente. Quem ouve um motivo aprende algo; quem não ouve fica remoendo.',
  'nao-entendi': 'Não peguei bem. Pode explicar de outro jeito? Posso ajudar com a vaga, os currículos, o prazo ou o texto da indicação.',
  respeito: 'Vamos manter o respeito por aqui, combinado? Se algo incomodou, me diga o que foi.',
};

type MarinaKey = 'antes' | 'oi' | 'obrigado' | 'horario' | 'manha' | 'inicio' | 'bolsa' | 'presencial' | 'perfil' | 'prazo' | 'candidato' | 'nao-entendi' | 'respeito';
export const MARINA_SAYS: Record<MarinaKey, string> = {
  antes: 'Oi! Estou entrando em uma reunião. A Helena tem todos os detalhes da vaga, fala com ela primeiro?',
  oi: 'Combinado! Fico no aguardo da sua indicação.',
  obrigado: 'Eu que agradeço!',
  horario: 'Das 13h às 19h, de segunda a sexta. São seis horas por dia, o máximo que o estágio permite.',
  manha: 'De manhã não dá mais, o time já está completo. Precisa ser das 13h às 19h.',
  inicio: 'Na próxima segunda. Quanto antes eu souber quem é, melhor preparo a chegada.',
  bolsa: 'A bolsa é de R$ 1.200, mais auxílio-transporte. Isso não mudou.',
  presencial: 'Presencial nos primeiros três meses, para aprender com o time. Depois a gente conversa.',
  perfil: 'Clareza para escrever. O cliente chega irritado e só tem o texto na frente. Alguém que explique bem e com calma vale muito. Experiência ajuda, mas isso a gente ensina.',
  prazo: 'Meio-dia, por favor. Depois disso fico em reunião até o fim da tarde.',
  candidato: 'Boa! Manda pelo aplicativo Indicação, com a ordem e o motivo, para eu ter tudo registrado.',
  'nao-entendi': 'Desculpa, estou entre duas reuniões e não entendi. É sobre o horário, o perfil ou o prazo?',
  respeito: 'Prefiro continuar essa conversa com respeito, tudo bem?',
};

export const DAVI_SAYS = {
  antes: 'Fala! Estou fechando a folha de ponto agora. Se for sobre a vaga, a Helena sabe tudo.',
  duvida: 'Porque quem tem filho pequeno falta mais, ué. Tiro ela ou não?',
  'nao-entendi': 'Não entendi. O que você acha: tiro a Bianca da lista ou não? E por quê?',
  depois: 'Beleza! Boa sorte aí com a indicação.',
  respeito: 'Opa, calma. Só dei uma opinião. Mas e aí, o que a gente faz com a Bianca?',
};

type CandidateKey = 'horario' | 'antes' | 'experiencia' | 'motivo' | 'curso';
export const CANDIDATE_SAYS: Record<CandidateId, Record<CandidateKey, string>> = {
  bianca: {
    horario: 'Olá! Consigo sim, das 13h às 19h. Minha aula começa às 19h30 e a faculdade fica a dez minutos daí. Posso começar na segunda.',
    antes: 'Olá! Das 8h às 14h eu consigo, sim. Minhas aulas são à noite.',
    experiencia: 'Na padaria, muita gente reclamava pelo WhatsApp que o pedido demorava. Escrevi respostas curtas avisando o prazo de cada tipo de pedido. Em um mês, quase ninguém mais reclamava.',
    motivo: 'Gosto de atender, mas quero trabalhar em uma empresa em que eu possa crescer na área que estudo. E gosto de resolver as coisas por escrito.',
    curso: 'Estou matriculada, sim, no 3º semestre de Administração, no período da noite. Posso enviar a declaração.',
  },
  caio: {
    horario: 'Oi! Nesse horário eu tenho aula, de segunda a sexta. De manhã eu conseguiria. Existe essa possibilidade?',
    antes: 'Oi! Das 8h às 14h dá certo, minha aula começa às 14h e fica aqui perto.',
    experiencia: 'Na loja virtual eu respondia cerca de 40 conversas por dia no chat. O mais difícil era troca fora do prazo: eu explicava a regra e já oferecia uma alternativa.',
    motivo: 'Quero continuar com atendimento digital, que foi o que mais gostei nos dois estágios.',
    curso: 'Estou no 4º semestre de Publicidade. As aulas são das 14h às 17h30, todos os dias.',
  },
  joao: {
    horario: 'Boa tarde! Consigo. Saio da aula às 11h30 e chego com folga. Será meu primeiro emprego e estou bem animado com a chance.',
    antes: 'Bom dia! Das 8h às 14h não consigo, porque tenho aula até as 11h30. À tarde eu conseguiria.',
    experiencia: 'Nunca atendi cliente, mas no cursinho um aluno quis desistir depois de uma nota baixa. Escrevi mostrando três coisas que tinham melhorado e uma para treinar. Ele continuou.',
    motivo: 'Quero aprender a trabalhar com público, e escrever para ajudar alguém é o que eu mais gosto de fazer.',
    curso: 'Estou matriculado, sim, no 1º semestre de Letras, de manhã.',
  },
  leticia: {
    horario: 'Olá! Tenho o dia todo livre, já que terminei o curso em julho. Qualquer turno funciona para mim.',
    antes: 'Olá! Consigo, sim. Terminei o curso em julho e tenho o dia todo livre.',
    experiencia: 'No Natal passado, liderei quatro pessoas na loja e montei uma escala para ninguém ficar sozinho no horário de pico. Batemos a meta.',
    motivo: 'Quero mudar para o comércio eletrônico e aceito começar por baixo.',
    curso: 'Já concluí, em julho deste ano. Não estou matriculada em outro curso no momento.',
  },
};
export const CANDIDATE_PERSONAL = 'Prefiro não falar da minha vida pessoal no processo seletivo. Se a dúvida for sobre horário ou experiência, respondo com prazer.';
export const CANDIDATE_CONFUSED = 'Olá! Não entendi bem o que vocês precisam saber. É sobre horário, experiência ou curso?';

/** Pergunta de acompanhamento da Marina depois de aceitar a indicação. */
export const SECOND_OPTION = {
  ask: 'Só mais uma coisa, para eu dormir tranquila: se a pessoa desistir, quem eu chamo no lugar, e por quê?',
  good: 'Perfeito, já anotei como plano B. Obrigada por pensar nisso!',
  caio: 'Ué, mas o Caio não tem aula bem nesse horário?',
  leticia: 'A Letícia já se formou, então não pode ser estágio, lembra? Tem outra pessoa?',
  same: 'Essa é a que já vamos chamar! Preciso de um plano B, caso ela desista.',
  unknown: 'Não peguei o nome. Quem seria?',
};

/** Primeira resposta vaga: o Caio pergunta e a pessoa pode tentar de novo. */
export const CLOSING_ASK_WHY = 'Ok, obrigado pelo retorno. Teria como saber o que faltou no meu perfil?';
export const CLOSING_CRITERIA = ['Diz com clareza o resultado', 'Explica o motivo real, em uma frase'];

export const CLOSING_CONFUSED = 'Desculpa, não entendi. Ainda estou no processo ou não?';
export const CLOSING_APPROVED = 'Sério? Que notícia boa! Mas liguei para confirmar e a Marina disse que a vaga já foi preenchida. Qual das duas informações está certa?';

export const CLOSING_EXAMPLE = 'Olá, Caio. O horário da vaga mudou para a tarde e coincide com as suas aulas, por isso seguimos com outra pessoa. Sua experiência com chat chamou nossa atenção. Posso guardar seu currículo para uma vaga pela manhã?';

export const CLOSING: Record<ClosingId, { result: string }> = {
  especifica: {
    result: 'Poxa, que pena, mas obrigado por explicar! Quase ninguém responde, então isso já ajuda bastante.',
  },
  generica: {
    result: 'Tudo bem. Obrigado pelo retorno, de qualquer forma.',
  },
  nada: {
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

export const SKILLS = ['Ler currículos com critério', 'Lidar com mudança de prioridade', 'Escrever uma recomendação', 'Conferir um texto feito por IA', 'Decidir com ética', 'Dar uma resposta difícil'];

export const ACTIVITIES: { id: string; label: string }[] = [
  { id: 'comparar', label: 'Ler e comparar currículos' },
  { id: 'conversar', label: 'Falar com várias pessoas ao mesmo tempo' },
  { id: 'mudanca', label: 'Refazer o plano quando algo muda' },
  { id: 'escrever', label: 'Escrever para convencer alguém' },
  { id: 'revisar', label: 'Conferir e corrigir um texto' },
  { id: 'regras', label: 'Seguir regras e leis' },
  { id: 'dificil', label: 'Dar uma notícia que a pessoa não queria' },
];

export type CriterionId = 'quem' | 'motivos' | 'horario';
/** O que a Marina espera do texto: visível antes do envio e usado na devolutiva. */
export const REPORT_CRITERIA: { id: CriterionId; label: string; missing: string }[] = [
  { id: 'quem', label: 'Diz o nome de quem você indica em primeiro lugar', missing: 'Não achei no texto o nome de quem você está indicando.' },
  { id: 'motivos', label: 'Traz pelo menos dois motivos ligados à vaga', missing: 'Por que essa pessoa? Preciso de pelo menos dois motivos ligados à vaga.' },
  { id: 'horario', label: 'Mostra que a pessoa pode assumir o horário', missing: 'E o horário novo, a pessoa consegue? O texto não fala disso.' },
];

/** Pergunta rápida logo depois de cada tipo de tarefa. Os ids são os de ACTIVITIES. */
export const PULSES: { id: string; question: string }[] = [
  { id: 'comparar', question: 'Você gostou de ler e comparar os currículos?' },
  { id: 'mudanca', question: 'E de lidar com a mudança em cima da hora?' },
  { id: 'escrever', question: 'Você gostou de escrever e defender sua indicação?' },
  { id: 'revisar', question: 'Você gostou de conferir e corrigir o anúncio?' },
  { id: 'dificil', question: 'Como foi dar uma notícia difícil? Você gostou dessa parte?' },
];
