# Motor de tendências

Traz ao site, toda segunda-feira, o que está mudando no mercado de trabalho, com fonte, data e link.

## Como funciona
1. **Coleta** (`scripts/trends/collect.ts`): RSS abertos de 11 veículos: Agência Brasil, G1, Forbes, Fast Company, Você RH, The Conversation, Agência Sebrae, Porvir, Jornal da USP, Agência IBGE e Canaltech. O site mostra só título, veículo, data e link; o resumo do feed serve de base para a IA e não é republicado. Descarta matéria com mais de 60 dias, concurso, benefício, crime, acidente, aposta, eleição e a mesma matéria republicada.
2. **Escrita** (`ai.ts`): Claude Sonnet agrupa as notícias em tendências. Só pode citar ids da coleta e carreiras do catálogo.
3. **Regras** (`validate.ts`): recusa número que não está nas fontes, link no texto, promessa, alarme, assunto impróprio e fonte inexistente. Três veículos diferentes, ou um estudo com uma notícia, fazem uma "Tendência"; menos que isso é "Sinal".
4. **Revisão** (`ai.ts`): Claude Haiku confere se o texto se sustenta nas fontes e se serve para 12 anos ou mais. Sem veredito, reprova.
5. **Publicação**: grava `src/data/trends.json`, faz commit e publica o site.

## Falha fechada
Poucas notícias, IA fora do ar ou menos de 3 aprovadas: nada muda e a edição anterior continua. Com mais de 45 dias sem edição nova, a seção some.

## Operação
- **Ligar:** Settings → Secrets and variables → Actions → `ANTHROPIC_API_KEY`. Defina um limite de gasto no console da Anthropic.
- **Rodar agora:** Actions → Motor de tendências → Run workflow.
- **Parar:** Actions → Motor de tendências → "..." → Disable workflow.
- **Desfazer uma edição:** reverter o commit `chore(tendencias)`.

## Limites conhecidos
- Fora a Agência Brasil, que libera a reprodução com crédito, não conferimos os termos de uso de cada veículo. Vale conferir antes de uso comercial em escala.
- Cada RSS guarda poucos dias ou semanas; o que saiu e entrou entre duas segundas pode escapar.
- A IA lê títulos e resumos, não as matérias completas.
- Não há revisão humana antes de publicar (decisão do produto, jan/2027), e o público inclui menores. A tela avisa que o texto é de IA.
- O filtro de republicação compara títulos; uma mesma matéria com título muito diferente pode contar duas vezes.
- Estudos em `STUDIES` são conferidos à mão e precisam de atualização quando sai edição nova.
