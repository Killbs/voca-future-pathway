import { AD_CRITERIA, AD_LINES, AdEdits } from '@/features/workday/adReview';
import { reviewBlocker } from '@/features/workday/engine';
import type { AppProps } from './apps';
import ReviewView from './ReviewView';
import { Empty } from './ui';

/** Revisão do anúncio feito por IA, no piloto de RH. */
const ReviewApp = ({ state, desk, send, update, open }: AppProps) => {
  const { ad } = desk;
  if (!ad.available) return <Empty>Nenhum texto para revisar agora.</Empty>;
  return (
    <ReviewView
      title="Anúncio: Auxiliar de Atendimento"
      intro="Escrito por uma IA a pedido do Davi. Corrija o que estiver errado e envie para a Helena."
      sourceLabel="Abrir a ficha da vaga" onOpenSource={() => open('docs', { doc: 'ficha' })}
      reviewer="a Helena" criteria={AD_CRITERIA} lines={AD_LINES}
      edits={state.adEdits} onEdits={(edits) => update({ adEdits: edits as AdEdits })}
      last={ad.submissions[ad.submissions.length - 1]} comments={ad.comments} done={ad.done}
      blocker={reviewBlocker(desk, state.adEdits)} onSubmit={() => send({ type: 'review', edits: state.adEdits })}
      approved="Anúncio aprovado pela Helena e publicado."
      finishedByReviewer="Anúncio publicado, com os últimos ajustes feitos pela Helena."
    />
  );
};

export default ReviewApp;
