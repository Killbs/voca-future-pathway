# Eneagrama — Teste Completo e Endurecido (proposta de conteúdo, sem código)

Este documento especifica uma versão endurecida do teste de Eneagrama, para revisão do dono do produto antes de qualquer implementação. Não altera `src/data/enneagramQuestions.ts` nem `src/utils/enneagramCalculator.ts` — é conteúdo e regras de cálculo a serem avaliados primeiro.

Escopo: só Eneagrama. RIASEC e Career Anchors ficam para quando o dono do produto decidir avançar nessa frente (documento separado).

## 1. O que muda em relação à versão atual, e por quê

A versão atual (`enneagramQuestions.ts`, `enneagramCalculator.ts`) tem 9 perguntas, cada uma com 3 opções de escolha forçada, uma opção por tipo. Lendo o arquivo com atenção, cada tipo aparece em exatamente 3 perguntas — mas **sempre nas mesmas duas companhias**: os tipos 1, 2 e 3 só competem entre si (perguntas 1, 4 e 7); 4, 5 e 6 só competem entre si (perguntas 2, 5 e 8); 7, 8 e 9 só competem entre si (perguntas 3, 6 e 9). Na prática, o tipo 1 nunca é colocado lado a lado com o tipo 7, por exemplo — o teste nunca pergunta se a pessoa se identifica mais com "ordem e correção" (tipo 1) ou com "entusiasmo e novas experiências" (tipo 7). Repetir sempre o mesmo trio de rivais três vezes soma volume de perguntas sem aumentar o poder de discriminação entre tipos de trios diferentes.

Também não há:
- Itens reversos (nenhuma forma de checar se a pessoa respondeu de forma consistente);
- Cálculo de asa (wing) — parte central de como o próprio Eneagrama se propõe a descrever alguém, ausente hoje;
- Regra de desempate: o cálculo atual (`enneagramCalculator.ts`, linha 16-21) usa `if (frequencyMap[typeId] > maxFrequency)`, estritamente "maior que" — em caso de empate, vence o primeiro tipo a atingir aquele valor na ordem de iteração do objeto. O usuário nunca sabe que houve empate.

Para calibrar o tamanho do problema: o instrumento comercial de Eneagrama mais estudado, o **RHETI (Riso-Hudson Enneagram Type Indicator)**, usa 144 afirmações pareadas (16 por tipo) e mesmo assim tem confiabilidade só "aceitável" (~72% de acurácia agregada, com estudos de análise fatorial questionando a validade de construto de 2 fatores por tipo). Não estamos tentando chegar a esse nível de rigor — seria um instrumento muito mais longo do que o produto comporta para a persona principal (estudantes de ensino médio). A proposta abaixo é um meio-termo deliberado: sair de "1 trio de rivais repetido 3x, sem checagem de consistência" para "cobertura balanceada entre todos os tipos, com checagem de consistência e asa", mantendo o teste em ~21 itens (ver seção 9), uma fração do RHETI.

## 2. Formato do instrumento — e por que ele é híbrido

O instrumento tem dois blocos com formatos diferentes, deliberadamente:

**Bloco 1 — identificação do tipo, escolha forçada (ipsativa), igual ao formato já usado hoje.** Mantido porque escolha forçada entre alternativas plausíveis reduz desejabilidade social (é mais difícil "quero parecer bem" quando as 3 opções descrevem qualidades diferentes, não boas vs. más) e, na prática, gera menos abandono/dado faltante do que escalas Likert longas — vantagem prática documentada na literatura que compara os dois formatos. A mudança real não é de formato, é de **desenho de cobertura**: em vez de repetir o mesmo trio de tipos três vezes, cada tipo é comparado contra **todos os outros 8 tipos exatamente uma vez** ao longo do teste (detalhe na seção 3).

