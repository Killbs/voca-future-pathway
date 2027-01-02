import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Logo from '@/components/brand/Logo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { readPendingName } from '@/lib/pendingTestResult';

/**
 * Cálculo "simples" de maioridade no client — só para decidir se mostra o
 * campo de e-mail do responsável antes de submeter. Quem valida de
 * verdade é o backend (`isMinorFromBirthDate`, `backend/src/common/age.ts`)
 * — este cálculo pode divergir por 1 dia perto da fronteira exata dos 18
 * anos dependendo do fuso do navegador, e tudo bem: o pior caso é mostrar
 * (ou esconder) o campo incorretamente por um instante até o submit, que
 * o backend rejeita com 400 se `guardianEmail` realmente for necessário.
 */
function calculateIsMinor(birthDateStr: string): boolean {
  if (!birthDateStr) return false;
  const birthDate = new Date(`${birthDateStr}T00:00:00.000Z`);
  if (Number.isNaN(birthDate.getTime())) return false;

  const eighteenYearsAgo = new Date();
  eighteenYearsAgo.setUTCFullYear(eighteenYearsAgo.getUTCFullYear() - 18);
  eighteenYearsAgo.setUTCHours(0, 0, 0, 0);

  return birthDate.getTime() > eighteenYearsAgo.getTime();
}

const SignupPage = () => {
  const [name, setName] = useState(readPendingName);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const isMinor = calculateIsMinor(birthDate);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !birthDate) return;

    if (!acceptedTerms) {
      toast.error('É necessário aceitar os Termos de Uso e a Política de Privacidade para continuar.');
      return;
    }

    if (isMinor && !guardianEmail) {
      toast.error('Como você é menor de idade, é necessário informar o e-mail do seu responsável.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.signup({
        name,
        email,
        password,
        birthDate,
        acceptedTerms,
        ...(guardianEmail ? { guardianEmail } : {}),
      });

      if (response.guardianConsent) {
        // Ambiente sem infra de e-mail real (ver docs/architecture.md) — o
        // link de confirmação vem na resposta da API, não por e-mail de
        // verdade. Não afirmar que um e-mail foi enviado (não foi).
        toast.success(
          'Cadastro realizado! Como você é menor de idade, algumas funcionalidades (simulador, mentorias e comunidades) ficam bloqueadas até a autorização do seu responsável ser confirmada.',
        );
      } else {
        toast.success('Cadastro realizado! Boas-vindas ao Seu Futuro.');
      }
      // O backend cria o usuário já confirmado (ver AuthService.signup), então
      // dá para entrar direto. Se só o login falhar, a conta existe: vai pro login.
      try {
        await login(email, password);
        navigate('/dashboard');
      } catch {
        toast.info('Sua conta foi criada. Entre com seu e-mail e senha para continuar.');
        navigate('/login');
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Não foi possível concluir o cadastro. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background py-8">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <Link to="/" className="flex items-center justify-center mb-2" aria-label="Seu Futuro — início">
            <Logo className="h-10" />
          </Link>
          <CardTitle>Crie sua conta</CardTitle>
          <CardDescription>Comece sua jornada de descoberta de carreira.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                type="text"
                placeholder="Seu nome"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="birthDate">Data de nascimento</Label>
              <Input
                id="birthDate"
                type="date"
                autoComplete="bday"
                required
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
              />
            </div>
            {isMinor && (
              <div className="space-y-2">
                <Label htmlFor="guardianEmail">E-mail do responsável</Label>
                <Input
                  id="guardianEmail"
                  type="email"
                  placeholder="responsavel@email.com"
                  // Sem `required` nativo de propósito (mesmo padrão do
                  // checkbox de termos abaixo): a validação real acontece
                  // no handleSignup (toast) e no backend — `required`
                  // nativo bloquearia o submit silenciosamente antes do
                  // React sequer rodar handleSignup.
                  value={guardianEmail}
                  onChange={(e) => setGuardianEmail(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Como você é menor de idade, algumas funcionalidades (simulador de carreira, mentorias e
                  comunidades) só são liberadas depois que seu responsável confirmar a autorização.
                </p>
              </div>
            )}
            <div className="flex items-start gap-2">
              <Checkbox
                id="acceptedTerms"
                checked={acceptedTerms}
                onCheckedChange={(checked) => setAcceptedTerms(checked === true)}
              />
              <Label htmlFor="acceptedTerms" className="text-sm font-normal leading-snug">
                Li e aceito os{' '}
                <Link to="/termos" target="_blank" rel="noopener noreferrer" className="underline">
                  Termos de Uso e a Política de Privacidade
                </Link>
                .
              </Label>
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Criando conta...' : 'Criar conta'}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            Já tem uma conta?{' '}
            <Link to="/login" className="underline">
              Entrar
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SignupPage;
