# Revisão de código — SOLID / Clean Code

Revisão completa do projeto (frontend `src/` + backend `backend/src/`), feita com a
skill `solid` (princípios SOLID, TDD, clean code, smells, object calisthenics).
Objetivo: mapear e corrigir pontos de design/qualidade — não é uma auditoria de
segurança nem de cobertura de teste (isso é papel do `code-review`/QA/`security-review`).

Critério de priorização usado: lógica de negócio > lib/hooks/data compartilhados >
componentes/páginas > primitivas de UI geradas (shadcn `src/components/ui/*`, fora de
escopo — código de terceiro vendorizado, não deste time).

**Status: revisão concluída em todo o projeto.** Todas as correções descritas abaixo
foram aplicadas, verificadas (typecheck + lint + suíte de testes completa, front e
back, todas passando) e estão nas mudanças não commitadas deste working tree.

## Metodologia

Para cada arquivo/módulo: SRP, OCP, LSP, ISP, DIP; tamanho de classe/método; primitive
obsession; duplicação real (regra dos 3); nomes; acoplamento; correções óbvias de
qualidade (código morto, comentários desatualizados, logs de debug esquecidos,
props sem tipo). Achados classificados como 🔴 (corrigido ou correção necessária) /
🟡 (nota, não bloqueante — corrigido quando barato, senão registrado como
oportunidade futura) / 🟢 (destaque positivo, código exemplar a preservar como
referência).

---

## Backend (`backend/src`) — revisado integralmente

Impressão geral: **código maduro, muito acima da média** — comentários explicam o
"porquê" (não o "o quê"), decisões de segurança são defensivas por padrão (nunca
confia em cast cego de dado de IA/JSONB), há rastro de bugs reais encontrados em
validação anterior. Poucos achados de design; nenhum bug funcional novo identificado.

### 🔴 [CORRIGIDO] `me/dto/create-test-result.dto.ts` — arquivo fazendo muita coisa (378 linhas)
Um único arquivo misturava: DTOs de payload (`RiasecDimensionScoresDto`,
`RiasecResultPayloadDto`, `EnneagramWingDto`, `EnneagramV2ResultPayloadDto`), dois
validators customizados de validação cruzada (`IsValidEnneagramV2ResultPayload`,
`IsValidEnneagramResultShape`) e a DTO principal `CreateTestResultDto` — três
preocupações que cresceriam de forma independente se um 3º `testType` aparecer.
**Correção aplicada**: split em
- `dto/result-payloads/riasec-result-payload.dto.ts`
- `dto/result-payloads/enneagram-v2-result-payload.dto.ts`
- `dto/validators/is-valid-enneagram-result-shape.validator.ts`
- `dto/validators/is-valid-enneagram-v2-result-payload.validator.ts` (mesmo padrão de
  `common/validators/is-past-date-only.validator.ts`, já existente no projeto)

`create-test-result.dto.ts` ficou só com `CreateTestResultDto` + `ALGORITHM_VERSIONS`,
reexportando os tipos movidos para não quebrar nenhum import existente (só
`create-test-result.dto.spec.ts` importava deste arquivo, e só `CreateTestResultDto`
— confirmado por grep antes do split). 48 testes de `create-test-result.dto.spec.ts` +
`me.service.spec.ts` e os 156 testes do backend completo passam sem alteração.

O padrão de "propriedade dummy `readonly ... ?: never` só para pendurar um validator
cross-field" (`enneagramResultShapeCheck`, `enneagramV2PayloadShapeCheck`) foi mantido
como estava — é engenhoso e bem comentado, funciona e está testado. Uma alternativa
mais idiomática (`@ValidatorConstraint` de classe em vez de campos fantasma) fica
registrada aqui como nota para a próxima vez que este arquivo for tocado, não como
correção necessária agora.

### 🟡 [DEFERIDO, com justificativa] `simulator/simulator.service.ts` — classe grande, múltiplas responsabilidades
~480 linhas, 1 classe fazendo: ciclo de vida de sessão (start/submit/get), política de
teto diário, resolução de `ProfessionStory`, geração de cena via Sonnet (chamada +
validação de schema + tratamento de truncamento), classificação de segurança via
Haiku, reconstrução de histórico para a API da Anthropic. São pelo menos 3 eixos de
mudança independentes (regras de sessão vs. geração de conteúdo vs. classificação de
segurança).