**Bloco 2 — itens reversos de consistência, escala Likert de 5 pontos (independente por afirmação).** Um item reverso não cabe naturalmente numa escolha forçada de 3 alternativas (forçar decidiria entre "tipos", não entre concordar/discordar de uma única afirmação) — por isso este bloco usa escala Likert isolada por afirmação, no formato "Discordo totalmente / Discordo / Neutro / Concordo / Concordo totalmente". É importante registrar uma ressalva da própria literatura de desenho de questionários: há evidência mista sobre itens reversos — um estudo amplamente citado ("Ineffectiveness of Reverse Wording of Questionnaire Items", PLOS ONE) mostra que reversão de item nem sempre reduz viés de resposta, e pode até introduzir ambiguidade e distorcer a estrutura fatorial **quando os itens reversos são somados ao score do traço**. Por isso, aqui os itens reversos **não entram na pontuação do tipo** — servem só como sinal independente de consistência (seção 5), o que evita a maior parte dessa crítica. Seguimos também as boas práticas recomendadas de redação: evitar negação literal ("não gosto de...") em favor de um oposto polar natural, e não intercalar o item reverso logo ao lado do item direto do mesmo tipo.

## 3. Bloco 1 — Itens de identificação (escolha forçada)

Desenho: os 9 tipos são organizados como uma grade 3×3 e as 12 perguntas correspondem às 12 "linhas" de um plano afim de ordem 3 (a mesma estrutura combinatória do jogo SET) — 3 linhas horizontais, 3 verticais e 6 diagonais "quebradas". Essa estrutura garante uma propriedade matematicamente verificável: **cada par de tipos aparece competindo na mesma pergunta exatamente uma vez em todo o teste**, e **cada tipo aparece em exatamente 4 perguntas** (mais que os "3 por tipo" pedidos, com cobertura completa em vez de repetição).

Grade de referência (posição → tipo):

| | Coluna A | Coluna B | Coluna C |
|---|---|---|---|
| **Linha 1** | 1 Reformador | 2 Ajudador | 3 Realizador |
| **Linha 2** | 4 Individualista | 5 Investigador | 6 Leal |
| **Linha 3** | 7 Entusiasta | 8 Desafiador | 9 Pacificador |

### Perguntas

**Q1** *(tipos 1, 2, 3 — linha)* — Em um projeto em equipe, o que é mais importante para você?
- a) Garantir que tudo seja feito da maneira correta e com alta qualidade. *(tipo 1)*
- b) Manter a equipe unida, oferecendo ajuda e apoio a todos. *(tipo 2)*
- c) Alcançar os objetivos propostos e ser reconhecido pelo sucesso. *(tipo 3)*

**Q2** *(tipos 4, 5, 6 — linha)* — Qual destes ambientes de trabalho te parece mais atraente?
- a) Um lugar que me permita expressar minha criatividade e singularidade. *(tipo 4)*
- b) Um ambiente onde eu possa pesquisar, aprender e me aprofundar em temas complexos. *(tipo 5)*
- c) Uma empresa estável, com regras claras e onde eu saiba o que se espera de mim. *(tipo 6)*

**Q3** *(tipos 7, 8, 9 — linha)* — Como você lida com novas oportunidades?
- a) Com entusiasmo, explorando todas as possibilidades e mantendo minhas opções em aberto. *(tipo 7)*
- b) De forma decisiva, assumindo o controle da situação para garantir o melhor resultado. *(tipo 8)*
- c) Com calma, buscando entender como a novidade se encaixa no todo e evitando conflitos. *(tipo 9)*

**Q4** *(tipos 1, 4, 7 — coluna)* — O que te motiva a fazer um trabalho bem-feito?
- a) Fazer certo, sem erros, seguindo o padrão correto. *(tipo 1)*
- b) Que o resultado seja uma expressão autêntica e única minha. *(tipo 4)*
- c) A emoção de experimentar algo novo enquanto faço. *(tipo 7)*

**Q5** *(tipos 2, 5, 8 — coluna)* — Como você reage quando alguém pede sua ajuda no meio de uma tarefa importante?
- a) Largo o que eu faço pra ajudar — é importante me sentir útil. *(tipo 2)*
- b) Ajudo se for rápido, mas preciso proteger meu tempo de foco. *(tipo 5)*
- c) Ajudo se fizer sentido, mas quero manter o controle da situação. *(tipo 8)*

