
export interface CompetencyDetail {
  name: string;
  context: string;
}

export interface SoftSkillDatum {
  subject: string;
  score: number;
  insight: string;
}

export interface GrowthOpportunity {
  pattern: string;
  nextStep: string;
}

export interface EnneagramType {
  id: number;
  name: string;
  professionalTitle: string;
  description: string;
  motivation: string;
  fear: string;
  careers: string[];
  keyCompetencies: string[];
  workStyle: string[];
  /**
   * Mesma lista de `keyCompetencies`, mas com 1 linha de contexto concreto
   * por competência — usado no relatório (aba "Perfil completo") para não
   * exibir badge solto sem explicação. `keyCompetencies` continua existindo
   * sem alteração de forma para não quebrar `TestResults.tsx`.
   */
  competencyDetails: CompetencyDetail[];
  /**
   * Radar de soft skills do relatório, agora por persona (antes era um mock
   * global único em `mockReportData.ts`, igual para todo mundo). Mesmos 6
   * eixos para permitir comparação visual entre tipos.
   */
  softSkills: SoftSkillDatum[];
  /**
   * Seção "Oportunidades de evolução" do relatório — framing SOAR (nunca
   * fraqueza isolada): cada `pattern` vem pareado com um `nextStep` concreto.
   */
  growthOpportunities: GrowthOpportunity[];
}

