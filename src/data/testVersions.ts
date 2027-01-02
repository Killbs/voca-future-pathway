import { enneagramTestSequence } from './enneagramTestSequence';

/**
 * As três versões do teste, por momento de vida. Muda só a cena e a linguagem:
 * cada opção continua ligada ao mesmo tipo, na mesma pergunta e na mesma ordem
 * de `enneagramTestSequence`, então o cálculo e a cobertura entre tipos não
 * mudam (ver docs/eneagrama-teste-completo.md, seção 10). Os ícones são da
 * cena, nunca da opção, para não induzir a resposta.
 */
export type Moment = 'escola' | 'faculdade' | 'mudanca';

export const MOMENTS: Record<Moment, { label: string; detail: string; result: string }> = {
  escola: {
    label: 'Estou na escola ou me preparando para o vestibular',
    detail: 'Cenas de turma, provas e amigos',
    result: 'Você não precisa decidir nada hoje. Use as áreas abaixo como pontos de partida para experimentar.',
  },
  faculdade: {
    label: 'Estou na faculdade ou em um curso',
    detail: 'Cenas de trabalhos, estágio e projetos',
    result: 'Compare as áreas abaixo com o que você estuda hoje. O que combina e o que ficou de fora?',
  },
  mudanca: {
    label: 'Já trabalho e penso em mudar de caminho',
    detail: 'Cenas de trabalho e recomeço',
    result: 'Compare as áreas abaixo com o que você já sabe fazer. Mudar não é começar do zero.',
  },
};

export const MIN_AGE = 12;
export const MAX_AGE = 100;

/** Sugestão pela idade; a pessoa confirma ou troca. */
export const suggestMoment = (age: number): Moment => (age <= 17 ? 'escola' : age <= 24 ? 'faculdade' : 'mudanca');

interface Scene { text: string; options: Record<number, string> }
interface Version { questions: Record<number, Scene>; statements: Record<string, string> }

