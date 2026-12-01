import { useEffect } from 'react';
import { Button } from '../../components/Button';
import { FeedbackLine } from '../../components/FeedbackLine';
import { bitsFeedback, hexPlay } from '../../content/tipos';
import type { Feedback } from '../../content/types';
import { initialBits, reduceBits, type BitsAction } from '../../engines/bits';
import { PlayLayout } from '../../flow/PlayLayout';
import type { SandboxProps } from '../../flow/types';
import { useEngine } from '../../lib/useEngine';
import { BitsBoard } from './BitsBoard';

/** Brincar, parte 2: um byte bit a bit, com +1/−1 para ver o overflow. */
export function HexPart({ onInsight }: SandboxProps) {
  const { state, events, seq, dispatch } = useEngine(reduceBits, initialBits);
  useEffect(() => {
    if (events.some((e) => e.type === 'overflow' || e.type === 'underflow')) onInsight('overflow');
  }, [seq, events, onInsight]);
  const last = events[events.length - 1];
  const feedback = last !== undefined ? bitsFeedback(last) : { tone: 'info' as const, text: hexPlay.hint };
  return (
    <PlayLayout
      eyebrow="BRINCAR"
      part={{ n: 2, of: 2, name: 'bits e hex' }}
      title={hexPlay.title}
      intro={hexPlay.intro}
      viz={<BitsBoard value={state.value} onToggle={(bit) => dispatch({ type: 'toggle', bit })} />}
      controls={<HexControls onAction={dispatch} feedback={feedback} />}
    />
  );
}

type ControlsProps = {
  onAction: (a: Exclude<BitsAction, { type: 'toggle' }>) => void;
  feedback: Feedback | null;
  disabled?: boolean;
};

export function HexControls({ onAction, feedback, disabled = false }: ControlsProps) {
  return (
    <>
      <div className="btn-grid btn-grid--3">
        <Button code onClick={() => onAction({ type: 'decrement' })} disabled={disabled} aria-label="Menos 1">
          −1
        </Button>
        <Button code onClick={() => onAction({ type: 'increment' })} disabled={disabled} aria-label="Mais 1">
          +1
        </Button>
        <Button variant="ghost" onClick={() => onAction({ type: 'clear' })} disabled={disabled}>
          Zerar
        </Button>
      </div>
      <FeedbackLine feedback={feedback} />
    </>
  );
}
