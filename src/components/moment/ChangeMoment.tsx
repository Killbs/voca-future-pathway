import { useState } from 'react';
import { Link } from 'react-router-dom';
import { money } from '@/components/career/SalaryInfo';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { User } from '@/contexts/AuthContext';
import { careerDetails } from '@/data/careerDetails';
import { compareSkills, transitionCost } from '@/features/moment/moment';
import { SkillKey, SKILLS } from '@/features/portrait/skills';
import { careerUrl, Suggestion } from '@/features/portrait/suggest';
import { useUpdateUserSetting } from '@/hooks/useUpdateUserSetting';
import { cn } from '@/lib/utils';

const FIELDS = [
  ['monthly', 'Quanto você gasta por mês', 3000],
  ['partial', 'Quanto ainda vai ganhar por mês na mudança', 1500],
  ['months', 'Quantos meses deve durar a mudança', 12],
  ['course', 'Custo total do curso', 4000],
] as const;

const ChangeMoment = ({ user, suggestions }: { user: User; suggestions: Suggestion[] }) => {
  const save = useUpdateUserSetting();
  const mine = (user.mySkills ?? []).filter((key): key is SkillKey => key in SKILLS);
  const toggle = (key: SkillKey) => save({ mySkills: mine.includes(key) ? mine.filter((item) => item !== key) : [...mine, key] }, 'Salvo.');
  const [values, setValues] = useState<Record<string, string>>({});
  const number = (key: string) => Math.min(Number(values[key] || 0), 10_000_000);
  const filled = number('monthly') > 0 && number('months') > 0;
  const cost = transitionCost({ monthly: number('monthly'), partial: number('partial'), months: number('months'), course: number('course') });

  return (
    <>
      <section aria-labelledby="sei-fazer">
        <h2 id="sei-fazer" className="text-xl font-semibold">O que você já sabe fazer</h2>
        <p className="mb-4 mt-1 text-muted-foreground">Marque o que você faz bem no trabalho ou na vida. Isso vai com você para qualquer carreira.</p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(SKILLS) as SkillKey[]).map((key) => <button key={key} type="button" aria-pressed={mine.includes(key)} onClick={() => toggle(key)} className={cn('min-h-11 rounded-full border px-4 text-sm font-medium', mine.includes(key) ? 'border-primary bg-primary text-primary-foreground' : 'hover:border-primary')}>{SKILLS[key]}</button>)}
        </div>
      </section>
      {mine.length > 0 && (
        <section aria-labelledby="ponte">
          <h2 id="ponte" className="mb-3 text-xl font-semibold">O que você leva e o que falta</h2>
          {suggestions.length === 0 ? <p className="text-muted-foreground">Faça o teste ou marque seus interesses para comparar.</p> : (
            <ul className="divide-y rounded-2xl border bg-card">
              {suggestions.slice(0, 4).map((item) => {
                const { have, missing } = compareSkills(mine, item.key);
                const { salary, shortcuts } = careerDetails[item.key];
                return (
                  <li key={item.key} className="space-y-1 p-5">
                    <Link className="text-lg font-semibold underline-offset-4 hover:underline" to={careerUrl(item.key)}>{item.label}</Link>
                    <p><span className="font-medium">Você já leva:</span> {have.length > 0 ? have.join(', ').toLowerCase() : 'ainda nada desta lista'}.</p>
                    <p><span className="font-medium">Falta desenvolver:</span> {missing.length > 0 ? missing.join(', ').toLowerCase() : 'nada desta lista'}.</p>
                    {salary && <p><span className="font-medium">Salário na contratação:</span> metade das contratações paga até {money(salary.mid)}.</p>}
                    {shortcuts[0] && <p><span className="font-medium">Caminho mais curto:</span> {shortcuts[0]}.</p>}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
      <section aria-labelledby="custo">
        <h2 id="custo" className="text-xl font-semibold">Quanto custa a mudança</h2>
        <p className="mb-4 mt-1 text-muted-foreground">Uma conta simples da reserva de que você precisa. Estes valores ficam só na tela: não são salvos.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {FIELDS.map(([key, label, example]) => <div key={key} className="space-y-2"><Label htmlFor={key}>{label}</Label><Input id={key} inputMode="numeric" className="h-11" placeholder={`Ex.: ${example}`} value={values[key] ?? ''} onChange={(event) => setValues({ ...values, [key]: event.target.value.replace(/\D/g, '') })} /></div>)}
        </div>
        <p aria-live="polite" className="mt-5 rounded-2xl bg-primary/10 p-5">
          {filled ? <><strong className="block text-2xl">{money(cost.total)}</strong>É a reserva para {number('months')} meses, faltando {money(cost.gap)} por mês, mais o curso.</> : 'Preencha o gasto e os meses para ver a conta.'}
        </p>
        <p className="mt-3 text-sm text-muted-foreground">Não é orientação financeira. Se a conta assustar, experimente antes: um curso curto ou um trabalho pequeno na área nova, sem sair do emprego.</p>
      </section>
    </>
  );
};

export default ChangeMoment;
