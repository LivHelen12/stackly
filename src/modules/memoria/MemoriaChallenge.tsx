import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { FeedbackLine } from '../../components/FeedbackLine';
import { GoalCard } from '../../components/GoalCard';
import { memoryFeedback } from '../../content/memoria';
import type { Feedback } from '../../content/types';
import { addressOf, initialMemory, makeMemoryGoal, memoryGoalStatus, reduceMemory, type MemoryGoal } from '../../engines/memory';
import { hex } from '../../engines/types';
import { PlayLayout } from '../../flow/PlayLayout';
import type { ChallengeProps } from '../../flow/types';
import { defaultRng } from '../../lib/random';
import { useEngine } from '../../lib/useEngine';
import { MemoryBoard } from './MemoryBoard';

export function MemoriaChallenge({ locked, prediction, onSolved, onInsight }: ChallengeProps) {
  const [goal, setGoal] = useState<MemoryGoal>(() => makeMemoryGoal(defaultRng));
  const { state, events, seq, dispatch, reset } = useEngine(reduceMemory, () => initialMemory(goal.values));
  const status = memoryGoalStatus(state, goal);

  useEffect(() => {
    if (status === 'solved') onSolved();
    if (events.some((e) => e.type === 'null-dereference')) onInsight('null-dereference');
  }, [seq, status, events, onSolved, onInsight]);

  const newGoal = () => {
    const g = makeMemoryGoal(defaultRng);
    setGoal(g);
    reset(initialMemory(g.values));
  };

  const last = events[events.length - 1];
  let feedback: Feedback | null = last !== undefined ? memoryFeedback(last) : null;
  if (status === 'solved' && last?.type === 'changed') feedback = { tone: 'ok', text: `Boa! ${hex(addressOf(goal.index))} vale ${goal.target}, e você só mexeu pelo endereço.` };
  else if (status === 'overshoot' && last?.type === 'changed') feedback = { tone: 'err', text: '+1 e ×2 só aumentam o valor: passou do alvo. Recomece e planeje a ordem.' };

  return (
    <PlayLayout
      eyebrow="DESAFIO"
      title="Chegue ao valor só pelo ponteiro."
      locked={locked}
      pre={
        <>
          {prediction}
          <GoalCard state={status === 'solved' ? 'done' : status === 'overshoot' ? 'error' : 'pending'}>
            Faça a célula <strong className="mono color--pointer">{hex(addressOf(goal.index))}</strong> (hoje {goal.values[goal.index]}) valer{' '}
            <strong className="mono color--accent">{goal.target}</strong> usando só o ponteiro.
          </GoalCard>
        </>
      }
      viz={<MemoryBoard state={state} goalIndex={goal.index} onPoint={(index) => dispatch({ type: 'point', index })} />}
      controls={
        <>
          <div className="btn-grid btn-grid--3">
            <Button code onClick={() => dispatch({ type: 'deref', op: 'add1' })}>
              *p += 1
            </Button>
            <Button code onClick={() => dispatch({ type: 'deref', op: 'mul2' })}>
              *p *= 2
            </Button>
            <Button code onClick={() => dispatch({ type: 'set-null' })}>
              p = NULL
            </Button>
          </div>
          <div className="btn-grid btn-grid--2">
            <Button variant="ghost" onClick={() => reset(initialMemory(goal.values))}>
              Recomeçar
            </Button>
            <Button variant="ghost" onClick={newGoal}>
              Nova meta
            </Button>
          </div>
          <FeedbackLine feedback={feedback} />
        </>
      }
    />
  );
}
