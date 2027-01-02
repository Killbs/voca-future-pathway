import ChangeMoment from '@/components/moment/ChangeMoment';
import CollegeMoment from '@/components/moment/CollegeMoment';
import MomentPicker from '@/components/moment/MomentPicker';
import SchoolMoment from '@/components/moment/SchoolMoment';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { momentOf } from '@/features/moment/moment';
import { MOMENT_TEXT } from '@/features/moment/text';
import { usePortrait } from '@/features/portrait/usePortrait';

/** Ferramentas para o momento de vida da pessoa. */
const MomentPage = () => {
  const portrait = usePortrait();
  if (!portrait) return <DashboardLayout><p>Carregando...</p></DashboardLayout>;
  const { user, suggestions } = portrait;
  const moment = momentOf(user.status);
  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl space-y-10">
        {!moment ? <MomentPicker /> : (
          <>
            <header><h1 className="text-3xl font-bold">{MOMENT_TEXT[moment].title}</h1><p className="mt-2 text-muted-foreground">{MOMENT_TEXT[moment].lead}</p></header>
            {moment === 'escola' && <SchoolMoment suggestions={suggestions} />}
            {moment === 'faculdade' && <CollegeMoment user={user} suggestions={suggestions} />}
            {moment === 'mudanca' && <ChangeMoment user={user} suggestions={suggestions} />}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MomentPage;