**Por que não foi corrigido nesta sessão**: extrair `SceneGenerator`/
`SceneSafetyClassifier` como `@Injectable()` próprios exigiria reescrever a estratégia
de teste inteira de `simulator.service.spec.ts` — hoje o spec constrói
`new SimulatorService(anthropicMock, prismaMock, profilesMock)` diretamente e
diferencia as chamadas mockadas de `anthropic.messages.create` por `params.model`
(Sonnet vs. Haiku). Mudar a assinatura do construtor é uma mudança de contrato de
teste maior que o valor imediato do refactor — risco de regressão sem conseguir
validar contra a API real da Anthropic neste ambiente (só smoke test manual,
documentado em `backend/README.md`). Fica registrado como oportunidade clara para
quando o simulador for expandido para as 15 profissões restantes (`docs/backlog.md`,
P1) — nesse momento o custo de decompor se paga mais.

### 🔴 [CORRIGIDO] `simulator/story-beats/index.ts` e `story-beats/dev-software.ts` — comentários desatualizados
Dois comentários afirmavam que o wiring entre `story-beats` e `SimulatorService`
"ainda não tinha sido feito" — não era mais verdade (`SimulatorService` já importa e
usa `PROFESSION_STORIES` diretamente, e `buildSonnetSystemPrompt` já lê
`story.beats[turnNumber - 1]`). Comentários órfãos de uma fase anterior do projeto,
corrigidos para refletir o estado atual.

### 🟡 Primitive obsession em DTOs (nota geral, sem ação)
Campos de domínio (email, senha, IDs) trafegam como `string` crua nas DTOs do NestJS,
não como value objects (`Email`, `UserId`). Padrão idiomático do ecossistema
NestJS/class-validator (a DTO decorada *é* a camada de validação/fronteira) —
introduzir VOs por cima acrescentaria uma camada sem ganho real aqui. Não é uma
recomendação de mudança, só uma nota para não interpretar a ausência de VOs como
descuido.

### 🟢 Destaques (padrões a preservar / usar como referência em código novo)
- **Nunca fazer cast cego de dado não confiável**: `parseSceneToolInput`
  (`scene-validation.ts`) e `resolveStory` (`simulator.service.ts`) validam em
  runtime qualquer coisa que vem do modelo de IA ou de uma coluna já persistida.
  Motivado por bugs reais documentados nos próprios comentários (schema truncado,
  `sceneStatus` com aspas literais).
- **Guard customizado com motivo de design explícito**: `SimulatorUserThrottlerGuard`
  documenta *por que* existe um guard por usuário em vez do throttler `default` por IP
  (NAT escolar) — inclusive um bug real de DI (`Reflector` duplicado) documentado para
  não ser "corrigido de volta" por engano no futuro.
- **Fail-safe explícito**: `classifySafety` trata qualquer erro do classificador como
  `safe: false` — nunca deixa conteúdo não vetado passar por falha de infra.
- **Reconciliação preguiçosa consistente**: mesmo padrão (`ensureProfile`) reusado em
  `MeService`, `AuthService` (via `ProfilesService`) e `SimulatorService`.
- `ProfilesService`, `GuardianConsentService`, `JwtStrategy`, guards em `auth/` — cada
  um com responsabilidade única e bem nomeada.

### Dívida de lint pré-existente (reconfirmada, não é desta sessão)
`npx eslint src` no backend aponta 20 erros `no-explicit-any`, todos em
`auth.service.spec.ts` e `me.service.spec.ts` — exatamente o item já registrado em
`docs/backlog.md` (P2, "Limpar dívida de lint pré-existente"). Nenhum arquivo tocado
nesta revisão introduziu erro novo (verificado rodando eslint escopado a cada arquivo
editado). Não corrigido aqui por já ter dono e prioridade definidos no backlog.

---

## Frontend (`src/`) — revisado integralmente

### 🔴 [CORRIGIDO] Padrão sistêmico: `updateUser(...)` sem `await`/`try-catch` — toast de sucesso falso-positivo
5 dos 6 componentes de configurações que persistem dado via `updateUser`
(`ProfessionalDataSection`, `NotificationSettingsSection`, `AccessibilitySettingsSection`,
`JourneyPreferencesSection` sem await/catch nenhum; `PersonalDataSection` com await mas
sem catch) disparavam `toast.success(...)` incondicionalmente, independente do
resultado real do `PATCH /me`. Se a chamada falhasse (rede, sessão expirada, 5xx), o
usuário via "salvo com sucesso" com o dado não persistido.

