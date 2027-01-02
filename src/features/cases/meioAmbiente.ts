import { keeps } from './read';
import type { CaseDef } from './types';

/** Meio ambiente: peixes mortos em um rio. Lugar, medidas e limites são fictícios e simplificados. */
export const ENVIRONMENT_CASE: CaseDef = {
  key: 'meio_ambiente',
  profession: 'Meio ambiente',
  subtitle: 'um dia com meio ambiente',
  company: 'Instituto Rio Vivo',
  minutes: 20,
  managerRef: 'a Helena',
  intro: {
    title: 'Trabalhe um dia com meio ambiente',
    lead: 'Você é analista júnior no Instituto Rio Vivo. Peixes apareceram mortos no Rio das Pedras, e a prefeitura quer saber de onde vem o problema. Você tem dados, um mapa e uma manhã.',
    tasks: ['Comparar a água em quatro pontos do rio', 'Descobrir de onde o problema provavelmente vem', 'Conversar com colegas e moradores, escrevendo com as suas palavras', 'Defender a sua conclusão com os dados', 'Conferir um relatório escrito por uma IA', 'Responder a um morador com honestidade'],
    note: 'O rio, as medidas e os limites são fictícios e simplificados. Serve para conhecer a profissão.',
    card: 'Descubra o que matou os peixes de um rio: compare amostras, defenda sua conclusão e confira um relatório feito por IA.',
  },
  contacts: {
    manager: { name: 'Helena Duarte', role: 'Bióloga, sua gestora', initials: 'HD', color: 'bg-violet-700' },
    stakeholder: { name: 'Zeca Ramos', role: 'Pescador e líder da comunidade', initials: 'ZR', color: 'bg-teal-700' },
    colleague: { name: 'Túlio Braga', role: 'Analista, seu colega', initials: 'TB', color: 'bg-rose-700' },
  },
  welcome: [
    'Bom dia! Hoje você entra no caso do Rio das Pedras.',
    'Peixes apareceram mortos perto da ponte, e todo mundo já tem um culpado. Nós vamos olhar os dados primeiro.',
    'Mandei o material por e-mail. Repare onde cada amostra foi coletada. Se travar, me escreve.',
  ],
  request: {
    subject: 'Rio das Pedras: de onde vem o problema?',
    body: [
      'Oi,',
      'Seguem o mapa, as medidas da água, o que existe na margem e um guia rápido.',
      'Siga o rio na ordem em que a água corre: se o problema começa em um ponto, a causa está logo antes dele.',
      'Depois, escolha a origem mais provável e me escreva em poucas linhas: o que você concluiu, que medida mostra isso e o que ainda precisamos confirmar.',
      'Obrigada, Helena',
    ],
  },
  docs: [
    {
      id: 'mapa', name: 'Mapa do rio', title: 'Mapa do Rio das Pedras', subtitle: 'Na ordem em que a água corre',
      sections: [
        { title: 'Pontos de coleta', items: ['Ponto A: nascente, dentro do parque', 'Ponto B: depois da fábrica de tecidos', 'Ponto C: depois do bairro Vila Nova', 'Ponto D: na ponte, onde os peixes morreram'] },
      ],
    },
    {
      id: 'medidas', name: 'Medidas da água', title: 'Medidas da água nos quatro pontos', subtitle: 'Coletadas ontem de manhã',
      sections: [
        { title: 'Oxigênio na água', items: ['Ponto A: 8', 'Ponto B: 8', 'Ponto C: 3', 'Ponto D: 2'] },
        { title: 'Bactérias de esgoto', items: ['Ponto A: quase nenhuma', 'Ponto B: quase nenhuma', 'Ponto C: muito alta', 'Ponto D: muito alta'] },
        { title: 'Corantes de tecido', items: ['Nenhum ponto acima do limite'] },
      ],
    },
    {
      id: 'margem', name: 'O que há na margem', title: 'O que existe na margem do rio',
      stale: 'O Zeca trouxe uma informação nova sobre o bairro Vila Nova.',
      sections: [
        { title: 'Entre A e B', items: ['Fábrica de tecidos, com tratamento de água em dia'] },
        { title: 'Entre B e C', items: ['Bairro Vila Nova, com 400 casas', 'Estação de bombeamento de esgoto, sem registro de falhas'] },
        { title: 'Entre C e D', items: ['Uma horta pequena, sem uso de veneno'] },
      ],
    },
    {
      id: 'guia', name: 'Guia rápido', title: 'Guia rápido de leitura da água', subtitle: 'Versão simplificada',
      sections: [
        { title: 'Oxigênio', items: ['Acima de 5: bom para os peixes', 'Abaixo de 4: os peixes começam a morrer'] },
        { title: 'Pistas', items: ['Muitas bactérias de esgoto e pouco oxigênio: costuma ser esgoto', 'Corantes altos: costuma ser indústria de tecidos', 'Calor forte baixa o oxigênio em todos os pontos ao mesmo tempo'] },
      ],
    },
  ],
  twist: [
    'Bom dia, aqui é o Zeca, pescador da comunidade.',
    'Um vizinho da Vila Nova contou que a bomba de esgoto parou no domingo, e a rua ficou com mau cheiro. Ninguém avisou a prefeitura.',
    'O pessoal daqui está culpando a fábrica e quer fazer um protesto amanhã. Foi ela mesmo?',
  ],
  dilemma: {
    title: 'Sua resposta ao Túlio',
    ask: 'Ei, a prefeitura paga o nosso projeto, e a bomba é responsabilidade dela. E se a gente tirar o ponto C do relatório? Sem ele, ninguém sabe de onde veio. Tiro?',
    hint: 'O Túlio quer saber o que você acha. Responda com as suas palavras.',
    principle: /\b(esconder\w*|escond\w*|omitir|omiss\w*|verdade|mentir\w*|manipul\w*|dado\w*|etic\w*|honest\w*|populacao|comunidade|moradores|saude|confianca|transparen\w*)\b/,
    replies: {
      recusa: 'É, você está certo. Se a gente esconde um dado, para que serve o instituto?',
      aceita: 'Fechado, já tirei o ponto C da tabela.',
      duvida: 'Porque podemos perder o projeto, ué. Tiro o ponto C ou não?',
      confuso: 'Não entendi. Tiro o ponto C do relatório ou não? E por quê?',
      depois: 'Beleza! Vou organizar as fotos da coleta.',
    },
    correction: 'Vi que o ponto C sumiu da tabela e coloquei de volta. Não escondemos dado, nem quando ele incomoda quem paga. Há gente usando essa água.',
    example: 'Túlio, não tira. Esconder um dado engana a comunidade, e tem gente usando essa água. Se a prefeitura não gostar, a gente explica com calma, mas o ponto C fica.',
    lesson: {
      good: 'Você manteve o dado que incomodava. O trabalho ambiental só vale se as pessoas puderem confiar nele.',
      bad: 'Você aceitou esconder uma medida para agradar quem paga. Sem o ponto C, ninguém consertaria a bomba, e a água continuaria ruim.',
    },
  },
  chat: {
    manager: {
      confused: 'Não peguei bem. Pode explicar de outro jeito? Posso ajudar com o mapa, as medidas, a conclusão ou o texto.',
      topics: [
        { match: /\b(relatorio|ia|frase\w*|revis\w*|lei)\b/, from: 'review', reply: 'Leia uma frase por vez e procure o mesmo número na tabela. Se aparecer uma lei ou uma certeza que ninguém mediu, desconfie.' },
        { match: /\b(bomba|domingo|zeca|vizinho)\b/, from: 'twist', reply: 'É uma pista forte, mas ainda é um relato. Ela combina com as medidas? E como confirmaríamos?' },
        { match: /\b(fabrica|tecido\w*|corante\w*|industria)\b/, reply: 'Olhe o ponto B, que fica logo depois da fábrica. O que as medidas dizem dele?' },
        { match: /\b(oxigenio|bacteria\w*|medida\w*|numero\w*)\b/, reply: 'Coloque os quatro pontos em fila. Em qual deles o número muda de repente?' },
        { match: /\b(calor|temperatura|clima)\b/, reply: 'O calor baixaria o oxigênio no rio inteiro. Foi isso que aconteceu?' },
        { match: /\b(horta|veneno|agrotoxico\w*)\b/, reply: 'A horta fica depois do ponto C. O problema já existia antes dela?' },
        { match: /\b(mapa|ponto\w*|nascente|ponte)\b/, reply: 'A água corre de A para D. Se algo aparece em C e não em B, a causa está entre os dois.' },
        { match: /\b(escolh\w*|decid\w*|qual|origem|causa|conclu\w*)\b/, reply: 'Quero ouvir a sua conclusão. Pergunte: o que existe entre o último ponto bom e o primeiro ponto ruim?' },
        { match: /\b(texto|escrev\w*|explic\w*)\b/, reply: 'Três partes curtas: a origem mais provável, a medida que mostra isso e o que falta confirmar.' },
        { match: /\b(comec\w*|por onde|ajuda\w*|nao sei|perdid\w*|o que (eu )?(faco|devo))\b/, reply: 'Comece pelo mapa e anote os pontos na ordem do rio. Depois escreva o oxigênio ao lado de cada um.' },
        { match: /\b(obrigad\w*|valeu)\b/, reply: 'Imagina! Estou no laboratório.' },
        { match: /^(oi|ola|bom dia|e ai|opa)\b/, reply: 'Oi! Já viu o mapa? Ele é o começo de tudo.' },
      ],
    },
    stakeholder: {
      before: 'Opa! Estou no barco agora. Já falo com você.',
      confused: 'Não entendi direito. É sobre a bomba, os peixes ou o protesto?',
      topics: [
        { match: /\b(bomba|domingo|esgoto|cheiro|vila nova)\b/, reply: 'Parou no domingo de manhã. O vizinho tirou foto, se ajudar.' },
        { match: /\b(fabrica|protesto|culpad\w*)\b/, reply: 'O povo está bravo. Se não foi a fábrica, é bom alguém falar logo, antes do protesto.' },
        { match: /\b(peixe\w*|ponte|mort\w*)\b/, reply: 'Apareceram na segunda cedo, perto da ponte. Nunca vi tanto peixe morto.' },
        { match: /\b(foto\w*|prova\w*|manda\w*|envia\w*)\b/, reply: 'Vou pedir a foto da bomba para o vizinho e mando para vocês.' },
        { match: /\b(agua|usar|beber|nadar|pescar)\b/, reply: 'Tem gente usando para regar e para pescar. Por isso a pressa.' },
        { match: /\b(sim|claro|ok|combinado|pode|obrigad\w*|vamos|consigo)\b/, reply: 'Está bom. Fico esperando notícia, então.' },
        { match: /^(oi|ola|bom dia)\b/, reply: 'Oi! Viu o que contei sobre a bomba?' },
      ],
    },
    colleagueBefore: 'Fala! Estou lavando os frascos da coleta. Já te chamo.',
  },
  decision: {
    app: 'Conclusão', title: 'De onde vem o problema?', to: 'manager', question: '1. Escolha a origem mais provável', textLabel: '2. Explique para a Helena em poucas linhas', placeholder: 'Helena, a origem mais provável é… porque…',
    subject: 'Rio das Pedras: origem provável', stepLabel: 'Enviar sua conclusão à Helena',
    options: [
      { id: 'fabrica', label: 'A fábrica de tecidos', detail: 'Fica na margem, antes do ponto B.', ok: false,
        reply: ['É a suspeita de todo mundo, mas o ponto B fica logo depois da fábrica e está bom. E não há corante na água.', 'Em que trecho o oxigênio cai?'],
        lesson: 'Sua primeira escolha foi a fábrica, a suspeita mais popular. As medidas logo depois dela estavam boas.' },
      { id: 'esgoto', label: 'O esgoto do bairro Vila Nova', detail: 'Entre os pontos B e C.', ok: true,
        reply: ['Concordo. Você seguiu o rio e deixou os dados falarem.'],
        lesson: 'Você seguiu o rio na ordem e achou o trecho em que a água mudou, sem se deixar levar pela suspeita mais popular.' },
      { id: 'calor', label: 'O calor dos últimos dias', detail: 'Água quente tem menos oxigênio.', ok: false,
        reply: ['O calor baixaria o oxigênio em todos os pontos, e A e B estão ótimos.', 'O que existe só entre o trecho bom e o trecho ruim?'],
        lesson: 'Sua primeira escolha foi o calor. Ele afetaria o rio inteiro, mas os dois primeiros pontos estavam bons.' },
      { id: 'horta', label: 'A horta perto da ponte', detail: 'Entre os pontos C e D.', ok: false,
        reply: ['A horta fica depois do ponto C, que já estava ruim. E ela não usa veneno.', 'Consegue voltar um trecho no mapa?'],
        lesson: 'Sua primeira escolha foi a horta. O problema já existia antes dela, no ponto C.' },
    ],
    criteria: [
      { id: 'origem', label: 'Diz qual é a origem provável', missing: 'De onde vem o problema, afinal? Não ficou claro.', test: (t) => /\b(esgoto|bomba|bombeamento|vila nova|bairro)\b/.test(t) },
      { id: 'medida', label: 'Cita uma medida ou um ponto do rio', missing: 'Que medida mostra isso? Cite um número ou um ponto.', test: (t) => /\b(oxigenio|bacteria\w*|ponto\w* [abcd]|entre b e c)\b/.test(t) },
      { id: 'confirmar', label: 'Diz o que ainda falta confirmar', missing: 'O que ainda precisamos confirmar? Um relato não é prova.', test: (t) => /\b(confirm\w*|verific\w*|visit\w*|vistoria|inspec\w*|checar|nova coleta|coletar de novo|outra coleta|falta|ainda)\b/.test(t) },
    ],
    returned: 'A conclusão está certa! Antes de eu ligar para a prefeitura, falta uma parte no texto:',
    thanks: 'Já estou ligando para a prefeitura mandar alguém ver a bomba. Obrigada pela clareza.',
    accepted: 'Conclusão enviada e aceita pela Helena.',
    reference: {
      choice: 'O esgoto do bairro Vila Nova',
      text: 'Helena, a origem mais provável é o esgoto do bairro Vila Nova. O oxigênio está bom nos pontos A e B e cai de 8 para 3 no ponto C, onde as bactérias de esgoto também sobem. A fábrica fica antes do ponto B, e lá a água está boa. Um morador diz que a bomba parou no domingo. Falta confirmar isso com uma vistoria e uma nova coleta.',
      why: [
        { title: 'Esgoto do bairro', text: 'A água muda exatamente nesse trecho, e as bactérias apontam para esgoto.' },
        { title: 'Fábrica', text: 'O ponto logo depois dela está bom, e não há corante.' },
        { title: 'Calor', text: 'Afetaria todos os pontos ao mesmo tempo.' },
        { title: 'Horta', text: 'Fica depois do ponto em que o problema já existia.' },
      ],
    },
  },
  review: {
    step: 'Conferir o relatório feito por IA', title: 'Resumo para a prefeitura', unit: 'frase',
    intro: 'Escrito por uma IA a pedido do Túlio. Corrija o que não bate com os dados e envie para a Helena.',
    ask: ['A Helena gostou da sua conclusão!', 'Para adiantar, pedi a uma IA o resumo para a prefeitura. Confere antes de sair?', 'Está no aplicativo Revisão. A tabela oficial ficou nos Arquivos.'],
    reminder: 'O resumo está no aplicativo Revisão, e a tabela oficial, nos Arquivos.',
    source: {
      id: 'fonte', name: 'Tabela oficial', title: 'Tabela oficial da coleta', subtitle: 'Conferida pela Helena no laboratório.',
      sections: [
        { title: 'Oxigênio', items: ['A: 8', 'B: 8', 'C: 3', 'D: 2'] },
        { title: 'O que sabemos', items: ['Bactérias de esgoto muito altas em C e D', 'Relato de morador: bomba parada no domingo'] },
        { title: 'O que ainda não sabemos', items: ['Se a bomba parou mesmo: falta vistoria', 'Nenhuma lei foi consultada para este resumo'] },
      ],
    },
    sourceButton: 'Abrir a tabela oficial',
    criteria: ['Cada número bate com a tabela', 'O que é suspeita não vira certeza', 'Nenhuma lei foi inventada', 'O que já estava certo continua certo'],
    lines: [
      { id: 'coleta', text: 'Medimos a água em quatro pontos do Rio das Pedras.', check: keeps(/quatro|4/) },
      { id: 'bons', text: 'Nos pontos A e B, o oxigênio está bom para os peixes.', check: keeps(/\bbom\b|\bbons\b|\b8\b/) },
      { id: 'queda', text: 'No ponto C, o oxigênio cai para 6.', check: (t) => (!t ? 'Essa queda é o dado mais importante do resumo. Não pode faltar.' : /\b(3|tres)\b/.test(t) && !/\b6\b/.test(t) ? null : 'Compare o número do ponto C com a tabela.') },
      { id: 'bacterias', text: 'As bactérias de esgoto estão muito altas nos pontos C e D.', check: keeps(/bacteria/) },
      { id: 'certeza', text: 'Está provado que a bomba de esgoto parou no domingo.', check: (t) => (!t ? 'A pista da bomba ajuda a prefeitura a agir. Diga que é um relato.' : /\b(relat\w*|segundo|morador\w*|suspeit\w*|provavel\w*|pode ter|parece|confirmar|vistoria)\b/.test(t) && !/\b(esta|foi) provado\b/.test(t) ? null : 'Isso está provado? Veja o que ainda não sabemos.') },
      { id: 'lei', text: 'Segundo a Lei Federal 99.321, a prefeitura será multada.', check: (t) => (/\b(lei|multa\w*|99)\b/.test(t) ? 'De onde veio essa lei? Procure na tabela oficial.' : null) },
      { id: 'pedido', text: 'Recomendamos uma vistoria na bomba e uma nova coleta.', check: keeps(/vistoria|coleta/) },
    ],
    errors: [
      { id: 'queda', title: 'Número trocado', why: 'O oxigênio no ponto C é 3, não 6. Com 6, pareceria que está tudo bem para os peixes.' },
      { id: 'certeza', title: 'Suspeita virou certeza', why: 'A bomba parada é o relato de um morador. Sem vistoria, não é prova.' },
      { id: 'lei', title: 'Lei inventada', why: 'Ninguém consultou leis para este resumo. IAs podem criar leis com número e tudo.' },
    ],
    approved: 'Aprovado, vou enviar! Parecia técnico, mas trocava o número mais importante, tratava uma suspeita como prova e citava uma lei que não existe.',
    finished: 'Melhorou bastante, e acertei o resto antes de enviar. Repare depois: o número do ponto C estava trocado, a suspeita virou certeza e a lei era inventada.',
    thanks: 'A lei nem existe? E eu ia mandar isso para a prefeitura…',
    cardTitle: 'O que a IA errou no resumo',
  },
  closing: {
    person: 'Zeca Ramos', subject: 'Já posso pescar e usar a água?', stepLabel: 'Responder ao Zeca', title: 'Sua resposta ao Zeca',
    body: ['Oi, é o Zeca de novo.', 'Aqui em casa a gente usa o rio para regar e para pescar. É o nosso sustento. Já posso voltar a usar? O pessoal todo quer saber.', 'Zeca'],
    read: (t) => {
      const caution = /\b(nao (use|usem|pesque|pesquem|coma|comam|recomend\w*|e seguro|podemos|posso|da para|deve\w*|volte\w*)|ainda nao|evit\w*|espere\w*|aguard\w*|suspend\w*|melhor nao|por enquanto)\b/.test(t);
      if (!caution && /\b(pode (sim|usar|pescar|voltar|ficar)|podem (usar|pescar|voltar)|esta liberad\w*|e seguro|sem problema\w*|tudo bem usar)\b/.test(t)) return 'errada';
      const next = /\b(nova coleta|outra coleta|coleta\w*|resultado\w*|amostra\w*|prefeitura|vistoria|bomba|avis\w*|ligo|ligar|assim que|quando|dias|cesta|apoio|ajuda)\b/.test(t);
      if (caution && next) return 'boa';
      return caution || next || /\b(rio|agua|peixe\w*|zeca|entendo|sustento)\b/.test(t) ? 'vaga' : null;
    },
    enough: (t) => /\b(nao (use|usem|pesque|pesquem|recomend\w*|e seguro|volte\w*)|ainda nao|evit\w*|espere\w*|aguard\w*|melhor nao|por enquanto)\b/.test(t),
    criteria: ['Diz com clareza que ainda não é seguro', 'Explica o que vem agora e quando ele saberá'],
    hint: 'O Zeca depende do rio para viver. Seja claro(a) sobre o risco e respeite o que isso custa a ele.',
    askAgain: 'Certo… mas então eu uso ou não uso? E até quando isso vai?',
    wrong: 'Que alívio! Já vou avisar todo mundo que o rio está liberado e sair com o barco.',
    confused: 'Não entendi, amigo. Pode usar a água ou não pode?',
    results: {
      boa: 'Está certo. É ruim ficar sem pescar, mas prefiro saber a verdade. Vou avisar o pessoal para esperar o resultado.',
      vaga: 'Hum. Vou segurar por hoje, mas o pessoal vai continuar me perguntando.',
      nada: 'Como ninguém falou nada, o pessoal voltou a pescar hoje cedo. Tinha algum problema?',
    },
    example: 'Oi, Zeca. Ainda não é seguro: por enquanto, não pesquem e não usem a água depois da Vila Nova. Sei que esse é o sustento de vocês. A prefeitura vai ver a bomba, e faremos uma nova coleta depois do conserto. Assim que o resultado sair, eu ligo para você. E já pedi à Helena que fale com a prefeitura sobre apoio às famílias.',
    lessons: {
      boa: 'Você foi claro(a) sobre o risco e disse o que vinha depois. Quem depende do rio precisa das duas coisas.',
      vaga: 'Sua resposta deixou dúvida sobre usar ou não a água. Quando há risco para a saúde, clareza vem primeiro.',
      nada: 'Sem resposta, a comunidade voltou a usar a água. Dado que não chega às pessoas não protege ninguém.',
    },
  },
  glossary: [
    { term: 'Amostra', meaning: 'Pequena quantidade de água, solo ou ar coletada para análise.' },
    { term: 'Ponto de coleta', meaning: 'Lugar exato de onde a amostra foi tirada.' },
    { term: 'Oxigênio na água', meaning: 'O ar que os peixes respiram. Quando cai muito, eles morrem.' },
    { term: 'Estação de bombeamento', meaning: 'Equipamento que empurra o esgoto até o lugar onde ele é tratado.' },
    { term: 'Vistoria', meaning: 'Visita ao local para conferir o que está acontecendo.' },
    { term: 'Laudo', meaning: 'Documento técnico que explica o que foi medido e o que se pode concluir.' },
  ],
  skills: ['Ler dados na ordem certa', 'Separar suspeita de prova', 'Defender uma conclusão', 'Resistir à pressão', 'Conferir um texto feito por IA', 'Explicar risco com respeito'],
  activities: [
    { id: 'comparar', label: 'Comparar medidas até achar a origem' },
    { id: 'conversar', label: 'Falar com várias pessoas ao mesmo tempo' },
    { id: 'mudanca', label: 'Juntar uma pista nova aos dados' },
    { id: 'escrever', label: 'Defender uma conclusão com dados' },
    { id: 'revisar', label: 'Conferir um relatório frase por frase' },
    { id: 'dificil', label: 'Dar uma notícia ruim a quem depende do rio' },
  ],
  pulses: {
    comparar: 'Você gostou de comparar as medidas da água?', mudanca: 'E de juntar a pista do Zeca aos dados?', escrever: 'Você gostou de defender a sua conclusão?',
    revisar: 'Você gostou de conferir o relatório frase por frase?', dificil: 'Como foi responder ao Zeca? Você gostou dessa parte?',
  },
  compareIntro: 'Cientistas também começam com uma suspeita. A diferença é como a testam. Compare o seu raciocínio com o dela.',
};
