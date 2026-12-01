import { useEffect } from 'react';
import { Button } from '../../components/Button';
import { FeedbackLine } from '../../components/FeedbackLine';
import { bytesFeedback, tipos } from '../../content/tipos';
import { initialBytes, reduceBytes } from '../../engines/bytes';
import { PlayLayout } from '../../flow/PlayLayout';
import type { SandboxProps } from '../../flow/types';
import { useEngine } from '../../lib/useEngine';
import { BytesBoard, TYPE_BUTTONS } from './BytesBoard';

/** Brincar, parte 1: criar variáveis nos 16 bytes. */
export function BytesPart({ onInsight }: SandboxProps) {
  const { state, events, seq, dispatch } = useEngine(reduceBytes, initialBytes);
  useEffect(() => {
    if (events.some((e) => e.type === 'out-of-memory')) onInsight('out-of-memory');
  }, [seq, events, onInsight]);
  const last = events[events.length - 1];
  const feedback = last !== undefined ? bytesFeedback(last) : { tone: 'info' as const, text: 'Escolha um tipo para criar uma variável.' };
  return (
    <PlayLayout
      eyebrow="BRINCAR"
      part={{ n: 1, of: 2, name: 'variáveis' }}
      title={tipos.play.title}
      intro={tipos.play.intro}
      viz={<BytesBoard state={state} />}
      controls={
        <>
          <div className="btn-grid btn-grid--2">
            {TYPE_BUTTONS.map((b) => (
              <Button key={b.type} code onClick={() => dispatch({ type: 'alloc', dataType: b.type })}>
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
  );
}
