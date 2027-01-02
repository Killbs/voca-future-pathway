import { careerDetails, SALARY_SOURCE } from '@/data/careerDetails';
import type { CareerKey } from '@/features/portrait/careers';

export const money = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);
const count = (value: number) => new Intl.NumberFormat('pt-BR').format(value);

const trend = (change: number) => {
  const percent = Math.round(Math.abs(change) * 100);
  if (percent < 1) return 'ficou estável, já descontada a inflação';
  return `${change > 0 ? 'subiu' : 'caiu'} ${percent}%, já descontada a inflação`;
};

/** Quanto se paga na contratação, sempre com fonte, período e limite do dado. */
const SalaryInfo = ({ career }: { career: CareerKey }) => {
  const { salary, noSalary } = careerDetails[career];
  if (!salary) return <p className="text-muted-foreground">{noSalary}</p>;
  return (
    <div className="space-y-4">
      <p>Salário na contratação de <strong>{salary.occupation.toLowerCase()}</strong>, com carteira assinada:</p>
      <dl className="grid gap-3 sm:grid-cols-3">
        {[['1 em cada 4 ganha até', salary.low], ['Metade ganha até', salary.mid], ['1 em cada 4 ganha a partir de', salary.high]].map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse justify-end rounded-xl bg-primary/10 p-4"><dt className="text-sm text-muted-foreground">{label}</dt><dd className="text-2xl font-bold">{money(value as number)}</dd></div>
        ))}
      </dl>
      <p className="text-sm text-muted-foreground">
        {count(salary.hires)} contratações em 12 meses.{salary.change !== null && ` Em quatro anos, o valor do meio ${trend(salary.change)}.`} Soma quem está começando e quem já tem experiência. Não inclui autônomos, PJ nem servidores públicos. Fonte:{' '}
        <a className="underline" href={SALARY_SOURCE.url} target="_blank" rel="noopener noreferrer">{SALARY_SOURCE.label}</a>, {SALARY_SOURCE.period}.
      </p>
    </div>
  );
};

export default SalaryInfo;