**Q6** *(tipos 3, 6, 9 — coluna)* — O que faz você se sentir seguro(a) no trabalho?
- a) Saber que estou entregando resultados visíveis e reconhecidos. *(tipo 3)*
- b) Ter um time e uma liderança em quem eu possa confiar. *(tipo 6)*
- c) Um ambiente estável, sem tensão ou conflito constante. *(tipo 9)*

**Q7** *(tipos 1, 5, 9 — diagonal)* — Diante de uma regra ou processo que parece falho, o que você faz?
- a) Aponto o erro e busco corrigir, mesmo que gere atrito. *(tipo 1)*
- b) Analiso a fundo antes de dizer qualquer coisa — quero entender por completo. *(tipo 5)*
- c) Tento entender os dois lados antes de sugerir qualquer mudança, sem gerar conflito. *(tipo 9)*

**Q8** *(tipos 2, 6, 7 — diagonal)* — O que te deixaria mais confortável ao entrar num time novo?
- a) Sentir que as pessoas gostam de mim e que sou útil pra elas. *(tipo 2)*
- b) Entender rápido as regras e expectativas do grupo, pra saber onde eu me encaixo. *(tipo 6)*
- c) Explorar livremente, sem muitas regras travando minhas ideias. *(tipo 7)*

**Q9** *(tipos 3, 4, 8 — diagonal)* — O que mais te incomoda em um ambiente de trabalho?
- a) Ser visto como alguém que não entrega resultado. *(tipo 3)*
- b) Ser tratado como só mais um, sem reconhecerem o que me torna único. *(tipo 4)*
- c) Não ter controle sobre as decisões que afetam meu trabalho. *(tipo 8)*

**Q10** *(tipos 1, 6, 8 — diagonal)* — Como você toma decisões importantes?
- a) Sigo princípios claros do que é certo, mesmo sob pressão. *(tipo 1)*
- b) Busco conselho de pessoas de confiança antes de decidir. *(tipo 6)*
- c) Decido rápido e assumo a responsabilidade sozinho(a). *(tipo 8)*

**Q11** *(tipos 2, 4, 9 — diagonal)* — O que te faz sentir que um dia de trabalho valeu a pena?
- a) Ter feito diferença real na vida de alguém. *(tipo 2)*
- b) Ter criado ou expressado algo genuinamente meu. *(tipo 4)*
- c) Ter passado o dia sem grandes conflitos, em harmonia com todos. *(tipo 9)*

**Q12** *(tipos 3, 5, 7 — diagonal)* — Qual destas ideias de carreira soa mais empolgante pra você?
- a) Uma em que meu sucesso seja visível e reconhecido rapidamente. *(tipo 3)*
- b) Uma em que eu possa me tornar especialista profundo em um tema. *(tipo 5)*
- c) Uma que me dê liberdade pra experimentar coisas diferentes o tempo todo. *(tipo 7)*

### Tabela de cobertura (verificação)

Cada célula é a pergunta em que aquele par de tipos compete:

| | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|
| **1** | Q1 | Q1 | Q4 | Q7 | Q10 | Q4 | Q10 | Q7 |
| **2** | | Q1 | Q11 | Q5 | Q8 | Q8 | Q5 | Q11 |
| **3** | | | Q9 | Q12 | Q6 | Q12 | Q9 | Q6 |
| **4** | | | | Q2 | Q2 | Q4 | Q9 | Q11 |
| **5** | | | | | Q2 | Q12 | Q5 | Q7 |
| **6** | | | | | | Q8 | Q10 | Q6 |
| **7** | | | | | | | Q9 | Q3 |
| **8** | | | | | | | | Q3 |

Todas as 36 combinações de pares (C(9,2)) aparecem exatamente uma vez — nenhum par de tipos é comparado duas vezes, nenhum par fica de fora. Cada tipo aparece em exatamente 4 perguntas (some qualquer linha/coluna da tabela + a diagonal correspondente do bloco "linha/coluna" original: 8 aparições na tabela de pares ÷ 2 pares por pergunta × ... — na prática, basta contar diretamente nas 12 perguntas acima: tipo 1 aparece em Q1, Q4, Q7, Q10 — 4 vezes, e o mesmo vale para todos os outros).

