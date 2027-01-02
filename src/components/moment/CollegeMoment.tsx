import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { User } from '@/contexts/AuthContext';
import { careerDetails } from '@/data/careerDetails';
import { DoubtKey, DOUBTS } from '@/features/moment/moment';
import { careerUrl, Suggestion } from '@/features/portrait/suggest';
import { normalize } from '@/features/workday/understand';
import { useUpdateUserSetting } from '@/hooks/useUpdateUserSetting';
import { cn } from '@/lib/utils';

const words = (text: string) => (normalize(text).match(/[a-z]{4,}/g) ?? []) as string[];

const CollegeMoment = ({ user, suggestions }: { user: User; suggestions: Suggestion[] }) => {
  const save = useUpdateUserSetting();
  const [course, setCourse] = useState(user.currentCourse ?? '');
  const doubts = (user.doubts ?? []).filter((key): key is DoubtKey => key in DOUBTS);
  const saveCourse = (event: FormEvent) => { event.preventDefault(); void save({ currentCourse: course.trim() }, 'Curso salvo.'); };
  const toggle = (key: DoubtKey) => save({ doubts: doubts.includes(key) ? doubts.filter((item) => item !== key) : [...doubts, key] }, 'Salvo.');
  const mine = words(user.currentCourse ?? '');
  const sameCourse = (item: Suggestion) => mine.length > 0 && careerDetails[item.key].courses.some((name) => { const other = words(name); return mine.every((word) => other.includes(word)); });

  return (
    <>
      <section aria-labelledby="curso">
        <h2 id="curso" className="mb-3 text-xl font-semibold">O seu curso hoje</h2>
        <form className="flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={saveCourse}>
          <div className="flex-1 space-y-2"><Label htmlFor="curso-atual">Que curso você faz?</Label><Input id="curso-atual" className="h-11" maxLength={60} placeholder="Ex.: Administração" value={course} onChange={(event) => setCourse(event.target.value)} /></div>
          <Button type="submit" variant="outline" className="h-11">Salvar</Button>
        </form>
      </section>
      <section aria-labelledby="duvida">
        <h2 id="duvida" className="text-xl font-semibold">O que está incomodando?</h2>
        <p className="mb-4 mt-1 text-muted-foreground">Nem toda dúvida pede troca de curso. Marque o que é verdade para você.</p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(DOUBTS) as DoubtKey[]).map((key) => <button key={key} type="button" aria-pressed={doubts.includes(key)} onClick={() => toggle(key)} className={cn('min-h-11 rounded-full border px-4 text-sm font-medium', doubts.includes(key) ? 'border-primary bg-primary text-primary-foreground' : 'hover:border-primary')}>{DOUBTS[key].label}</button>)}
        </div>
        {doubts.length > 0 && <dl className="mt-5 space-y-4">{doubts.map((key) => <div key={key}><dt className="font-semibold">{DOUBTS[key].label}</dt><dd>{DOUBTS[key].advice}</dd></div>)}</dl>}
      </section>
      <section aria-labelledby="comparar">
        <h2 id="comparar" className="mb-3 text-xl font-semibold">{user.currentCourse ? `${user.currentCourse} ao lado das suas sugestões` : 'Suas sugestões e os cursos que levam até elas'}</h2>
        {suggestions.length === 0 ? <p className="text-muted-foreground">Faça o teste ou marque seus interesses para comparar.</p> : (
          <ul className="divide-y rounded-2xl border bg-card">
            {suggestions.slice(0, 4).map((item) => (
              <li key={item.key} className="p-5">
                <Link className="text-lg font-semibold underline-offset-4 hover:underline" to={careerUrl(item.key)}>{item.label}</Link>
                <p>{careerDetails[item.key].courses.join(', ')}</p>
                {mine.length > 0 && <p className="mt-1 font-medium">{sameCourse(item) ? 'O seu curso já leva até aqui. Talvez falte só mudar o foco.' : 'Pede outro curso ou uma formação a mais.'}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="aproveitar">
        <h2 id="aproveitar" className="mb-3 text-xl font-semibold">O que dá para aproveitar</h2>
        <ol className="list-decimal space-y-2 pl-5">
          <li>Peça o histórico escolar e o programa das matérias que você já fez.</li>
          <li>Pergunte ao curso de destino quais delas ele aceita. Quem decide é a faculdade que recebe você.</li>
          <li>Na mesma faculdade, pergunte pela transferência interna. Em outra, pela externa, que depende de vaga e de seleção.</li>
          <li>Antes de sair, veja o trancamento: ele guarda a sua vaga enquanto você testa.</li>
        </ol>
        <p className="mt-4 text-sm text-muted-foreground">A lei prevê a transferência para cursos afins, quando há vaga e processo seletivo (Lei 9.394/1996, art. 49). As regras de cada faculdade variam.</p>
      </section>
    </>
  );
};

export default CollegeMoment;