**Correção aplicada**: novo hook `src/hooks/useUpdateUserSetting.ts`, que replica o
padrão que já existia (e funcionava certo) em `AccountDeletionSection.tsx` — `await` +
try/catch + `toast.success` só em caso de sucesso real + `toast.error` com mensagem
específica em caso de falha. Os 5 componentes foram migrados para usar o hook em vez
de chamar `updateUser` direto, eliminando a duplicação do bloco try/catch em 5 lugares
de uma vez (regra dos 3 já superada). `AccountDeletionSection.tsx` não foi tocado —
já tinha o padrão certo e tem semântica própria (loading state dedicado).

### 🔴 [CORRIGIDO] `AuthContext.tsx` — lógica de domínio (resolução de Eneagrama v1/v2) dentro do provider
O `useMemo` que monta `user` continha ~30 linhas de lógica condicional (v1 vs v2,
empate, ordenação de `tiedTypeIds`) misturadas com a montagem do objeto `User`. Lógica
pura, sem dependência de React, mas só testável indiretamente através do contexto
inteiro.

**Correção aplicada**: extraída para `src/utils/enneagramResolution.ts`
(`resolveEnneagramFromTestResult`), com 5 testes unitários novos
(`enneagramResolution.spec.ts`) cobrindo os 4 casos (sem resultado, outro testType,
v1, v2 sem empate, v2 com empate real). `AuthContext.tsx` ficou só como Coordinator —
busca dado, delega o cálculo, expõe estado. Os 11 testes existentes de
`AuthContext.spec.tsx` continuam passando sem alteração (comportamento idêntico,
mudou só onde a lógica mora).

### 🔴 [CORRIGIDO] `DashboardSidebar.tsx` — `color` como `string` solto, exigia `as` cast em 2 lugares
`menuGroups[].items[].color` era inferido como `string`, forçando
`colorClasses[item.color as keyof typeof colorClasses]` em dois pontos do render — um
typo no valor de `color` compilaria sem erro e quebraria em runtime
(`colors.active` undefined).

**Correção aplicada**: `menuGroups` agora tipado com `MenuItem[]`
(`color: keyof typeof colorClasses`), removendo os dois `as` casts. Um typo agora é
erro de compilação, não bug de UI.

### 🔴 [CORRIGIDO] Props sem tipo em 3 componentes de `src/components/profile/`
`ProfileHeader`, `MascotDisplay` e `AchievementBadge` desestruturavam props sem
interface nenhuma (`({ user }) => ...`, `({ mascotId }) => ...`,
`({ achievement }) => ...`) — compilava sem erro só porque `tsconfig` do projeto tem
`noImplicitAny: false`/`strict: false` (config herdada do scaffold Lovable, não algo
a mudar nesta sessão — mudar isso é uma iniciativa própria, maior, fora do escopo de
"correção pontual"). Eram os 3 únicos componentes do projeto inteiro nesse padrão —
todo o resto do código já tipa props via `interface XProps` (confirmado por grep).

**Correção aplicada**: os 3 componentes ganharam `interface ...Props` usando os tipos
de domínio já existentes (`User` de `AuthContext`, `number | null` para `mascotId`,
`Achievement` de `src/data/achievements.ts`).

### 🔴 [CORRIGIDO] Logs de debug esquecidos em produção — `PersonaSimulator.tsx`
Dois `console.log("[DEBUG] ...")` (prefixo explícito de debug) ficaram no código depois
de alguma sessão de depuração — removidos. Confirmado por grep que não há mais nenhum
`console.log` de debug residual em `src/` (o único `console.log` restante, em
`ExpectationForm.tsx`, é parte de um componente inteiramente mock, documentado como
tal — não é debug esquecido, é o placeholder da chamada de IA que ainda não existe).

