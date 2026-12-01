import { useEffect } from 'react';
import { Button } from '../../components/Button';
import { FeedbackLine } from '../../components/FeedbackLine';
import { Stat } from '../../components/Panel';
import { array, arrayFeedback } from '../../content/array';
import { initialArray, reduceArray } from '../../engines/array';
import { PlayLayout } from '../../flow/PlayLayout';
import type { SandboxProps } from '../../flow/types';
import { useEngine } from '../../lib/useEngine';
import { ArrayBoard } from './ArrayBoard';

export function ArrayPlay({ onInsight }: SandboxProps) {
  const { state, events, seq, dispatch, reset } = useEngine(reduceArray, () => initialArray());
  useEffect(() => {
    if (events.some((e) => e.type === 'inserted' && e.shifts > 0)) onInsight('shifted');
  }, [seq, events, onInsight]);
  const last = events[events.length - 1];
  const lastCost = state.lastShifts === null ? '—' : state.lastShifts === 0 ? 'O(1)' : `${state.lastShifts} mov.`;
  return (
    <PlayLayout
      eyebrow="BRINCAR"
      title={array.play.title}
      intro={array.play.intro}
      viz={
        <>
          <ArrayBoard items={state.items} moved={state.moved} inserted={state.inserted} readIndex={state.readIndex} onRead={(index) => dispatch({ type: 'read', index })} />
          <div className="stats">
            <Stat label="última operação" value={lastCost} tone={state.lastShifts === 0 ? 'accent' : 'pointer'} />
            <Stat label="deslocamentos no total" value={state.totalShifts} tone="pointer" />
          </div>
        </>
      }
      controls={
        <>
          <p className="eyebrow eyebrow--muted">INSERIR {state.nextValue}</p>
          <div className="btn-grid btn-grid--3">
            <Button onClick={() => dispatch({ type: 'insert', at: 'start' })}>No início</Button>
            <Button onClick={() => dispatch({ type: 'insert', at: 'middle' })}>No [2]</Button>
            <Button onClick={() => dispatch({ type: 'insert', at: 'end' })}>No fim</Button>
          </div>
          <Button variant="ghost" onClick={() => reset(initialArray())}>
            Recomeçar
          </Button>
          <FeedbackLine feedback={last !== undefined ? arrayFeedback(last) : { tone: 'info', text: 'Toque num índice ou insira um valor.' }} />
        </>
      }
    />
  );
}
