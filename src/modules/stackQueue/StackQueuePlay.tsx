import { useEffect } from 'react';
import { Button } from '../../components/Button';
import { FeedbackLine } from '../../components/FeedbackLine';
import { PUT_LABEL, sqFeedback, stackQueue, TAKE_LABEL } from '../../content/stackQueue';
import { initialSQ, reduceSQ } from '../../engines/stackQueue';
import { PlayLayout } from '../../flow/PlayLayout';
import type { SandboxProps } from '../../flow/types';
import { useEngine } from '../../lib/useEngine';
import { SQBoard, SQModeToggle } from './SQBoard';

export function StackQueuePlay({ onInsight }: SandboxProps) {
  const { state, events, seq, dispatch, reset } = useEngine(reduceSQ, () => initialSQ('stack', [1, 2, 3]));
  useEffect(() => {
    if (events.some((e) => e.type === 'underflow')) onInsight('underflow');
    if (events.some((e) => e.type === 'overflow')) onInsight('overflow');
  }, [seq, events, onInsight]);
  const last = events[events.length - 1];
  return (
    <PlayLayout
      eyebrow="BRINCAR"
      title={stackQueue.play.title}
      intro={stackQueue.play.intro}
      viz={
        <>
          <SQModeToggle mode={state.mode} onChange={(mode) => reset(initialSQ(mode, [1, 2, 3]))} labels={{ stack: 'Stack · LIFO', queue: 'Queue · FIFO' }} />
          <SQBoard state={state} />
        </>
      }
      controls={
        <>
          <div className="btn-grid btn-grid--2">
            <Button code onClick={() => dispatch({ type: 'put' })}>
              {PUT_LABEL[state.mode]}({state.next})
            </Button>
            <Button code onClick={() => dispatch({ type: 'take' })}>
              {TAKE_LABEL[state.mode]}
            </Button>
          </div>
          <Button variant="ghost" onClick={() => reset(initialSQ(state.mode, [1, 2, 3]))}>
            Limpar
          </Button>
          <FeedbackLine feedback={last !== undefined ? sqFeedback(last) : { tone: 'info', text: 'Já tem 1, 2 e 3. Retire um item e veja quem sai.' }} />
          <div className="note-card">
            <span className="eyebrow eyebrow--pointer">CUSTO</span>
            <p>
              Nos dois modos, colocar e tirar custa <strong className="color--accent">O(1)</strong>. Só muda quem sai.
            </p>
          </div>
        </>
      }
    />
  );
}
