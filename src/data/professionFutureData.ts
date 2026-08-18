
/**
 * Presente x futuro (2030) por profissão — usado na Camada 3 (opcional,
 * escondida atrás do toggle "Ver comparação: hoje x 2030") do relatório de
 * carreira. A coluna "Hoje" reaproveita `professionsData.dayToDay` (já
 * existe, evita duplicar dado) mais o `today` resumido aqui; a coluna 2030
 * é só desta tabela.
 *
 * Cobre as mesmas profissões de `professionsData.ts`/`careerMarketData.ts`.
 * Perfis do Eneagrama cuja carreira recomendada não estiver aqui mostram uma
 * mensagem de "ainda não temos essa comparação" em vez de quebrar/mentir com
 * dado genérico (ver `ProfessionFutureSection.tsx`).
 */
export interface ProfessionFutureData {
  profession: string;
  today: string;
  in2030: {
    summary: string;
    opportunities: string[];
    risks: string[];
  };
}

export const professionFutureData: ProfessionFutureData[] = [
  {
    profession: "Advocacia",
    today: "Grande parte do tempo ainda vai para pesquisa manual de jurisprudência, redação de peças repetitivas e burocracia processual.",
    in2030: {
      summary: "IA generativa automatiza pesquisa de jurisprudência, análise de contratos e tarefas repetitivas; o valor do profissional migra para estratégia, negociação e aconselhamento humano direto.",
      opportunities: ["Advogado(a) especialista em Direito Digital e IA", "Consultor(a) de Ética em Tecnologia", "Legal Ops Manager"],
      risks: ["Redução de postos para paralegais e advogados juniores que hoje fazem só pesquisa e triagem", "Pressão regulatória crescente sobre uso de IA em decisões jurídicas"],
    },
  },
  {
    profession: "Psicologia",
    today: "Atendimento é majoritariamente individual, com agenda e triagem inicial feitas manualmente pelo próprio profissional ou uma recepção.",
    in2030: {
      summary: "Chatbots e apps de triagem filtram casos leves e monitoram sintomas entre sessões; o psicólogo humano concentra-se em casos complexos e no vínculo terapêutico que a IA não substitui.",
      opportunities: ["Especialista em saúde mental digital", "Supervisor(a) clínico de ferramentas de IA terapêutica", "Psicólogo(a) organizacional para bem-estar em times remotos"],
      risks: ["Concorrência de apps de bem-estar de baixo custo para casos leves", "Necessidade de regulamentação clara sobre responsabilidade quando a IA erra no monitoramento"],
    },
  },
  {
    profession: "Empreendedorismo",
    today: "Abrir um negócio ainda exige montar manualmente boa parte da operação — site, atendimento, marketing e controle financeiro — geralmente com uma equipe enxuta.",
    in2030: {
      summary: "IA barateia a criação de produtos e a automação da operação (atendimento, marketing, parte do suporte), reduzindo o capital inicial necessário mas acelerando a concorrência.",
      opportunities: ["Fundador(a) que opera um negócio enxuto com IA cobrindo funções antes terceirizadas", "Especialista em produtos com IA embutida nativamente"],
      risks: ["Commoditização de ideias fáceis de copiar com ferramentas de IA", "Ciclos de mercado mais curtos, exigindo adaptação constante do modelo de negócio"],
    },
  },
  {
    profession: "Recursos Humanos",
    today: "Triagem de currículos, agendamento de entrevistas e boa parte da folha de pagamento ainda passam por processos manuais ou planilhas.",
    in2030: {
      summary: "IA automatiza a triagem inicial de candidatos e tarefas administrativas; o profissional de RH foca em cultura organizacional, retenção e decisões de pessoas que exigem julgamento humano.",
      opportunities: ["Especialista em People Analytics", "Gestor(a) de experiência do colaborador em times híbridos humano-IA"],
      risks: ["Viés algorítmico em processos de contratação automatizados", "Resistência de colaboradores a decisões de RH mediadas por IA"],
    },
  },
  {
    profession: "Desenvolvimento de Software",
    today: "Boa parte do tempo ainda é escrever, revisar e depurar código manualmente, além de reuniões de planejamento e alinhamento com outras áreas.",
    in2030: {
      summary: "IA generativa automatiza a escrita de código básico, deslocando o foco do desenvolvedor para arquitetura, lógica complexa e resolução de problemas de negócio.",
      opportunities: ["Especialista em IA para DevTools", "Engenheiro(a) de Prompt para Código", "Arquiteto(a) de Sistemas Distribuídos"],
      risks: ["Comoditização de tarefas de codificação simples", "Necessidade de aprendizado contínuo em ritmo acelerado"],
    },
  },
  {
    profession: "Ciência de Dados",
    today: "Grande parte do trabalho ainda é coletar, limpar e organizar dados antes de qualquer análise ou modelo poder ser construído.",
    in2030: {
      summary: "Ferramentas de AutoML e plataformas de dados integradas simplificam a pipeline técnica, exigindo mais foco em interpretação, ética e estratégia de dados do que em construção manual de modelo.",
      opportunities: ["Estrategista de IA", "Especialista em Ética e Governança de Dados", "Engenheiro(a) de MLOps"],
      risks: ["Automação da modelagem preditiva básica reduz demanda por tarefas repetitivas de modelagem", "Viés em algoritmos de IA exige supervisão humana constante"],
    },
  },
];
