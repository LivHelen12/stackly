import { useEffect } from 'react';
import { Button } from '../../components/Button';
import { FeedbackLine } from '../../components/FeedbackLine';
import { Stat } from '../../components/Panel';
import { linkedList, traverseFeedback } from '../../content/linkedList';
import { initialTraverse, NODE_VALUE, NULL_POSITION, reduceTraverse, TRAVERSE_NODES } from '../../engines/linkedList';
import { PlayLayout } from '../../flow/PlayLayout';
import type { SandboxProps } from '../../flow/types';
import { useEngine } from '../../lib/useEngine';

export function LinkedListPlay({ onInsight }: SandboxProps) {
  const { state, events, seq, dispatch } = useEngine(reduceTraverse, initialTraverse);
  useEffect(() => {
    if (events.some((e) => e.type === 'null-dereference')) onInsight('null-dereference');
  }, [seq, events, onInsight]);
  const last = events[events.length - 1];
  const curName = state.cur === NULL_POSITION ? 'NULL' : (TRAVERSE_NODES[state.cur] ?? '?');
  return (
    <PlayLayout
      eyebrow="BRINCAR"
      title={linkedList.play.title}
      intro={linkedList.play.intro}
      viz={
        <>
          <ol className="ll" aria-label="Lista: head, A, B, C, NULL">
            <li>
              <span className="ll__head mono">head</span>
            </li>
            {TRAVERSE_NODES.map((n, i) => (
              <li key={n}>
                <span className={`ll__node ${state.cur === i ? 'is-current' : ''}`}>
                  <span className="mono">
                    {n}·{NODE_VALUE[n]}
                  </span>
                  {state.cur === i && <span className="ll__cursor mono">▲ atual</span>}
                </span>
              </li>
            ))}
            <li>
              <span className={`ll__null ${state.cur === NULL_POSITION ? 'is-current' : ''}`}>
                <span className="mono">NULL</span>
                {state.cur === NULL_POSITION && <span className="ll__cursor mono">▲ atual</span>}
              </span>
            </li>
          </ol>
          <div className="stats">
            <Stat label="atual =" value={curName} tone={state.cur === NULL_POSITION ? 'danger' : 'pointer'} />
            <Stat label="passos" value={state.steps} tone="accent" />
          </div>
        </>
      }
      controls={
        <>
          <div className="btn-grid btn-grid--2">
            <Button code onClick={() => dispatch({ type: 'next' })}>
              atual = atual.next
            </Button>
            <Button code onClick={() => dispatch({ type: 'to-head' })}>
              atual = head
            </Button>
          </div>
          <FeedbackLine feedback={last !== undefined ? traverseFeedback(last) : { tone: 'info', text: 'atual começa no head (A).' }} />
        </>
      }
    />
  );
}