### 🔴 [CORRIGIDO] Código morto — `src/data/futureScenarios.ts`
114 linhas definindo `futureScenarios`/`ProfessionFuture` (cenários especulativos
2030/2040/2050 "otimista/neutro/pessimista" para uma única profissão, Dev de
Software) sem nenhum import em lugar nenhum do `src/` ativo — confirmado por grep no
repositório inteiro (só aparecia em worktrees antigas de `.claude/worktrees/`, não no
código corrente). É exatamente o placeholder especulativo que
`FutureVisionPage.tsx` documenta ter substituído ("promessa descartada pela spec por
falta de fonte de dado que sustente previsão a 20-30 anos" —
`docs/visao-de-futuro-spec.md`, seção 7). Arquivo removido.

### 🔴 [CORRIGIDO] Menu mobile do `Header.tsx` sem função — botão morto
O botão de hambúrguer (`md:hidden`, visível em toda tela &lt;768px) não tinha
`onClick` nem estado nenhum — em mobile, o `<nav>` com os links (Benefícios, Como
Funciona, Planos, Propósito, Simulador, FAQ) e os botões Entrar/Cadastro são
`hidden md:flex`/`hidden md:inline-flex`, então usuário mobile não tinha *nenhum*
jeito de navegar a partir do header (só a logo). Bug funcional real, não só estético.

**Correção aplicada**: menu mobile via `Sheet` (componente já usado em outros pontos
do projeto, ex. em `sheet.tsx`/shadcn) — mesmos links de navegação + Entrar/Cadastro
quando deslogado, cada item fecha o menu ao navegar (`SheetClose asChild`).

### 🔴 [CORRIGIDO] `NotFound.tsx` — cores hardcoded fora do sistema de tema
`bg-gray-100`/`text-gray-600` em vez dos tokens de tema (`bg-background`,
`text-muted-foreground`) usados em todo o resto do app — a única tela que não
respeitava dark mode, apesar do projeto ter um `ThemeProvider`/`next-themes`
completo. Corrigido para os tokens de tema.

### 🟡 `AuthContext.tsx#updateUser` — roteamento de campos por listas soltas (não corrigido)
`updateUser` decide onde persistir cada campo (`profiles` coluna própria vs.
`preferences` JSONB vs. mock/`localStorage`) checando se a chave está numa de 3 arrays
soltos (`CORE_KEYS`/`PREFERENCE_KEYS`/`MOCK_EXTRA_KEYS`). Um campo novo em `User` que
não for adicionado a nenhuma das 3 listas falha em silêncio (não persiste, não avisa)
— risco real de regressão silenciosa a cada campo novo em `User`. Não corrigido nesta
sessão porque a correção robusta (mover a categorização para perto da definição de
`User`, ou avisar em dev quando uma chave não reconhecida chega) é uma mudança de
shape da função com mais superfície de teste do que cabia junto do resto; registrado
como oportunidade para a próxima vez que `User`/`updateUser` for tocado.

### 🟡 `src/lib/api.ts` / `AuthContext.tsx#saveTestResult` — overload via cast duplicado (não corrigido)
Mesmo truque de "função com 2 assinaturas via `as`" implementado em 2 arquivos
(compatibilidade com a assinatura antiga `(resultTypeId, answers)` do Eneagrama v1).
Debt documentado, não descuido — só vale simplificar quando os poucos callers do
formato antigo migrarem para o formato `payload` genérico.

### 🟡 Duplicação estrutural: `EnneagramTest.tsx` × `RiasecTest.tsx` (não corrigido, deliberado)
Os dois fluxos de teste (tela inicial → pergunta com progresso + `RadioGroup` → tela
de resultado) têm a mesma forma, com diferenças reais o suficiente (Eneagrama tem 2
tipos de item, RIASEC trata erro de salvamento inline). 2 instâncias é o limiar da
regra dos 3, não o gatilho — extrair um `useQuestionFlow` genérico agora seria
abstração prematura. Vale revisitar se um 3º teste desse tipo aparecer.

### 🟢 Destaques (padrões a preservar)
- **`utils/enneagramCalculator.ts` / `utils/riasecCalculator.ts`**: funções puras, bem
  decompostas, zero dependência de React — o padrão que `enneagramResolution.ts`
  (extraído nesta sessão) agora também segue.
- **`TestResults.tsx`**: consome um shape normalizado (`EnneagramResultSummary`) em
  vez de saber de onde o resultado veio (teste vs. perfil persistido) — adapter
  simples e efetivo.
