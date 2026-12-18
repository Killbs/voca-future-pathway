import { FlaskConical } from 'lucide-react';

/**
 * Faixa fixa exibida só no build demo — deixa claro para quem testa que os
 * dados ficam no próprio navegador e que o login aceita qualquer e-mail.
 */
const DemoBanner = () => {
  const resetDemo = () => {
    if (!window.confirm('Apagar todos os dados de demonstração deste navegador?')) return;
    Object.keys(window.localStorage)
      .filter((key) => key.startsWith('seufuturo-demo:') || key.startsWith('mock_user_extras:'))
      .forEach((key) => window.localStorage.removeItem(key));
    window.location.hash = '#/';
    window.location.reload();
  };

  return (
    <div
      role="note"
      className="fixed bottom-0 inset-x-0 z-[60] shadow-md bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200 text-xs sm:text-sm px-4 py-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center"
    >
      <span className="inline-flex items-center gap-1.5 font-semibold">
        <FlaskConical className="h-4 w-4" aria-hidden="true" /> Versão de demonstração
      </span>
      <span>Entre com qualquer e-mail e senha. Os dados ficam só neste navegador.</span>
      <button type="button" onClick={resetDemo} className="underline underline-offset-2 hover:opacity-80">
        Recomeçar do zero
      </button>
    </div>
  );
};

export default DemoBanner;
