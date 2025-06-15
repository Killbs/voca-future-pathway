
import { EnneagramType } from "@/data/enneagramTypes";
import ReportSection from "./ReportSection";
import { BrainCircuit, Zap, ShieldCheck, AlertTriangle } from "lucide-react";
// Usaremos um mock de dados do futuro aqui, mas o ideal seria vir de `futureScenarios.ts`
const futureData = {
    "Desenvolvimento de Software": {
        impact: "A IA generativa irá automatizar a escrita de código básico, focando o desenvolvedor em arquitetura, lógica complexa e resolução de problemas de negócio.",
        opportunities: ["Especialista em IA para DevTools", "Engenheiro de Prompt para Código", "Arquiteto de Sistemas Distribuídos"],
        risks: ["Comoditização de tarefas de codificação simples", "Necessidade de aprendizado contínuo ultra-rápido"],
    },
    "Ciência de Dados": {
        impact: "Ferramentas de AutoML e plataformas de dados integradas simplificarão a pipeline, exigindo mais foco em interpretação, ética e estratégia de dados.",
        opportunities: ["Estrategista de IA", "Especialista em Ética e Governança de Dados", "Engenheiro de MLOps"],
        risks: ["Automação da modelagem preditiva básica", "Viés em algoritmos de IA"],
    },
    "Advocacia": {
        impact: "IA irá automatizar pesquisa de jurisprudência, análise de contratos e tarefas repetitivas. O valor estará na estratégia, negociação e no aconselhamento humano.",
        opportunities: ["Advogado especialista em Direito Digital e IA", "Consultor de Ética em Tecnologia", "Legal Ops Manager"],
        risks: ["Redução de postos para paralegais e advogados juniores", "Desafios com a privacidade de dados"],
    }
}

interface ProfessionFutureSectionProps {
    persona: EnneagramType;
}

const ProfessionFutureSection = ({ persona }: ProfessionFutureSectionProps) => {
    const primaryCareerName = persona.careers[0] as keyof typeof futureData;
    const futureInfo = futureData[primaryCareerName];

    if (!futureInfo) {
        return null;
    }

    return (
        <ReportSection
            icon={BrainCircuit}
            title={`O Futuro da Profissão: ${primaryCareerName}`}
            description="Como a tecnologia e as novas tendências moldarão esta carreira."
        >
            <div className="space-y-4">
                <p className="text-muted-foreground italic">"{futureInfo.impact}"</p>
                <div className="grid md:grid-cols-2 gap-6 pt-4">
                    <div>
                        <h4 className="font-semibold text-lg flex items-center gap-2 mb-3"><Zap className="h-5 w-5 text-green-500" /> Oportunidades Emergentes</h4>
                         <ul className="list-disc list-inside text-muted-foreground space-y-1">
                            {futureInfo.opportunities.map(opp => <li key={opp}>{opp}</li>)}
                        </ul>
                    </div>
                     <div>
                        <h4 className="font-semibold text-lg flex items-center gap-2 mb-3"><AlertTriangle className="h-5 w-5 text-amber-500" /> Riscos e Pontos de Atenção</h4>
                         <ul className="list-disc list-inside text-muted-foreground space-y-1">
                            {futureInfo.risks.map(risk => <li key={risk}>{risk}</li>)}
                        </ul>
                    </div>
                </div>
            </div>
        </ReportSection>
    )
}

export default ProfessionFutureSection;
