import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

/** O que a pessoa escreveu ao lado de um exemplo — comparar, não corrigir. */
export const SideBySide = ({ title, mine, example, reference }: { title: string; mine: string | null; example: string; reference: string }) => (
  <Card>
    <CardHeader><CardTitle className="text-lg">{title}</CardTitle></CardHeader>
    <CardContent className="grid gap-4 text-sm md:grid-cols-2">
      <div><p className="mb-1 font-semibold">Você</p><p className="whitespace-pre-line break-words">{mine ?? 'Você preferiu não responder.'}</p></div>
      <div><p className="mb-1 font-semibold">{reference}</p><p>{example}</p></div>
    </CardContent>
  </Card>
);
