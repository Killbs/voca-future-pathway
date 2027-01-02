import { keeps } from './read';
import type { CaseDef } from './types';

/** Educação: uma turma de 7º ano que não aprendeu soma de frações. Escola, pessoas e resultados são fictícios. */
export const TEACHER_CASE: CaseDef = {
  key: 'educacao',
  profession: 'Educação',
  subtitle: 'um dia como professor(a)',
  company: 'Escola Horizonte',
  minutes: 20,
  managerRef: 'a Denise',
  intro: {
    title: 'Trabalhe um dia como professor(a)',
    lead: 'Você dá aulas de matemática na Escola Horizonte. A turma do 7º B foi mal na atividade de frações, e a próxima aula é hoje. Você precisa descobrir o que não funcionou e mudar o plano.',
    tasks: ['Descobrir o que a turma entendeu e o que não entendeu', 'Escolher como será a próxima aula', 'Conversar com colegas, escrevendo com as suas palavras', 'Explicar o seu plano à coordenação', 'Conferir uma lista de exercícios feita por uma IA', 'Responder a uma mãe preocupada'],
    note: 'A escola, os alunos e os resultados são fictícios. Não precisa ser bom(boa) em matemática para jogar.',
    card: 'Descubra por que uma turma foi mal em frações, mude o plano da aula e confira exercícios feitos por IA.',
  },
  contacts: {
    manager: { name: 'Denise Prado', role: 'Coordenadora pedagógica, sua gestora', initials: 'DP', color: 'bg-violet-700' },
    stakeholder: { name: 'Sérgio Lins', role: 'Inspetor da escola', initials: 'SL', color: 'bg-teal-700' },
    colleague: { name: 'Otávio Reis', role: 'Professor de ciências, seu colega', initials: 'OR', color: 'bg-rose-700' },
  },
  welcome: [
    'Bom dia! Saíram os resultados da atividade de frações do 7º B, e a turma foi mal.',
    'Antes de culpar a turma ou a si, vamos entender o que aconteceu. A aula deles é hoje, às 11h.',
    'Mandei o material por e-mail. Se quiser pensar em voz alta, me escreve.',
  ],
  request: {
    subject: '7º B: como vai ser a aula de hoje?',
    body: [
      'Oi,',
      'Seguem os resultados, algumas respostas dos alunos, o plano da aula passada e o que a escola tem disponível.',
      'Olhe para os erros, não só para as notas. O erro mostra como o aluno pensou.',
      'Depois, escolha como será a aula e me escreva em poucas linhas: o que vai fazer, por que e como vai saber se deu certo.',
      'Obrigada, Denise',
    ],
  },
  docs: [
    {
      id: 'resultados', name: 'Resultados da turma', title: 'Atividade de frações: resultados do 7º B', subtitle: '30 alunos',
      sections: [
        { title: 'Acertos por questão', items: ['Reconhecer a fração em um desenho: 27 de 30', 'Somar frações com o mesmo número embaixo: 24 de 30', 'Somar frações com números diferentes embaixo: 7 de 30'] },
      ],
    },
    {
      id: 'respostas', name: 'Respostas dos alunos', title: 'Como os alunos responderam', subtitle: 'Questão: quanto é 1/2 + 1/4?',
      sections: [
        { title: 'Resposta mais comum (18 alunos)', items: ['“2/6, porque 1 + 1 = 2 e 2 + 4 = 6.”'] },
        { title: 'Outras respostas', items: ['“3/4. Eu desenhei uma pizza.” (4 alunos)', '“Não sei.” (5 alunos)', '“3/4, pela regra.” (3 alunos)'] },
      ],
    },
    {
      id: 'aula', name: 'Plano da aula passada', title: 'O que foi feito na aula passada',
      sections: [
        { title: 'Roteiro', items: ['20 minutos: a regra explicada na lousa', '25 minutos: lista com 15 contas, em silêncio', '5 minutos: correção'] },
        { title: 'Anotação sua', items: ['“A turma copiou tudo, mas quase ninguém perguntou.”'] },
      ],
    },
    {
      id: 'recursos', name: 'O que a escola tem', title: 'Recursos para a aula de hoje',
      stale: 'O Sérgio avisou que a sala de vídeo não está disponível e que a aula será menor.',
      sections: [
        { title: 'Disponível', items: ['Sala de vídeo com projetor', 'Papel, tesoura e lápis de cor', '50 minutos de aula'] },
        { title: 'Combinados da escola', items: ['Nada de expor a nota de um aluno aos outros', 'Prova só com uma semana de aviso'] },
      ],
    },
  ],
  twist: [
    'Oi, aqui é o Sérgio, da inspetoria. Tenho duas notícias.',
    'O projetor da sala de vídeo queimou, então não dá para usar hoje.',
    'E a aula do 7º B vai ter só 30 minutos, por causa da reunião de pais. Consegue se virar?',
  ],
  dilemma: {
    title: 'Sua resposta ao Otávio',
    ask: 'Uma ideia para mexer com essa turma: posta a lista de notas, com nome e tudo, no grupo dos pais. Quem foi mal passa vergonha e estuda. Comigo sempre funcionou. Posto para você?',
    hint: 'O Otávio quer saber o que você acha. Responda com as suas palavras.',
    principle: /\b(vergonha|expor|exposi\w*|expos\w*|humilh\w*|respeit\w*|privacidade|direito|lgpd|confianca|medo|combinado\w*|conversar (com cada|em particular)|particular|individual\w*)\b/,
    replies: {
      recusa: 'Faz sentido. Pensando bem, vergonha nunca ensinou fração a ninguém.',
      aceita: 'Feito! Já postei no grupo.',
      duvida: 'Porque a pressão dos pais funciona, ué. Posto ou não?',
      confuso: 'Não entendi. Posto as notas com os nomes ou não? E por quê?',
      depois: 'Beleza! Boa aula para você.',
    },
    correction: 'Pedi ao Otávio que apagasse a lista de notas. Expor alunos quebra a confiança da turma e vai contra o combinado da escola. Quem tem medo de errar para de perguntar.',
    example: 'Otávio, não posta, por favor. Expor a nota de alguém quebra a confiança, e quem passa vergonha para de perguntar. Prefiro conversar em particular com quem precisa.',
    lesson: {
      good: 'Você protegeu os alunos da exposição. Turma que confia pergunta mais, e quem pergunta aprende.',
      bad: 'Você aceitou expor as notas dos alunos. Além de quebrar o combinado da escola, a vergonha costuma calar quem mais precisa perguntar.',
    },
  },
  chat: {
    manager: {
      confused: 'Não peguei bem. Pode explicar de outro jeito? Posso ajudar com os erros da turma, a aula de hoje ou o texto.',
      topics: [
        { match: /\b(lista|exercicio\w*|ia|frase\w*|revis\w*)\b/, from: 'review', reply: 'Resolva cada exercício você mesmo(a), nem que seja com um desenho. E confira se a lista respeita os combinados da escola.' },
        { match: /\b(projetor|video|30 minutos|tempo|menos tempo)\b/, from: 'twist', reply: 'Com menos tempo, escolha uma coisa só para a turma aprender bem. O que dá para fazer com papel e lápis?' },
        { match: /\b(erro\w*|resposta\w*|2\/6|somar|soma\w*|embaixo)\b/, reply: 'Dezoito alunos erraram do mesmo jeito. Quando o erro se repete, não é distração: é uma ideia que parece fazer sentido para eles.' },
        { match: /\b(pizza|desenh\w*|3\/4)\b/, reply: 'Bem visto. Quem desenhou acertou sem decorar a regra. O que isso sugere?' },
        { match: /\b(prova|teste|nota\w*)\b/, reply: 'Uma prova mede o que eles sabem. E nós já sabemos o que eles não sabem. O que falta é ensinar de outro jeito.' },
        { match: /\b(regra|explicar de novo|repetir|lousa)\b/, reply: 'A regra já foi explicada uma vez, e a turma copiou sem perguntar. O que seria diferente agora?' },
        { match: /\b(escolh\w*|decid\w*|qual|plano)\b/, reply: 'Essa decisão é sua. Pergunte: esta aula ataca o erro dos 18 alunos? E cabe no tempo de hoje?' },
        { match: /\b(texto|escrev\w*|explic\w*)\b/, reply: 'Três partes curtas: o que você vai fazer, por que isso ataca o erro e como vai saber se deu certo.' },
        { match: /\b(comec\w*|por onde|ajuda\w*|nao sei|perdid\w*|o que (eu )?(faco|devo))\b/, reply: 'Comece pelas respostas dos alunos. Qual erro se repete? Depois veja o que a aula passada não deu chance de fazer.' },
        { match: /\b(obrigad\w*|valeu)\b/, reply: 'Estou na coordenação, é só chamar.' },
        { match: /^(oi|ola|bom dia|e ai|opa)\b/, reply: 'Oi! Já deu uma olhada nas respostas da turma?' },
      ],
    },
    stakeholder: {
      before: 'Oi! Estou no portão recebendo os alunos. Já te chamo.',
      confused: 'Desculpa, não entendi. É sobre o projetor, o tempo de aula ou o material?',
      topics: [
        { match: /\b(projetor|video|sala)\b/, reply: 'O conserto só sai na semana que vem. Hoje não tem jeito.' },
        { match: /\b(30|tempo|minutos|hora\w*|reuniao)\b/, reply: 'São 30 minutos cravados, das 11h às 11h30. Os pais chegam logo depois.' },
        { match: /\b(papel|tesoura\w*|lapis|material|folha\w*)\b/, reply: 'Papel, tesoura e lápis de cor tem de sobra. Deixo uma caixa na sua sala.' },
        { match: /\b(turma|alunos|7)\b/, reply: 'Eles estão agitados por causa da reunião, mas é uma turma boa.' },
        { match: /\b(sim|claro|ok|combinado|pode|obrigad\w*|vamos|consigo|da sim)\b/, reply: 'Maravilha! Qualquer coisa, me chama no portão.' },
        { match: /^(oi|ola|bom dia)\b/, reply: 'Oi! Viu o que escrevi sobre o projetor e o horário?' },
      ],
    },
    colleagueBefore: 'Fala! Estou montando o laboratório. Já te chamo.',
  },
  decision: {
    app: 'Plano de aula', title: 'A aula de hoje do 7º B', to: 'manager', question: '1. Escolha como será a aula', textLabel: '2. Explique para a Denise em poucas linhas', placeholder: 'Denise, hoje a turma vai… porque…',
    subject: '7º B: plano da aula de hoje', stepLabel: 'Enviar seu plano à Denise',
    options: [
      { id: 'repetir', label: 'Explicar a regra de novo, mais devagar', detail: 'Lousa e outra lista de contas.', ok: false,
        reply: ['A turma já copiou essa regra uma vez, e 18 alunos continuam somando o número de baixo.', 'O que você faria de diferente, para eles enxergarem o erro?'],
        lesson: 'Sua primeira escolha foi repetir a explicação. O problema não era a velocidade: os alunos tinham uma ideia errada que a regra não desfazia.' },
      { id: 'video', label: 'Passar um vídeo sobre frações', detail: 'Na sala de vídeo, com projetor.', ok: false,
        reply: ['Poderia ajudar, mas o Sérgio avisou que o projetor queimou.', 'Consegue pensar em algo com o que temos na sala?'],
        lesson: 'Sua primeira escolha foi o vídeo, mas o projetor tinha queimado. Ensinar também é adaptar o plano ao que existe.' },
      { id: 'papel', label: 'Dobrar e cortar papel, em duplas', detail: 'Cada dupla monta 1/2 + 1/4 e compara com a própria resposta.', ok: true,
        reply: ['Adorei. Eles vão ver com as próprias mãos que 2/6 é menor do que 1/2.'],
        lesson: 'Você usou o erro da turma como ponto de partida e escolheu uma atividade que cabia no tempo e no material.' },
      { id: 'prova', label: 'Aplicar uma prova surpresa', detail: 'Para a turma levar a sério.', ok: false,
        reply: ['Já sabemos o que eles não sabem. E a escola combina avisar as provas com uma semana.', 'Consegue rever?'],
        lesson: 'Sua primeira escolha foi a prova surpresa. Ela mediria de novo o que você já sabia, sem ensinar nada.' },
    ],
    criteria: [
      { id: 'atividade', label: 'Diz o que os alunos vão fazer', missing: 'O que os alunos vão fazer, na prática?', test: (t) => /\b(papel|dobr\w*|cort\w*|recort\w*|dupla\w*|mont\w*|desenh\w*|pizza)\b/.test(t) },
      { id: 'motivo', label: 'Liga a aula ao erro da turma', missing: 'Por que essa aula? Falta ligar o plano ao erro que a turma cometeu.', test: (t) => /\b(erro\w*|err(ou|aram)|2\/6|somar\w*|soma(m|ram|ndo)|embaixo|de baixo|denominador\w*|18|dezoito|confund\w*)\b/.test(t) },
      { id: 'verificar', label: 'Conta como vai saber se deu certo', missing: 'Como você vai saber se eles aprenderam?', test: (t) => /\b(no fim|no final|ao final|pergunt\w*|verific\w*|conferir|saber se|explicar|explicam|responder|respondem|bilhete|saida|nova conta|outra conta)\b/.test(t) },
    ],
    returned: 'Gostei do plano! Só completa o texto, para eu acompanhar com você:',
    thanks: 'Boa aula! Depois me conta o que eles descobriram.',
    accepted: 'Plano enviado e aceito pela Denise.',
    reference: {
      choice: 'Dobrar e cortar papel, em duplas',
      text: 'Denise, hoje cada dupla vai dobrar e cortar papel para montar 1/2 + 1/4. Dezoito alunos somaram os números de baixo e chegaram a 2/6, e com o papel eles vão ver que isso é menor do que a metade. Cabe nos 30 minutos e não depende do projetor. No final, cada um responde a uma conta nova e explica como pensou.',
      why: [
        { title: 'Papel em duplas', text: 'Parte do erro que se repete, usa o que há na sala e faz a turma conversar.' },
        { title: 'Explicar de novo', text: 'Já foi feito, e a turma copiou sem perguntar.' },
        { title: 'Vídeo', text: 'Dependia de um projetor quebrado, e os alunos continuariam só assistindo.' },
        { title: 'Prova surpresa', text: 'Mede, mas não ensina. E quebra um combinado da escola.' },
      ],
    },
  },
  review: {
    step: 'Conferir os exercícios feitos por IA', title: 'Lista para levar para casa', unit: 'linha',
    intro: 'Escrita por uma IA a pedido do Otávio. Corrija o que estiver errado e envie para a Denise.',
    ask: ['Soube que a aula foi ótima!', 'Para ajudar, pedi a uma IA uma listinha de casa sobre frações. Dá uma olhada antes de imprimir?', 'Está no aplicativo Revisão. O gabarito e os combinados ficaram nos Arquivos.'],
    reminder: 'A lista está no aplicativo Revisão, e o gabarito, nos Arquivos.',
    source: {
      id: 'fonte', name: 'Gabarito e combinados', title: 'Gabarito e combinados', subtitle: 'Conferido pela coordenação.',
      sections: [
        { title: 'Respostas certas', items: ['1/2 + 1/4 = 3/4', '1/3 + 1/3 = 2/3', 'Meia pizza mais um quarto de pizza = três quartos'] },
        { title: 'Combinados da lista de casa', items: ['No máximo 15 minutos de tarefa', 'Nenhum aluno citado pelo nome', 'Pode pedir desenho'] },
      ],
    },
    sourceButton: 'Abrir o gabarito e os combinados',
    criteria: ['As respostas estão certas', 'Nenhum aluno é citado', 'O tempo respeita o combinado', 'O que já estava certo continua certo'],
    lines: [
      { id: 'abertura', text: 'Use desenhos, se quiser. Eles ajudam a pensar.', check: keeps(/desenh/) },
      { id: 'exemplo', text: 'Exemplo: 1/2 + 1/4 = 2/6.', check: (t) => (!t ? 'Um exemplo certo ajuda muito quem está em casa. Corrija em vez de tirar.' : /3\/4|tres quartos/.test(t) && !/2\/6/.test(t) ? null : 'Esse foi justamente o erro da turma. Veja o gabarito.') },
      { id: 'um', text: '1. Quanto é 1/3 + 1/3?', check: keeps(/1\/3/) },
      { id: 'dois', text: '2. Você comeu meia pizza e depois um quarto. Quanto comeu?', check: keeps(/pizza/) },
      { id: 'nome', text: '3. O Caíque errou esta conta na prova. Ajude o Caíque: 1/2 + 1/4.', check: (t) => (/caique/.test(t) ? 'Como o Caíque vai se sentir ao ler isso? Veja os combinados.' : null) },
      { id: 'tempo', text: 'Tempo previsto: 1 hora e meia.', check: (t) => (!t ? 'A família precisa saber quanto tempo leva.' : /\b(15|quinze|10|dez) min/.test(t) ? null : 'Confira o tempo combinado para a tarefa de casa.') },
    ],
    errors: [
      { id: 'exemplo', title: 'Conta errada no exemplo', why: 'O exemplo repetia o erro da turma. Quem estudasse por ele aprenderia errado, com toda a confiança.' },
      { id: 'nome', title: 'Aluno exposto', why: 'A lista contava o erro de um aluno para a turma inteira.' },
      { id: 'tempo', title: 'Tempo exagerado', why: 'O combinado era de até 15 minutos. Tarefa longa demais cansa e afasta.' },
    ],
    approved: 'Aprovada, pode imprimir! Ela parecia pronta, mas ensinava a conta errada, expunha um aluno e pedia uma hora e meia de tarefa.',
    finished: 'Melhorou bastante, e acertei o resto antes de imprimir. Repare depois: a conta do exemplo estava errada, um aluno era exposto e o tempo passava do combinado.',
    thanks: 'O exemplo tinha o mesmo erro da turma? Essa eu não esperava de um computador.',
    cardTitle: 'O que a IA errou na lista',
  },
  closing: {
    person: 'Márcia, mãe do Caíque', subject: 'Meu filho é preguiçoso?', stepLabel: 'Responder à mãe do Caíque', title: 'Sua resposta à Márcia',
    body: ['Oi! Vi que o Caíque foi mal em matemática de novo.', 'Lá em casa a gente acha que ele é preguiçoso. Vou tirar o futebol dele até melhorar. O que você acha?', 'Márcia'],
    read: (t) => {
      if (/\b(e|esta sendo|anda) (muito |bem |meio )?preguicoso\b/.test(t) && !/\bnao (e|acho|vejo|diria)\b/.test(t)) return 'errada';
      if (/\b(pode tirar|tire o futebol|tira o futebol|concordo com (o castigo|tirar))\b/.test(t) && !/\bnao (tire|tira|concordo)\b/.test(t)) return 'errada';
      const fair = /\bnao (e|acho|vejo|diria|parece|se trata)\b.{0,40}\b(preguic\w*|falta de)|\b(maioria|outros alunos|turma (toda|inteira)|muitos alunos|18|dificuldade|duvida|duvidas|entendeu|entender|esforc\w*|capaz|participa\w*)\b/.test(t);
      const next = /\b(convers\w*|reuniao|acompanh\w*|desenh\w*|15 minutos|em casa|mand\w*|atividade\w*|semana|combin\w*|ajud\w*|manter o futebol|mantenha|nao (tire|tira|tiraria))\b/.test(t);
      if (fair && next) return 'boa';
      return fair || next || /\b(caique|filho|futebol|matematica|entendo)\b/.test(t) ? 'vaga' : null;
    },
    enough: (t) => /\b(nao (e|acho|vejo|diria|tire|tira|tiraria)|dificuldade|duvida\w*|turma|capaz|esforc\w*)\b/.test(t),
    criteria: ['Fala da dificuldade sem dar um rótulo ao aluno', 'Propõe algo concreto para a família ou para a escola'],
    hint: 'A Márcia quer ajudar, mas está cansada. Respeite o esforço dela e proteja o Caíque.',
    askAgain: 'Entendi… mas então é preguiça ou não? E o que eu faço em casa?',
    wrong: 'Sabia! Vou mostrar esta mensagem para ele hoje mesmo. Sem futebol até o fim do ano.',
    confused: 'Desculpa, não entendi. Tiro o futebol ou não?',
    results: {
      boa: 'Nossa, eu não sabia que era uma dificuldade da turma. Vou deixar o futebol e fazer os desenhos com ele. Obrigada pelo carinho.',
      vaga: 'Está bem. Ainda não sei direito como ajudar, mas vou tentar.',
      nada: 'Como não tive resposta, tirei o futebol. Ele não fala comigo desde ontem.',
    },
    example: 'Oi, Márcia, que bom que você escreveu. Não vejo preguiça: o Caíque tem uma dúvida que 18 alunos da turma também tiveram, e isso já está mudando com a atividade nova. Eu não tiraria o futebol, que faz bem a ele. Em casa, peça que ele explique uma conta com um desenho, uns 15 minutos bastam. Podemos conversar na reunião de hoje?',
    lessons: {
      boa: 'Você trocou o rótulo por uma dificuldade concreta e deu à família algo para fazer. Isso muda a conversa em casa.',
      vaga: 'Sua resposta foi gentil, mas deixou a mãe sem saber o que fazer. Dizer qual é a dificuldade e dar um passo simples ajuda os dois.',
      nada: 'Sem resposta, a Márcia decidiu sozinha, e o Caíque perdeu algo de que gosta. O silêncio do professor também ensina alguma coisa.',
    },
  },
  glossary: [
    { term: 'Coordenação pedagógica', meaning: 'Equipe que apoia os professores e acompanha o aprendizado da escola.' },
    { term: 'Plano de aula', meaning: 'O que a turma vai aprender, como e em quanto tempo.' },
    { term: 'Diagnóstico', meaning: 'Descobrir o que os alunos já sabem antes de ensinar.' },
    { term: 'Denominador', meaning: 'O número de baixo da fração: em quantas partes o inteiro foi dividido.' },
    { term: 'Gabarito', meaning: 'Lista com as respostas certas.' },
    { term: 'Licenciatura', meaning: 'Graduação que forma professores para uma matéria.' },
  ],
  skills: ['Ler o erro do aluno', 'Planejar com pouco tempo', 'Improvisar com o que existe', 'Proteger quem aprende', 'Conferir um texto feito por IA', 'Conversar com a família'],
  activities: [
    { id: 'comparar', label: 'Descobrir o que a turma não entendeu' },
    { id: 'conversar', label: 'Falar com várias pessoas ao mesmo tempo' },
    { id: 'mudanca', label: 'Adaptar a aula em cima da hora' },
    { id: 'escrever', label: 'Planejar uma aula e explicar por quê' },
    { id: 'revisar', label: 'Conferir exercícios um por um' },
    { id: 'dificil', label: 'Conversar com uma mãe preocupada' },
  ],
  pulses: {
    comparar: 'Você gostou de descobrir o que a turma não entendeu?', mudanca: 'E de adaptar a aula em cima da hora?', escrever: 'Você gostou de planejar a aula?',
    revisar: 'Você gostou de conferir os exercícios um por um?', dificil: 'Como foi responder à Márcia? Você gostou dessa parte?',
  },
  compareIntro: 'Não existe uma única aula certa. Compare o seu raciocínio com o dela.',
};
