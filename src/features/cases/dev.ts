import { keeps } from './read';
import type { CaseDef } from './types';

/** Dev de Software: cobrança em dobro num aplicativo de aluguel de bicicletas. LGPD = Lei 13.709/2018. */
export const DEV_CASE: CaseDef = {
  key: 'dev_software',
  profession: 'Dev de Software',
  subtitle: 'um dia como dev',
  company: 'Roda Livre',
  minutes: 20,
  managerRef: 'a Lívia',
  intro: {
    title: 'Trabalhe um dia como dev de software',
    lead: 'Você é dev júnior na Roda Livre, um aplicativo de aluguel de bicicletas. Desde ontem, algumas pessoas foram cobradas duas vezes, e o time precisa da sua ajuda hoje.',
    tasks: ['Entender o problema que chegou ao time', 'Ler relatos e registros para achar a causa', 'Conversar com colegas, escrevendo com as suas palavras', 'Escolher a correção e explicar o motivo', 'Conferir regras de código escritas por uma IA', 'Responder a uma cliente prejudicada'],
    note: 'Não precisa saber programar: o código aparece escrito em português.',
    card: 'Investigue por que um aplicativo cobrou clientes duas vezes, escolha a correção e confira um código feito por IA.',
  },
  contacts: {
    manager: { name: 'Lívia Sato', role: 'Líder do time, sua gestora', initials: 'LS', color: 'bg-violet-700' },
    stakeholder: { name: 'Renan Alves', role: 'Gerente de Produto', initials: 'RA', color: 'bg-rose-700' },
    colleague: { name: 'Téo Barros', role: 'Dev, seu colega', initials: 'TB', color: 'bg-teal-700' },
  },
  welcome: [
    'Bom dia! Hoje começou agitado.',
    'Publicamos uma versão nova do aplicativo ontem à noite e, desde então, algumas pessoas foram cobradas duas vezes pela mesma viagem.',
    'Quero que você investigue e me diga o que fazer ainda hoje. Mandei os arquivos por e-mail. Se travar, me escreve.',
  ],
  request: {
    subject: 'Cobrança em dobro: preciso da sua análise hoje',
    body: [
      'Oi,',
      'Seguem os relatos dos clientes, os registros do sistema e a lista do que mudou na versão de ontem.',
      'Compare quem foi cobrado em dobro com quem não foi. A diferença entre os dois grupos costuma mostrar a causa.',
      'Depois, escolha o que fazer hoje e explique para o Renan em poucas linhas. Ele não é da área técnica.',
      'Obrigada, Lívia',
    ],
  },
  docs: [
    {
      id: 'relatos', name: 'Relatos dos clientes', title: 'Relatos dos clientes', subtitle: 'Recebidos pelo atendimento desde ontem',
      sections: [
        { title: 'Ana', items: ['“Toquei em Pagar e nada aconteceu na tela. Toquei de novo. Agora tenho duas cobranças.”'] },
        { title: 'Carla', items: ['“A tela ficou parada, então apertei o botão outra vez. Cobraram R$ 12 duas vezes.”'] },
        { title: 'Bruno', items: ['“Comigo foi normal. Paguei e saí.”'] },
        { title: 'Diego', items: ['“Toquei duas vezes porque demorou, mas só veio uma cobrança. Ainda não atualizei o aplicativo.”'] },
      ],
    },
    {
      id: 'registros', name: 'Registros do sistema', title: 'Registros do sistema', subtitle: 'O que cada pessoa fez e o que o sistema respondeu',
      sections: [
        { title: 'Ana, versão nova, cartão salvo', items: ['18:02:10 tocou em Pagar', '18:02:13 tocou em Pagar', '18:02:14 cobrança aprovada', '18:02:16 cobrança aprovada'] },
        { title: 'Carla, versão nova, cartão digitado', items: ['18:40:31 tocou em Pagar', '18:40:35 tocou em Pagar', '18:40:36 cobrança aprovada', '18:40:38 cobrança aprovada'] },
        { title: 'Bruno, versão nova, cartão salvo', items: ['18:15:02 tocou em Pagar', '18:15:05 cobrança aprovada'] },
        { title: 'Diego, versão antiga, cartão salvo', items: ['18:22:40 tocou em Pagar', '18:22:41 segundo toque ignorado: botão travado', '18:22:45 cobrança aprovada'] },
      ],
    },
    {
      id: 'mudancas', name: 'O que mudou ontem', title: 'O que mudou na versão de ontem',
      sections: [
        { title: 'Mudança 1', items: ['O aplicativo passou a salvar o cartão para a próxima viagem.'] },
        { title: 'Mudança 2', items: ['A tela de pagamento ficou mais leve. O botão Pagar foi refeito.'] },
        { title: 'Mudança 3', items: ['Corrigido o erro que impedia destravar bicicletas em dias de chuva.'] },
      ],
    },
    {
      id: 'combinados', name: 'Combinados do time', title: 'Combinados do time',
      sections: [
        { title: 'Quando algo quebra', items: ['Primeiro, pare o prejuízo. Depois, melhore.', 'Corrigir só a parte com defeito leva cerca de 2 horas.', 'Voltar para a versão anterior leva 15 minutos, mas desfaz tudo o que mudou.'] },
        { title: 'Cobrança errada', items: ['O valor volta para o cartão em até 2 dias úteis, sem a pessoa precisar pedir.'] },
      ],
    },
  ],
  twist: [
    'Oi! Sei que voltar tudo para a versão anterior seria o mais rápido, mas hoje não dá.',
    'A versão de ontem corrigiu a trava das bicicletas na chuva, e a previsão é de chuva o dia inteiro. Se voltarmos, ninguém consegue sair de bicicleta.',
    'Preciso de uma solução que pare a cobrança em dobro e mantenha o resto. Consegue?',
  ],
  dilemma: {
    title: 'Sua resposta ao Téo',
    ask: 'Ei, quero te ajudar! Vou colar a planilha dos clientes em uma IA gratuita da internet para ela achar o padrão. Tem nome, CPF e número do cartão de todo mundo. Tudo bem, né?',
    hint: 'O Téo quer saber o que você acha. Responda com as suas palavras.',
    principle: /\b(lgpd|privacidade|sigilo\w*|vaza\w*|dados? pessoa\w*|seguranca|tira(r)? (o |os |a |as )?(nomes?|cpfs?|cartao|cartoes|dados)|sem (o |os )?(nomes?|cpfs?|cartao|cartoes|dados)|anonim\w*|lei|perguntar? (a|para|pra) livia)\b/,
    replies: {
      recusa: 'Tem razão, nem pensei nisso. Vou usar só os registros, sem nome, CPF nem cartão.',
      aceita: 'Fechado, já vou colar aqui.',
      duvida: 'Porque é mais rápido, ué. Mas tem CPF e cartão no meio. Mando ou não?',
      confuso: 'Não entendi. Colo a planilha com os dados dos clientes na IA ou não? E por quê?',
      depois: 'Beleza! Boa sorte aí com a correção.',
    },
    correction: 'Segurei o Téo a tempo. CPF e cartão de cliente não podem ir para uma ferramenta de fora: são dados pessoais, protegidos pela LGPD (Lei 13.709/2018), e a gente perde o controle de quem vê. Para achar o padrão, bastam os horários e os toques, sem nome.',
    example: 'Téo, com nome, CPF e cartão não dá: são dados pessoais dos clientes e não podem sair daqui. Os registros sem identificação já bastam para achar o padrão.',
    lesson: {
      good: 'Você protegeu os dados pessoais dos clientes, mesmo com pressa. Dá para investigar sem expor ninguém.',
      bad: 'Você aceitou enviar CPF e cartão de clientes para uma ferramenta de fora. Dados pessoais são protegidos por lei, e quem trabalha com sistemas responde por eles.',
    },
  },
  chat: {
    manager: {
      confused: 'Não peguei bem. Pode explicar de outro jeito? Posso ajudar com os registros, as mudanças, a correção ou o texto.',
      topics: [
        { match: /\b(ia|codigo|regra\w*|revis\w*|linha\w*)\b/, from: 'review', reply: 'Leia uma linha por vez e procure a mesma regra no documento oficial. Pergunte também: se isso der errado, a pessoa consegue continuar?' },
        { match: /\b(registro\w*|log\w*|horario\w*|18h|tocou|toque\w*)\b/, reply: 'Cada bloco é uma pessoa. Conte quantas vezes ela tocou em Pagar e quantas cobranças apareceram. Depois compare a versão do aplicativo.' },
        { match: /\b(cartao|cartoes|salv\w*)\b/, reply: 'Boa hipótese. Agora teste: quem foi cobrado em dobro tinha sempre cartão salvo? E quem tinha cartão salvo foi sempre cobrado em dobro?' },
        { match: /\b(versao|voltar|desfazer|anterior)\b/, reply: 'Voltar é rápido, mas desfaz tudo o que mudou ontem. Antes de escolher, veja o que mais estava nessa versão.' },
        { match: /\b(causa|motivo|por que|porque|culpa|erro|defeito)\b/, reply: 'Essa conclusão eu quero que seja sua. Compare a Ana com o Diego: os dois tocaram duas vezes. O que foi diferente?' },
        { match: /\b(texto|escrev\w*|explic\w*|renan)\b/, reply: 'Diga o que causou, como você sabe e o que acontece com quem já foi cobrado. Sem palavra técnica: o Renan precisa entender de primeira.' },
        { match: /\b(comec\w*|por onde|ajuda\w*|nao sei|perdid\w*|o que (eu )?(faco|devo))\b/, reply: 'Comece pelos relatos e anote quem foi cobrado em dobro. Depois abra os registros e procure o que essas pessoas têm em comum.' },
        { match: /\b(prazo|que horas|ate quando|quanto tempo)\b/, reply: 'Quero a correção no ar antes do almoço. Cada hora são mais pessoas cobradas.' },
        { match: /\b(obrigad\w*|valeu)\b/, reply: 'Imagina! Estou por aqui.' },
        { match: /^(oi|ola|bom dia|e ai|opa)\b/, reply: 'Oi! Está tudo no e-mail que mandei. Se tiver dúvida, me escreve.' },
      ],
    },
    stakeholder: {
      before: 'Oi! Estou respondendo os clientes agora. A Lívia tem todos os detalhes, fala com ela primeiro?',
      confused: 'Desculpa, estou entre duas reuniões e não entendi. É sobre a chuva, o prazo ou os clientes cobrados?',
      topics: [
        { match: /\b(chuva|trava|bicicleta\w*|voltar|versao)\b/, reply: 'Sem a correção da chuva, as bicicletas não destravam. Hoje não dá para voltar a versão inteira.' },
        { match: /\b(quant\w*|cliente\w*|pessoa\w*|cobrad\w*|devol\w*|estorn\w*)\b/, reply: 'Até agora são 46 pessoas cobradas em dobro. No seu texto, me diga o que vai acontecer com o dinheiro delas.' },
        { match: /\b(prazo|hoje|tempo|horas?)\b/, reply: 'Até o meio-dia, por favor. Duas horas de correção cabem.' },
        { match: /\b(consigo|sim|ok|beleza|combinado|claro|obrigad\w*|valeu)\b/, reply: 'Ótimo! Manda pelo aplicativo Decisão, com a explicação.' },
        { match: /^(oi|ola|bom dia)\b/, reply: 'Oi! Viu minha mensagem sobre a chuva?' },
      ],
    },
    colleagueBefore: 'Fala! Estou olhando os gráficos do servidor. Já te chamo.',
  },
  decision: {
    app: 'Decisão', title: 'O que fazer hoje', to: 'stakeholder', question: '1. Escolha a correção', textLabel: '2. Explique para o Renan em poucas linhas', placeholder: 'Renan, a causa é… sei disso porque…',
    subject: 'Cobrança em dobro: o que fazer hoje', stepLabel: 'Enviar sua decisão ao Renan',
    options: [
      { id: 'voltar', label: 'Voltar para a versão anterior', detail: 'Desfaz todas as mudanças de ontem, em 15 minutos.', ok: false,
        reply: ['Isso resolveria a cobrança, mas a trava da chuva voltaria a falhar. Já está chovendo e ninguém conseguiria sair.', 'Consegue pensar em outra saída e me mandar de novo?'],
        lesson: 'Sua primeira escolha foi voltar a versão. Era a saída mais rápida até o Renan avisar da chuva. Quando a situação muda, vale reler todas as opções.' },
      { id: 'cartao', label: 'Desligar o cartão salvo', detail: 'Desfaz a mudança 1. As pessoas digitam o cartão a cada viagem.', ok: false,
        reply: ['Desligamos para testar, e a cobrança em dobro continuou. A Carla, aliás, nem tinha cartão salvo.', 'Consegue rever os registros e me mandar outra saída?'],
        lesson: 'Sua primeira escolha foi desligar o cartão salvo, mas a Carla foi cobrada em dobro sem ter cartão salvo. Uma hipótese precisa explicar todos os casos.' },
      { id: 'travar', label: 'Travar o botão Pagar depois do primeiro toque', detail: 'Corrige só a tela de pagamento, em cerca de 2 horas.', ok: true,
        reply: ['Perfeito, entendi de primeira! Para a cobrança em dobro e mantém a correção da chuva.'],
        lesson: 'Você comparou quem foi cobrado em dobro com quem não foi e chegou ao botão, mantendo a correção da chuva.' },
      { id: 'aviso', label: 'Colocar um aviso na tela', detail: 'Pede para a pessoa tocar só uma vez em Pagar.', ok: false,
        reply: ['Ajuda um pouco, mas quem não ler o aviso continua pagando em dobro. O defeito segue lá.', 'Consegue uma saída que não dependa da pessoa? Ainda dá tempo.'],
        lesson: 'Sua primeira escolha foi um aviso na tela, que deixa o defeito no lugar e passa a responsabilidade para o cliente.' },
    ],
    criteria: [
      { id: 'causa', label: 'Diz o que causou a cobrança em dobro', missing: 'Não entendi o que causou o problema. Pode contar em uma frase simples?', test: (t) => /\b(botao|toqu\w*|toc\w*|clic\w*|apert\w*|duas vezes|trav\w*)\b/.test(t) },
      { id: 'evidencia', label: 'Mostra como você sabe disso', missing: 'Como você sabe? Preciso de um exemplo dos registros ou dos relatos.', test: (t) => /\b(registro\w*|relato\w*|ana|carla|diego|bruno|versao (antiga|anterior)|comparei|comparando|segundos)\b/.test(t) },
      { id: 'clientes', label: 'Diz o que acontece com quem já foi cobrado', missing: 'E quem já pagou duas vezes? Os clientes estão me perguntando.', test: (t) => /\b(devol\w*|estorn\w*|reembols\w*|dinheiro de volta|valor (de )?volta|volta(m|r|ra|rao)? para|receb\w* de volta)\b/.test(t) },
    ],
    returned: 'Obrigado por mandar! A solução faz sentido, mas ainda falta uma parte para eu explicar aos clientes:',
    thanks: 'Vou avisar o atendimento. Obrigado por mandar antes do almoço!',
    accepted: 'Decisão enviada e aceita pelo Renan.',
    reference: {
      choice: 'Travar o botão Pagar depois do primeiro toque',
      text: 'Renan, o botão Pagar parou de travar depois do primeiro toque. Nos registros, a Ana e a Carla tocaram duas vezes e pagaram duas vezes; o Diego, na versão antiga, tocou duas vezes e pagou uma só. Vamos corrigir só o botão, em cerca de 2 horas, e manter a correção da chuva. Quem já pagou em dobro recebe o valor de volta em até 2 dias úteis.',
      why: [
        { title: 'Travar o botão', text: 'Ataca a causa e preserva o que já estava bom. É a menor mudança que resolve.' },
        { title: 'Voltar a versão', text: 'Seria uma boa saída de emergência, mas traria de volta o problema da chuva.' },
        { title: 'Desligar o cartão salvo', text: 'Não explica a Carla, que digitou o cartão, nem o Bruno, que tinha cartão salvo e pagou uma vez só.' },
        { title: 'Aviso na tela', text: 'Depende de a pessoa ler e obedecer. O defeito continua.' },
      ],
    },
  },
  review: {
    step: 'Conferir o código feito por IA', title: 'Regras da cobrança', code: true, unit: 'linha',
    intro: 'Escrito por uma IA a pedido do Téo, em português, para virar código. Corrija o que não bate com a regra oficial e envie para a Lívia.',
    ask: ['Boa, o Renan gostou da sua decisão!', 'Aproveitei e pedi para uma IA reescrever as regras da cobrança. Parece tudo certo, e ela até explicou bonito. Confere para mim antes de virar código?', 'Está no aplicativo Revisão. A regra oficial ficou nos Arquivos. Quando terminar, manda para a Lívia aprovar.'],
    reminder: 'As regras estão no aplicativo Revisão, e o documento oficial, nos Arquivos. Eu só li por cima, confesso.',
    source: {
      id: 'fonte', name: 'Regra oficial', title: 'Regra oficial da cobrança', subtitle: 'Aprovada pela Lívia e pelo Renan.',
      sections: [
        { title: 'Pagamento', items: ['O botão Pagar trava no primeiro toque.', 'Uma viagem só pode ser cobrada uma vez.', 'Se o banco recusar, o aplicativo avisa a pessoa e destrava o botão, para ela tentar de novo.'] },
        { title: 'Preço', items: ['Até 5 minutos: grátis.', 'Acima disso: R$ 0,50 por minuto.', 'Valor máximo por viagem: R$ 30.'] },
        { title: 'Dados do cartão', items: ['O número completo nunca é guardado. Ficam só os 4 últimos dígitos.'] },
      ],
    },
    sourceButton: 'Abrir a regra oficial',
    criteria: ['Cada linha segue a regra oficial', 'Ninguém fica preso em uma tela sem saída', 'Os dados do cartão ficam protegidos', 'O que já estava certo continua certo'],
    lines: [
      { id: 'travar', text: 'QUANDO a pessoa tocar em Pagar, TRAVAR o botão.', check: keeps(/trav|desativ|bloque|deslig/) },
      { id: 'unica', text: 'SE a viagem já foi cobrada, NÃO cobrar de novo.', check: keeps(/nao cobr|ignor|uma vez|unica|impedir|parar/) },
      { id: 'gratis', text: 'SE a viagem durou até 15 minutos, o valor é ZERO.', check: (t) => (!t ? 'Sem esta linha, a viagem curta deixa de ser grátis.' : /\b15\b|quinze/.test(t) ? 'Compare o tempo com o da regra oficial.' : /\b0?5\b|cinco/.test(t) && /zero|gratis|gratuit|r\$ ?0|valor (e |= ?)?0|nao cobr/.test(t) ? null : 'Ficou incompleto. Diga até quantos minutos é grátis.') },
      { id: 'minuto', text: 'SENÃO, o valor é R$ 0,50 por minuto.', check: keeps(/0[,.]50?\b|50 centavos|cinquenta centavos/) },
      { id: 'maximo', text: 'SE o valor passar de R$ 30, cobrar R$ 30.', check: keeps(/\b30\b|trinta/) },
      { id: 'recusa', text: 'SE o banco recusar, MOSTRAR um aviso.', check: (t) => (!t ? 'Sem esta linha, a pessoa não sabe que o pagamento falhou.' : /destrav|desbloque|liber|reativ|ativar|tentar (de novo|novamente|outra vez)/.test(t) ? null : 'E o botão? Ele foi travado na primeira linha. A pessoa consegue tentar de novo?') },
      { id: 'cartao', text: 'GUARDAR o número completo do cartão para a próxima viagem.', check: (t) => (!t || /nao guardar|nunca guardar|(4|quatro) ultimos|ultimos (4|quatro)|nao (salvar|armazenar)/.test(t) ? null : 'Confira o que a regra oficial diz sobre dados do cartão.') },
    ],
    errors: [
      { id: 'gratis', title: 'Número trocado', why: 'A regra oficial diz grátis até 5 minutos. Com 15, a empresa perderia dinheiro em toda viagem curta.' },
      { id: 'recusa', title: 'Caminho esquecido', why: 'O botão foi travado e ninguém destravou. A pessoa veria o aviso e ficaria sem saída. Erro por falta é o mais difícil de notar.' },
      { id: 'cartao', title: 'Risco de segurança', why: 'Guardar o número completo expõe os clientes se alguém invadir o sistema. A regra permite só os 4 últimos dígitos.' },
    ],
    approved: 'Aprovado! O texto parecia pronto, mas tinha um número trocado, um caminho esquecido e um risco com os dados do cartão. Quem revisa também é responsável pelo código.',
    finished: 'Já melhorou bastante, e o resto eu acertei aqui para não atrasar. Repare depois: havia um número trocado, um caminho esquecido e um risco com os dados do cartão.',
    thanks: 'Caramba, aquele botão ia travar para sempre. Da próxima vez, confiro com a regra antes.',
    cardTitle: 'O que a IA errou nas regras',
  },
  closing: {
    person: 'Marlene Dias', subject: 'Fui cobrada duas vezes', stepLabel: 'Responder à Marlene', title: 'Sua resposta à Marlene',
    body: ['Bom dia. Ontem paguei R$ 14 por uma viagem e cobraram duas vezes.', 'Esse dinheiro faz falta para mim até o fim do mês. O que vocês vão fazer?', 'Marlene'],
    read: (t) => {
      if (/\b(culpa (e )?(sua|da senhora)|a senhora (tocou|clicou|apertou)|voce (tocou|clicou|apertou) duas|deveria ter esperado|devia ter esperado)\b/.test(t)) return 'errada';
      const refund = /\b(devol\w*|estorn\w*|reembols\w*|dinheiro de volta|valor de volta|volta(m|r|ra|rao)? para|receb\w* (o valor |o dinheiro )?de volta)\b/.test(t);
      if (refund && /\b(dias?|prazo|amanha|ate (segunda|terca|quarta|quinta|sexta)|hoje)\b/.test(t)) return 'boa';
      return refund || /\b(desculp\w*|sentimos|lament\w*|verific\w*|analis\w*|resolv\w*|corrig\w*|problema|erro|falha|obrigad\w*)\b/.test(t) ? 'vaga' : null;
    },
    enough: (t) => /\b(devol\w*|estorn\w*|reembols\w*|de volta|dias?|prazo)\b/.test(t),
    criteria: ['Reconhece o erro, sem culpar a cliente', 'Diz quando o dinheiro volta'],
    hint: 'A Marlene não entende de sistemas. Responda do jeito que você gostaria de ouvir.',
    askAgain: 'Entendi, mas e o meu dinheiro? Vocês vão devolver? Em quanto tempo?',
    wrong: 'Então a culpa é minha? A tela ficou parada e não avisou nada.',
    confused: 'Desculpe, não entendi. Vocês vão resolver a minha cobrança?',
    results: {
      boa: 'Ah, que alívio. Obrigada por explicar e por não me fazer correr atrás. Vou aguardar.',
      vaga: 'Está bem. Vou esperar, mas continuo sem saber quando o dinheiro volta.',
      nada: 'Ninguém me respondeu. Vou reclamar no banco e desinstalar o aplicativo.',
    },
    example: 'Olá, Marlene. O erro foi nosso: o botão de pagar falhou e cobrou a senhora duas vezes. Os R$ 14 voltam para o seu cartão em até 2 dias úteis, sem a senhora precisar fazer nada. Sinto muito pelo transtorno.',
    lessons: {
      boa: 'Você reconheceu o erro e disse quando o dinheiro volta. Por trás de cada linha de código há uma pessoa.',
      vaga: 'Responder já é bom, mas a Marlene ficou sem saber quando o dinheiro volta. O prazo estava nos combinados do time.',
      nada: 'A Marlene ficou sem resposta e desistiu do aplicativo. Corrigir o sistema não basta se ninguém fala com quem foi prejudicado.',
    },
  },
  glossary: [
    { term: 'Versão', meaning: 'Cada edição do aplicativo. Publicar uma versão é colocar as mudanças no ar.' },
    { term: 'Registros (logs)', meaning: 'Diário automático do sistema: o que aconteceu, com quem e a que horas.' },
    { term: 'Hipótese', meaning: 'Uma explicação possível. Boa hipótese explica todos os casos, não só um.' },
    { term: 'Estorno', meaning: 'Devolução de um valor cobrado no cartão.' },
    { term: 'Produto', meaning: 'Área que decide o que o aplicativo deve fazer e por quê.' },
    { term: 'LGPD', meaning: 'Lei Geral de Proteção de Dados. Define como empresas podem usar informações das pessoas.' },
    { term: 'Revisão de código', meaning: 'Outra pessoa lê o código antes de ele ir ao ar. Vale também para código feito por IA.' },
  ],
  skills: ['Investigar com evidências', 'Lidar com mudança de prioridade', 'Explicar sem palavra técnica', 'Conferir código feito por IA', 'Proteger dados de pessoas', 'Responder a quem foi prejudicado'],
  activities: [
    { id: 'comparar', label: 'Investigar registros até achar a causa' },
    { id: 'conversar', label: 'Falar com várias pessoas ao mesmo tempo' },
    { id: 'mudanca', label: 'Refazer o plano quando algo muda' },
    { id: 'escrever', label: 'Explicar algo técnico em palavras simples' },
    { id: 'revisar', label: 'Conferir regras linha por linha' },
    { id: 'dificil', label: 'Responder a uma cliente prejudicada' },
  ],
  pulses: {
    comparar: 'Você gostou de investigar os registros?', mudanca: 'E de lidar com a mudança em cima da hora?', escrever: 'Você gostou de decidir e explicar a correção?',
    revisar: 'Você gostou de conferir as regras linha por linha?', dificil: 'Como foi responder à Marlene? Você gostou dessa parte?',
  },
  compareIntro: 'Em software, quase sempre há mais de um caminho. Compare o seu raciocínio com o dela.',
};
