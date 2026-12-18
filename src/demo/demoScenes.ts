/**
 * Roteiro pré-escrito do simulador de carreira para o modo demo.
 *
 * Segue os mesmos 5 "beats" por profissão de backend/src/simulator/story-beats/
 * (turno 1 = briefing, 2-4 = decisão, 5 = fechamento). No ambiente real, o
 * Claude Sonnet escreve a narrativa a partir desses beats; aqui o texto é
 * fixo, para a demo funcionar sem backend e sem custo de IA. Cada opção
 * traz um `retorno` curto, mostrado no início da cena seguinte.
 */
export interface DemoChoice {
  id: string;
  label: string;
  retorno: string;
}

export interface DemoScene {
  narrative: string;
  choices: DemoChoice[];
}

export interface DemoStory {
  professionName: string;
  scenes: DemoScene[];
}

const c = (id: string, label: string, retorno: string): DemoChoice => ({ id, label, retorno });

export const DEMO_STORIES: Record<string, DemoStory> = {
  dev_software: {
    professionName: 'Dev de Software',
    scenes: [
      {
        narrative:
          'Segunda-feira, 9h. Você abre o notebook para a daily: a sprint de duas semanas está na metade e há três tarefas suas no board — uma correção de bug, uma tela nova e a revisão de um pull request. O time fala rápido, cada um em um minuto. Chega a sua vez.',
        choices: [
          c('a', 'Contar o que fez ontem e pedir ajuda com o bug que travou', 'Pedir ajuda cedo poupou horas: a colega que conhece aquele módulo marcou 15 minutos com você depois da daily.'),
          c('b', 'Falar só do que vai fazer hoje e resolver o bug sozinho', 'Você ganhou autonomia, mas passou a manhã inteira preso no bug antes de achar a causa.'),
          c('c', 'Propor reordenar as tarefas pela prioridade do produto', 'O líder técnico gostou da visão de produto e trocou a ordem do board com você.'),
        ],
      },
      {
        narrative:
          'Depois do almoço, um alerta: um teste automatizado que passava na sexta quebrou logo após o deploy de outro time. A causa não é óbvia e o prazo da sprint continua o mesmo.',
        choices: [
          c('a', 'Investigar os logs e o histórico de commits antes de falar com alguém', 'Você achou a mudança que quebrou o teste e chegou ao outro time com evidência na mão.'),
          c('b', 'Chamar o outro time na hora para entender o que mudou', 'A conversa foi rápida e o outro time reverteu a mudança, mas ninguém documentou o motivo.'),
          c('c', 'Marcar o teste como "pulado" para não travar a entrega', 'A entrega seguiu, mas o problema voltou dois dias depois, maior.'),
        ],
      },
      {
        narrative:
          'Um colega júnior pede sua revisão em um pull request. O código funciona, mas a escolha de arquitetura vai dificultar a manutenção. Ele parece animado com a solução.',
        choices: [
          c('a', 'Comentar no PR explicando o problema e sugerindo um caminho', 'Ele entendeu o porquê e refez a parte crítica. Feedback técnico bem dado também ensina.'),
          c('b', 'Chamar para uma conversa rápida e desenhar a alternativa junto', 'Pareando, vocês chegaram a uma solução melhor que as duas ideias originais.'),
          c('c', 'Aprovar agora e abrir uma tarefa para refatorar depois', 'O colega ficou contente, mas a tarefa de refatoração foi parar no fim do backlog.'),
        ],
      },
      {
        narrative:
          'Reunião de planejamento do próximo deploy. Uma pessoa da área comercial pressiona para antecipar a data em uma semana, por causa de um cliente. Os testes ainda não cobrem o fluxo novo.',
        choices: [
          c('a', 'Explicar o risco em números e propor entregar uma versão menor antes', 'O comercial topou o recorte: o cliente recebe parte da entrega antes, sem pular os testes.'),
          c('b', 'Aceitar a data e fazer hora extra para cobrir os testes', 'A data foi cumprida, mas o time terminou a semana cansado.'),
          c('c', 'Manter a data original e pedir para o líder negociar', 'A data foi mantida, mas o comercial saiu da reunião sem entender o motivo técnico.'),
        ],
      },
      {
        narrative:
          'Fim do dia. Você revisa o board: o bug foi resolvido, o teste quebrado tem dono e o pull request do colega andou. A tela nova fica para amanhã. Dev de Software é isso: muito trabalho em equipe, decisões técnicas todo dia e conversas com quem não é técnico. Combinou com você?',
        choices: [],
      },
    ],
  },
  ux_ui_designer: {
    professionName: 'Designer UX/UI',
    scenes: [
      {
        narrative:
          'Terça-feira. Kickoff de um novo fluxo de cadastro que está gerando muitas reclamações. Na sala estão produto, desenvolvimento e atendimento. Todos olham para você para saber por onde começar.',
        choices: [
          c('a', 'Pedir as reclamações reais do atendimento antes de desenhar qualquer coisa', 'Com as reclamações na mão, o problema ficou claro: o passo 3 do cadastro confunde as pessoas.'),
          c('b', 'Esboçar na hora um fluxo novo no quadro', 'O time se animou com o esboço, mas ninguém sabia se ele resolvia o problema certo.'),
          c('c', 'Propor uma pesquisa rápida com 5 usuários nesta semana', 'Produto aprovou a pesquisa e reservou dois dias para isso.'),
        ],
      },
      {
        narrative:
          'Os testes de usabilidade com 5 pessoas saem: quase ninguém encontra o botão principal da tela. Você gosta do layout atual e a amostra é pequena.',
        choices: [
          c('a', 'Mudar o botão e testar de novo com outras 5 pessoas', 'Na segunda rodada, 4 de 5 acharam o botão. O dado venceu a convicção.'),
          c('b', 'Defender o layout: 5 pessoas não são estatística', 'Você manteve o layout, mas o atendimento continuou recebendo as mesmas reclamações.'),
          c('c', 'Criar duas versões e propor um teste A/B após o lançamento', 'A proposta foi aceita, mas atrasou a decisão em algumas semanas.'),
        ],
      },
      {
        narrative:
          'Um dev do time avisa: uma das telas do protótipo é muito difícil de implementar no prazo, por causa de uma animação e de um componente que não existe na biblioteca.',
        choices: [
          c('a', 'Simplificar a tela mantendo o que importa para o usuário', 'A tela ficou mais simples e foi entregue no prazo, sem perder o essencial.'),
          c('b', 'Sentar com o dev e buscar juntos uma alternativa viável', 'Juntos, vocês acharam um componente parecido que já existia. Ganhou todo mundo.'),
          c('c', 'Manter o protótipo e pedir mais prazo', 'O prazo foi estendido, mas outra entrega do time ficou para trás.'),
        ],
      },
      {
        narrative:
          'Apresentação para a liderança. Um executivo sugere colocar um campo a mais no cadastro, justamente o tipo de mudança que a pesquisa mostrou que atrapalha.',
        choices: [
          c('a', 'Mostrar os dados da pesquisa com respeito e propor coletar o dado depois', 'O executivo aceitou coletar o dado em outro momento. Dado bem apresentado convence.'),
          c('b', 'Aceitar a sugestão para não criar atrito', 'A reunião terminou bem, mas a taxa de conclusão do cadastro caiu após o lançamento.'),
          c('c', 'Propor testar as duas versões com usuários antes de decidir', 'Ficou combinado um teste rápido. A decisão saiu de opinião e foi para evidência.'),
        ],
      },
      {
        narrative:
          'Fim do dia. Você faz os ajustes finais no protótipo antes de entregar ao desenvolvimento. Design UX/UI é isso: ouvir usuários, negociar com tecnologia e defender decisões com dados diante de quem decide. Combinou com você?',
        choices: [],
      },
    ],
  },
  product_manager: {
    professionName: 'Gerente de Produto',
    scenes: [
      {
        narrative:
          'Quarta-feira. Reunião de priorização do próximo trimestre: há três vezes mais pedidos de funcionalidade do que o time consegue entregar. Cada área acha que o seu pedido é o mais urgente.',
        choices: [
          c('a', 'Propor um critério único: impacto no usuário vs. esforço', 'Com um critério claro na mesa, a discussão saiu do "quem grita mais".'),
          c('b', 'Pedir que cada área escolha só seu pedido mais importante', 'A lista ficou menor, mas ainda maior que a capacidade do time.'),
          c('c', 'Levar a decisão para a diretoria', 'A diretoria decidiu, mas o time sentiu que produto abriu mão do seu papel.'),
        ],
      },
      {
        narrative:
          'Os dados de uso mostram que uma funcionalidade muito pedida por um cliente grande é usada por pouquíssimas pessoas no geral.',
        choices: [
          c('a', 'Conversar com o cliente para entender o problema por trás do pedido', 'O problema real era outro, e uma mudança menor resolveu para ele e para outros clientes.'),
          c('b', 'Priorizar mesmo assim, pela receita do cliente', 'O cliente ficou satisfeito, mas o roadmap perdeu espaço para o que mais gente usaria.'),
          c('c', 'Recusar e explicar com os dados de uso', 'Decisão coerente com os dados, mas a relação com o cliente esfriou.'),
        ],
      },
      {
        narrative:
          'O time de engenharia estima o dobro do tempo que você já tinha comunicado no roadmap.',
        choices: [
          c('a', 'Avisar os stakeholders já, com a nova data e o motivo', 'Ninguém gostou da notícia, mas todos agradeceram a transparência.'),
          c('b', 'Cortar escopo para manter a data prometida', 'A data foi mantida com uma versão menor, combinada com o time.'),
          c('c', 'Pedir ao time para tentar encaixar no prazo original', 'O time aceitou a pressão, e a qualidade da entrega sofreu.'),
        ],
      },
      {
        narrative:
          'Reunião com vendas: querem prometer a um cliente uma funcionalidade nova, ainda não validada com usuários, para fechar um contrato.',
        choices: [
          c('a', 'Propor validar a ideia com esse cliente antes de prometer', 'O cliente virou parceiro de descoberta, e o contrato saiu com um compromisso realista.'),
          c('b', 'Autorizar a promessa com uma data folgada', 'O contrato fechou, mas a funcionalidade entrou no roadmap sem validação.'),
          c('c', 'Vetar a promessa', 'O processo foi preservado, mas vendas perdeu o contrato.'),
        ],
      },
      {
        narrative:
          'Fim do dia. Você atualiza o roadmap para compartilhar com o time amanhã. Gestão de Produto é isso: dizer não com frequência, equilibrar clientes, negócio e tecnologia, e decidir com dados. Combinou com você?',
        choices: [],
      },
    ],
  },
  hr_manager: {
    professionName: 'Gestor(a) de RH',
    scenes: [
      {
        narrative:
          'Quinta-feira. Dia de entrevistas para uma vaga de estágio muito concorrida: quatro candidatos hoje. O gestor da vaga mandou uma mensagem pedindo "alguém pronto para começar ontem".',
        choices: [
          c('a', 'Alinhar com o gestor os critérios antes das entrevistas', 'Com os critérios claros, as entrevistas ficaram mais justas e comparáveis.'),
          c('b', 'Seguir o roteiro padrão de entrevistas', 'As entrevistas foram tranquilas, mas faltou clareza sobre o que o gestor precisava.'),
          c('c', 'Incluir um pequeno desafio prático na entrevista', 'O desafio mostrou habilidades que o currículo não mostrava.'),
        ],
      },
      {
        narrative:
          'Sobram dois finalistas com perfis bem diferentes: um mais técnico, pronto para entregar; outro com menos experiência, mas muito potencial de crescimento.',
        choices: [
          c('a', 'Recomendar o mais técnico, pela necessidade imediata', 'O gestor gostou: a pessoa começou a entregar rápido.'),
          c('b', 'Recomendar quem tem mais potencial, com um plano de desenvolvimento', 'O gestor aceitou a aposta com um plano de acompanhamento de 3 meses.'),
          c('c', 'Levar os dois perfis ao gestor com prós e contras', 'O gestor decidiu com mais informação, e você ficou como conselheiro(a).'),
        ],
      },
      {
        narrative:
          'Um funcionário de vendas pede para conversar: ele se sente sobrecarregado com as metas do trimestre.',
        choices: [
          c('a', 'Ouvir com atenção e combinar, com o consentimento dele, uma conversa com o gestor', 'Ele se sentiu ouvido, e o gestor ajustou parte das metas.'),
          c('b', 'Indicar o programa de apoio ao colaborador e acompanhar', 'Ele recebeu apoio, mas a causa (as metas) continuou igual.'),
          c('c', 'Explicar que metas são decisão da área comercial', 'A resposta foi honesta, mas ele saiu da conversa desanimado.'),
        ],
      },
      {
        narrative:
          'Você organiza a pesquisa de clima do trimestre e precisa decidir como perguntar sobre carga de trabalho sem gerar ansiedade no time.',
        choices: [
          c('a', 'Pesquisa anônima, com perguntas objetivas e espaço para comentários', 'A participação foi alta e os dados vieram honestos.'),
          c('b', 'Conversas individuais com amostras de cada área', 'Você ganhou profundidade, mas levou mais tempo e cobriu menos gente.'),
          c('c', 'Deixar o tema de fora desta vez', 'A pesquisa foi tranquila, mas o problema real ficou invisível.'),
        ],
      },
      {
        narrative:
          'Fim do dia. Você resume as entrevistas e combina os próximos passos com o gestor da vaga. RH é isso: decisões sobre pessoas, escuta cuidadosa e equilíbrio entre o que a empresa precisa e o bem-estar do time. Combinou com você?',
        choices: [],
      },
    ],
  },
  project_manager: {
    professionName: 'Gerente de Projetos',
    scenes: [
      {
        narrative:
          'Sexta-feira. Reunião de status semanal de um projeto com três times envolvidos. Cada time traz sua própria planilha, e os números não batem.',
        choices: [
          c('a', 'Propor um painel único de status, atualizado por todos', 'Na semana seguinte, todos já falavam a partir dos mesmos números.'),
          c('b', 'Consolidar você mesmo as planilhas depois da reunião', 'Você teve uma visão clara, mas passou a tarde montando planilha.'),
          c('c', 'Focar a reunião só nos riscos, não nos números', 'A reunião ficou mais curta e mais útil.'),
        ],
      },
      {
        narrative:
          'Um dos times avisa que está atrasado, e o atraso pode empurrar a data de entrega de todo o projeto.',
        choices: [
          c('a', 'Comunicar o risco ao cliente já, com um plano de contingência', 'O cliente valorizou o aviso antecipado e aceitou o plano.'),
          c('b', 'Tentar recuperar internamente antes de avisar', 'O time recuperou parte do atraso, mas o aviso chegou tarde demais para o cliente se organizar.'),
          c('c', 'Remanejar pessoas de outro time para ajudar', 'O atraso diminuiu, mas o outro time também ficou apertado.'),
        ],
      },
      {
        narrative:
          'Dois times discordam sobre quem é responsável por uma parte do escopo que não ficou clara no planejamento.',
        choices: [
          c('a', 'Reunir os dois e decidir juntos, com critério claro', 'A decisão saiu em 30 minutos, aceita pelos dois lados.'),
          c('b', 'Decidir você mesmo para não perder tempo', 'Foi rápido, mas um dos times ficou incomodado.'),
          c('c', 'Levar ao patrocinador do projeto', 'O patrocinador decidiu, mas perguntou por que isso chegou até ele.'),
        ],
      },
      {
        narrative:
          'O patrocinador do projeto pede uma mudança de escopo no meio do caminho.',
        choices: [
          c('a', 'Mostrar o impacto em prazo e custo e pedir uma decisão', 'Com o impacto à vista, o patrocinador escolheu adiar a mudança para uma fase 2.'),
          c('b', 'Aceitar e reorganizar o cronograma', 'O patrocinador ficou satisfeito, mas o prazo final andou duas semanas.'),
          c('c', 'Trocar a mudança por outro item de escopo de mesmo tamanho', 'A troca foi aceita, e prazo e orçamento ficaram protegidos.'),
        ],
      },
      {
        narrative:
          'Fim do dia. Você atualiza o cronograma e manda o comunicado ao time com os próximos passos. Gestão de Projetos é isso: organizar pessoas e prazos, antecipar riscos e negociar com quem patrocina. Combinou com você?',
        choices: [],
      },
    ],
  },
};
