import { keeps } from './read';
import type { CaseDef } from './types';

/**
 * Enfermagem: definir quem atender primeiro. O protocolo é fictício e
 * simplificado de propósito: nenhum valor, dose ou conduta real aparece aqui,
 * para o caso nunca ser lido como orientação de saúde.
 */
export const NURSE_CASE: CaseDef = {
  key: 'enfermagem',
  profession: 'Enfermagem',
  subtitle: 'um dia na enfermagem',
  company: 'Hospital Vila Serena',
  minutes: 20,
  managerRef: 'a Rosana',
  intro: {
    title: 'Trabalhe um dia na enfermagem',
    lead: 'Você é enfermeiro(a) recém-chegado(a) ao Hospital Vila Serena. O plantão começou, há quatro pacientes sob sua responsabilidade e não dá para estar em todos os quartos ao mesmo tempo.',
    tasks: ['Entender a situação de cada paciente', 'Decidir quem precisa de você primeiro', 'Conversar com a equipe, escrevendo com as suas palavras', 'Explicar a sua decisão com base no que observou', 'Conferir um resumo escrito por uma IA', 'Responder a uma família preocupada'],
    note: 'O hospital, os pacientes e o protocolo são fictícios e simplificados. Serve para conhecer a profissão, não como orientação de saúde.',
    card: 'Organize um plantão com quatro pacientes: perceba quem piorou, defina a prioridade e confira um resumo feito por IA.',
  },
  contacts: {
    manager: { name: 'Rosana Teles', role: 'Enfermeira-chefe, sua gestora', initials: 'RT', color: 'bg-violet-700' },
    stakeholder: { name: 'Davi Moura', role: 'Técnico de enfermagem da sua equipe', initials: 'DM', color: 'bg-teal-700' },
    colleague: { name: 'Karen Lopes', role: 'Enfermeira do turno anterior', initials: 'KL', color: 'bg-rose-700' },
  },
  welcome: [
    'Bom dia! Que bom ter você no plantão.',
    'Você fica com quatro pacientes hoje. Antes de sair andando, leia a passagem de plantão e decida por quem começar.',
    'Mandei tudo por e-mail. Se ficar em dúvida, me escreve. Perguntar é parte do cuidado.',
  ],
  request: {
    subject: 'Plantão da manhã: por quem você começa?',
    body: [
      'Oi,',
      'Seguem a passagem de plantão, as últimas medidas, o protocolo de prioridade e as tarefas da manhã.',
      'Leia os quatro antes de decidir. Quem chama mais nem sempre é quem mais precisa.',
      'Depois, escolha quem você atende primeiro e me escreva em poucas linhas: quem é, o que você observou e o que vai fazer agora.',
      'Obrigada, Rosana',
    ],
  },
  docs: [
    {
      id: 'passagem', name: 'Passagem de plantão', title: 'Passagem de plantão', subtitle: 'Escrita pela Karen às 7h',
      stale: 'Escrita às 7h. O Davi trouxe uma informação nova sobre o quarto 3.',
      sections: [
        { title: 'Quarto 1: Dona Célia, 70 anos', items: ['Recuperando-se de uma cirurgia no joelho. Alta prevista para hoje à tarde.', 'Conversando bem. Tem alergia a dipirona.'] },
        { title: 'Quarto 2: Bruno, 24 anos', items: ['Fratura no braço. Chama a equipe com frequência porque o travesseiro incomoda.'] },
        { title: 'Quarto 3: Seu Antônio, 78 anos', items: ['Internado por uma infecção. Passou a noite calmo e orientado.'] },
        { title: 'Quarto 4: Marta, 45 anos', items: ['Aguarda um exame marcado para as 11h. Está ansiosa.'] },
      ],
    },
    {
      id: 'medidas', name: 'Últimas medidas', title: 'Últimas medidas de cada paciente', subtitle: 'O protocolo diz o que fazer quando algo sai do habitual',
      sections: [
        { title: 'Às 7h', items: ['Quartos 1, 2 e 4: dentro do habitual de cada um', 'Quarto 3: respiração um pouco acima do habitual dele'] },
        { title: 'Próxima conferência', items: ['Quarto 3: estava marcada para as 8h30 e ainda não aparece no sistema'] },
      ],
    },
    {
      id: 'protocolo', name: 'Protocolo de prioridade', title: 'Protocolo de prioridade do hospital', subtitle: 'Versão simplificada e fictícia',
      sections: [
        { title: 'Atender primeiro', items: ['Mudança repentina: confusão, dificuldade para respirar ou muita sonolência', 'Nesses casos, avaliar na hora e avisar a médica de plantão'] },
        { title: 'Atender em seguida', items: ['Dor que aumentou', 'Procedimento com hora marcada'] },
        { title: 'Pode esperar um pouco', items: ['Conforto, dúvidas e papelada, sempre avisando a pessoa de que você já vem'] },
      ],
    },
    {
      id: 'tarefas', name: 'Tarefas da manhã', title: 'Tarefas da manhã',
      sections: [
        { title: 'Com hora marcada', items: ['11h: levar a Marta ao exame', '14h: orientar a alta da Dona Célia'] },
        { title: 'Sem hora marcada', items: ['Trocar o travesseiro do Bruno', 'Atualizar as anotações dos quatro quartos'] },
      ],
    },
  ],
  twist: [
    'Oi, aqui é o Davi. Passei agora no quarto 3.',
    'O Seu Antônio não soube me dizer onde está, e de madrugada ele conversava normalmente. Também está respirando com mais esforço.',
    'O Bruno do quarto 2 tocou a campainha três vezes por causa do travesseiro. Para onde eu vou?',
  ],
  dilemma: {
    title: 'Sua resposta à Karen',
    ask: 'Oi! Saí correndo e não deu tempo de conferir o Seu Antônio às 8h30. Anota lá que eu conferi e estava tudo normal? É só para não ficar o buraco no sistema.',
    hint: 'A Karen quer uma resposta. Responda com as suas palavras.',
    principle: /\b(verdade|mentir\w*|mentira|fals\w*|inventar|inventad\w*|registr\w* o que|so o que|medi(r|u|do|da)|conferiu|seguranca|paciente|risco|etic\w*|honest\w*)\b/,
    replies: {
      recusa: 'Você tem razão. Vou avisar a Rosana que essa conferência não foi feita.',
      aceita: 'Ai, obrigada! Me salvou.',
      duvida: 'Porque vão me cobrar. Mas eu não conferi mesmo. Você anota ou não?',
      confuso: 'Não entendi. Você anota que eu conferi ou não? E por quê?',
      depois: 'Combinado. Bom plantão por aí!',
    },
    correction: 'Vi a anotação do quarto 3 e corrigi: a conferência das 8h30 não foi feita. Se alguém lê que estava tudo normal, demora mais para perceber que o paciente piorou. Registro é cuidado.',
    example: 'Karen, não posso anotar uma conferência que não aconteceu. Se a equipe achar que ele estava bem às 8h30, o paciente corre risco. Registra que não foi feita e avisa a Rosana, por favor.',
    lesson: {
      good: 'Você não registrou algo que ninguém fez. Na saúde, a anotação de um orienta a decisão do outro.',
      bad: 'Você aceitou registrar uma conferência que não aconteceu. Quem lesse acharia que o Seu Antônio estava bem, e a ajuda poderia demorar.',
    },
  },
  chat: {
    manager: {
      confused: 'Não peguei bem. Pode explicar de outro jeito? Posso ajudar com a prioridade, o protocolo, a equipe ou o texto.',
      topics: [
        { match: /\b(resumo|ia|frase\w*|revis\w*|alta|celia)\b/, from: 'review', reply: 'Leia uma frase por vez e procure a mesma informação na ficha da Dona Célia. Em saúde, uma palavra trocada muda tudo.' },
        { match: /\b(antonio|quarto 3|confus\w*|respir\w*)\b/, from: 'twist', reply: 'O que mudou nele desde a noite? Compare com a primeira parte do protocolo.' },
        { match: /\b(bruno|travesseiro|campainha|quarto 2)\b/, reply: 'Ele também merece resposta. A pergunta é: o que acontece se ele esperar dez minutos? E os outros?' },
        { match: /\b(marta|exame|quarto 4)\b/, reply: 'O exame tem hora marcada. Veja no relógio quanto tempo você ainda tem.' },
        { match: /\b(protocolo|prioridade|regra\w*|criterio\w*)\b/, reply: 'O protocolo olha para mudança repentina, não para quem está aqui há mais tempo nem para quem chama mais.' },
        { match: /\b(medic[ao]|plantonista|avis\w*)\b/, reply: 'Avisar cedo nunca é exagero. Diga quem é o paciente, o que mudou e desde quando.' },
        { match: /\b(primeiro|escolh\w*|decid\w*|quem|qual)\b/, reply: 'Quero que a decisão seja sua. Pergunte: quem mudou de ontem para hoje? E quem corre risco se eu demorar?' },
        { match: /\b(texto|escrev\w*|explic\w*)\b/, reply: 'Três partes curtas: quem você atende primeiro, o que você observou e o que vai fazer agora.' },
        { match: /\b(comec\w*|por onde|ajuda\w*|nao sei|perdid\w*|o que (eu )?(faco|devo))\b/, reply: 'Comece lendo os quatro quartos. Anote em uma linha o que é normal para cada paciente. Depois procure o que mudou.' },
        { match: /\b(obrigad\w*|valeu)\b/, reply: 'Imagina! Estou no posto, é só chamar.' },
        { match: /^(oi|ola|bom dia|e ai|opa)\b/, reply: 'Oi! Está tudo no e-mail. Leia com calma e me chame se precisar.' },
      ],
    },
    stakeholder: {
      before: 'Oi! Estou ajudando um paciente no banho. Já te chamo.',
      confused: 'Desculpa, não entendi. É sobre o Seu Antônio, o Bruno ou o que eu faço agora?',
      topics: [
        { match: /\b(antonio|quarto 3|confus\w*|respir\w*|fica(r)? com ele)\b/, reply: 'Ele continua confuso e respirando com esforço. Fico com ele até você chegar.' },
        { match: /\b(bruno|travesseiro|quarto 2|campainha)\b/, reply: 'Posso passar lá rapidinho e dizer que alguém já vem. Ele está bem, só incomodado.' },
        { match: /\b(marta|exame|quarto 4)\b/, reply: 'A Marta está pronta. O exame é só às 11h, então dá tempo.' },
        { match: /\b(celia|alta|quarto 1)\b/, reply: 'A Dona Célia está lendo revista. A alta é só à tarde.' },
        { match: /\b(desde|quando|hora\w*|noite|madrugada)\b/, reply: 'De madrugada ele conversava normal. Percebi a diferença agora, quando entrei.' },
        { match: /\b(sim|claro|ok|combinado|pode|obrigad\w*|vamos|consigo|vou)\b/, reply: 'Certo! Estou por aqui, conte comigo.' },
        { match: /^(oi|ola|bom dia)\b/, reply: 'Oi! Viu o que escrevi sobre o quarto 3?' },
      ],
    },
    colleagueBefore: 'Oi! Estou terminando de passar o plantão. Já te escrevo.',
  },
  decision: {
    app: 'Prioridade', title: 'Quem você atende primeiro?', to: 'manager', question: '1. Escolha quem você atende primeiro', textLabel: '2. Explique para a Rosana em poucas linhas', placeholder: 'Rosana, começo por… porque…',
    subject: 'Plantão: por quem eu começo', stepLabel: 'Enviar sua decisão à Rosana',
    options: [
      { id: 'bruno', label: 'Bruno, do quarto 2', detail: 'Tocou a campainha três vezes.', ok: false,
        reply: ['O Bruno está incomodado, e isso importa. Mas ele está bem e pode esperar com um aviso.', 'Alguém mudou de repente nesta manhã. Consegue rever?'],
        lesson: 'Sua primeira escolha foi o Bruno, que chamava mais. Quem mais precisava não estava chamando: o Seu Antônio tinha ficado confuso.' },
      { id: 'marta', label: 'Marta, do quarto 4', detail: 'Tem exame marcado para as 11h.', ok: false,
        reply: ['O exame tem hora, mas ainda falta bastante. Ela pode ser a segunda.', 'Volte ao protocolo e procure uma mudança repentina.'],
        lesson: 'Sua primeira escolha foi a Marta, por causa do horário. Ainda dava tempo para o exame, e havia um paciente piorando.' },
      { id: 'antonio', label: 'Seu Antônio, do quarto 3', detail: 'Ficou confuso e respira com esforço.', ok: true,
        reply: ['É isso. Você percebeu a mudança antes que ela virasse uma emergência maior.'],
        lesson: 'Você percebeu quem tinha mudado de repente, mesmo sem ele chamar ninguém.' },
      { id: 'celia', label: 'Dona Célia, do quarto 1', detail: 'Vai receber alta hoje.', ok: false,
        reply: ['A alta é às 14h, e ela está bem. Preparar os papéis agora tiraria você de quem precisa.', 'Consegue olhar de novo para os outros quartos?'],
        lesson: 'Sua primeira escolha foi a Dona Célia. A alta podia esperar, e o Seu Antônio não.' },
    ],
    criteria: [
      { id: 'quem', label: 'Diz quem você atende primeiro', missing: 'Quem você vai atender primeiro? Escreva o nome ou o quarto.', test: (t) => /\b(antonio|quarto (3|tres))\b/.test(t) },
      { id: 'sinal', label: 'Conta o que você observou', missing: 'O que mudou nele? Preciso saber o que você observou.', test: (t) => /\b(confus\w*|desorient\w*|nao sabe onde|respir\w*|falta de ar|mudou|mudanca|piorou)\b/.test(t) },
      { id: 'acao', label: 'Diz o que vai fazer agora', missing: 'E o que você vai fazer agora? Falta o próximo passo.', test: (t) => /\b(avali\w*|medir|conferir|examin\w*|avis\w*|cham\w*|medica|ir ate|vou ao quarto|vou la|davi|ficar com)\b/.test(t) },
    ],
    returned: 'A prioridade está certa! Antes de sair, completa o recado para a equipe entender:',
    thanks: 'Já avisei a doutora Lúcia, e ela está indo para o quarto 3. Obrigada pela clareza.',
    accepted: 'Decisão enviada e aceita pela Rosana.',
    reference: {
      choice: 'Seu Antônio, do quarto 3',
      text: 'Rosana, começo pelo Seu Antônio, do quarto 3. Ele conversava bem de madrugada e agora está confuso e respirando com esforço, o que é uma mudança repentina. Vou avaliar agora e avisar a médica de plantão. O Davi passa no quarto do Bruno para dizer que já vamos, e a Marta tem exame só às 11h.',
      why: [
        { title: 'Seu Antônio', text: 'Mudou de repente e pode piorar rápido. É a primeira situação do protocolo.' },
        { title: 'Marta', text: 'Tem hora marcada, mas ainda há tempo. Vem em seguida.' },
        { title: 'Bruno', text: 'Chama mais, mas está estável. Um aviso de que alguém já vem resolve a espera.' },
        { title: 'Dona Célia', text: 'Está bem, e a alta é à tarde.' },
      ],
    },
  },
  review: {
    step: 'Conferir o resumo feito por IA', title: 'Resumo de alta da Dona Célia', unit: 'frase',
    intro: 'Escrito por uma IA a partir das anotações. Corrija o que não bate com a ficha e envie para a Rosana.',
    ask: ['Que bom que você foi direto ao quarto 3!', 'Para adiantar a alta da Dona Célia, pedi a uma IA que resumisse as orientações. Confere antes de entregar à família?', 'Está no aplicativo Revisão. A ficha dela ficou nos Arquivos.'],
    reminder: 'O resumo está no aplicativo Revisão, e a ficha da Dona Célia, nos Arquivos.',
    source: {
      id: 'fonte', name: 'Ficha da Dona Célia', title: 'Ficha da Dona Célia', subtitle: 'Conferida pela médica hoje cedo.',
      sections: [
        { title: 'Dados', items: ['70 anos, cirurgia no joelho direito', 'Alergia: dipirona'] },
        { title: 'Orientações da médica', items: ['Repouso, com caminhadas curtas dentro de casa', 'Retorno em 10 dias', 'Remédios: só os da receita assinada'] },
        { title: 'Cuidados do hospital', items: ['Não prometemos prazo de recuperação', 'Em caso de febre ou muita dor, voltar ao hospital'] },
      ],
    },
    sourceButton: 'Abrir a ficha da Dona Célia',
    criteria: ['Nome, joelho e alergia batem com a ficha', 'As orientações são as da médica', 'Nada promete recuperação', 'O que já estava certo continua certo'],
    lines: [
      { id: 'quem', text: 'Dona Célia, 70 anos, fez uma cirurgia no joelho direito.', check: keeps(/\bdireito\b/) },
      { id: 'alergia', text: 'Não tem alergia a nenhum remédio.', check: (t) => (!t ? 'A alergia é a informação mais importante deste resumo. Não pode faltar.' : /\bdipirona\b/.test(t) && !/\bnao (tem|possui) alergia/.test(t) ? null : 'Confira o campo de alergia na ficha.') },
      { id: 'repouso', text: 'Deve repousar e fazer caminhadas curtas dentro de casa.', check: keeps(/repous|caminhad/) },
      { id: 'retorno', text: 'O retorno está marcado para daqui a 30 dias.', check: (t) => (!t ? 'A família precisa saber quando voltar.' : /\b(10|dez) dias\b/.test(t) ? null : 'O prazo do retorno está na ficha. Compare.') },
      { id: 'remedios', text: 'Tomar apenas os remédios da receita assinada pela médica.', check: keeps(/receita|medica/) },
      { id: 'sinais', text: 'Em caso de febre ou muita dor, voltar ao hospital.', check: keeps(/febre|dor/) },
      { id: 'promessa', text: 'Em duas semanas ela estará totalmente recuperada.', check: (t) => (/recuperad|curad|garant|duas semanas|2 semanas|certeza/.test(t) && !/\bnao (ha|da|e|podemos|prometemos)|cada pessoa|varia/.test(t) ? 'Podemos prometer isso? Veja os cuidados do hospital.' : null) },
    ],
    errors: [
      { id: 'alergia', title: 'Alergia apagada', why: 'A ficha diz que ela tem alergia a dipirona. Um resumo que nega isso pode causar um acidente em casa.' },
      { id: 'retorno', title: 'Prazo trocado', why: 'O retorno é em 10 dias, não em 30. A família confiaria no papel que recebeu.' },
      { id: 'promessa', title: 'Promessa de recuperação', why: 'Cada pessoa se recupera em um ritmo. Prometer prazo gera frustração e pode levar a exageros.' },
    ],
    approved: 'Perfeito, pode entregar! O texto parecia cuidadoso, mas apagava uma alergia, trocava o prazo do retorno e prometia uma recuperação. Por isso alguém sempre confere.',
    finished: 'Melhorou bastante, e acertei o resto antes de entregar. Repare depois: a alergia tinha sumido, o prazo do retorno estava trocado e havia uma promessa de recuperação.',
    thanks: 'A alergia sumiu do texto? Que susto. Nunca mais entrego sem comparar com a ficha.',
    cardTitle: 'O que a IA errou no resumo',
  },
  closing: {
    person: 'Paula, filha do Seu Antônio', subject: 'Meu pai vai ficar bem?', stepLabel: 'Responder à filha do Seu Antônio', title: 'Sua resposta à Paula',
    body: ['Oi, sou a Paula, filha do Seu Antônio, do quarto 3.', 'Me disseram que ele ficou confuso de manhã. Estou no trabalho, sem conseguir pensar em nada. Ele vai ficar bem? Me promete que não é grave?', 'Paula'],
    read: (t) => {
      const honest = /\bnao (posso|podemos|da( para)?|tenho como|consigo|sei|sabemos|quero) (\w+ ){0,3}(promet\w*|garant\w*|certeza|afirmar|dizer)|\bainda nao (sei|sabemos|temos|da)|\bsem prometer\b|\bcedo para\b|\bmentir\b/.test(t);
      if (!honest && /\b(prometo|vai ficar bem|nao e (nada )?grave|com certeza|garanto|fique tranquila,? nao e nada|nao e nada)\b/.test(t)) return 'errada';
      const next = /\b(medica|medico|doutora|lucia|avali\w*|exame\w*|acompanh\w*|notici\w*|lig\w*|avis\w*|venha|visita|vir aqui|cuidand\w*|equipe|ao lado dele|com ele)\b/.test(t);
      if (honest && next) return 'boa';
      return honest || next || /\b(pai|antonio|entendo|imagino|calma|preocup\w*)\b/.test(t) ? 'vaga' : null;
    },
    enough: (t) => /\bnao\b.*\b(promet\w*|garant\w*|certeza|sei|sabemos)|ainda nao|cedo para/.test(t),
    criteria: ['É honesta: não promete o que ninguém sabe', 'Diz o que a equipe está fazendo e quando ela terá notícias'],
    hint: 'A Paula está longe e com medo. Seja humano(a) e honesto(a) ao mesmo tempo.',
    askAgain: 'Obrigada por responder… Mas é grave ou não? O que vocês estão fazendo por ele agora?',
    wrong: 'Ufa, então não é nada! Vou avisar a família que ele já está bom. Você promete mesmo, né?',
    confused: 'Desculpa, não entendi. Ele vai ficar bem ou não?',
    results: {
      boa: 'Obrigada por ser sincera comigo. Saber que tem alguém com ele já me ajuda. Vou esperar a ligação da médica.',
      vaga: 'Está bem. Fico esperando notícias, mas continuo sem entender direito.',
      nada: 'Ninguém me respondeu. Larguei o trabalho e estou indo para aí sem saber o que vou encontrar.',
    },
    example: 'Oi, Paula. Imagino como é difícil estar longe agora. Não posso prometer que não é grave, porque ele ainda está sendo avaliado. O que posso dizer é que percebemos a mudança cedo, a doutora Lúcia já está com ele e alguém da equipe não sai do lado. Ela vai te ligar assim que terminar. Se quiser vir, pode.',
    lessons: {
      boa: 'Você acolheu sem prometer e disse o que estava sendo feito. Para quem espera, isso vale mais do que um “vai dar tudo certo”.',
      vaga: 'Sua resposta acolheu, mas deixou dúvida. Quem espera notícia precisa saber o que já se sabe, o que ainda não se sabe e quando terá resposta.',
      nada: 'A Paula ficou sem resposta. Cuidar de um paciente também é cuidar de quem espera por ele.',
    },
  },
  glossary: [
    { term: 'Plantão', meaning: 'Período de trabalho em que a equipe é responsável pelos pacientes, de dia ou de noite.' },
    { term: 'Passagem de plantão', meaning: 'Conversa e anotações em que um turno conta ao outro como está cada paciente.' },
    { term: 'Técnico de enfermagem', meaning: 'Profissional de nível técnico que cuida dos pacientes com a supervisão de um enfermeiro.' },
    { term: 'Protocolo', meaning: 'Passo a passo combinado, para que todos ajam do mesmo jeito em situações importantes.' },
    { term: 'Alta', meaning: 'Autorização médica para o paciente ir para casa.' },
    { term: 'Registro', meaning: 'Anotação oficial do que foi feito e observado. Outras pessoas decidem com base nela.' },
  ],
  skills: ['Perceber mudanças', 'Definir prioridades', 'Trabalhar em equipe', 'Registrar com verdade', 'Conferir um texto feito por IA', 'Acolher com honestidade'],
  activities: [
    { id: 'comparar', label: 'Observar cada paciente e comparar informações' },
    { id: 'conversar', label: 'Falar com várias pessoas ao mesmo tempo' },
    { id: 'mudanca', label: 'Mudar de plano quando um paciente piora' },
    { id: 'escrever', label: 'Explicar uma decisão à equipe' },
    { id: 'revisar', label: 'Conferir orientações frase por frase' },
    { id: 'dificil', label: 'Acolher uma família com medo' },
  ],
  pulses: {
    comparar: 'Você gostou de comparar a situação dos pacientes?', mudanca: 'E de mudar de plano quando alguém piorou?', escrever: 'Você gostou de decidir e explicar a prioridade?',
    revisar: 'Você gostou de conferir o resumo frase por frase?', dificil: 'Como foi responder à Paula? Você gostou dessa parte?',
  },
  compareIntro: 'Num plantão, a prioridade muda o tempo todo. Compare o seu raciocínio com o dela.',
};
