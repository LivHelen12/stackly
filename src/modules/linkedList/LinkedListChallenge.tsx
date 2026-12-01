import { useEffect } from 'react';
import { Button } from '../../components/Button';
import { FeedbackLine } from '../../components/FeedbackLine';
import { GoalCard } from '../../components/GoalCard';
import { insertFeedback } from '../../content/linkedList';
import { cycleAt, initialInsert, isInsertSolved, lostNodes, NODE_VALUE, reachable, reduceInsert, type NodeId } from '../../engines/linkedList';
import { PlayLayout } from '../../flow/PlayLayout';
import type { ChallengeProps } from '../../flow/types';
import { useEngine } from '../../lib/useEngine';

const label = (n: NodeId) => `${n}·${NODE_VALUE[n]}`;

export function LinkedListChallenge({ locked, prediction, onSolved, onInsight }: ChallengeProps) {
  const { state, events, seq, dispatch, reset } = useEngine(reduceInsert, initialInsert);
  const solved = isInsertSolved(state);
  const path = reachable(state);
  const cycle = cycleAt(state);
  const lost = lostNodes(state);
  const xInList = path.includes('X');

  useEffect(() => {
    if (solved) onSolved();
    if (events.some((e) => e.type === 'leak')) onInsight('leak');
  }, [seq, solved, events, onSolved, onInsight]);

  const broken = lost.length > 0 || cycle !== null;
  const tail = cycle !== null ? `↺ volta para ${cycle}` : 'NULL';
  const desc = `head → ${path.join(' → ')} → ${cycle !== null ? `volta para ${cycle} (ciclo)` : 'NULL'}`;

  return (
    <PlayLayout
      eyebrow="DESAFIO"
      title="Insira X sem perder ninguém."
      locked={locked}
      pre={
        <>
          {prediction}
          <GoalCard state={solved ? 'done' : broken ? 'error' : 'pending'}>
            Insira <strong className="mono">X</strong> entre <strong className="mono">A</strong> e <strong className="mono">B</strong> sem perder nenhum nó. A
            ordem das operações é com você.
          </GoalCard>
        </>
      }
      viz={
        <div className="ll-challenge">
          <ol className="ll" aria-label={desc}>
            <li aria-hidden="true">
              <span className="ll__head mono">head</span>
            </li>
            {path.map((n) => (
              <li key={n} aria-hidden="true">
                <span className={`ll__node ${n === 'X' ? 'is-new' : ''}`}>
                  <span className="mono">{label(n)}</span>
                </span>
              </li>
            ))}
            <li aria-hidden="true">
              <span className={`ll__null ${cycle !== null ? 'is-cycle' : ''}`}>
                <span className="mono">{tail}</span>
              </span>
            </li>
          </ol>
          {!xInList && (
            <p className="ll__floating mono">
              novo nó: <strong>{label('X')}</strong> · X.next = {state.next.X ?? 'NULL'}
            </p>
          )}
          {lost.length > 0 && (
            <div className="ll__lost" role="note">
              <p className="mono">MEMÓRIA PERDIDA · ninguém aponta pra cá</p>
              <p className="mono">{lost.map(label).join(' → ')}</p>
            </div>
          )}
        </div>
      }
      controls={
        <>
          <div className="btn-grid btn-grid--2">
            <Button code onClick={() => dispatch({ type: 'set-x-next-to-a-next' })} disabled={solved}>
              X.next = A.next
            </Button>
            <Button code onClick={() => dispatch({ type: 'set-a-next-to-x' })} disabled={solved}>
              A.next = X
            </Button>
          </div>
          <Button variant="ghost" onClick={() => reset(initialInsert())}>
            Recomeçar
          </Button>
          <FeedbackLine
            feedback={insertFeedback(events) ?? { tone: 'info', text: 'Dica: pense no que acontece com B se A deixar de apontar para ele.' }}
          />
        </>
      }
    />
  );
}
