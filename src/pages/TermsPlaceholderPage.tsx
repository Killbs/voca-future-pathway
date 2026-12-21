import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

/**
 * Placeholder — conteúdo jurídico real (Termos de Uso e Política de
 * Privacidade) é responsabilidade de outra frente, fora de escopo daqui.
 * Existe pra que o checkbox de aceite no cadastro linke pra algo que o
 * usuário possa efetivamente abrir, em vez de nada (prova de consentimento
 * fraca) ou uma rota 404.
 */
const TermsPlaceholderPage = () => (
  <div className="flex items-center justify-center min-h-screen bg-background py-8 px-4">
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Termos de Uso e Política de Privacidade</CardTitle>
        <CardDescription>
          O conteúdo definitivo destes documentos ainda está em elaboração. Ao criar sua conta, você concorda em
          usar a plataforma Seu Futuro de forma responsável e autoriza o tratamento dos dados fornecidos no
          cadastro (incluindo data de nascimento, usada para identificar contas de menores de idade) para as
          finalidades do produto, conforme a Lei Geral de Proteção de Dados (LGPD).
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-4">
        <Link to="/cadastro" className="underline text-sm">
          Voltar para o cadastro
        </Link>
        <Link to="/" className="underline text-sm">
          Ir para o início
        </Link>
      </CardContent>
    </Card>
  </div>
);

export default TermsPlaceholderPage;