export const TEST_VERSIONS: Record<Moment, Version> = {
  escola: {
    questions: {
      1: { text: 'Trabalho em grupo valendo nota. O que importa mais para você?', options: {
        1: 'Que fique bem-feito, do jeito certo, sem erro bobo.', 2: 'Que todo mundo se ajude e ninguém fique de fora.', 3: 'Que a gente mande muito bem e as pessoas percebam.' } },
      2: { text: 'Se você pudesse inventar a aula perfeita, como ela seria?', options: {
        4: 'Um espaço para criar do meu jeito, sem copiar ninguém.', 5: 'Com tempo para mergulhar em um assunto até entender tudo.', 6: 'Com regras claras, para eu saber o que esperam de mim.' } },
      3: { text: 'Chegou um convite para algo que você nunca fez. E aí?', options: {
        7: 'Já quero! E, se der, topo outras três coisas também.', 8: 'Se eu entrar, é para tomar a frente e fazer dar certo.', 9: 'Vou com calma e vejo se encaixa, sem criar confusão com ninguém.' } },
      4: { text: 'O que faz você caprichar em um trabalho ou projeto?', options: {
        1: 'Saber que está certo, sem nada fora do lugar.', 4: 'Ver que ficou com a minha cara, diferente de todos.', 7: 'A graça de testar algo novo enquanto faço.' } },
      5: { text: 'Você está estudando para a prova, e um amigo pede ajuda. O que você faz?', options: {
        2: 'Paro tudo e ajudo. Gosto de saber que fui útil.', 5: 'Ajudo se for rápido, porque preciso do meu tempo de foco.', 8: 'Ajudo se fizer sentido, mas quem decide a hora sou eu.' } },
      6: { text: 'O que te dá segurança no dia a dia da escola?', options: {
        3: 'Ver que estou indo bem e que as pessoas notam.', 6: 'Ter amigos e professores em quem confio de verdade.', 9: 'Um clima leve, sem briga nem pressão o tempo todo.' } },
      7: { text: 'Criaram uma regra na escola que não faz sentido. O que você faz?', options: {
        1: 'Aviso que está errada e tento mudar, mesmo que dê discussão.', 5: 'Primeiro procuro entender tudo sobre ela. Depois eu falo.', 9: 'Ouço os dois lados e busco um jeito que não gere briga.' } },
      8: { text: 'Primeiro dia em uma turma nova. O que te deixa mais à vontade?', options: {
        2: 'Sentir que gostaram de mim e que posso ajudar alguém.', 6: 'Entender logo como a turma funciona e onde eu me encaixo.', 7: 'Circular, conhecer todo mundo e inventar coisas, sem muita regra.' } },
      9: { text: 'O que mais te incomoda em um grupo?', options: {
        3: 'Acharem que eu não dou conta.', 4: 'Me tratarem como só mais uma pessoa, sem ver o que tenho de diferente.', 8: 'Decidirem as coisas por mim.' } },
      10: { text: 'Hora de tomar uma decisão importante. Como você faz?', options: {
        1: 'Penso no que é certo e sigo isso, mesmo com pressão.', 6: 'Converso antes com pessoas em quem confio.', 8: 'Decido rápido e assumo o que vier.' } },
      11: { text: 'Fim do dia. O que faz você pensar “hoje valeu a pena”?', options: {
        2: 'Ter feito diferença no dia de alguém.', 4: 'Ter criado alguma coisa que é só minha.', 9: 'Ter passado o dia numa boa com todo mundo.' } },
      12: { text: 'Imagine você daqui a dez anos. Qual cena te anima mais?', options: {
        3: 'As pessoas reconhecem o que eu conquistei.', 5: 'Sou quem mais entende de um assunto.', 7: 'Cada mês traz uma experiência diferente.' } },
    },
    statements: {
      R1: 'Prefiro entregar logo um trabalho mais ou menos a demorar para deixar perfeito.',
      R2: 'Prefiro não me envolver muito com os problemas dos colegas, mesmo que pareça frieza.',
      R3: 'Se eu gostei do que fiz, não faz diferença se alguém elogiou ou não.',
      R4: 'Prefiro ser como a turma a chamar atenção por ser diferente.',
      R5: 'Prefiro começar logo, mesmo sem entender tudo, a pesquisar antes.',
      R6: 'Decido coisas importantes sem pedir a opinião de ninguém, numa boa.',
      R7: 'Prefiro uma rotina igual toda semana a viver inventando coisa nova.',
      R8: 'Prefiro que outra pessoa lidere o grupo e tome as decisões difíceis.',
      R9: 'Se for preciso discutir para defender minha opinião, eu discuto sem problema.',
    },
  },
  faculdade: {
    questions: {
      1: { text: 'Trabalho em grupo da faculdade, prazo curto. O que importa mais para você?', options: {
        1: 'Entregar algo correto e bem-feito, sem furo.', 2: 'O grupo se apoiar, sem ninguém carregar tudo só.', 3: 'Ter um resultado que se destaque na turma.' } },
      2: { text: 'Qual projeto ou estágio chamaria mais a sua atenção?', options: {
        4: 'Um em que eu possa criar com a minha identidade.', 5: 'Um de pesquisa, para ir fundo em um tema complexo.', 6: 'Um com regras claras e tarefas bem definidas.' } },
      3: { text: 'Surge uma oportunidade que não estava nos seus planos. Como você reage?', options: {
        7: 'Com empolgação, já pensando em tudo o que pode sair dali.', 8: 'Tomo a frente para fazer dar certo.', 9: 'Com calma, vendo como encaixa, sem atropelar ninguém.' } },
      4: { text: 'O que faz você caprichar em um trabalho?', options: {
        1: 'Fazer do jeito certo, sem erros.', 4: 'Deixar ali algo que só eu faria.', 7: 'Experimentar um jeito novo de fazer.' } },
      5: { text: 'Você está no meio de uma entrega, e alguém da turma pede ajuda. O que você faz?', options: {
        2: 'Paro e ajudo. Ser útil é importante para mim.', 5: 'Ajudo se for rápido, para não perder o foco.', 8: 'Ajudo se fizer sentido, no momento que eu escolher.' } },
      6: { text: 'O que te dá segurança na faculdade?', options: {
        3: 'Ver que meus resultados aparecem e são notados.', 6: 'Ter colegas e professores em quem confiar.', 9: 'Um ambiente tranquilo, sem tensão o tempo todo.' } },
      7: { text: 'Um professor usa um critério de nota que parece injusto. O que você faz?', options: {
        1: 'Aponto o problema e peço correção, mesmo que crie atrito.', 5: 'Estudo o critério a fundo antes de dizer algo.', 9: 'Tento entender os dois lados e buscar um meio-termo.' } },
      8: { text: 'Você entra em um grupo novo, como um projeto ou um estágio. O que te deixa à vontade?', options: {
        2: 'Sentir que gostam de mim e que posso contribuir.', 6: 'Entender logo as regras e o meu papel.', 7: 'Ter liberdade para explorar e propor ideias.' } },
      9: { text: 'O que mais te incomoda em um grupo?', options: {
        3: 'Pensarem que eu não entrego.', 4: 'Ser só mais um nome na lista.', 8: 'Não ter voz nas decisões que me afetam.' } },
      10: { text: 'Você precisa decidir algo grande, como trocar de curso. Como você decide?', options: {
        1: 'Pelo que considero certo, mesmo sob pressão.', 6: 'Ouvindo antes pessoas em quem confio.', 8: 'Rápido e por conta própria, assumindo o resultado.' } },
      11: { text: 'O que faz um dia de aula ou estágio valer a pena?', options: {
        2: 'Ter ajudado alguém de verdade.', 4: 'Ter criado algo com a minha marca.', 9: 'Ter terminado em paz com todo mundo.' } },
      12: { text: 'Qual futuro te empolga mais depois do diploma?', options: {
        3: 'Uma carreira em que meu sucesso apareça rápido.', 5: 'Virar referência em um tema.', 7: 'Liberdade para fazer coisas diferentes o tempo todo.' } },
    },
    statements: {
      R1: 'Prefiro entregar logo algo imperfeito a atrasar para deixar perfeito.',
      R2: 'Prefiro manter certa distância dos problemas pessoais dos colegas, mesmo que pareça frieza.',
      R3: 'Se eu gostei do meu trabalho, pouco importa se alguém reconheceu.',
      R4: 'Prefiro seguir o estilo do grupo a me destacar por ser diferente.',
      R5: 'Prefiro agir logo com o que sei a estudar tudo antes de decidir.',
      R6: 'Tomo decisões importantes sem consultar ninguém de confiança, sem problema.',
      R7: 'Prefiro uma rotina previsível a mudar de atividade com frequência.',
      R8: 'Prefiro que outra pessoa lidere e tome as decisões mais difíceis.',
      R9: 'Se for preciso entrar em conflito para deixar clara minha posição, eu entro.',
    },
  },
  mudanca: {
    questions: {
      1: { text: 'Pense em um projeto de que você participou. O que mais importava para você?', options: {
        1: 'Fazer tudo do jeito certo, com qualidade.', 2: 'Que as pessoas estivessem bem e se apoiando.', 3: 'Chegar ao resultado e ter reconhecimento por ele.' } },
      2: { text: 'Se você pudesse escolher onde recomeçar, qual lugar te atrairia mais?', options: {
        4: 'Um em que eu possa criar e ser quem eu sou.', 5: 'Um em que eu possa estudar e me aprofundar.', 6: 'Um estável, com combinados claros.' } },
      3: { text: 'Aparece uma chance de mudar de área. Qual é a sua primeira reação?', options: {
        7: 'Empolgação: quero explorar todas as possibilidades.', 8: 'Ação: assumo o controle e vou atrás.', 9: 'Calma: quero ver como isso se encaixa na vida, sem conflito.' } },
      4: { text: 'Quando você capricha em algo, o que te move?', options: {
        1: 'Saber que ficou certo.', 4: 'Ver que ficou com a minha marca.', 7: 'Descobrir algo novo no caminho.' } },
      5: { text: 'No meio de uma tarefa importante, alguém pede sua ajuda. O que você faz?', options: {
        2: 'Paro e ajudo. É importante para mim ser útil.', 5: 'Ajudo se for rápido, para proteger meu tempo.', 8: 'Ajudo se fizer sentido, sem perder o controle do que estou fazendo.' } },
      6: { text: 'O que te daria segurança em um novo trabalho?', options: {
        3: 'Ter resultados que as pessoas reconhecem.', 6: 'Ter pessoas em quem eu possa confiar.', 9: 'Um ambiente leve, sem tensão constante.' } },
      7: { text: 'Algo sempre foi feito de um jeito que não funciona. E você?', options: {
        1: 'Aponto o erro e tento corrigir, mesmo que incomode.', 5: 'Analiso bem antes de falar qualquer coisa.', 9: 'Escuto todos os lados e sugiro algo que evite briga.' } },
      8: { text: 'Primeiro dia em um lugar novo. O que te deixaria à vontade?', options: {
        2: 'Sentir que gostam de mim e que sou útil.', 6: 'Entender logo as regras e o que esperam.', 7: 'Poder explorar, sem muita regra no caminho.' } },
      9: { text: 'O que mais te incomoda em um trabalho?', options: {
        3: 'Parecer que eu não entrego resultado.', 4: 'Ser só mais uma pessoa, sem verem o que tenho de único.', 8: 'Não ter controle sobre o que me afeta.' } },
      10: { text: 'Mudar de carreira é uma decisão grande. Como você costuma decidir?', options: {
        1: 'Pelo que considero certo, mesmo sob pressão.', 6: 'Com conselho de quem confio.', 8: 'Rápido, assumindo a responsabilidade.' } },
      11: { text: 'O que faz você chegar em casa pensando que o dia valeu?', options: {
        2: 'Ter feito diferença na vida de alguém.', 4: 'Ter criado algo realmente meu.', 9: 'Ter passado o dia em harmonia com todos.' } },
      12: { text: 'Qual próxima fase te anima mais?', options: {
        3: 'Uma em que minhas conquistas apareçam logo.', 5: 'Uma em que eu vire especialista em um tema.', 7: 'Uma com liberdade para experimentar coisas diferentes.' } },
    },
    statements: {
      R1: 'Prefiro entregar algo rápido e imperfeito a atrasar buscando a versão perfeita.',
      R2: 'Prefiro manter distância emocional das pessoas no trabalho, mesmo que pareça frieza.',
      R3: 'Julgo meu trabalho pelo que eu penso dele, sem ligar para quem reconhece.',
      R4: 'Prefiro me encaixar no padrão do grupo a me destacar por ser diferente.',
      R5: 'Prefiro agir rápido com informação incompleta a esperar entender tudo.',
      R6: 'Decido sozinho(a) as coisas importantes, sem buscar a opinião de quem confio.',
      R7: 'Prefiro rotinas previsíveis a experimentar coisas novas com frequência.',
      R8: 'Prefiro que outras pessoas liderem e tomem as decisões mais difíceis.',
      R9: 'Não hesito em entrar em conflito para deixar minha posição clara.',
    },
  },
};

export type TestStep =
  | { kind: 'forced-choice'; id: string; text: string; options: { value: number; label: string }[] }
  | { kind: 'reverse'; id: string; text: string };

/** Sequência pronta para a tela, na linguagem do momento escolhido. */
export const stepsFor = (moment: Moment): TestStep[] =>
  enneagramTestSequence.map((entry) => {
    if (entry.kind === 'reverse') return { kind: 'reverse', id: entry.item.id, text: TEST_VERSIONS[moment].statements[entry.item.id] };
    const scene = TEST_VERSIONS[moment].questions[entry.question.id];
    return { kind: 'forced-choice', id: `Q${entry.question.id}`, text: scene.text, options: entry.question.options.map((o) => ({ value: o.typeId, label: scene.options[o.typeId] })) };
  });

/** Mesma escala de 1 a 5 de ENNEAGRAM_LIKERT_LABELS, em linguagem do dia a dia. */
export const AGREEMENT = ['Nada a ver comigo', 'Pouco a ver', 'Mais ou menos', 'Tem a ver', 'Tudo a ver comigo'] as const;
