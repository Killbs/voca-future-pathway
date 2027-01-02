# Memória da sessão: 21/12/2026

O que mudou na plataforma nesta sessão, por quê e o que ficou em aberto. Leia antes de continuar o trabalho. Tudo abaixo está na `main` e no ar em https://www.seufuturo.com.br, salvo quando indicado.

## Estado atual
- O site publicado é a **vitrine em modo demonstração**: qualquer e-mail e senha entram, e os dados ficam só no navegador. O backend não está publicado.
- Testes do front: 499 passando. Para saber em que commit a `main` está, use `git log`.

## O que foi publicado

| PR | Entrega |
|---|---|
| [#2](https://github.com/Killbs/voca-future-pathway/pull/2) | Navegabilidade mínima (Onda 1 do diagnóstico de UX) e novos preços |
| [#3](https://github.com/Killbs/voca-future-pathway/pull/3) | Texto honesto sobre o teste, sem "validado por psicólogos" |
| [#4](https://github.com/Killbs/voca-future-pathway/pull/4) | Entradas por perfil e coerência da área pública |
| [#5](https://github.com/Killbs/voca-future-pathway/pull/5) | Piloto "Mesa de trabalho": um dia em RH, com conversa escrita |
| [#7](https://github.com/Killbs/voca-future-pathway/pull/7) | Novas cores da área pública, novo logo e este arquivo |
| [#8](https://github.com/Killbs/voca-future-pathway/pull/8) | Depoimentos retirados da página inicial |
| [#9](https://github.com/Killbs/voca-future-pathway/pull/9) | Benefícios e Como Funciona de acordo com o que existe; sem mentores nem avisos inventados |

### Navegabilidade e preços (PR 2)
- Menu no celular, âncoras, posição da rolagem, página 404 e próximos passos depois do teste.
- O resultado de quem faz o teste sem conta é guardado e anexado no primeiro acesso. Nunca sobrescreve uma persona existente (`src/lib/pendingTestResult.ts`).
- Ações sem função aparecem como "Em breve" (`ComingSoonButton.tsx`).
- Preços: **B2C R$ 59,90 por mês** e **B2B R$ 35,90 por aluno/mês**. Fonte única: `src/data/plans.ts`.

### Área pública (PRs 3 e 4)
Simulamos três perfis: estudante do ensino médio, jovem em dúvida sobre o curso e pessoa em transição de carreira. Das sugestões levantadas, foram feitas as de número 2, 3, 5 e 7.
- Entradas por momento de vida na página inicial (`Audiences.tsx`).
- Textos alinhados ao teste real (Eneagrama com 21 perguntas).
- A prévia do simulador mostra só o que funciona: Dev, UX e RH.
- `claims.spec.ts` impede a volta das afirmações sem comprovação.

### Piloto "Mesa de trabalho" (PR 5)
Nasceu da análise da Forage: trabalhar em vez de ler e escolher. Rota `/dashboard/simulador/hr_manager/mesa`; a versão antiga, em texto, continua em `/dashboard/simulador/hr_manager`.
- A pessoa recebe um pedido, lê a vaga e quatro currículos, lida com uma mudança de horário e com um comentário discriminatório, indica alguém e dá retorno a quem ficou de fora.
- Ela **escreve** as mensagens e os e-mails. No fim, compara seus textos com os de uma profissional fictícia.

| Arquivo | Papel |
|---|---|
| `src/features/workday/hrStory.ts` | Conteúdo: personagens, currículos, falas |
| `src/features/workday/understand.ts` | Interpreta o texto livre |
| `src/features/workday/engine.ts` | Motor por eventos, etapas e devolutiva |
| `src/features/workday/storage.ts` | Progresso no navegador, por usuário |
| `src/components/workday/` | Telas |

### Piloto de RH: devolutiva, revisão de IA e "você gostou disto?" (jan/2027)
Nasceu da segunda análise da Forage, com a simulação percorrida com envios: o que prende é entregar, receber devolutiva e refazer.
- **Critérios visíveis** antes do envio da indicação, da revisão do anúncio e do retorno ao Caio (`Criteria.tsx`).
- **Devolutiva e nova tentativa:** a Marina devolve o texto que não cumpre os critérios e diz o que falta. Resposta vaga ao Caio abre uma segunda chance. Limites evitam que alguém fique preso se a regra errar: 2 devoluções do texto e 3 envios do anúncio.
- **Conferir o anúncio feito por IA** (`adReview.ts`, `ReviewApp.tsx`): três erros plantados, corrigidos pela ficha oficial, com comentários da Helena em cada frase. Entra depois da indicação aceita; só então chega o e-mail do Caio.
- **"Você gostou disto?"** depois de cada tipo de tarefa. Já vem marcado na reflexão e aparece ao lado do que o teste disse da persona.
- Formato salvo na versão 3: dia pela metade recomeça; quem já concluiu continua vendo o resumo.

### Teste por momento de vida e teste dentro do painel (jan/2027)
- O teste pergunta nome e idade e usa cenas de **escola, faculdade ou mudança de carreira** (`src/data/testVersions.ts`). O cálculo é o mesmo. Ver seção 10 de `docs/eneagrama-teste-completo.md`.
- Visual de cartões coloridos, uma cena por tela; tocar avança, e dá para voltar. Ícone e cor são da cena, nunca da opção, para não induzir a resposta.
- **Quem está logado não sai do painel:** o teste roda em `/dashboard/teste`, `/teste` redireciona quem tem sessão, e o logo do menu leva ao painel. `testVersions.spec.ts` impede links da área logada para páginas públicas.

### Área logada coerente (jan/2027, PR 20)
- Motivo: avaliação com quatro perfis (17, 19 e 35 anos, e coordenadora) mostrou telas que enganavam, recomendações diferentes em cada aba e nada para escolas.
- **Menu:** Painel, Minha Persona, Carreiras, Simulador, Meu relatório, Vagas e Mentorias (as duas com selo "Em breve") e Configurações. Endereços antigos redirecionam.
- **Onde fica cada coisa:** plano em `src/features/plan`, momento de vida em `src/features/moment`, escola em `src/features/school`, dados das carreiras em `src/data/careerDetails.ts`.
- **Validado pelo Kayubi em 02/01/2027.** Ele pediu para manter Vagas e Mentorias no menu, porque serão desenvolvidas (`PlannedPage.tsx`, sem vaga nem mentor de exemplo). Outras decisões: a leitura em voz saiu de Acessibilidade porque não existia; quem já trabalha usa as ferramentas de transição; a escola vê andamento por nome, nunca persona; empate nas sugestões segue a ordem do interesse.
- Salário é o de contratação em todos os níveis de experiência. Não chamar de "salário de entrada".

### Minha Persona e Dashboard (jan/2027)
- As tags, o mascote e as conquistas eram **dados de exemplo iguais ou sorteados**. Saíram. Tudo agora vem de `buildPortrait` (`src/features/portrait/portrait.ts`), lido pelas duas telas.
- Interesses: lista em `interests.ts`, até 8, com texto próprio. Fala de risco mostra o CVV e não é salva; contatos são recusados.
- Sugestões em `suggest.ts`, com 24 carreiras (`careers.ts`). Ordem de peso: **vivência > RIASEC > interesses > persona**, que só desempata. O motivo aparece sempre. "Não é para mim" grava `preferences.dismissedCareers`.
- `/dashboard/futuro?profession=` agora mostra a carreira pedida mesmo fora da persona; antes trocava por outra sem avisar.

### Motor de tendências (jan/2027)
- Toda segunda o GitHub coleta notícias, a IA escreve, regras e um segundo modelo revisam, e o site publica **sem aprovação humana** (decisão do produto). Ver `docs/motor-de-tendencias.md`.
- Sem o segredo `ANTHROPIC_API_KEY`, nada é publicado e a seção não aparece.

### Quatro casos no formato atualizado (jan/2027)
RH, Dev de Software, Advocacia e Marketing. Os três novos são **dados**, não código: cada história é um arquivo em `src/features/cases/` com personagens, documentos, imprevisto, dilema ético, opções, critérios, erros da IA e conversa difícil.
- `cases/engine.ts` é o motor comum; `cases/types.ts` descreve o formato. Para criar uma profissão, escreva um `CaseDef`, inclua em `cases/index.ts` e em `features/workdays.ts`, e ponha `workdayRoute` no cartão em `ProfessionCards.tsx`.
- `cases.spec.ts` confere cada história sozinho: uma única opção certa, exemplo da gestora cumpre os critérios, a IA erra só onde a devolutiva diz.
- RH continua no motor próprio (`features/workday/`), porque a entrega é ordenar pessoas. As telas são as mesmas: `DeskShell`, `ChatView`, `ReviewView`, `Reflection`.
- Destaque com o selo "Formato atualizado" na página inicial, no Simulador e na área logada (`WorkdayGrid.tsx`).
- Advocacia usa o Código de Defesa do Consumidor (arts. 18 e 49), e a abertura avisa que não é orientação jurídica. Vale a leitura de um(a) advogado(a) antes de divulgar.
- Advocacia e Marketing não têm versão em texto.

### Cores e logo da área pública
O fundo da abertura usava o mesmo roxo e laranja do título e dos botões, e eles sumiam.
- Todas as páginas de apresentação abrem com o **mesmo fundo roxo-escuro**, com título claro e botão roxo (`dark hero-surface` em `src/index.css`). O corpo das páginas é lilás bem claro, a mesma família da área logada.
- **Logo:** chapéu laranja, nome em branco e traço do laranja escuro ao claro. Em fundo claro, o nome fica quase preto, porque o branco sumiria. As imagens são geradas por `scripts/recolor_logo.py` a partir dos originais (commit `f42fba6`).
- A página Propósito perdeu a foto de fundo, porque o título ficava sobre ela.

| Contraste com o fundo | Mínimo | Antes | Depois |
|---|---|---|---|
| Começo de "Descubra seu futuro" | 3 | 1,3 | 8,5 |
| Botão principal | 3 | 1,5 | 3,5 |
| Trechos reprovados em 10 páginas, no computador (claro / escuro) | 0 | 10 / 12 | 0 / 0 |

### Vídeo do Simulador
- Vídeo de 47 segundos que explica o simulador de forma geral, com telas da Mesa de trabalho de RH, legendas e música de fundo original e baixa, gerada por código (sem questão de direitos). Aparece em Como Funciona, depois dos quatro passos (é ali que a jornada apresenta o simulador), na abertura da página pública do Simulador, acima do botão "Conheça as simulações", e na entrada da Mesa (`SimulatorVideo.tsx`, arquivos em `public/videos/`), com versão vertical para celular.
- Explica a plataforma, não o passo a passo do caso, e não entrega as respostas. Se a interface mudar bastante, precisa ser gravado de novo.

### Promessas x plataforma (PRs 8 e 9)
- No menu, no rodapé e na página inicial, Como Funciona vem antes de Benefícios.
- Benefícios separa "O que você já pode usar" de "Em breve". Os números vêm de `src/data/coverage.ts`: 5 simulações, 6 profissões com salário e tendências e 3 com formação, de 34 carreiras sugeridas pelas personas.
- Mentorias & Comunidade virou uma página "Em breve". Havia mentores inventados ligados a empresas reais.
- O painel perdeu os avisos e a barra de progresso inventados. As vagas estão marcadas como exemplos fictícios.

## Decisões
- **Nada inventado aparece como real.** Pessoas, vagas, números e avisos só entram se existirem ou se estiverem marcados como exemplo. `coverage.spec.tsx` e `claims.spec.ts` ajudam a garantir.
- **Sem depoimentos na página inicial.** Retirados em 21/12/2026 a pedido do dono do produto. Só voltam com pessoas reais e autorização; `claims.spec.ts` impede a volta por engano.
- **Cor de texto separada da cor de botão.** O roxo do botão não dá leitura como texto no escuro; por isso existe `--primary-text`. A classe `text-primary` já usa essa cor.
- **Área logada mantém as cores que tinha.** Só a Mesa de trabalho ganhou um leve tom lilás.
- **Regras, não IA, no piloto.** Sem backend publicado, não há onde guardar a chave da API nem rodar o classificador de segurança. Quem não é entendido recebe um pedido para explicar melhor.
- **Fala de risco interrompe a história** e mostra o CVV (188). O texto não é salvo. A detecção é por expressões e pode falhar.
- **Conteúdo próprio.** Da Forage veio só a ideia do formato; empresa, caso, personagens e visual são nossos.
- **Base legal da história:** Lei 11.788/2008 (estágio exige matrícula) e Lei 9.029/1995 (situação familiar não pode pesar no acesso ao trabalho).

## Aprendizados técnicos
- O GitHub Pages precisa estar em **Settings > Pages > Source: GitHub Actions**. Com a opção por branch, o código cru foi publicado por cima e o site ficou em branco. Já corrigido.
- `npm run build:vitrine` gera o que vai ao site; `npm run build:demo` gera a prévia para subpasta.
- Ao mudar o formato salvo da Mesa de trabalho, aumente `version` em `engine.ts` e `storage.ts`. Progresso antigo é descartado.
- Ao corrigir uma frase mal interpretada, inclua a frase em `understand.spec.ts`.

- `src/colorContrast.spec.ts` reprova cores com pouco contraste, e `publicHeroes.spec.tsx` garante que as aberturas não divirjam. Texto sobre degradê precisa ser conferido à mão.

## Em aberto
- [ ] Ampliar salário e formação: três dos nove perfis (Individualista, Leal e Entusiasta) não têm nenhuma carreira com dados de salário.
- [ ] Painel: "Tendências do Seu Mercado" usa notícias e fontes de exemplo, sem aviso. Trocar por conteúdo real ou retirar.
- [ ] Trilhas de Desenvolvimento lista mentorias e vagas como se já existissem.
- [ ] Planos: o Gratuito cita "artigos e guias", que não existem.
- [ ] Trocar o logo antigo nos materiais fora do repositório, como os documentos do TCC.
- [ ] Testar os quatro casos com cinco pessoas. Medir o tempo (os 20 minutos são estimativa), quantas refazem a entrega depois da devolutiva e quantas desistem.
- [ ] O vídeo do simulador não mostra a revisão do anúncio nem a devolutiva.
- [ ] Anotar as frases que os personagens não entendem e decidir se vale publicar o backend e usar IA (traz custo por uso).
- [ ] Página pública de Profissões (sugestão 4), adiada para depois do piloto. Os salários atuais são estimativas: buscar fonte oficial ou manter a ressalva.
- [ ] Demais sugestões dos três perfis: 6 e 8 a 14.
- [ ] A jornada de propósito na área logada ainda mostra um resultado fixo.
- [ ] Salvar a experiência da Mesa de trabalho no backend, se o formato for aprovado.

## Documentos de apoio
Privados, abrem só com o login do dono:
- [Diagnóstico de UX](https://claude.ai/artifact/FqXFqqX6i2S2oDBRRUHnXh)
- [Simulação dos três perfis](https://claude.ai/artifact/HPANo5spXLYk51d4JrFabU)
- [Forage x Seu Futuro](https://claude.ai/artifact/BiEmmDptHYtRC9K1jdsxLE)
- [Prévia do piloto](https://claude.ai/artifact/AsQipdyhw7MGjQur7xyWMz)
