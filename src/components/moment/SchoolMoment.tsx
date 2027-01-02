import { Copy } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { careerDetails } from '@/data/careerDetails';
import type { Suggestion } from '@/features/portrait/suggest';

/** Regras conferidas nas páginas do MEC em jan/2027. Datas mudam todo ano: a tela manda ao portal oficial. */
const WAYS = [
  { title: 'Sisu', text: 'Vagas em universidades públicas, com a nota do Enem. A classificação depende da nota e de quem concorre com você.' },
  { title: 'Prouni', text: 'Bolsas em faculdades particulares. Pede pelo menos 450 pontos de média no Enem, redação acima de zero e limite de renda.' },
  { title: 'Fies', text: 'Financiamento para faculdade particular. Também pede 450 pontos de média, redação acima de zero e limite de renda. É uma dívida: faça as contas antes.' },
  { title: 'Vestibular próprio', text: 'Muitas universidades têm a própria prova ou usam notas de outros anos. Confira no site de cada uma.' },
  { title: 'Curso técnico', text: 'Dá para experimentar uma área e começar a trabalhar antes da graduação. Institutos federais e escolas técnicas têm seleção própria.' },
];

const SchoolMoment = ({ suggestions }: { suggestions: Suggestion[] }) => {
  const names = suggestions.slice(0, 3);
  const family = [
    names.length > 0 ? `Estou explorando: ${names.map((item) => item.label).join(', ')}.` : 'Estou começando a explorar carreiras.',
    'Não preciso decidir hoje. Quero testar antes de escolher.',
    'Perguntas para a gente conversar:',
    '1. Como você escolheu o seu trabalho? Faria igual?',
    '2. O que você vê que eu faço bem e talvez eu não perceba?',
    '3. O que te preocupa nas minhas ideias?',
    '4. O que é possível para a nossa família: cidade, custo, tempo?',
  ].join('\n');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(family);
      toast.success('Roteiro copiado.');
    } catch {
      toast.error('Não foi possível copiar. Selecione o texto e copie.');
    }
  };

  return (
    <>
      <section aria-labelledby="cursos">
        <h2 id="cursos" className="mb-3 text-xl font-semibold">Cursos ligados às suas sugestões</h2>
        {names.length === 0 ? <p className="text-muted-foreground">Faça o teste ou marque seus interesses para ver os cursos aqui.</p> : (
          <dl className="space-y-3">{names.map((item) => <div key={item.key}><dt className="font-semibold">{item.label}</dt><dd>{careerDetails[item.key].courses.join(', ')}</dd></div>)}</dl>
        )}
      </section>
      <section aria-labelledby="ingresso">
        <h2 id="ingresso" className="mb-3 text-xl font-semibold">Jeitos de entrar</h2>
        <dl className="space-y-4">{WAYS.map((way) => <div key={way.title}><dt className="font-semibold">{way.title}</dt><dd>{way.text}</dd></div>)}</dl>
        <p className="mt-4 text-sm text-muted-foreground">As regras e as datas mudam. Confira sempre no <a className="underline" href="https://acessounico.mec.gov.br/" target="_blank" rel="noopener noreferrer">Portal Único de Acesso ao Ensino Superior</a>, do Ministério da Educação. Regras consultadas em janeiro de 2027.</p>
      </section>
      <section aria-labelledby="familia">
        <h2 id="familia" className="mb-3 text-xl font-semibold">Uma conversa com a família</h2>
        <p className="mb-3 text-muted-foreground">Um roteiro para começar. Mande por mensagem ou leve para a mesa do jantar.</p>
        <p className="whitespace-pre-line rounded-2xl border bg-card p-5">{family}</p>
        <Button variant="outline" className="mt-3 min-h-11" onClick={copy}><Copy aria-hidden="true" /> Copiar roteiro</Button>
      </section>
    </>
  );
};

export default SchoolMoment;
