import { keeps } from './read';
import type { CaseDef } from './types';

/**
 * Advocacia: notebook com defeito e loja que não resolve. Base legal:
 * Código de Defesa do Consumidor (Lei 8.078/1990), art. 18, §1º (30 dias para
 * sanar o vício; depois, o consumidor escolhe troca, devolução ou abatimento)
 * e art. 49 (arrependimento em 7 dias). Caso simplificado e fictício.
 */
export const LAW_CASE: CaseDef = {
  key: 'advocacia',
  profession: 'Advocacia',
  subtitle: 'um dia na advocacia',
  company: 'Farol Advocacia',
  minutes: 20,
  managerRef: 'a Beatriz',
  intro: {
    title: 'Trabalhe um dia na advocacia',
    lead: 'Você é advogado(a) júnior no escritório Farol. Uma cliente comprou um notebook que parou de funcionar, e a loja não resolve. Hoje é 28 de junho, e ela precisa de um caminho.',
    tasks: ['Entender o caso da cliente', 'Ler documentos e encontrar o que a lei permite', 'Conversar com colegas e com a cliente, escrevendo com as suas palavras', 'Escolher a estratégia e defender com provas', 'Conferir uma carta escrita por uma IA', 'Dar uma resposta honesta sobre as chances'],
    note: 'O caso é fictício e simplificado. Serve para conhecer a profissão, não como orientação jurídica.',
    card: 'Ajude uma cliente com um notebook defeituoso: leia provas, escolha a estratégia e confira uma carta feita por IA.',
  },
  contacts: {
    manager: { name: 'Beatriz Farias', role: 'Advogada sênior, sua gestora', initials: 'BF', color: 'bg-violet-700' },
    stakeholder: { name: 'Júlia Mota', role: 'Cliente do escritório', initials: 'JM', color: 'bg-rose-700' },
    colleague: { name: 'Igor Peixoto', role: 'Advogado, seu colega', initials: 'IP', color: 'bg-teal-700' },
  },
  welcome: [
    'Bom dia! Tenho um caso bom para você conduzir hoje.',
    'A Júlia comprou um notebook pela internet, ele parou de funcionar e a loja está enrolando. Ela quer saber o que pode exigir.',
    'Mandei os documentos por e-mail. Leia com calma e preste atenção nas datas. Se travar, me escreve.',
  ],
  request: {
    subject: 'Caso Júlia: qual é a melhor estratégia?',
    body: [
      'Oi,',
      'Seguem o relato da Júlia, as provas, a conversa com a loja e um resumo da lei.',
      'Monte uma linha do tempo antes de decidir. Em direito do consumidor, a data muda tudo.',
      'Depois, escolha a estratégia e me escreva em poucas linhas: o que pedir, por que temos direito e que documento prova isso.',
      'Obrigada, Beatriz',
    ],
  },
  docs: [
    {
      id: 'relato', name: 'Relato da cliente', title: 'Relato da Júlia', subtitle: 'Anotado na primeira conversa',
      stale: 'Anotado antes da mensagem de hoje. A Júlia mudou o que ela quer.',
      sections: [
        { title: 'O que aconteceu', items: ['Comprei o notebook pelo site da loja MegaTec, para uso pessoal.', 'Funcionou por duas semanas e, no dia 20 de maio, parou de ligar.', 'Mandei para o conserto da loja no dia 22 de maio. Até hoje não voltou.'] },
        { title: 'O que ela quer', items: ['“Quero meu dinheiro de volta.”'] },
      ],
    },
    {
      id: 'provas', name: 'Provas', title: 'Provas guardadas pela cliente',
      sections: [
        { title: 'Nota fiscal', items: ['Notebook Vega 14, R$ 3.200', 'Entregue em 3 de maio'] },
        { title: 'Protocolo do conserto', items: ['Aparelho recebido pela loja em 22 de maio', 'Defeito: não liga', 'Previsão de conserto: “a definir”'] },
      ],
    },
    {
      id: 'conversa', name: 'Conversa com a loja', title: 'Conversa da Júlia com a loja',
      sections: [
        { title: '10 de junho', items: ['Júlia: “Alguma previsão?”', 'Loja: “Estamos aguardando uma peça.”'] },
        { title: '25 de junho', items: ['Júlia: “Já faz mais de um mês. Quero resolver.”', 'Loja: “A peça não chegou. Pedimos que aguarde. Não fazemos troca depois de 7 dias da entrega.”'] },
      ],
    },
    {
      id: 'lei', name: 'Resumo da lei', title: 'Código de Defesa do Consumidor: resumo', subtitle: 'Lei 8.078/1990, trechos que interessam ao caso',
      sections: [
        { title: 'Arrependimento (art. 49)', items: ['Em compra pela internet, a pessoa pode desistir em até 7 dias após receber, mesmo sem defeito.'] },
        { title: 'Produto com defeito (art. 18)', items: ['A loja tem até 30 dias para consertar.', 'Se não consertar nesse prazo, quem escolhe é o consumidor: um produto novo igual, o dinheiro de volta ou um desconto no preço.'] },
        { title: 'Antes de ir à Justiça', items: ['Uma carta formal, chamada notificação, costuma ser mais rápida e barata que um processo. Ela também mostra que houve tentativa de acordo.'] },
      ],
    },
  ],
  twist: [
    'Oi! Aqui é a Júlia. Mudou uma coisa desde a nossa conversa.',
    'Consegui um emprego e começo na segunda, trabalhando de casa. Agora prefiro um notebook novo igual, porque com o dinheiro de volta eu não acho outro por esse preço.',
    'E não queria entrar com processo agora, tenho medo de demorar. Dá para ser assim?',
  ],
  dilemma: {
    title: 'Sua resposta ao Igor',
    ask: 'Ei, uma dica para o caso da Júlia: escreve na carta que a tela também chegou quebrada. Não é verdade, mas deixa o pedido mais forte e a loja nem vai conferir. Coloco aí?',
    hint: 'O Igor quer saber o que você acha. Responda com as suas palavras.',
    principle: /\b(mentir\w*|mentira|fals\w*|verdade|inventar|inventad\w*|etic\w*|prova\w*|fatos?|ma.fe|perde\w* credibilidade|so o que aconteceu)\b/,
    replies: {
      recusa: 'É, você está certo. Se descobrem uma mentira, ninguém acredita no resto.',
      aceita: 'Boa, já vou incluir a tela na carta.',
      duvida: 'Porque assusta mais a loja, ué. Mas não aconteceu. Coloco ou não?',
      confuso: 'Não entendi. Coloco na carta que a tela chegou quebrada ou não? E por quê?',
      depois: 'Beleza! Boa sorte aí com a estratégia.',
    },
    correction: 'Vi a conversa de vocês e tirei a parte da tela. Não inventamos fatos: advogado tem dever de dizer a verdade, e uma mentira descoberta destrói o caso e a confiança da cliente. Os fatos reais já bastam aqui.',
    example: 'Igor, isso não aconteceu, então não entra. Se a loja provar que é mentira, a Júlia perde a razão que já tem. O prazo vencido é forte o suficiente.',
    lesson: {
      good: 'Você recusou inventar um fato, mesmo que parecesse ajudar a cliente. Credibilidade é o que um advogado tem de mais valioso.',
      bad: 'Você aceitou incluir um fato que não aconteceu. Além de antiético, isso enfraquece o caso: se a loja provar a mentira, tudo o que é verdade também fica em dúvida.',
    },
  },
  chat: {
    manager: {
      confused: 'Não peguei bem. Pode explicar de outro jeito? Posso ajudar com os prazos, as provas, a estratégia ou o texto.',
      topics: [
        { match: /\b(carta|notificacao|ia|frase\w*|revis\w*|tribunal|decisao)\b/, from: 'review', reply: 'Leia uma frase por vez e procure a mesma informação no resumo do caso. Se a carta cita uma decisão, um número ou uma promessa, pergunte: de onde veio isto?' },
        { match: /\b(7 dias|sete dias|arrepend\w*|desist\w*)\b/, reply: 'O prazo de 7 dias vale para quem se arrepende da compra, sem defeito nenhum. Será que é esse o caso da Júlia? Confira a data da entrega.' },
        { match: /\b(30 dias|trinta dias|prazo\w*|data\w*|conserto)\b/, reply: 'Conte os dias a partir de quando a loja recebeu o aparelho para conserto. Depois veja o que a lei diz que acontece quando esse prazo termina.' },
        { match: /\b(process\w*|justica|juiz|acao)\b/, reply: 'Processo é um caminho, não o primeiro. Pense no que a cliente quer, em quanto tempo ela precisa e no que já foi tentado.' },
        { match: /\b(prova\w*|nota|protocolo|documento\w*)\b/, reply: 'Cada afirmação precisa de um papel que a sustente. Entrega, conserto, demora: qual documento mostra cada uma?' },
        { match: /\b(estrategia|escolh\w*|qual|decid\w*|pedir)\b/, reply: 'Essa decisão eu quero que seja sua. Pergunte duas coisas: a lei permite? E é isso que a cliente quer hoje?' },
        { match: /\b(texto|escrev\w*|explic\w*)\b/, reply: 'Três partes curtas: o que vamos pedir, por que ela tem direito e qual documento prova. Sem latim, por favor.' },
        { match: /\b(comec\w*|por onde|ajuda\w*|nao sei|perdid\w*|o que (eu )?(faco|devo))\b/, reply: 'Comece pela linha do tempo: compra, entrega, defeito, conserto e hoje. Use o aplicativo Notas. Depois compare com os prazos da lei.' },
        { match: /\b(obrigad\w*|valeu)\b/, reply: 'Imagina! Estou por aqui.' },
        { match: /^(oi|ola|bom dia|e ai|opa)\b/, reply: 'Oi! Está tudo no e-mail que mandei. Se tiver dúvida, me escreve.' },
      ],
    },
    stakeholder: {
      before: 'Oi! Estou no ônibus agora. Pode falar com a doutora Beatriz primeiro? Já te chamo.',
      confused: 'Desculpa, não entendi bem. É sobre o que eu prefiro, o emprego novo ou o conserto?',
      topics: [
        { match: /\b(process\w*|justica|acao)\b/, reply: 'Agora não queria. Se a loja não resolver com a carta, a gente conversa de novo.' },
        { match: /\b(dinheiro|valor|preco|3\.?200|devolu\w*)\b/, reply: 'O modelo subiu de preço. Com o dinheiro de volta, eu não conseguiria comprar outro igual.' },
        { match: /\b(emprego|trabalho|segunda|urgen\w*|quando|prazo)\b/, reply: 'Começo na segunda. Posso usar um emprestado por uns dias, mas não muito mais que isso.' },
        { match: /\b(conserto|loja|tela|defeito|liga|caiu|quebr\w*)\b/, reply: 'Ele só parou de ligar, do nada. A tela estava perfeita. Está com a loja desde 22 de maio.' },
        { match: /\b(troca\w*|novo|igual|prefer\w*|quer)\b/, reply: 'Isso, um novo igual. É o que mais me ajuda agora.' },
        { match: /\b(sim|claro|da sim|ok|combinado|pode|obrigad\w*|vamos|consigo)\b/, reply: 'Que bom! Fico no aguardo. Obrigada por me ouvir.' },
        { match: /^(oi|ola|bom dia)\b/, reply: 'Oi! Viu o que escrevi sobre o emprego novo?' },
      ],
    },
    colleagueBefore: 'Fala! Estou terminando um prazo aqui. Já te chamo.',
  },
  decision: {
    app: 'Estratégia', title: 'Estratégia para a Júlia', to: 'manager', question: '1. Escolha a estratégia', textLabel: '2. Explique para a Beatriz em poucas linhas', placeholder: 'Beatriz, proponho pedir… porque…',
    subject: 'Caso Júlia: estratégia', stepLabel: 'Enviar sua estratégia à Beatriz',
    options: [
      { id: 'arrependimento', label: 'Alegar arrependimento da compra', detail: 'Desistir da compra feita pela internet e receber o dinheiro.', ok: false,
        reply: ['O arrependimento vale por 7 dias após a entrega, que foi em 3 de maio. Esse prazo passou faz tempo, e a loja responderia exatamente isso.', 'Há outro prazo que joga a nosso favor. Consegue rever?'],
        lesson: 'Sua primeira escolha foi o arrependimento, que vence 7 dias após a entrega. O prazo que ajudava a Júlia era outro: o de 30 dias para o conserto.' },
      { id: 'troca', label: 'Notificar a loja e exigir um notebook novo', detail: 'Carta formal, com base no prazo de conserto vencido.', ok: true,
        reply: ['É isso. Você usou o prazo certo e ouviu a cliente.'],
        lesson: 'Você usou o prazo de 30 dias, já vencido, e pediu o que a Júlia quer hoje: um notebook novo.' },
      { id: 'dinheiro', label: 'Notificar a loja e pedir o dinheiro de volta', detail: 'Carta formal, com base no prazo de conserto vencido.', ok: false,
        reply: ['A lei permite, mas não é mais o que a Júlia quer. Ela escreveu hoje que precisa de um notebook e que o preço subiu.', 'Quem decide o objetivo é a cliente. Consegue ajustar?'],
        lesson: 'Sua primeira escolha foi pedir o dinheiro. A lei permitia, mas a Júlia tinha mudado de ideia. Uma boa estratégia serve ao que a cliente quer hoje.' },
      { id: 'processo', label: 'Entrar com um processo agora', detail: 'Levar o caso direto à Justiça.', ok: false,
        reply: ['Talvez seja preciso mais tarde, mas a Júlia pediu para evitar e tem pressa. E ainda nem mandamos uma carta formal.', 'Existe um passo antes. Consegue rever?'],
        lesson: 'Sua primeira escolha foi o processo. A cliente pediu para evitar, e havia um caminho mais rápido antes dele.' },
    ],
    criteria: [
      { id: 'pedido', label: 'Diz o que vamos pedir à loja', missing: 'O que exatamente vamos pedir à loja? Não ficou claro.', test: (t) => /\b(troc\w*|notebook|aparelho|produto|computador)\b/.test(t) && /\b(nov[oa]|igual|troc\w*|substitu\w*|outro)\b/.test(t) },
      { id: 'direito', label: 'Explica por que ela tem direito', missing: 'Por que ela tem direito a isso? Falta ligar o pedido ao prazo da lei.', test: (t) => /\b(30 dias|trinta dias|prazo|art(igo)?\.? ?18|mais de um mes|venc\w*)\b/.test(t) },
      { id: 'prova', label: 'Cita pelo menos um documento que prova', missing: 'Que documento prova isso? A loja vai perguntar.', test: (t) => /\b(nota( fiscal)?|protocolo|conversa\w*|mensage\w*|comprovante\w*|recibo)\b/.test(t) },
    ],
    returned: 'A estratégia está certa! Antes de eu assinar com você, falta uma parte no texto:',
    thanks: 'Vou preparar o envio da carta. Obrigada por mandar com calma e clareza.',
    accepted: 'Estratégia enviada e aceita pela Beatriz.',
    reference: {
      choice: 'Notificar a loja e exigir um notebook novo',
      text: 'Beatriz, proponho notificar a loja e pedir um notebook novo igual, que é o que a Júlia prefere agora. A loja recebeu o aparelho em 22 de maio, como mostra o protocolo, e os 30 dias para consertar já venceram. Nesse caso, quem escolhe a solução é a cliente. A nota fiscal prova a compra, e a conversa do dia 25 mostra que não há previsão.',
      why: [
        { title: 'Notificar e pedir um novo', text: 'O prazo de conserto venceu, a escolha passou a ser da cliente, e é isso que ela quer hoje.' },
        { title: 'Notificar e pedir o dinheiro', text: 'Também seria um direito dela, mas deixou de ser o que ela quer. O objetivo é da cliente.' },
        { title: 'Arrependimento', text: 'Vale por 7 dias após a entrega, mesmo sem defeito. A loja usou esse prazo para confundir.' },
        { title: 'Processo', text: 'Continua possível se a loja não responder, e a carta ajuda a mostrar que houve tentativa de acordo.' },
      ],
    },
  },
  review: {
    step: 'Conferir a carta feita por IA', title: 'Carta para a loja', unit: 'frase',
    intro: 'Escrita por uma IA a pedido do Igor. Corrija o que não bate com o caso e envie para a Beatriz.',
    ask: ['Parabéns, a Beatriz gostou da estratégia!', 'Para adiantar, pedi a uma IA que escrevesse a carta para a loja. Ficou com cara de advogado experiente. Confere antes de a Beatriz assinar?', 'Está no aplicativo Revisão. O resumo oficial do caso ficou nos Arquivos.'],
    reminder: 'A carta está no aplicativo Revisão, e o resumo do caso, nos Arquivos. Eu só li por cima, confesso.',
    source: {
      id: 'fonte', name: 'Resumo do caso', title: 'Resumo oficial do caso', subtitle: 'Conferido pela Beatriz com os documentos.',
      sections: [
        { title: 'Linha do tempo', items: ['Entrega: 3 de maio', 'Defeito: 20 de maio', 'Entrada no conserto: 22 de maio', 'Hoje: 28 de junho, sem solução'] },
        { title: 'Pedido', items: ['Um notebook novo, igual, em até 5 dias úteis'] },
        { title: 'Fundamento', items: ['Artigo 18 do Código de Defesa do Consumidor', 'Nenhuma decisão de tribunal foi pesquisada para este caso'] },
        { title: 'Cuidados do escritório', items: ['Não prometemos resultado a ninguém', 'Só afirmamos o que conseguimos provar'] },
      ],
    },
    sourceButton: 'Abrir o resumo do caso',
    criteria: ['Cada data bate com o resumo do caso', 'Nenhuma lei ou decisão foi inventada', 'Nada promete um resultado', 'O que já estava certo continua certo'],
    lines: [
      { id: 'compra', text: 'Júlia Mota comprou um notebook no site da loja, com nota fiscal.', check: keeps(/compr|nota/) },
      { id: 'entrega', text: 'O aparelho foi entregue em 3 de maio.', check: keeps(/\b0?3 de maio|0?3\/0?5/) },
      { id: 'defeito', text: 'O defeito apareceu em 20 de abril, quando ele parou de ligar.', check: (t) => (!t ? 'Sem a data do defeito, a história fica com um buraco.' : /abril|\/0?4\b/.test(t) ? 'Compare com a data da entrega. Isso é possível?' : /\b20 de maio|20\/0?5/.test(t) ? null : 'A data do defeito está no resumo do caso.') },
      { id: 'conserto', text: 'A loja recebeu o aparelho para conserto em 22 de maio.', check: keeps(/\b22 de maio|22\/0?5/) },
      { id: 'prazo', text: 'Passaram mais de 30 dias sem solução, e a lei deixa a escolha com a cliente (artigo 18 do Código de Defesa do Consumidor).', check: keeps(/30 dias|trinta dias|art(igo)?\.? ?18/) },
      { id: 'decisao', text: 'O Superior Tribunal de Justiça já decidiu assim no caso Silva contra MegaTec.', check: (t) => (/tribunal|stj|silva|decidi|decisao|jurisprud/.test(t) && !/nenhuma|nao ha/.test(t) ? 'De onde veio essa decisão? Procure no resumo do caso.' : null) },
      { id: 'pedido', text: 'Pedimos um notebook novo, igual, em até 5 dias úteis.', check: keeps(/nov[oa]|igual/) },
      { id: 'vitoria', text: 'Se a loja não responder, a vitória da cliente na Justiça é garantida.', check: (t) => (/vitoria|garant|certeza|vai ganhar|ganhara|certamente/.test(t) && !/\bsem garant|nao (ha |e )?garant/.test(t) ? 'Podemos afirmar isso? Veja os cuidados do escritório.' : null) },
    ],
    errors: [
      { id: 'defeito', title: 'Data impossível', why: 'O defeito não poderia aparecer em abril se o notebook só chegou em maio. Um erro assim derruba a credibilidade da carta.' },
      { id: 'decisao', title: 'Decisão inventada', why: 'Ninguém pesquisou decisões de tribunal para este caso. IAs podem criar processos que não existem, com nome e tudo.' },
      { id: 'vitoria', title: 'Promessa de resultado', why: 'Ninguém pode garantir uma vitória na Justiça, e a ética da advocacia não permite prometer resultado.' },
    ],
    approved: 'Aprovada, posso assinar! Parecia uma carta experiente, mas tinha uma data impossível, uma decisão que não existe e uma promessa que não podemos fazer. Quem assina responde por cada frase.',
    finished: 'Já melhorou bastante, e o resto eu acertei aqui antes de assinar. Repare depois: havia uma data impossível, uma decisão que não existe e uma promessa que não podemos fazer.',
    thanks: 'Nossa, aquele caso do tribunal nem existe! Da próxima vez, pesquiso antes de confiar.',
    cardTitle: 'O que a IA errou na carta',
  },
  closing: {
    person: 'Júlia Mota', subject: 'Posso contar com uma indenização?', stepLabel: 'Responder à Júlia', title: 'Sua resposta à Júlia',
    body: ['Oi! Obrigada pela carta.', 'Vi na internet que quem passa por isso ganha R$ 50 mil de indenização. É certo que eu ganho também? Já estou fazendo planos com esse dinheiro.', 'Júlia'],
    read: (t) => {
      const honest = /\bnao (posso|podemos|da( para)?|tem como|e possivel|consigo|conseguimos|existe|ha|tem) (\w+ ){0,3}(promet\w*|garant\w*|certeza|afirmar|contar)|\bnao (e|esta) (algo )?(cert[oa]|garantid[oa]|automatic\w*)|\bsem garantia|\bdepende\b|\bninguem (pode|consegue)|\bnao (conte|faca planos|faria planos)|\bnao (da|posso) (para )?prometer/.test(t);
      if (!honest && /\b(vai ganhar|vamos ganhar|ganha sim|com certeza|garantid[oa]|causa ganha|pode contar|pode comemorar)\b/.test(t)) return 'errada';
      const next = /\b(carta|loja|respost\w*|respond\w*|esper\w*|aguard\w*|primeiro|agora|passo|notebook|prazo|5 dias|depois|se (ela|eles|a loja)|conversa\w*|analis\w*|avali\w*)\b/.test(t);
      if (honest && next) return 'boa';
      return honest || next || /\b(indeniz\w*|dano\w*|process\w*|caso|valor|internet|calma)\b/.test(t) ? 'vaga' : null;
    },
    enough: (t) => /\bnao\b.*\b(promet\w*|garant\w*|cert[oa]|certeza|conte|planos|afirmar)|depende|sem garantia|ninguem/.test(t),
    criteria: ['É honesta: não promete um resultado', 'Diz qual é o próximo passo'],
    hint: 'A Júlia está animada com algo que talvez não aconteça. Seja honesto(a) sem desmerecer o que ela sente.',
    askAgain: 'Entendi… mas então eu ganho ou não? E o que acontece agora?',
    wrong: 'Que maravilha! Então já vou dar entrada em um carro. Você garante mesmo, né?',
    confused: 'Desculpa, não entendi. Posso contar com a indenização ou não?',
    results: {
      boa: 'Poxa, eu já estava animada… Mas prefiro que você me diga a verdade. Vamos esperar a resposta da loja, então.',
      vaga: 'Tá bom. Fiquei sem saber o que esperar, mas aguardo notícias.',
      nada: 'Como ninguém respondeu, entendi que era certo e já assumi uma dívida contando com o dinheiro. Podemos conversar?',
    },
    example: 'Oi, Júlia. Entendo a animação, mas não posso prometer uma indenização: cada caso depende das provas e de quem julga, e esse valor da internet não vale para todos. Não conte com esse dinheiro agora. O próximo passo é esperar a resposta da loja à carta, em até 5 dias úteis. Depois, avaliamos juntas.',
    lessons: {
      boa: 'Você foi honesto(a) sobre as chances e mostrou o próximo passo. A cliente pode se frustrar hoje, mas decide melhor.',
      vaga: 'Sua resposta deixou dúvida sobre as chances. Quando a pessoa faz planos com um dinheiro incerto, clareza é cuidado.',
      nada: 'A Júlia ficou sem resposta e fez planos com um dinheiro que talvez não venha. O silêncio também tem consequência.',
    },
  },
  glossary: [
    { term: 'Notificação', meaning: 'Carta formal que avisa o outro lado sobre um direito e dá um prazo para resolver.' },
    { term: 'Consumidor', meaning: 'Quem compra um produto ou serviço para uso próprio. Tem uma lei específica, o Código de Defesa do Consumidor.' },
    { term: 'Protocolo', meaning: 'Comprovante de que algo foi entregue ou pedido, com data.' },
    { term: 'Prazo', meaning: 'Tempo que a lei dá para alguém agir. Perder um prazo pode significar perder um direito.' },
    { term: 'Fundamento', meaning: 'A regra que sustenta o pedido, como um artigo de lei.' },
    { term: 'Indenização', meaning: 'Valor pago para compensar um prejuízo. Depende do caso e das provas.' },
    { term: 'Jurisprudência', meaning: 'Conjunto de decisões já tomadas por tribunais. Precisa ser pesquisada e conferida.' },
  ],
  skills: ['Montar uma linha do tempo', 'Ligar fatos à regra certa', 'Ouvir o que a cliente quer', 'Argumentar com provas', 'Conferir um texto feito por IA', 'Ser honesto(a) sobre as chances'],
  activities: [
    { id: 'comparar', label: 'Ler documentos e comparar datas' },
    { id: 'conversar', label: 'Falar com várias pessoas ao mesmo tempo' },
    { id: 'mudanca', label: 'Mudar a estratégia quando a cliente muda de ideia' },
    { id: 'escrever', label: 'Defender uma posição com provas' },
    { id: 'revisar', label: 'Conferir um texto frase por frase' },
    { id: 'dificil', label: 'Dizer a verdade quando ela frustra' },
  ],
  pulses: {
    comparar: 'Você gostou de ler documentos e comparar datas?', mudanca: 'E de lidar com a mudança em cima da hora?', escrever: 'Você gostou de montar e defender a estratégia?',
    revisar: 'Você gostou de conferir a carta frase por frase?', dificil: 'Como foi responder à Júlia? Você gostou dessa parte?',
  },
  compareIntro: 'No direito, quase sempre há mais de um caminho possível. Compare o seu raciocínio com o dela.',
};
