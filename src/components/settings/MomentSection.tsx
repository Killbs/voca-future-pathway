import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Moment, MOMENTS } from '@/data/testVersions';
import { momentOf, STATUS_OF } from '@/features/moment/moment';
import { useAuth } from '@/hooks/useAuth';
import { useUpdateUserSetting } from '@/hooks/useUpdateUserSetting';

const MomentSection = () => {
  const { user } = useAuth();
  const save = useUpdateUserSetting();
  return (
    <Card>
      <CardHeader><CardTitle>Meu momento</CardTitle><CardDescription>Muda o que aparece primeiro no painel e nos planos.</CardDescription></CardHeader>
      <CardContent className="space-y-5">
        <RadioGroup value={momentOf(user?.status) ?? ''} onValueChange={(value) => save({ status: STATUS_OF[value as Moment] }, 'Momento atualizado.')}>
          {(Object.keys(MOMENTS) as Moment[]).map((id) => <div key={id} className="flex min-h-11 items-center gap-3"><RadioGroupItem value={id} id={`momento-${id}`} /><Label htmlFor={`momento-${id}`} className="text-base font-normal">{MOMENTS[id].label}</Label></div>)}
        </RadioGroup>
        <p className="text-sm text-muted-foreground">Seus interesses ficam na <Link className="font-medium text-foreground underline" to="/dashboard/perfil?editar=interesses">Minha Persona</Link>.</p>
      </CardContent>
    </Card>
  );
};

export default MomentSection;
