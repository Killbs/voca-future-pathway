import DashboardLayout from '@/components/layout/DashboardLayout';
import EnneagramTest from '@/components/test/EnneagramTest';

/** O teste vocacional dentro da área logada: começa, salva e mostra o resultado sem sair do painel. */
const DashboardTestPage = () => (
  <DashboardLayout><EnneagramTest embedded /></DashboardLayout>
);

export default DashboardTestPage;