## 4. Bloco 2 — Itens reversos de consistência (Likert, 1 por tipo)

Escala para todas as afirmações abaixo: **1 = Discordo totalmente, 2 = Discordo, 3 = Neutro, 4 = Concordo, 5 = Concordo totalmente.**

Cada afirmação é o oposto do que uma pessoa daquele tipo tipicamente endossaria. Concordância alta (4 ou 5) é sinal *contra* aquele tipo.

| ID | Tipo | Afirmação reversa |
|---|---|---|
| R1 | 1 — Reformador | Prefiro entregar algo rápido e imperfeito a atrasar buscando a versão perfeita. |
| R2 | 2 — Ajudador | Prefiro manter uma distância emocional confortável das pessoas no trabalho, mesmo que isso pareça frio. |
| R3 | 3 — Realizador | Julgo meu trabalho pelo que eu mesmo(a) penso dele, independente de quem mais percebe ou reconhece isso. |
| R4 | 4 — Individualista | Prefiro me encaixar no padrão do grupo a me destacar como alguém diferente. |
| R5 | 5 — Investigador | Prefiro agir rápido com informação incompleta a esperar entender tudo antes de decidir. |
| R6 | 6 — Leal | Me sinto totalmente à vontade decidindo sozinho(a), sem buscar a opinião de ninguém de confiança antes. |
| R7 | 7 — Entusiasta | Prefiro rotinas previsíveis e estáveis a experimentar coisas novas com frequência. |
| R8 | 8 — Desafiador | Prefiro deixar que outras pessoas assumam a liderança e tomem as decisões mais difíceis. |
| R9 | 9 — Pacificador | Não hesito em criar um conflito aberto se isso for necessário para deixar minha posição clara. |

Regra de exibição no teste: os 9 itens reversos ficam **espalhados** ao longo do questionário (nunca logo após o bloco de escolha forçada relacionado ao mesmo tipo), seguindo a recomendação de literatura de desenho de questionário — por exemplo, intercalar 1-2 itens reversos entre blocos de perguntas de escolha forçada em vez de colocá-los todos juntos no final.

## 5. Cálculo do tipo dominante e tratamento de inconsistência

1. **Pontuação bruta por tipo**: contagem de quantas vezes cada tipo foi escolhido no Bloco 1 (0 a 4 por tipo, soma total = 12).
2. **Sinal de inconsistência por tipo**: para cada tipo T, se a pontuação bruta de T está entre as duas mais altas do teste (ou seja, T é um "candidato forte") **e** a resposta ao item reverso R_T correspondente foi 4 ou 5 (concordância), marcar T como **inconsistente**. Isso significa que a pessoa se identificou fortemente com as afirmações diretas do tipo T no Bloco 1, mas também concordou com uma afirmação que um tipo T típico rejeitaria.
3. **Os itens reversos nunca alteram a pontuação bruta do Bloco 1** — eles não somam nem subtraem pontos do tipo. Servem só para gerar um aviso complementar.
4. **Exibição ao usuário**:
   - Nenhum tipo inconsistente entre os 2 mais fortes → resultado exibido normalmente, sem aviso.
   - Um ou mais tipos entre os 2 mais fortes marcados como inconsistentes → o relatório inclui uma nota curta e não alarmista, por exemplo: *"Notamos algumas respostas contraditórias no seu teste — isso é normal e pode indicar que você está em um momento de transição, ou que se identifica com mais de um perfil. Veja seu resultado como ponto de partida, não como definição fechada."* Não bloqueia o resultado, só qualifica a confiança nele.

## 6. Cálculo de asa (wing)

Ordem canônica do Eneagrama (circular, sempre nessa sequência): 1 – 2 – 3 – 4 – 5 – 6 – 7 – 8 – 9 – (volta para 1).

