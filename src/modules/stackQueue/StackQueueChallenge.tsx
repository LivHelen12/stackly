import { useEffect } from 'react';
import { Button } from '../../components/Button';
import { FeedbackLine } from '../../components/FeedbackLine';
import { GoalCard } from '../../components/GoalCard';
import type { Feedback } from '../../content/types';
import { PUT_LABEL, sqFeedback, TAKE_LABEL } from '../../content/stackQueue';
import { initialSQ, reduceSQ, sqChallengeOutcome } from '../../engines/stackQueue';
import { PlayLayout } from '../../flow/PlayLayout';
import type { ChallengeProps } from '../../flow/types';
import { useEngine } from '../../lib/useEngine';
import { SQBoard, SQModeToggle } from './SQBoard';

export function StackQueueChallenge({ locked, prediction, onSolved, onInsight }: ChallengeProps) {
  const { state, events, seq, dispatch } = useEngine(reduceSQ, () => initialSQ('stack'));
  const outcome = sqChallengeOutcome(state);
  const solved = outcome === 'solved';

  useEffect(() => {
    if (solved) onSolved();
    if (events.some((e) => e.type === 'underflow')) onInsight('underflow');
  }, [seq, solved, events, onSolved, onInsight]);

  const last = events[events.length - 1];
  let feedback: Feedback | null = last !== undefined ? sqFeedback(last) : null;
  if (last?.type === 'put' && last.value > 3) feedback = { tone: 'warn', text: `${last.value} entrou, mas a meta usa só 1, 2 e 3. Limpe e recomece.` };
  if (outcome === 'solved') feedback = { tone: 'ok', text: 'Isso! A queue preserva a ordem de chegada.' };
  if (outcome === 'reversed') feedback = { tone: 'err', text: 'Saiu ao contrário: 3, 2, 1. Limpe e tente o outro modo.' };
  if (outcome === 'other') feedback = { tone: 'err', text: `Saiu ${state.out.join(', ')}. Limpe e coloque exatamente 1, 2 e 3 antes de retirar.` };

  return (
    <PlayLayout
      eyebrow="DESAFIO"
      title="Escolha a estrutura certa para a ordem pedida."
      locked={locked}
      pre={
        <>
          {prediction}
          <GoalCard state={solved ? 'done' : outcome === 'reversed' || outcome === 'other' ? 'error' : 'pending'}>
            Coloque 1, 2 e 3 e retire tudo. Escolha o modo em que a saída fica <strong className="mono">1, 2, 3</strong>.
          </GoalCard>
        </>
      }
      viz={
        <>
          <SQModeToggle mode={state.mode} onChange={(mode) => dispatch({ type: 'set-mode', mode })} labels={{ stack: 'Stack', queue: 'Queue' }} />
          <SQBoard state={state} />
        </>
      }
      controls={
        <>
          <div className="btn-grid btn-grid--2">
            <Button code onClick={() => dispatch({ type: 'put' })} disabled={solved}>
              {PUT_LABEL[state.mode]}({state.next})
            </Button>
            <Button code onClick={() => dispatch({ type: 'take' })} disabled={solved}>
              {TAKE_LABEL[state.mode]}
            </Button>
          </div>
          <Button variant="ghost" onClick={() => dispatch({ type: 'clear' })}>
            Limpar
          </Button>
          <FeedbackLine feedback={feedback} />
        </>
      }
    />
  );
}
