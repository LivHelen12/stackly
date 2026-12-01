import type { Feedback } from '../content/types';
import { Rich } from './Rich';

const PREFIX: Record<Feedback['tone'], string> = { info: '', ok: 'Certo: ', warn: 'Atenção: ', err: 'Erro: ' };

/** Região aria-live com altura mínima, para não pular o layout. O tom também vai em texto oculto. */
export function FeedbackLine({ feedback }: { feedback: Feedback | null }) {
  return (
    <div className={`feedback feedback--${feedback?.tone ?? 'info'}`} aria-live="polite" role="status">
      {feedback !== null && (
        <>
          {PREFIX[feedback.tone] !== '' && <span className="visually-hidden">{PREFIX[feedback.tone]}</span>}
          <Rich text={feedback.text} />
        </>
      )}
    </div>
  );
}
