import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { FeedbackLine } from '../../components/FeedbackLine';
import { GoalCard } from '../../components/GoalCard';
import type { Feedback } from '../../content/types';
import { bytesFeedback } from '../../content/tipos';
import { initialBytes, isBytesChallengeSolved, reduceBytes } from '../../engines/bytes';
import { PlayLayout } from '../../flow/PlayLayout';
import type { ChallengeProps } from '../../flow/types';
import { useEngine } from '../../lib/useEngine';
import { BytesBoard, TYPE_BUTTONS } from './BytesBoard';
import { HexChallengePart } from './HexChallengePart';

/** Desafio em duas partes; o módulo só conta como resolvido com as duas metas cumpridas. */
export function TiposChallenge({ locked, prediction, onSolved, onInsight }: ChallengeProps) {
  const { state, events, seq, dispatch } = useEngine(reduceBytes, initialBytes);
  const solved = isBytesChallengeSolved(state);
  const filled = events.find((e) => e.type === 'filled');
  const [hexSolved, setHexSolved] = useState(false);
  const onHexSolvedChange = useCallback((s: boolean) => setHexSolved((prev) => prev || s), []);

  useEffect(() => {
    if (solved && hexSolved) onSolved();
  }, [solved, hexSolved, onSolved]);

  useEffect(() => {
    if (events.some((e) => e.type === 'out-of-memory')) onInsight('out-of-memory');
  }, [seq, events, onInsight]);

  let feedback: Feedback | null = null;
  if (filled !== undefined && filled.type === 'filled') {
    feedback = solved
      ? { tone: 'ok', text: `Exato: 16 bytes com ${filled.distinctTypes} tipos diferentes.` }
      : { tone: 'err', text: `Encheu os 16 bytes, mas com só ${filled.distinctTypes} tipo(s). Libere e tente misturar mais.` };
  } else {
    const last = events[events.length - 1];
    feedback = last !== undefined ? bytesFeedback(last) : null;
  }
  const goalState = solved ? 'done' : filled !== undefined ? 'error' : 'pending';

  return (
    <div className="play-parts">
      <PlayLayout
        eyebrow="DESAFIO"
        part={{ n: 1, of: 2, name: 'variáveis' }}
        title="Encha a memória sem sobrar nem faltar."
        locked={locked}
        pre={
          <>
            {prediction}
            <GoalCard state={goalState}>
              Ocupe <strong>exatamente 16 bytes</strong> usando pelo menos <strong>3 tipos</strong> diferentes.
            </GoalCard>
          </>
        }
        viz={<BytesBoard state={state} />}
        controls={
          <>
            <div className="btn-grid btn-grid--2">
              {TYPE_BUTTONS.map((b) => (
                <Button key={b.type} code onClick={() => dispatch({ type: 'alloc', dataType: b.type })} disabled={solved}>
                  {b.label} <span className="muted">{b.size}</span>
                </Button>
              ))}
            </div>
            <Button variant="ghost" onClick={() => dispatch({ type: 'free-all' })}>
              Liberar tudo
            </Button>
            <FeedbackLine feedback={feedback} />
          </>
        }
      />
      <HexChallengePart onSolvedChange={onHexSolvedChange} onInsight={onInsight} />
    </div>
  );
}
