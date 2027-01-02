import { Accessibility, Compass, GraduationCap, Lock, type LucideIcon, Trash2, User } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import AccessibilitySettingsSection from '@/components/settings/AccessibilitySettingsSection';
import AccountDeletionSection from '@/components/settings/AccountDeletionSection';
import MomentSection from '@/components/settings/MomentSection';
import PersonalDataSection from '@/components/settings/PersonalDataSection';
import PrivacySecuritySection from '@/components/settings/PrivacySecuritySection';
import SchoolSection from '@/components/settings/SchoolSection';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SCHOOL_AVAILABLE } from '@/features/school/school';
import { useAuth } from '@/hooks/useAuth';

/** Só entra aqui o que funciona. Nada de "em breve" em Configurações. */
const SettingsPage = () => {
  const { user } = useAuth();
  const student = user?.accountType !== 'escola';
  const sections: { id: string; label: string; icon: LucideIcon; content: JSX.Element }[] = [
    { id: 'dados', label: 'Dados pessoais', icon: User, content: <PersonalDataSection /> },
    ...(student ? [{ id: 'momento', label: 'Meu momento', icon: Compass, content: <MomentSection /> }] : []),
    ...(student && SCHOOL_AVAILABLE ? [{ id: 'escola', label: 'Minha escola', icon: GraduationCap, content: <SchoolSection /> }] : []),
    { id: 'acessibilidade', label: 'Acessibilidade', icon: Accessibility, content: <AccessibilitySettingsSection /> },
    { id: 'privacidade', label: 'Privacidade e dados', icon: Lock, content: <PrivacySecuritySection /> },
    { id: 'conta', label: 'Encerrar conta', icon: Trash2, content: <AccountDeletionSection /> },
  ];
  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <h1 className="text-3xl font-bold">Configurações</h1>
        <Tabs defaultValue="dados" className="flex flex-col gap-6 md:flex-row md:gap-8">
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 bg-transparent p-0 md:w-56 md:flex-col md:items-stretch">
            {sections.map(({ id, label, icon: Icon }) => <TabsTrigger key={id} value={id} className="min-h-11 justify-start gap-2 border data-[state=active]:bg-primary/10 data-[state=active]:shadow-none md:border-0"><Icon className="h-4 w-4" aria-hidden="true" /> {label}</TabsTrigger>)}
          </TabsList>
          <div className="min-w-0 flex-1">{sections.map(({ id, content }) => <TabsContent key={id} value={id} className="mt-0">{content}</TabsContent>)}</div>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default SettingsPage;
