
import { SoftSkillDatum } from "@/data/enneagramTypes";
import { getSoftSkillLevel } from "@/lib/softSkillLevel";
import SoftSkillsRadar from "./SoftSkillsRadar";
import { cn } from "@/lib/utils";

interface SoftSkillsPanelProps {
  softSkills: SoftSkillDatum[];
}

const levelStyles: Record<string, string> = {
  "Muito forte": "text-emerald-700 dark:text-emerald-400",
  "Forte": "text-primary",
  "Em desenvolvimento": "text-amber-700 dark:text-amber-400",
  "Oportunidade de evolução": "text-muted-foreground",
};

/**
 * Radar de soft skills SEMPRE pareado com leitura textual por eixo — nunca
 * o radar sozinho (requisito explícito do mockup). Cada linha traz nível
 * qualitativo + score numérico + 1 frase de leitura específica.
 */
const SoftSkillsPanel = ({ softSkills }: SoftSkillsPanelProps) => {
  return (
    <div className="grid items-start gap-8 md:grid-cols-2 print:block">
      <div className="print:hidden">
        <h4 className="font-semibold text-lg mb-4 text-center">Radar de Soft Skills</h4>
        <SoftSkillsRadar data={softSkills} />
      </div>
      <ul className="space-y-4" aria-label="Leitura detalhada das soft skills">
        {softSkills.map((skill) => {
          const level = getSoftSkillLevel(skill.score);
          return (
            <li key={skill.subject} className="border-b border-border pb-3 last:border-b-0 last:pb-0">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold text-foreground">{skill.subject}</span>
                <span className="text-sm text-foreground/80 whitespace-nowrap">{skill.score}/100</span>
              </div>
              <span className={cn("text-sm font-medium", levelStyles[level])}>{level}</span>
              <p className="text-sm text-muted-foreground mt-1">{skill.insight}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default SoftSkillsPanel;
