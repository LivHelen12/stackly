import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { FeedbackLine } from '../../components/FeedbackLine';
import { GoalCard } from '../../components/GoalCard';
import { Stat } from '../../components/Panel';
import { sortedFeedback } from '../../content/array';
import { initialSorted, makeSortedGoal, reduceSorted, type SortedGoal, type SortedState } from '../../engines/array';
import { PlayLayout } from '../../flow/PlayLayout';
import type { ChallengeProps } from '../../flow/types';
import { defaultRng } from '../../lib/random';
import { useEngine } from '../../lib/useEngine';
import { ArrayBoard } from './ArrayBoard';

export function ArrayChallenge({ locked, prediction, onSolved, onInsight }: ChallengeProps) {
  const [goal, setGoal] = useState<SortedGoal>(() => makeSortedGoal(defaultRng));
  const reducer = (s: SortedState, a: { type: 'insert-sorted'; value: number }) => reduceSorted(s, a, goal.minimum);
  const { state, events, seq, dispatch, reset } = useEngine(reducer, () => initialSorted(goal));
  const finished = state.pending.length === 0;
  const solved = finished && state.totalShifts === goal.minimum;

  useEffect(() => {
    if (solved) onSolved();
    if (events.some((e) => e.type === 'inserted' && e.shifts > 0)) onInsight('shifted');
  }, [seq, solved, events, onSolved, onInsight]);

  const newGoal = () => {
    const g = makeSortedGoal(defaultRng);
    setGoal(g);
    reset(initialSorted(g));
  };

  const finishedEvent = events.find((e) => e.type === 'finished');
  const last = finishedEvent ?? events[events.length - 1];
  const feedback = last !== undefined ? sortedFeedback(last) : null;

  return (
    <PlayLayout
      eyebrow="DESAFIO"
      title="Mantenha o array ordenado gastando o mínimo."
      locked={locked}
      pre={
        <>
          {prediction}
          <GoalCard state={solved ? 'done' : finished ? 'error' : 'pending'}>
            Insira os 3 valores. Cada um entra na posição que mantém a ordem crescente. Escolha a <strong>ordem</strong> para gastar só{' '}
            <strong className="mono color--accent">{goal.minimum}</strong> deslocamento(s).
          </GoalCard>
        </>
      }
      viz={
        <>
          <ArrayBoard items={state.items} moved={state.moved} inserted={state.inserted} />
          <div className="stats">
            <Stat label="deslocamentos" value={state.totalShifts} tone={state.totalShifts > goal.minimum ? 'danger' : 'pointer'} />
            <Stat label="mínimo possível" value={goal.minimum} tone="accent" />
          </div>
        </>
      }
      controls={
        <>
          <p className="eyebrow eyebrow--muted">INSERIR</p>
          <div className="btn-grid btn-grid--3">
            {goal.values.map((v) => (
              <Button key={v} code onClick={() => dispatch({ type: 'insert-sorted', value: v })} disabled={!state.pending.includes(v)}>
                {v}
                {!state.pending.includes(v) && <span className="visually-hidden"> (já inserido)</span>}
              </Button>
            ))}
          </div>
          <div className="btn-grid btn-grid--2">
            <Button variant="ghost" onClick={() => reset(initialSorted(goal))}>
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
