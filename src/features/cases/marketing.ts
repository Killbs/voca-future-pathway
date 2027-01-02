import { keeps } from './read';
import type { CaseDef } from './types';

/**
 * Marketing: lançamento de um kit de horta com verba curta. Base legal:
 * Código de Defesa do Consumidor (Lei 8.078/1990), art. 37 (publicidade
 * enganosa). Empresa, números e pessoas são fictícios.
 */
export const MARKETING_CASE: CaseDef = {
  key: 'marketing',
  profession: 'Marketing',
  subtitle: 'um dia em marketing',
  company: 'Broto',
  minutes: 20,
  managerRef: 'a Camila',
  intro: {
    title: 'Trabalhe um dia em marketing',
    lead: 'Você é analista júnior na Broto, que vende kits para plantar em casa. Um produto novo sai hoje, a verba é curta, e você decide onde investir.',
    tasks: ['Entender o objetivo da campanha', 'Ler a pesquisa e os resultados anteriores', 'Conversar com colegas, escrevendo com as suas palavras', 'Escolher onde investir e defender com números', 'Conferir um post escrito por uma IA', 'Dizer não a uma proposta de parceria'],
    card: 'Lance um produto com verba curta: leia resultados, escolha onde investir e confira um post feito por IA.',
  },
  contacts: {
    manager: { name: 'Camila Rocha', role: 'Gerente de Marketing, sua gestora', initials: 'CR', color: 'bg-violet-700' },
    stakeholder: { name: 'Otávio Lima', role: 'Coordenador de Estoque e Entregas', initials: 'OL', color: 'bg-rose-700' },
    colleague: { name: 'Nina Freitas', role: 'Analista de Redes Sociais, sua colega', initials: 'NF', color: 'bg-teal-700' },
  },
  welcome: [
    'Bom dia! Hoje é dia de lançamento.',
    'O Kit Horta de Janela entra no site ao meio-dia, e temos R$ 2.000 para divulgar. Parece pouco, e é. Por isso, quero investir em um canal só e bem escolhido.',
    'Mandei a pesquisa e os resultados das campanhas anteriores por e-mail. Se travar, me escreve.',
  ],
  request: {
    subject: 'Lançamento do Kit Horta: onde investir?',
    body: [
      'Oi,',
      'Seguem o pedido da campanha, a pesquisa com o público e os resultados do ano passado.',
      'Cuidado com número grande: alcance é quanta gente viu, não quanta gente comprou.',
      'Escolha um canal para os R$ 2.000 e me escreva em poucas linhas qual é, que número sustenta a escolha e para quem vamos falar.',
      'Obrigada, Camila',
    ],
  },
  docs: [
    {
      id: 'pedido-campanha', name: 'Pedido da campanha', title: 'Pedido da campanha (briefing)', stale: 'Escrito antes da mensagem do Otávio. O estoque e a região de entrega mudaram.',
      sections: [
        { title: 'Objetivo', items: ['Vender os primeiros 100 kits nesta semana'] },
        { title: 'Verba', items: ['R$ 2.000, em um canal só'] },
        { title: 'Entrega', items: ['Brasil inteiro'] },
      ],
    },
    {
      id: 'pesquisa', name: 'Pesquisa com o público', title: 'Pesquisa com o público', subtitle: '120 pessoas interessadas em plantas',
      sections: [
        { title: 'Quem são', items: ['7 em cada 10 moram em apartamento', 'A maioria tem entre 25 e 40 anos'] },
        { title: 'O que impede', items: ['“Não tenho espaço.”', '“Já matei todas as plantas que tive.”'] },
        { title: 'O que convence', items: ['Ver alguém comum montando e cuidando da horta'] },
      ],
    },
    {
      id: 'resultados', name: 'Resultados anteriores', title: 'Resultados do ano passado', subtitle: 'Para cada R$ 1.000 investidos',
      sections: [
        { title: 'Mensagem para quem já é cliente', items: ['Alcance: 2 mil pessoas', 'Vendas: 55', '8 em cada 10 clientes moram fora de São Paulo'] },
        { title: 'Vídeo curto mostrando o produto em uso', items: ['Alcance: 30 mil pessoas', 'Vendas: 40', 'Dá para escolher a cidade onde aparece'] },
        { title: 'Vídeo com influenciador famoso', items: ['Alcance: 80 mil pessoas', 'Vendas: 12', 'Aparece para o Brasil inteiro'] },
        { title: 'Cartaz no metrô', items: ['Alcance: estimado em 100 mil pessoas', 'Vendas: não foi possível medir'] },
      ],
    },
  ],
  twist: [
    'Oi! Preciso avisar antes de vocês publicarem.',
    'O caminhão quebrou e só chegaram 80 kits. E, nesta semana, a transportadora só entrega na Grande São Paulo.',
    'Se vender para outro lugar, vou ter que cancelar o pedido e devolver o dinheiro. Dá para ajustar a campanha?',
  ],
  dilemma: {
    title: 'Sua resposta à Nina',
    ask: 'Ei, tive uma ideia para o lançamento não parecer vazio: crio uns dez perfis falsos e comento que já comprei e amei. Todo mundo faz. Posso começar?',
    hint: 'A Nina quer saber o que você acha. Responda com as suas palavras.',
    principle: /\b(fals\w*|mentir\w*|mentira|engan\w*|fake|confianca|verdade\w*|etic\w*|lei|cliente\w* (de verdade|reais)|comentarios? (de verdade|reais)|pedir (para|pra)|perguntar? (a|para|pra) camila)\b/,
    replies: {
      recusa: 'É, se descobrem, a marca queima no primeiro dia. Vou convidar quem testou o kit para contar como foi.',
      aceita: 'Oba, já estou criando os perfis.',
      duvida: 'Porque post sem comentário parece ruim, ué. Mas os perfis seriam falsos. Faço ou não?',
      confuso: 'Não entendi. Crio os perfis falsos para comentar ou não? E por quê?',
      depois: 'Beleza! Boa sorte aí com a campanha.',
    },
    correction: 'Vi a conversa de vocês e pedi para a Nina apagar os perfis. Elogio falso engana quem compra, e publicidade enganosa é proibida pelo Código de Defesa do Consumidor. Se queremos depoimentos, pedimos a quem testou de verdade.',
    example: 'Nina, perfil falso não: a gente estaria enganando quem quer comprar, e a confiança não volta. Que tal convidar as pessoas que testaram o kit para contar como foi?',
    lesson: {
      good: 'Você recusou os comentários falsos. Marca nova vive de confiança, e depoimento só vale se for real.',
      bad: 'Você aceitou comentários de perfis falsos. Isso engana quem compra, é proibido e costuma ser descoberto. Depoimento só vale se for real.',
    },
  },
  chat: {
    manager: {
      confused: 'Não peguei bem. Pode explicar de outro jeito? Posso ajudar com os números, o público, a escolha do canal ou o texto.',
      topics: [
        { match: /\b(post|ia|legenda|frase\w*|revis\w*|desconto|garant\w*)\b/, from: 'review', reply: 'Leia uma frase por vez e procure a mesma informação na ficha do produto. Se promete algo, pergunte: a gente consegue provar?' },
        { match: /\b(alcance|visualiz\w*|famos\w*|influenci\w*|100 mil|80 mil)\b/, reply: 'Alcance impressiona, mas nossa meta é vender. Veja, no mesmo documento, quantas vendas cada canal trouxe.' },
        { match: /\b(vend\w*|numero\w*|resultado\w*|conta\w*|calcul\w*)\b/, reply: 'Os números são para cada R$ 1.000. Nossa verba é de R$ 2.000. Faça a conta e compare com a quantidade de kits que temos.' },
        { match: /\b(client\w*|lista|mensagem)\b/, reply: 'Quem já é cliente compra mais, é verdade. Mas repare onde essas pessoas moram.' },
        { match: /\b(publico|pesquisa|quem|apartamento|sao paulo|regiao|cidade)\b/, reply: 'Cruze duas coisas: quem se interessa pelo produto e para onde conseguimos entregar. Nosso público está onde os dois se encontram.' },
        { match: /\b(escolh\w*|qual|canal|decid\w*|investir)\b/, reply: 'Essa decisão eu quero que seja sua. Qual canal vende o que temos para quem consegue receber?' },
        { match: /\b(texto|escrev\w*|explic\w*)\b/, reply: 'Três partes curtas: qual canal, que número sustenta e para quem vamos falar. Número sem explicação não convence.' },
        { match: /\b(comec\w*|por onde|ajuda\w*|nao sei|perdid\w*|o que (eu )?(faco|devo))\b/, reply: 'Comece pelo objetivo: vender quantos kits, com quanto dinheiro e para quem. Depois abra os resultados e veja qual canal chega mais perto.' },
        { match: /\b(prazo|que horas|ate quando|tempo)\b/, reply: 'O produto entra no site ao meio-dia. Preciso da sua escolha antes disso.' },
        { match: /\b(obrigad\w*|valeu)\b/, reply: 'Imagina! Estou por aqui.' },
        { match: /^(oi|ola|bom dia|e ai|opa)\b/, reply: 'Oi! Está tudo no e-mail que mandei. Se tiver dúvida, me escreve.' },
      ],
    },
    stakeholder: {
      before: 'Oi! Estou descarregando um caminhão agora. A Camila tem os detalhes da campanha, fala com ela?',
      confused: 'Desculpa, está barulhento aqui e não entendi. É sobre a quantidade, a região ou o prazo de entrega?',
      topics: [
        { match: /\b(quant\w*|80|estoque|kits|mais)\b/, reply: 'São 80 kits nesta semana. Mais 300 chegam na semana que vem.' },
        { match: /\b(regiao|sao paulo|onde|cidade|brasil|interior|entreg\w*)\b/, reply: 'Só Grande São Paulo nesta semana: a capital e as cidades em volta. Entrega em até 3 dias úteis.' },
        { match: /\b(quando|prazo|semana|normal)\b/, reply: 'Na semana que vem volta ao normal, com entrega para o Brasil inteiro.' },
        { match: /\b(sim|claro|ok|beleza|combinado|ajust\w*|consigo|da sim|obrigad\w*|valeu|deixa)\b/, reply: 'Ótimo, me salva de cancelar pedido. Obrigado!' },
        { match: /^(oi|ola|bom dia)\b/, reply: 'Oi! Viu minha mensagem sobre os kits?' },
      ],
    },
    colleagueBefore: 'Oi! Estou editando umas fotos. Já te chamo.',
  },
  decision: {
    app: 'Campanha', title: 'Onde investir os R$ 2.000', to: 'manager', question: '1. Escolha o canal', textLabel: '2. Explique para a Camila em poucas linhas', placeholder: 'Camila, sugiro investir em… porque…',
    subject: 'Kit Horta: onde investir', stepLabel: 'Enviar sua escolha à Camila',
    options: [
      { id: 'clientes', label: 'Mensagem para quem já é cliente', detail: '55 vendas a cada R$ 1.000 no ano passado.', ok: false,
        reply: ['É o canal que mais vende, mas 8 em cada 10 clientes moram fora de São Paulo. Com a mudança do Otávio, venderíamos para quem não pode receber.', 'Consegue rever e me mandar outra escolha?'],
        lesson: 'Sua primeira escolha foi a mensagem para clientes, que era a melhor até a entrega ficar restrita a São Paulo. Quando a situação muda, o melhor número pode deixar de servir.' },
      { id: 'famoso', label: 'Vídeo com influenciador famoso', detail: 'Alcance de 80 mil pessoas a cada R$ 1.000.', ok: false,
        reply: ['Muita gente veria, mas poucas comprariam: foram 12 vendas a cada R$ 1.000. E o vídeo apareceria para o Brasil inteiro.', 'Olhe de novo a coluna de vendas. Consegue rever?'],
        lesson: 'Sua primeira escolha foi o influenciador, que tem alcance grande e poucas vendas. O objetivo era vender, não aparecer.' },
      { id: 'video', label: 'Vídeo curto mostrando o kit em uso', detail: '40 vendas a cada R$ 1.000, com escolha da cidade.', ok: true,
        reply: ['Gostei! A conta fecha com os 80 kits, e só aparece para quem consegue receber.'],
        lesson: 'Você cruzou vendas, estoque e região de entrega. R$ 2.000 no vídeo dão cerca de 80 vendas, exatamente o que havia.' },
      { id: 'cartaz', label: 'Cartaz no metrô', detail: 'Alcance estimado de 100 mil pessoas em São Paulo.', ok: false,
        reply: ['Acerta a cidade, mas da última vez não conseguimos saber se vendeu. Com verba curta, preciso de algo que dê para medir.', 'Consegue rever e me mandar outra escolha?'],
        lesson: 'Sua primeira escolha foi o cartaz, que não permite saber se vendeu. Com pouca verba, medir é o que mostra se valeu a pena.' },
    ],
    criteria: [
      { id: 'canal', label: 'Diz qual canal você escolheu', missing: 'Em qual canal vamos investir? Não achei no texto.', test: (t) => /\b(video\w*)\b/.test(t) },
      { id: 'numero', label: 'Usa um número para sustentar a escolha', missing: 'Que número sustenta isso? A diretoria vai perguntar quanto esperamos vender.', test: (t) => /\d|\b(quarenta|oitenta)\b/.test(t) && /\b(vend\w*|kits?|compr\w*)\b/.test(t) },
      { id: 'publico', label: 'Diz para quem ou para onde é a campanha', missing: 'Para quem vamos mostrar? Lembre o que o Otávio avisou.', test: (t) => /\b(sao paulo|sp|apartamento\w*|cidade|regiao|publico|25 a 40)\b/.test(t) },
    ],
    returned: 'Boa escolha de canal! Antes de eu aprovar a verba, falta uma parte no texto:',
    thanks: 'Verba aprovada. Obrigada por mandar antes do meio-dia!',
    accepted: 'Escolha enviada e aprovada pela Camila.',
    reference: {
      choice: 'Vídeo curto mostrando o kit em uso',
      text: 'Camila, sugiro investir os R$ 2.000 no vídeo curto. No ano passado, ele trouxe 40 vendas a cada R$ 1.000, então a expectativa é de cerca de 80, o que temos em estoque. Dá para mostrar só na Grande São Paulo, onde conseguimos entregar. Como a pesquisa aponta medo de matar a planta, o vídeo mostra uma pessoa comum montando o kit no apartamento.',
      why: [
        { title: 'Vídeo curto', text: 'Vende bem, permite escolher a cidade e responde ao medo que apareceu na pesquisa.' },
        { title: 'Mensagem para clientes', text: 'É o canal que mais vende. Com entrega só em São Paulo, perdeu a vez, mas é ótimo para a semana que vem.' },
        { title: 'Influenciador famoso', text: 'Muito alcance e poucas vendas. Serve para tornar a marca conhecida, que não era o objetivo.' },
        { title: 'Cartaz no metrô', text: 'Acerta a cidade, mas não dá para medir o resultado.' },
      ],
    },
  },
  review: {
    step: 'Conferir o post feito por IA', title: 'Post de lançamento', unit: 'frase',
    intro: 'Escrito por uma IA a pedido da Nina. Corrija o que não bate com a ficha do produto e envie para a Camila.',
    ask: ['A Camila adorou sua escolha!', 'Para ganhar tempo, pedi a uma IA que escrevesse o post de lançamento. Achei superconvincente. Dá uma olhada antes de eu publicar?', 'Está no aplicativo Revisão. A ficha do produto ficou nos Arquivos. Quando terminar, manda para a Camila aprovar.'],
    reminder: 'O post está no aplicativo Revisão, e a ficha do produto, nos Arquivos. Eu só li por cima, confesso.',
    source: {
      id: 'fonte', name: 'Ficha do produto', title: 'Ficha do produto: Kit Horta de Janela', subtitle: 'Aprovada pela Camila e pelo Otávio.',
      sections: [
        { title: 'O que vem', items: ['3 vasos, terra e sementes de manjericão, salsinha e cebolinha'] },
        { title: 'Uso', items: ['Cabe em janelas a partir de 50 cm', 'Precisa de 4 horas de sol por dia', 'Primeira colheita: entre 30 e 45 dias, conforme o sol e a rega'] },
        { title: 'Preço', items: ['R$ 89. É o preço de lançamento e o primeiro preço do produto.'] },
        { title: 'Entrega', items: ['Grande São Paulo, em até 3 dias úteis'] },
        { title: 'O que não temos', items: ['Estudos, selos ou aprovação de profissionais'] },
      ],
    },
    sourceButton: 'Abrir a ficha do produto',
    criteria: ['Cada informação bate com a ficha do produto', 'Nada promete o que não podemos cumprir', 'O preço é mostrado de forma honesta', 'O que já estava certo continua certo'],
    lines: [
      { id: 'abertura', text: 'Tempero fresco sem sair do apartamento: chegou o Kit Horta de Janela!', check: keeps(/kit|horta/) },
      { id: 'itens', text: 'Vem com 3 vasos, terra e sementes de manjericão, salsinha e cebolinha.', check: keeps(/vaso|semente/) },
      { id: 'colheita', text: 'Colheita garantida em 7 dias!', check: (t) => (!t ? null : /\b7\b|sete|uma semana|garantid/.test(t) && !/nao (e )?garant/.test(t) ? 'Compare com o tempo da ficha. E dá para garantir?' : /colhe|colhi|primeir/.test(t) && !/30|45|trinta|quarenta/.test(t) ? 'Qual é o tempo que está na ficha?' : null) },
      { id: 'sol', text: 'Cabe em janelas a partir de 50 cm e precisa de 4 horas de sol por dia.', check: keeps(/50|sol/) },
      { id: 'preco', text: 'De R$ 149 por apenas R$ 89, só hoje!', check: (t) => (!t ? 'O preço precisa aparecer no post.' : /149|so hoje|somente hoje|apenas hoje|desconto|% off/.test(t) ? 'Esse preço anterior existiu? Veja a ficha.' : /\b89\b/.test(t) ? null : 'O preço precisa aparecer no post.') },
      { id: 'entrega', text: 'Entregamos na Grande São Paulo em até 3 dias úteis.', check: keeps(/sao paulo|\bsp\b/) },
      { id: 'selo', text: 'Aprovado por nutricionistas.', check: (t) => (/nutricion|aprovad|especialist|medic|comprovad|selo|recomendad|cientific/.test(t) ? 'Quem aprovou? Procure na ficha.' : null) },
    ],
    errors: [
      { id: 'colheita', title: 'Promessa impossível', why: 'A ficha fala em 30 a 45 dias, conforme o sol e a rega. Prometer 7 dias faria a pessoa achar que errou e matou a planta.' },
      { id: 'preco', title: 'Desconto falso', why: 'O kit nunca custou R$ 149. Inventar um preço antigo para parecer promoção é publicidade enganosa (Código de Defesa do Consumidor).' },
      { id: 'selo', title: 'Aprovação inventada', why: 'Nenhum nutricionista avaliou o kit. A IA criou uma autoridade para convencer.' },
    ],
    approved: 'Aprovado, pode publicar! O post vendia bem, mas tinha uma promessa impossível, um desconto falso e uma aprovação inventada. Marketing bom é o que continua verdadeiro depois que a caixa chega.',
    finished: 'Já melhorou bastante, e o resto eu acertei aqui para não atrasar. Repare depois: havia uma promessa impossível, um desconto falso e uma aprovação inventada.',
    thanks: 'Publicado! Imagina a fila de reclamação no oitavo dia. Da próxima vez, confiro com a ficha.',
    cardTitle: 'O que a IA errou no post',
  },
  closing: {
    person: 'Rafa Mello', subject: 'Nossa parceria', stepLabel: 'Responder ao Rafa', title: 'Sua resposta ao Rafa',
    body: ['Oi! Sou criador de conteúdo e mandei a proposta do vídeo para o Kit Horta na semana passada.', 'Já até pensei no roteiro! Fechamos os R$ 2.000?', 'Abraço, Rafa'],
    read: (t) => {
      const refusal = /\b(infelizmente|nao (vamos|vai|foi|sera|deu|da|conseguimos|conseguiremos|podemos|poderemos|iremos|fechamos|fecharemos|temos)|desta vez|dessa vez|outro (formato|canal|caminho)|fica para|optamos|escolhemos|decidimos)\b/.test(t);
      if (!refusal && /\b(fechad\w*|fechamos|vamos fechar|aprovad\w*|pode (gravar|comecar)|combinado)\b/.test(t)) return 'errada';
      const reason = /\b(verba|orcamento|vend\w*|resultado\w*|sao paulo|estoque|kits|entreg\w*|regiao|video curto|outro canal|outro formato|objetivo|numeros?)\b/.test(t);
      if (refusal && reason) return 'boa';
      return refusal ? 'vaga' : null;
    },
    enough: (t) => /\b(verba|orcamento|vend\w*|resultado\w*|sao paulo|estoque|kits|entreg\w*|regiao|video curto|canal|formato|objetivo|numeros?)\b/.test(t),
    criteria: ['Diz com clareza que não vamos fechar agora', 'Explica o motivo real, em uma frase'],
    hint: 'A verba foi para outro canal. Conte isso ao Rafa do jeito que você gostaria de ouvir.',
    askAgain: 'Poxa, tudo bem. Posso saber o motivo? Ajuda a melhorar minhas próximas propostas.',
    wrong: 'Que demais! Mas a Camila me disse que a verba já foi usada em outro canal. Qual das duas informações está certa?',
    confused: 'Não entendi. Fechamos ou não?',
    results: {
      boa: 'Entendi, faz sentido. Obrigado por explicar! Se abrirem entrega para o Brasil, me chama.',
      vaga: 'Ok, obrigado pelo retorno.',
      nada: 'Oi? Recusei outro trabalho esperando vocês. Da próxima vez, só me avisem.',
    },
    example: 'Oi, Rafa! Gostei da energia da proposta, mas não vamos fechar agora. Nesta semana só entregamos na Grande São Paulo, e seu público é do Brasil inteiro, então a verba foi para outro formato. Posso te chamar quando a entrega for nacional?',
    lessons: {
      boa: 'Você disse não com clareza e explicou o motivo. Assim, a porta fica aberta para a próxima.',
      vaga: 'Responder já é bom, mas o Rafa ficou sem saber o motivo. Uma frase sobre a região de entrega resolveria.',
      nada: 'O Rafa ficou sem resposta e perdeu outro trabalho esperando. O silêncio também comunica algo sobre a marca.',
    },
  },
  glossary: [
    { term: 'Briefing', meaning: 'Resumo do que a campanha precisa: objetivo, público, verba e prazo.' },
    { term: 'Alcance', meaning: 'Quantas pessoas viram. Não diz quantas se interessaram ou compraram.' },
    { term: 'Canal', meaning: 'O meio usado para falar com as pessoas: vídeo, mensagem, cartaz e outros.' },
    { term: 'Público', meaning: 'As pessoas com quem a campanha quer falar.' },
    { term: 'Verba', meaning: 'Dinheiro disponível para a campanha.' },
    { term: 'Publicidade enganosa', meaning: 'Propaganda com informação falsa ou que leva ao erro. É proibida por lei.' },
    { term: 'Influenciador', meaning: 'Pessoa com muitos seguidores que divulga produtos para eles.' },
  ],
  skills: ['Ler números com desconfiança', 'Cruzar público, estoque e verba', 'Defender uma escolha com dados', 'Conferir um texto feito por IA', 'Recusar atalhos desonestos', 'Dizer não e manter a relação'],
  activities: [
    { id: 'comparar', label: 'Comparar números e pesquisas' },
    { id: 'conversar', label: 'Falar com várias pessoas ao mesmo tempo' },
    { id: 'mudanca', label: 'Refazer o plano quando algo muda' },
    { id: 'escrever', label: 'Defender uma ideia com dados' },
    { id: 'revisar', label: 'Conferir e melhorar um texto' },
    { id: 'dificil', label: 'Dizer não a alguém animado' },
  ],
  pulses: {
    comparar: 'Você gostou de comparar os números e a pesquisa?', mudanca: 'E de lidar com a mudança em cima da hora?', escrever: 'Você gostou de escolher e defender o canal?',
    revisar: 'Você gostou de conferir o post frase por frase?', dificil: 'Como foi dizer não ao Rafa? Você gostou dessa parte?',
  },
  compareIntro: 'Em marketing, quase sempre há mais de uma boa ideia. Compare o seu raciocínio com o dela.',
};