1. Identificado o **tipo dominante** (ver seções 5 e 7), localizar os dois tipos numericamente adjacentes a ele no círculo. Ex.: dominante = 3 → adjacentes = 2 e 4. Caso de borda: dominante = 1 → adjacentes = 9 e 2 (círculo fecha); dominante = 9 → adjacentes = 8 e 1.
2. Comparar a pontuação bruta do Bloco 1 (0-4) dos dois tipos adjacentes.
3. **A asa é o tipo adjacente com pontuação mais alta.** Resultado exibido como "6 com asa 5" (formato padrão do Eneagrama, "6w5").
4. **Empate entre as duas asas candidatas** (mesma pontuação): não forçar uma escolha. Exibir como "tipo 6, com influência combinada dos tipos 5 e 7" em vez de decidir arbitrariamente.
5. Observação de escopo: esta regra usa só a pontuação do Bloco 1 (mais simples e direta). Fontes sobre Eneagrama mencionam um método alternativo mais qualitativo ("qual tipo adjacente aparece quando você está relaxado, em vez de estressado") — mais rico, mas exige um instrumento de estado emocional que este teste não tem; fica registrado como possível evolução futura, não faz parte desta proposta.

## 7. Regra de desempate do tipo dominante (explícita, substitui o comportamento silencioso atual)

Comportamento atual (`enneagramCalculator.ts`): em empate, vence o primeiro tipo a atingir a maior contagem na ordem de iteração do objeto — não documentado, não comunicado ao usuário, não determinístico de forma óbvia para quem lê o resultado.

Nova regra, em duas camadas:

1. **Tendência secundária (2º lugar a 1 ponto do 1º lugar, sem empate exato)**: exibir o tipo de maior pontuação como resultado principal, mas nomear explicitamente a tendência secundária. Ex.: pontuação 1º lugar = 4, 2º lugar = 3 → *"Seu tipo predominante é o 6 — O Leal, com forte tendência ao tipo 3 — O Realizador."*
2. **Empate exato no topo** (dois ou mais tipos com a mesma pontuação máxima): **não escolher um vencedor arbitrário.** Duas sub-regras, nesta ordem:
   - Se apenas um dos tipos empatados foi marcado como inconsistente pela seção 5, usar isso como critério de desempate fraco (preferir o tipo não sinalizado como inconsistente).
   - Se o empate persistir (nenhum sinalizado, ou ambos sinalizados), o resultado é **duplo**: persistir os dois (ou mais) `typeId` empatados, e exibir ambos os perfis lado a lado — *"Seu teste indicou uma combinação forte entre os tipos 3 — O Realizador e 6 — O Leal. Em vez de forçar um único resultado, veja como os dois se manifestam em você."* Implica que o dado de resultado passa a comportar mais de um tipo dominante (nota técnica na seção 9).

Este comportamento nunca deve depender de ordem de inserção em objeto/array — a regra acima é determinística e é a mesma independente da ordem em que os tipos são computados.

## 8. Nota de transparência (para uso na comunicação do resultado ao usuário)

Sugestão de texto curto a exibir junto ao resultado, refletindo os próprios achados desta pesquisa:

> *"Este teste é uma ferramenta de autoconhecimento baseada no Eneagrama — ele ajuda a refletir sobre suas motivações, medos e estilo de trabalho. Não existe evidência científica robusta de que o Eneagrama (mesmo em versões comerciais bem mais longas que esta) seja capaz de prever sucesso profissional ou desempenho no trabalho. Use seu resultado como ponto de partida para se conhecer melhor, não como um veredito sobre qual carreira você deve seguir."*

Este texto deve acompanhar qualquer tela de resultado do teste, de forma visível — não apenas em um rodapé ou termo de uso.

## 9. O que isso resolve, o que não resolve, e nota técnica para implementação futura

**Resolve**: cobertura balanceada entre tipos (em vez de 3 trios fixos repetidos), sinal de consistência de resposta, cálculo de asa, e uma regra de desempate explícita e comunicada ao usuário em vez de silenciosa.