export const enneagramTypes: EnneagramType[] = [
  {
    id: 1,
    name: "O Reformador",
    professionalTitle: "O Perfeccionista Ético",
    description: "Racionais e idealistas, os tipos 1 são éticos e prezam pela ordem. Buscam a perfeição e temem cometer erros.",
    motivation: "Ser bom, correto e equilibrado.",
    fear: "Ser mau, corrupto ou defeituoso.",
    careers: ["Advocacia", "Auditoria", "Gestão de Qualidade", "Engenharia de Processos"],
    keyCompetencies: ["Atenção aos Detalhes", "Organização", "Ética", "Disciplina"],
    workStyle: ["Estruturado", "Independente", "Baseado em Regras"],
    competencyDetails: [
      { name: "Atenção aos Detalhes", context: "Nota inconsistências pequenas que passam despercebidas por outros revisores." },
      { name: "Organização", context: "Estrutura processos e documentação antes de precisar deles." },
      { name: "Ética", context: "Recusa atalhos que comprometem o resultado, mesmo sob pressão de prazo." },
      { name: "Disciplina", context: "Mantém o mesmo padrão de qualidade independente de estar sendo observado ou não." },
    ],
    softSkills: [
      { subject: "Comunicação", score: 72, insight: "Direto e claro, especialmente para apontar o que está errado ou fora do padrão." },
      { subject: "Criatividade", score: 55, insight: "Prefere aperfeiçoar o que já existe a inventar algo do zero." },
      { subject: "Resolução de Problemas", score: 88, insight: "Identifica falhas em processos antes de qualquer outra pessoa perceber." },
      { subject: "Pensamento Crítico", score: 90, insight: "Questiona premissas e não aceita respostas superficiais." },
      { subject: "Colaboração", score: 65, insight: "Trabalha bem em equipe quando os papéis e regras estão claros." },
      { subject: "Autonomia", score: 85, insight: "Prefere decidir sozinho a esperar validação, desde que siga um critério objetivo." },
    ],
    growthOpportunities: [
      { pattern: "Revisa o mesmo trabalho várias vezes antes de considerá-lo pronto, mesmo com o prazo ideal já ultrapassado.", nextStep: "Defina um critério objetivo de \"pronto o suficiente\" antes de começar — por exemplo, no máximo 3 revisões." },
      { pattern: "Correções que você dá soam como crítica pessoal mesmo quando a intenção é ajudar, o que faz colegas evitarem te mostrar trabalho incompleto.", nextStep: "Separe observação de julgamento na mesma frase: descreva o que vê antes de dizer o que mudaria." },
      { pattern: "Regras e processos formais dão segurança, mas a falta de um precedente claro trava a decisão.", nextStep: "Pratique decidir com 80% da informação em situações de baixo risco, para treinar tolerância à ambiguidade antes que ela apareça em algo importante." },
    ],
  },
  {
    id: 2,
    name: "O Ajudador",
    professionalTitle: "O Conector Empático",
    description: "Interpessoais e generosos, os tipos 2 são empáticos e buscam ser amados e necessários na vida dos outros.",
    motivation: "Ser amado e apreciado.",
    fear: "Ser indigno do amor dos outros.",
    careers: ["Psicologia", "Recursos Humanos", "Enfermagem", "Coaching"],
    keyCompetencies: ["Empatia", "Comunicação", "Colaboração", "Inteligência Emocional"],
    workStyle: ["Colaborativo", "Focado em Pessoas", "Ambiente de Suporte"],
    competencyDetails: [
      { name: "Empatia", context: "Percebe quando alguém está sobrecarregado antes de a pessoa dizer isso." },
      { name: "Comunicação", context: "Adapta o tom da conversa ao estado emocional de quem está ouvindo." },
      { name: "Colaboração", context: "Facilita acordo entre pessoas com posições diferentes sem forçar um lado." },
      { name: "Inteligência Emocional", context: "Regula a própria reação mesmo em conversas emocionalmente carregadas." },
    ],
    softSkills: [
      { subject: "Comunicação", score: 90, insight: "Lê o estado emocional de quem está do outro lado antes mesmo da conversa começar." },
      { subject: "Criatividade", score: 68, insight: "Cria soluções pensando primeiro em quem vai ser afetado por elas." },
      { subject: "Resolução de Problemas", score: 74, insight: "Resolve bem problemas que envolvem pessoas; menos confortável com problemas puramente técnicos." },
      { subject: "Pensamento Crítico", score: 66, insight: "Às vezes adia uma avaliação mais dura para não abalar a relação com quem está envolvido." },
      { subject: "Colaboração", score: 95, insight: "Constrói consenso naturalmente, mesmo em grupos com opiniões divergentes." },
      { subject: "Autonomia", score: 55, insight: "Rende mais quando sabe que o trabalho vai impactar alguém diretamente, menos em tarefas isoladas." },
    ],
    growthOpportunities: [
      { pattern: "Aceita tarefas extras para ajudar colegas mesmo quando isso compromete os próprios prazos.", nextStep: "Antes de dizer sim, nomeie em voz alta o que você vai deixar de fazer para cobrir o pedido — decida com esse custo explícito." },
      { pattern: "Evita cobrar reconhecimento pelo que faz, esperando que percebam sozinhos, e se frustra quando isso não acontece.", nextStep: "Depois de entregar algo relevante, registre o resultado por escrito em vez de esperar que alguém note." },
      { pattern: "Feedback negativo direcionado a você é recebido como rejeição pessoal, não como informação sobre o trabalho.", nextStep: "Peça para quem te dá feedback separar explicitamente \"isso é sobre o trabalho\" de \"isso é sobre você\"." },
    ],
  },
  {
    id: 3,
    name: "O Realizador",
    professionalTitle: "O Empreendedor Carismático",
    description: "Orientados para o sucesso e pragmáticos, os tipos 3 são adaptáveis, charmosos e, por vezes, excessivamente preocupados com a imagem.",
    motivation: "Ser valioso e bem-sucedido.",
    fear: "Não ter valor ou ser um fracasso.",
    careers: ["Empreendedorismo", "Vendas", "Marketing", "Gestão Executiva"],
    keyCompetencies: ["Ambição", "Adaptabilidade", "Networking", "Orientação a Resultados"],
    workStyle: ["Dinâmico", "Competitivo", "Orientado a Metas"],
    competencyDetails: [
      { name: "Ambição", context: "Define metas ambiciosas e cobra de si mesmo o ritmo para alcançá-las." },
      { name: "Adaptabilidade", context: "Muda de abordagem rápido quando percebe que a atual não está funcionando." },
      { name: "Networking", context: "Constrói e mantém relações profissionais que rendem oportunidades reais." },
      { name: "Orientação a Resultados", context: "Mede o próprio trabalho pelo impacto entregue, não pelo esforço investido." },
    ],
    softSkills: [
      { subject: "Comunicação", score: 87, insight: "Adapta a mensagem para cada audiência com facilidade, especialmente para vender uma ideia." },
      { subject: "Criatividade", score: 75, insight: "Gera soluções rápidas e práticas mais do que soluções originais." },
      { subject: "Resolução de Problemas", score: 85, insight: "Foca no resultado mais rápido que resolve o problema, não necessariamente no mais elegante." },
      { subject: "Pensamento Crítico", score: 62, insight: "Tende a seguir com a primeira solução viável em vez de questionar se é a melhor." },
      { subject: "Colaboração", score: 70, insight: "Colabora bem quando lidera o processo; menos à vontade em papel de apoio." },
      { subject: "Autonomia", score: 88, insight: "Trabalha melhor com metas claras e liberdade sobre como alcançá-las." },
    ],
    growthOpportunities: [
      { pattern: "Prioriza entregar rápido e parecer bem-sucedido, às vezes às custas de checar se o resultado é o certo, não só o rápido.", nextStep: "Antes de apresentar um resultado, pergunte a alguém de confiança: \"isso resolve o problema ou só parece resolvido?\"" },
      { pattern: "A motivação despenca quando a tarefa não tem reconhecimento visível associado, mesmo sendo importante.", nextStep: "Escolha 1 tarefa \"invisível\" por semana e defina sua própria métrica de sucesso para ela, sem depender de validação externa." },
      { pattern: "Ajusta a narrativa sobre o próprio trabalho conforme a audiência, o que gera desconfiança quando alguém nota a inconsistência.", nextStep: "Escreva a versão mais honesta da situação antes de decidir como vai apresentá-la — parta da verdade, não da imagem." },
    ],
  },
  {
    id: 4,
    name: "O Individualista",
    professionalTitle: "O Criativo Sensível",
    description: "Sensíveis e introspectivos, os tipos 4 são expressivos e buscam criar uma identidade única, temendo não ter significado.",
    motivation: "Encontrar sua identidade e significado.",
    fear: "Não ter identidade ou importância pessoal.",
    careers: ["Design Gráfico", "Artes", "Música", "Escrita Criativa"],
    keyCompetencies: ["Criatividade", "Introspecção", "Originalidade", "Expressividade"],
    workStyle: ["Autônomo", "Flexível", "Inspirador"],
    competencyDetails: [
      { name: "Criatividade", context: "Propõe abordagens que ninguém mais no grupo tinha considerado." },
      { name: "Introspecção", context: "Entende as próprias motivações a fundo antes de agir em decisões importantes." },
      { name: "Originalidade", context: "Evita reproduzir a solução óbvia mesmo quando ela resolveria o problema mais rápido." },
      { name: "Expressividade", context: "Comunica ideias abstratas de um jeito que outras pessoas conseguem sentir, não só entender." },
    ],
    softSkills: [
      { subject: "Comunicação", score: 78, insight: "Expressa ideias complexas de forma pessoal e envolvente, especialmente por escrito." },
      { subject: "Criatividade", score: 92, insight: "Enxerga ângulos que ninguém mais considerou, principalmente em problemas abertos." },
      { subject: "Resolução de Problemas", score: 68, insight: "Resolve melhor problemas que permitem uma abordagem própria do que os que exigem um método padrão." },
      { subject: "Pensamento Crítico", score: 70, insight: "Questiona a forma convencional de fazer as coisas, às vezes rejeitando sem testar antes." },
      { subject: "Colaboração", score: 58, insight: "Prefere trabalhar em blocos autônomos dentro de um projeto coletivo a dividir cada etapa." },
      { subject: "Autonomia", score: 85, insight: "Produz melhor com liberdade de forma, mesmo com um objetivo fixo." },
    ],
    growthOpportunities: [
      { pattern: "Compara o próprio trabalho com o de outras pessoas e conclui que vale menos, mesmo sem critério objetivo de comparação.", nextStep: "Quando notar a comparação acontecendo, escreva 3 fatos concretos sobre o próprio trabalho antes de continuar comparando." },
      { pattern: "Perde o interesse em tarefas assim que deixam de parecer únicas ou pessoais, mesmo sendo relevantes para o objetivo maior.", nextStep: "Ligue a tarefa repetitiva a um propósito de longo prazo que você já valoriza, antes de decidir abandoná-la." },
      { pattern: "Emoções intensas em um dia ruim afetam a qualidade da comunicação com a equipe no mesmo dia.", nextStep: "Adie mensagens e decisões importantes por algumas horas quando perceber que está no pico emocional do dia." },
    ],
  },
  {
    id: 5,
    name: "O Investigador",
    professionalTitle: "O Especialista Analítico",
    description: "Intensos e cerebrais, os tipos 5 são perceptivos e inovadores, buscando conhecimento e temendo ser inúteis ou incompetentes.",
    motivation: "Ser capaz e competente.",
    fear: "Ser inútil, incapaz ou impotente.",
    careers: ["Ciência de Dados", "Pesquisa", "Desenvolvimento de Software", "Análise de Sistemas"],
    keyCompetencies: ["Análise Crítica", "Pesquisa", "Autonomia", "Inovação"],
    workStyle: ["Independente", "Focado em Dados", "Ambiente Silencioso"],
    competencyDetails: [
      { name: "Análise Crítica", context: "Identifica a falha lógica de um argumento antes de aceitar a conclusão." },
      { name: "Pesquisa", context: "Investiga a fundo antes de formar uma opinião, mesmo quando isso leva mais tempo." },
      { name: "Autonomia", context: "Produz seu melhor trabalho sem precisar de supervisão constante." },
      { name: "Inovação", context: "Conecta conhecimento de áreas diferentes para propor algo que ainda não existia." },
    ],
    softSkills: [
      { subject: "Comunicação", score: 58, insight: "Prefere comunicar por escrito e depois de já ter processado a ideia sozinho." },
      { subject: "Criatividade", score: 80, insight: "Conecta conceitos de áreas diferentes que a maioria trata como isolados." },
      { subject: "Resolução de Problemas", score: 90, insight: "Decompõe problemas complexos em partes menores antes de agir." },
      { subject: "Pensamento Crítico", score: 93, insight: "Não aceita uma explicação até entender o mecanismo por trás dela." },
      { subject: "Colaboração", score: 55, insight: "Contribui mais com análise do que com o processo de grupo em si." },
      { subject: "Autonomia", score: 92, insight: "Produz o melhor trabalho com tempo e espaço para investigar sem interrupção." },
    ],
    growthOpportunities: [
      { pattern: "Prefere pesquisar mais uma fonte a compartilhar uma opinião incompleta, mesmo quando o time já precisa de um posicionamento.", nextStep: "Defina antes de começar a pesquisa quanto tempo ou quantas fontes são suficientes para esse nível de decisão." },
      { pattern: "Evita reuniões e trocas informais, o que faz o time ter menos visibilidade do seu raciocínio até a entrega final.", nextStep: "Compartilhe um rascunho de raciocínio no meio do caminho, não só o resultado pronto." },
      { pattern: "Interpreta pedido de mais contato ou presença como invasão, quando muitas vezes é só o time buscando alinhamento.", nextStep: "Combine um horário fixo e curto de check-in — reduz o contato aleatório sem eliminar a visibilidade que o time precisa." },
    ],
  },
  {
    id: 6,
    name: "O Leal",
    professionalTitle: "O Estrategista Confiável",
    description: "Comprometidos e orientados para a segurança, os tipos 6 são responsáveis e buscam apoio, temendo a falta de orientação.",
    motivation: "Ter segurança e apoio.",
    fear: "Ficar sem apoio ou orientação.",
    careers: ["Gestão de Projetos", "Direito", "Segurança da Informação", "Compliance"],
    keyCompetencies: ["Planejamento", "Lealdade", "Análise de Riscos", "Trabalho em Equipe"],
    workStyle: ["Estruturado", "Colaborativo", "Previsível"],
    competencyDetails: [
      { name: "Planejamento", context: "Antecipa etapas e dependências antes de qualquer execução começar." },
      { name: "Lealdade", context: "Mantém compromisso com o time mesmo quando a situação fica difícil." },
      { name: "Análise de Riscos", context: "Mapeia o que pode dar errado antes que vire um problema real." },
      { name: "Trabalho em Equipe", context: "Constrói confiança de forma consistente ao longo do tempo, não só em momentos de crise." },
    ],
    softSkills: [
      { subject: "Comunicação", score: 70, insight: "Comunica riscos e problemas antes que virem crise, mas hesita em comunicar uma opinião não validada." },
      { subject: "Criatividade", score: 62, insight: "Prefere adaptar soluções já testadas a criar algo sem precedente." },
      { subject: "Resolução de Problemas", score: 78, insight: "Antecipa o que pode dar errado antes de qualquer outra pessoa no time." },
      { subject: "Pensamento Crítico", score: 84, insight: "Avalia riscos com profundidade, às vezes além do que a situação exige." },
      { subject: "Colaboração", score: 82, insight: "Constrói confiança consistente com o time ao longo do tempo." },
      { subject: "Autonomia", score: 58, insight: "Decide melhor com um ponto de referência ou validação externa por perto." },
    ],
    growthOpportunities: [
      { pattern: "Mapeia todos os cenários que podem dar errado antes de agir, o que atrasa decisões que já tinham informação suficiente.", nextStep: "Estabeleça um limite de tempo para a fase de \"e se\": depois dele, decida com o que já tem." },
      { pattern: "Busca validação de uma autoridade antes de confiar no próprio julgamento, mesmo em decisões que já domina.", nextStep: "Liste as decisões do último mês que você acertou sozinho — use como evidência da próxima vez que a dúvida aparecer." },
      { pattern: "Ambiguidade sobre expectativas do time gera ansiedade que se manifesta como irritação ou cobrança excessiva com colegas.", nextStep: "Peça expectativas por escrito no início de um projeto, mesmo que pareça óbvio — elimina a ambiguidade na raiz." },
    ],
  },
  {
    id: 7,
    name: "O Entusiasta",
    professionalTitle: "O Inovador Otimista",
    description: "Otimistas e espontâneos, os tipos 7 são versáteis e buscam novas experiências, temendo a dor e a privação.",
    motivation: "Ser feliz e satisfeito, evitando a dor.",
    fear: "Ficar preso no sofrimento.",
    careers: ["Marketing de Eventos", "Turismo", "Jornalismo", "Inovação de Produtos"],
    keyCompetencies: ["Otimismo", "Criatividade", "Versatilidade", "Comunicação"],
    workStyle: ["Flexível", "Dinâmico", "Multitarefa"],
    competencyDetails: [
      { name: "Otimismo", context: "Mantém a energia do grupo mesmo quando o projeto enfrenta obstáculos." },
      { name: "Criatividade", context: "Gera alternativas novas rapidamente quando o plano original não funciona." },
      { name: "Versatilidade", context: "Transita entre tarefas e contextos diferentes sem perder o ritmo." },
      { name: "Comunicação", context: "Empolga outras pessoas com uma visão do que ainda não existe." },
    ],
    softSkills: [
      { subject: "Comunicação", score: 88, insight: "Contagia o time com energia e visão de possibilidades." },
      { subject: "Criatividade", score: 90, insight: "Gera muitas ideias novas rapidamente, mais do que consegue executar todas." },
      { subject: "Resolução de Problemas", score: 76, insight: "Resolve rápido no improviso; menos consistente em problemas que exigem repetição." },
      { subject: "Pensamento Crítico", score: 60, insight: "Prefere seguir para a próxima ideia a aprofundar a análise da atual." },
      { subject: "Colaboração", score: 80, insight: "Traz o grupo junto com facilidade, especialmente no início de um projeto." },
      { subject: "Autonomia", score: 78, insight: "Prefere liberdade de agenda e método a um processo fixo." },
    ],
    growthOpportunities: [
      { pattern: "Começa vários projetos com energia alta e perde o interesse antes da fase de execução repetitiva.", nextStep: "Comprometa-se publicamente com uma data de entrega antes de começar — a visibilidade externa sustenta o foco quando a novidade acaba." },
      { pattern: "Evita conversas difíceis ou desconfortáveis mudando de assunto ou levando na brincadeira.", nextStep: "Nomeie o desconforto em voz alta (\"isso é uma conversa difícil\") antes de tentar aliviar o clima." },
      { pattern: "Toma decisões rápidas para não perder oportunidades, sem considerar o custo de abandonar o que já estava em andamento.", nextStep: "Antes de aceitar algo novo, liste explicitamente o que vai ficar incompleto por causa disso." },
    ],
  },
  {
    id: 8,
    name: "O Desafiador",
    professionalTitle: "O Líder Assertivo",
    description: "Autoconfiantes e assertivos, os tipos 8 são decididos e protetores, buscando controlar seu próprio destino e temendo ser controlados.",
    motivation: "Proteger-se e controlar seu próprio destino.",
    fear: "Ser controlado ou prejudicado por outros.",
    careers: ["Liderança Executiva", "Empreendedorismo", "Advocacia de Litígio", "Direção de Vendas"],
    keyCompetencies: ["Liderança", "Assertividade", "Tomada de Decisão", "Negociação"],
    workStyle: ["Autônomo", "Desafiador", "Direto"],
    competencyDetails: [
      { name: "Liderança", context: "Assume responsabilidade por decisões difíceis quando ninguém mais quer assumir." },
      { name: "Assertividade", context: "Diz o que precisa ser dito mesmo quando a mensagem é impopular." },
      { name: "Tomada de Decisão", context: "Decide sob pressão e segue em frente com o resultado." },
      { name: "Negociação", context: "Defende a própria posição sem perder de vista o que a outra parte precisa." },
    ],
    softSkills: [
      { subject: "Comunicação", score: 85, insight: "Diz o que pensa sem rodeios, mesmo quando a mensagem é desconfortável." },
      { subject: "Criatividade", score: 65, insight: "Prefere soluções diretas e testáveis a ideias muito abstratas." },
      { subject: "Resolução de Problemas", score: 87, insight: "Decide rápido sob pressão e assume a responsabilidade pelo resultado." },
      { subject: "Pensamento Crítico", score: 75, insight: "Questiona autoridade e processo quando não vê justificativa clara." },
      { subject: "Colaboração", score: 62, insight: "Colabora melhor como líder do processo do que como um membro entre iguais." },
      { subject: "Autonomia", score: 90, insight: "Rende mais decidindo sozinho o que e como fazer." },
    ],
    growthOpportunities: [
      { pattern: "Assume controle da situação mesmo quando não foi pedido, o que pode ser lido como desconfiança na capacidade dos outros.", nextStep: "Pergunte \"você quer que eu assuma isso ou só que eu escute?\" antes de agir." },
      { pattern: "Trata discordância direta como teste de força, o que escala conflitos que poderiam ser só uma diferença de opinião.", nextStep: "Antes de responder a uma discordância, pergunte uma vez \"por que você vê dessa forma?\" antes de argumentar de volta." },
      { pattern: "Mostrar vulnerabilidade ou incerteza é evitado por parecer fraqueza, mesmo quando ajudaria o time a se abrir também.", nextStep: "Compartilhe uma incerteza real, não retórica, com o time pelo menos uma vez por projeto." },
    ],
  },
  {
    id: 9,
    name: "O Pacificador",
    professionalTitle: "O Mediador Harmonioso",
    description: "Receptivos e tranquilizadores, os tipos 9 são agradáveis e buscam a paz interior e exterior, temendo a perda e a separação.",
    motivation: "Manter a paz interior e a harmonia.",
    fear: "Perda, separação e conflito.",
    careers: ["Mediação de Conflitos", "Recursos Humanos", "Terapia", "UX Design"],
    keyCompetencies: ["Mediação", "Paciência", "Diplomacia", "Escuta Ativa"],
    workStyle: ["Colaborativo", "Estável", "Ambiente Harmonioso"],
    competencyDetails: [
      { name: "Mediação", context: "Encontra o meio-termo entre posições que pareciam irreconciliáveis." },
      { name: "Paciência", context: "Mantém a calma em situações que testariam a paciência da maioria das pessoas." },
      { name: "Diplomacia", context: "Comunica discordância sem gerar um conflito desnecessário." },
      { name: "Escuta Ativa", context: "Faz a outra pessoa se sentir realmente ouvida antes de responder." },
    ],
    softSkills: [
      { subject: "Comunicação", score: 74, insight: "Media divergências com facilidade, mas evita expressar a própria opinião quando ela gera atrito." },
      { subject: "Criatividade", score: 68, insight: "Combina ideias de diferentes pessoas em uma solução que todo mundo aceita." },
      { subject: "Resolução de Problemas", score: 70, insight: "Resolve bem conflitos entre pessoas; menos rápido em decidir sozinho sob pressão." },
      { subject: "Pensamento Crítico", score: 66, insight: "Vê múltiplos lados de uma questão, o que às vezes atrasa chegar a uma posição própria." },
      { subject: "Colaboração", score: 92, insight: "Cria um ambiente onde todo mundo se sente ouvido." },
      { subject: "Autonomia", score: 55, insight: "Prefere agir dentro de um consenso já formado a definir o próprio caminho sozinho." },
    ],
    growthOpportunities: [
      { pattern: "Evita expressar discordância para manter a paz, e a opinião não dita acaba pesando na decisão sem que ninguém saiba.", nextStep: "Diga a discordância como pergunta (\"já pensamos em X?\") se afirmar direto ainda for difícil — ainda coloca a informação na mesa." },
      { pattern: "Adia decisões importantes esperando que o problema se resolva sozinho ou que outra pessoa decida primeiro.", nextStep: "Defina uma data-limite para a decisão e coloque na agenda de outra pessoa — externalizar o prazo reduz a procrastinação passiva." },
      { pattern: "Prioriza tarefas de outras pessoas antes das próprias, o que empurra objetivos pessoais para sempre \"depois\".", nextStep: "Bloqueie um horário fixo na agenda só para sua própria prioridade, tratando-o com a mesma seriedade de um compromisso externo." },
    ],
  },
];
