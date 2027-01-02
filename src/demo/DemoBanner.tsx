import { FlaskConical } from 'lucide-react';
import { WORKDAY_PREFIX } from '@/features/workday/storage';
import { clearPendingTestResult } from '@/lib/pendingTestResult';

/**
 * Faixa fixa exibida só no build demo — deixa claro para quem testa que os
 * dados ficam no próprio navegador e que o login aceita qualquer e-mail.
 */
const DemoBanner = () => {
  const resetDemo = () => {
    if (!window.confirm('Apagar todos os dados de demonstração deste navegador?')) return;
    Object.keys(window.localStorage)
      .filter((key) => key.startsWith('seufuturo-demo:') || key.startsWith('mock_user_extras:') || key.startsWith(WORKDAY_PREFIX))
      .forEach((key) => window.localStorage.removeItem(key));
    clearPendingTestResult();
    window.location.hash = '#/';
    window.location.reload();
  };

  return (
    <div
      role="note"
      className="print:hidden fixed bottom-0 inset-x-0 z-[60] shadow-md bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200 text-xs sm:text-sm px-3 py-2 flex items-center justify-center gap-x-2 sm:gap-x-3 whitespace-nowrap"
    >
      <span className="inline-flex items-center gap-1.5 font-semibold">
        <FlaskConical className="h-4 w-4" aria-hidden="true" /> <span className="sm:hidden">Demo</span>
        <span className="hidden sm:inline">Versão de demonstração</span>
      </span>
      <span className="md:hidden">Entre com qualquer e-mail e senha.</span>
      <span className="hidden md:inline">Entre com qualquer e-mail e senha. Os dados ficam só neste navegador.</span>
      <button type="button" onClick={resetDemo} className="underline underline-offset-2 hover:opacity-80">
        Recomeçar<span className="hidden sm:inline"> do zero</span>
      </button>
    </div>
  );
};

export default DemoBanner;