**Não resolve** (limitações que permanecem conscientemente, dado o público e o formato do produto):
- Ainda é um instrumento muito mais curto (12 + 9 = 21 itens) que o RHETI (144 itens) — confiabilidade estatística formal (ex. alfa de Cronbach por tipo) não foi calculada aqui e só seria possível com dados reais de uma amostra piloto; nenhuma reivindicação de validade psicométrica formal deve ser feita sobre este instrumento.
- Segue sem nenhuma variante instintiva (subtipo), presente em versões mais completas do Eneagrama — deliberadamente fora de escopo, para não alongar ainda mais o teste.
- Itens reversos ajudam a sinalizar inconsistência grosseira, mas a própria literatura de desenho de questionário (seção 2) mostra que reversão de item tem eficácia limitada como mecanismo geral anti-viés — aqui o uso é conservador (só como aviso, nunca somado ao score) exatamente por causa dessa limitação conhecida.

**Nota técnica (não é para implementar agora)**: se esta versão for aprovada e implementada, ela passa a ser uma segunda versão do algoritmo de cálculo do Eneagrama (respostas mudam de forma — inclui Likert, não só `typeId`; resultado pode ser duplo em caso de empate; ganha campo de asa). Isso reforça a recomendação já registrada na proposta anterior (RIASEC/Career Anchors) de introduzir um campo de versão do algoritmo (`algorithmVersion`) em `test_results`, para que resultados antigos (calculados pela regra de desempate silenciosa atual, sem asa, sem consistência) não sejam confundidos com resultados calculados por esta versão nova. Sem esse campo, reprocessar o histórico ou comparar resultados entre versões fica ambíguo.

## 10. Referências

- [The Riso-Hudson Enneagram Type Indicator (RHETI) — Statistics Solutions](https://www.statisticssolutions.com/free-resources/directory-of-survey-instruments/the-riso-hudson-enneagram-type-indicator-rheti/)
- [Enneagram Validity: Evidence and Honest Assessment — JobCannon](https://jobcannon.io/methodology/enneagram/validity)
- [How to Find your Enneagram Wing and Why It Matters — Truity](https://www.truity.com/blog/how-find-your-enneagram-wing-and-why-it-matters)
- [How The Enneagram System Works — The Enneagram Institute](https://www.enneagraminstitute.com/how-the-enneagram-system-works/)
- [Ineffectiveness of Reverse Wording of Questionnaire Items: Let's Learn from Cows in the Rain — PLOS ONE](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0068967)
- [Tips on "Reverse Wording" Survey Questions — Verstaresearch](https://verstaresearch.com/blog/tips-on-reverse-wording-survey-questions/)
- [Evidence-Based Survey Design: The Use of Negatively Worded Items in Surveys — Chyung et al., 2018](https://onlinelibrary.wiley.com/doi/10.1002/pfi.21749)
- [Integration of the Forced-Choice Questionnaire and the Likert Scale: A Simulation Study — Frontiers in Psychology](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2017.00806/full)

## 10. Versões por momento de vida (2027-01-02)

Decisão do dono do produto: o texto original falava de trabalho para todos e soava corporativo para quem está na escola. O teste passou a ter três versões, em `src/data/testVersions.ts`: **escola**, **faculdade** e **mudança de carreira**. A idade sugere a versão (até 17, 18 a 24, 25 ou mais), e a pessoa confirma ou troca.

- **O que não mudou:** as 12 perguntas e os 9 itens reversos, o tipo ligado a cada opção, a ordem e o cálculo (seções 3 a 7). `testVersions.spec.ts` confere isso.
- **O que mudou:** a cena e a linguagem. A escala dos itens reversos continua de 1 a 5, com rótulos do dia a dia ("Nada a ver comigo" a "Tudo a ver comigo").
- **Ressalva:** as três redações foram escritas para manter o sentido de cada opção, mas a equivalência entre elas **não foi testada com pessoas**. Antes de comparar resultados entre versões, vale aplicar duas delas no mesmo grupo.
- **Dados:** nome, idade e momento não entram no resultado salvo. O nome de visitante fica na aba só para preencher o cadastro. A idade mínima é 12 anos.

