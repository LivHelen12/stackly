import { useEffect } from 'react';
import { Button } from '../../components/Button';
import { FeedbackLine } from '../../components/FeedbackLine';
import { GoalCard } from '../../components/GoalCard';
import { Stat } from '../../components/Panel';
import { bsFeedback } from '../../content/buscaBinaria';
import { initialBS, MAX_TRIES, reduceBS, SORTED_VALUES } from '../../engines/binarySearch';
import { PlayLayout } from '../../flow/PlayLayout';
import type { ChallengeProps } from '../../flow/types';
import { defaultRng, randomInt } from '../../lib/random';
import { useEngine } from '../../lib/useEngine';
import { randomTarget } from './target';
import { SearchBoard } from './SearchBoard';

export function BuscaChallenge({ locked, prediction, onSolved }: ChallengeProps) {
  const { state, events, seq, dispatch } = useEngine(reduceBS, () => initialBS(randomInt(defaultRng, 0, SORTED_VALUES.length - 1), MAX_TRIES));
  const target = SORTED_VALUES[state.target] ?? 0;
  const solved = state.found !== null && state.tries <= MAX_TRIES;

  useEffect(() => {
    if (solved) onSolved();
  }, [seq, solved, onSolved]);

  const important = events.find((e) => e.type === 'out-of-tries') ?? events[events.length - 1];
  const feedback = important !== undefined ? bsFeedback(important, target) : null;

  return (
    <PlayLayout
      eyebrow="DESAFIO"
      title="Ache o alvo cortando pela metade."
      locked={locked}
      pre={
        <>
          {prediction}
          <GoalCard state={solved ? 'done' : state.failed ? 'error' : 'pending'}>
            Ache <strong className="mono color--pointer">{target}</strong> em <strong>até {MAX_TRIES} tentativas</strong>, sem dica. Calcule o meio de cabeça.
          </GoalCard>
        </>
      }
      viz={
        <>
          <div className="stats">
            <Stat label="encontre" value={target} tone="pointer" />
            <Stat label="tentativas" value={`${state.tries}/${MAX_TRIES}`} tone={state.failed ? 'danger' : 'accent'} />
          </div>
          <SearchBoard state={state} onGuess={(index) => dispatch({ type: 'guess', index })} />
        </>
      }
      controls={
        <>
          <Button
            variant={state.failed || solved ? 'primary' : 'ghost'}
            onClick={() => dispatch({ type: 'new-target', index: randomTarget(state.target) })}
          >
            {state.failed ? 'Tentar de novo com outro alvo' : 'Outro alvo'}
          </Button>
          <FeedbackLine feedback={feedback} />
        </>
      }
    />
  );
}