- **`AccountDeletionSection.tsx`**: modelo replicado pelo novo
  `useUpdateUserSetting` — await + try/catch + feedback correto ao usuário.
- **`ProtectedRoute`/`RequiresGuardianConsent`**: mesma forma, pequenos,
  single-purpose, comentários explicam a race condition que cada guarda de loading
  evita.
- **`CareerSelect.tsx`**: reaproveitado por `MarketTab`/`EducationTab`/
  `FutureVisionPage` — bom exemplo de extração no momento certo (regra dos 3
  respeitada, não antecipada).
- **`reports/`, `career/`, `mentorship/`, `opportunities/`, `profile/`, `sections/`**
  (site institucional): dezenas de componentes pequenos, presentational, props
  tipadas, sem estado desnecessário — nenhum achado além dos já listados. Qualidade
  consistente em todo o projeto, não só nos módulos "centrais".

### Dívida de lint pré-existente (reconfirmada, não é desta sessão)
`npx eslint src` no frontend aponta 2 erros `no-empty-object-type` em
`components/ui/command.tsx`/`textarea.tsx` (shadcn vendorizado, fora de escopo) e ~10
warnings `react-refresh/only-export-components` (padrão de exportar constantes junto
de componente no mesmo arquivo — cosmético, não afeta build de produção). Nenhum é
novo desta sessão.

---

## Cobertura final

Lido e revisado nesta sessão (além do já registrado na primeira passada): todos os 6
componentes de `settings/*` restantes (`SettingsPage`, `IntegrationsSection`,
`AIPersonalizationSection`, `PlanSubscriptionSection`, `PrivacySecuritySection` — os 4
últimos são placeholders "Em breve...", sem lógica, nada a corrigir);
`SignupPage`/`LoginPage` (ambos já com await/try-catch/erro corretos, sem achado);
todos os 10 componentes de `reports/*` e 3 de `career/*`; todos os componentes de
`mentorship/*`, `opportunities/*`, `profile/*`; as 8 páginas de dashboard restantes
(`PathsPage`, `PurposeDiscoveryPage`, `PurposeJourneyPage`, `RiasecTestPage`,
`MentorshipPage`, `OpportunitiesPage`, `SimulatorPage`, `FutureVisionPage`);
`CareerSimulatorPage`, `TestePage`, `GuardianConsentPage`, `PurposePage`, `Index`,
`NotFound`, `TermsPlaceholderPage`; `Header`, `Footer`, `NewsFeed`, `ThemeProvider`,
`UserNav`; as 28 seções de marketing em `components/sections/*` (Benefits, HowItWorks,
Pricing, Testimonials, FAQ e as 6 subpastas `benefits/faq/how-it-works/pricing/
purpose/simulator`); todos os arquivos de `src/data/*` (sample completo — mesma
qualidade em todos, um arquivo morto encontrado e removido); os 5 arquivos de
conteúdo de `backend/src/simulator/story-beats/*`.

**Não revisado, deliberadamente fora de escopo**: `src/components/ui/*` (shadcn
vendorizado); qualidade/cobertura dos arquivos `*.spec.ts(x)` em si (o foco desta
revisão foi código de produção); `.claude/`, `docs/*.md` e config de tooling (não é
código de aplicação).

## Resumo executivo

- **9 correções aplicadas** (5 no frontend classificadas como 🔴 + 4 de qualidade —
  código morto, comentários, menu mobile, tema — também 🔴; 1 split de arquivo no
  backend): todas verificadas com `tsc --noEmit`, `eslint` (escopado a cada arquivo
  tocado) e a suíte de testes completa — **125/125 testes do frontend e 156/156 do
  backend passando**, nenhum teste alterado além dos 5 novos adicionados
  (`enneagramResolution.spec.ts`) para cobrir a função extraída.
- **2 achados deferidos com justificativa explícita** (split de `SimulatorService`;
  roteamento de campos em `updateUser`) — ambos documentados com o motivo de não
  terem sido corrigidos agora e a condição para revisitar.
- **3 achados de debt documentado, não urgente** (overload via cast; duplicação
  Eneagrama/RIASEC; primitive obsession em DTOs do backend) — nenhuma ação
  recomendada no momento.
- Nenhuma alteração foi commitada — mudanças estão no working tree, prontas para
  revisão antes do commit (ver `git status`/`git diff`).
