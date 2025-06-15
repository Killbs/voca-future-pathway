
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Briefcase, Target, Bell, Accessibility, Lock, Gem, Bot, Link2, AlertTriangle } from "lucide-react";
import PersonalDataSection from "@/components/settings/PersonalDataSection";
import ProfessionalDataSection from "@/components/settings/ProfessionalDataSection";
import JourneyPreferencesSection from "@/components/settings/JourneyPreferencesSection";
import NotificationSettingsSection from "@/components/settings/NotificationSettingsSection";
import AccessibilitySettingsSection from "@/components/settings/AccessibilitySettingsSection";
import PrivacySecuritySection from "@/components/settings/PrivacySecuritySection";
import PlanSubscriptionSection from "@/components/settings/PlanSubscriptionSection";
import AIPersonalizationSection from "@/components/settings/AIPersonalizationSection";
import IntegrationsSection from "@/components/settings/IntegrationsSection";
import AccountDeletionSection from "@/components/settings/AccountDeletionSection";

const SettingsPage = () => {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Configurações</h1>
          <p className="text-muted-foreground">Gerencie suas informações pessoais, preferências e configurações da conta.</p>
        </div>
        <Tabs defaultValue="personal" className="flex flex-col md:flex-row gap-8">
          <TabsList className="flex flex-col h-auto items-start bg-transparent p-0 md:border-r w-full md:w-1/5 md:pr-4">
            <TabsTrigger value="personal" className="w-full justify-start gap-2 data-[state=active]:bg-muted data-[state=active]:shadow-none">
                <User className="h-4 w-4"/> Dados Pessoais
            </TabsTrigger>
            <TabsTrigger value="professional" className="w-full justify-start gap-2 data-[state=active]:bg-muted data-[state=active]:shadow-none">
                <Briefcase className="h-4 w-4"/> Dados Profissionais
            </TabsTrigger>
            <TabsTrigger value="journey" className="w-full justify-start gap-2 data-[state=active]:bg-muted data-[state=active]:shadow-none">
                <Target className="h-4 w-4"/> Preferências de Jornada
            </TabsTrigger>
            <TabsTrigger value="notifications" className="w-full justify-start gap-2 data-[state=active]:bg-muted data-[state=active]:shadow-none">
                <Bell className="h-4 w-4"/> Notificações
            </TabsTrigger>
            <TabsTrigger value="accessibility" className="w-full justify-start gap-2 data-[state=active]:bg-muted data-[state=active]:shadow-none">
                <Accessibility className="h-4 w-4"/> Acessibilidade
            </TabsTrigger>
            <TabsTrigger value="privacy" className="w-full justify-start gap-2 data-[state=active]:bg-muted data-[state=active]:shadow-none">
                <Lock className="h-4 w-4"/> Privacidade e Segurança
            </TabsTrigger>
            <TabsTrigger value="plan" className="w-full justify-start gap-2 data-[state=active]:bg-muted data-[state=active]:shadow-none">
                <Gem className="h-4 w-4"/> Plano e Assinatura
            </TabsTrigger>
            <TabsTrigger value="ai" className="w-full justify-start gap-2 data-[state=active]:bg-muted data-[state=active]:shadow-none">
                <Bot className="h-4 w-4"/> IA e Personalização
            </TabsTrigger>
            <TabsTrigger value="integrations" className="w-full justify-start gap-2 data-[state=active]:bg-muted data-[state=active]:shadow-none">
                <Link2 className="h-4 w-4"/> Integrações
            </TabsTrigger>
            <TabsTrigger value="account" className="w-full justify-start gap-2 data-[state=active]:bg-muted data-[state=active]:text-destructive data-[state=active]:shadow-none">
                <AlertTriangle className="h-4 w-4"/> Encerramento de Conta
            </TabsTrigger>
          </TabsList>
          <div className="flex-1">
            <TabsContent value="personal"><PersonalDataSection /></TabsContent>
            <TabsContent value="professional"><ProfessionalDataSection /></TabsContent>
            <TabsContent value="journey"><JourneyPreferencesSection /></TabsContent>
            <TabsContent value="notifications"><NotificationSettingsSection /></TabsContent>
            <TabsContent value="accessibility"><AccessibilitySettingsSection /></TabsContent>
            <TabsContent value="privacy"><PrivacySecuritySection /></TabsContent>
            <TabsContent value="plan"><PlanSubscriptionSection /></TabsContent>
            <TabsContent value="ai"><AIPersonalizationSection /></TabsContent>
            <TabsContent value="integrations"><IntegrationsSection /></TabsContent>
            <TabsContent value="account"><AccountDeletionSection /></TabsContent>
          </div>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default SettingsPage;
