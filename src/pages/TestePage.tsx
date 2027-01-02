import { Navigate } from 'react-router-dom';
import Footer from '@/components/layout/Footer';
import Header from '@/components/layout/Header';
import EnneagramTest from '@/components/test/EnneagramTest';
import { useAuth } from '@/hooks/useAuth';

/** Teste na área pública. Quem já entrou faz o teste dentro do painel. */
const TestePage = () => {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <div className="min-h-screen" role="status" aria-label="Carregando" />;
  if (isAuthenticated) return <Navigate to="/dashboard/teste" replace />;
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="flex-grow"><EnneagramTest /></main>
      <Footer />
    </div>
  );
};

export default TestePage;
