import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { GoalCard } from '../../components/GoalCard';
import { PredictionCard } from '../../components/PredictionCard';
import { Rich } from '../../components/Rich';
import { bitsFeedback, hexChallenge, hexPrediction } from '../../content/tipos';
import type { Feedback, Prediction } from '../../content/types';
import { initialBits, makeHexGoal, reduceBits } from '../../engines/bits';
import { PlayLayout } from '../../flow/PlayLayout';
import { defaultRng } from '../../lib/random';
import { useEngine } from '../../lib/useEngine';
import { BitsBoard } from './BitsBoard';
import { HexControls } from './HexPart';

type Round = { readonly target: number; readonly prediction: Prediction };

function newRound(): Round {
  const target = makeHexGoal(defaultRng);
  return { target, prediction: hexPrediction(target, defaultRng) };
}

type Props = { onSolvedChange: (solved: boolean) => void; onInsight: (i: 'overflow') => void };

/** Desafio, parte 2: prever o binário de um byte sorteado e depois montá-lo bit a bit. */
export function HexChallengePart({ onSolvedChange, onInsight }: Props) {
  const [round, setRound] = useState<Round>(newRound);
  const [answer, setAnswer] = useState<number | null>(null);
  const { state, events, seq, dispatch, reset } = useEngine(reduceBits, initialBits);
  const solved = state.value === round.target;

  useEffect(() => {
    onSolvedChange(solved);
    if (events.some((e) => e.type === 'overflow' || e.type === 'underflow')) onInsight('overflow');
  }, [seq, solved, events, onSolvedChange, onInsight]);

  const again = () => {
    setRound(newRound());
    setAnswer(null);
    reset(initialBits());
  };

  const last = events[events.length - 1];
  const feedback: Feedback | null = solved ? { tone: 'ok', text: hexChallenge.solved(round.target) } : last !== undefined ? bitsFeedback(last) : null;

  return (
    <PlayLayout
      eyebrow="DESAFIO"
      part={{ n: 2, of: 2, name: 'bits e hex' }}
      title={hexChallenge.title}
      locked={answer === null}
      pre={
        <>
          <PredictionCard key={round.target} prediction={round.prediction} answer={answer} onAnswer={setAnswer} />
          <GoalCard state={solved ? 'done' : 'pending'}>
            <Rich text={hexChallenge.goal(round.target)} />
          </GoalCard>
        </>
      }
      viz={<BitsBoard value={state.value} onToggle={(bit) => dispatch({ type: 'toggle', bit })} disabled={solved} />}
      controls={
        <>
          <HexControls onAction={dispatch} feedback={feedback} disabled={solved} />
          {solved && (
            <Button variant="ghost" onClick={again}>
              {hexChallenge.again}
            </Button>
          )}
        </>
      }
    />
  );
}
