import { useEffect } from 'react';
import { Button } from '../../components/Button';
import { FeedbackLine } from '../../components/FeedbackLine';
import { memoria, memoryFeedback } from '../../content/memoria';
import { initialMemory, reduceMemory } from '../../engines/memory';
import { PlayLayout } from '../../flow/PlayLayout';
import type { SandboxProps } from '../../flow/types';
import { useEngine } from '../../lib/useEngine';
import { MemoryBoard } from './MemoryBoard';

export function MemoriaPlay({ onInsight }: SandboxProps) {
  const { state, events, seq, dispatch, reset } = useEngine(reduceMemory, () => initialMemory());
  useEffect(() => {
    if (events.some((e) => e.type === 'null-dereference')) onInsight('null-dereference');
  }, [seq, events, onInsight]);
  const last = events[events.length - 1];
  return (
    <PlayLayout
      eyebrow="BRINCAR"
      title={memoria.play.title}
      intro={memoria.play.intro}
      viz={<MemoryBoard state={state} onPoint={(index) => dispatch({ type: 'point', index })} />}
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
          <Button variant="ghost" onClick={() => reset(initialMemory())}>
            Recomeçar
          </Button>
          <FeedbackLine feedback={last !== undefined ? memoryFeedback(last) : { tone: 'info', text: 'Toque numa célula para fazer p apontar para ela.' }} />
        </>
      }
    />
  );
}
