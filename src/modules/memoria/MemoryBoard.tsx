import { Cell } from '../../components/Cell';
import { addressOf, type MemoryState } from '../../engines/memory';
import { hex } from '../../engines/types';

type Props = {
  state: MemoryState;
  onPoint: (index: number) => void;
  /** Célula da meta, destacada com rótulo (não só cor). */
  goalIndex?: number | undefined;
};

export function MemoryBoard({ state, onPoint, goalIndex }: Props) {
  const ptrValue = state.ptr === null ? null : state.values[state.ptr];
  return (
    <div className="memory">
      <div className="cell-row" data-cols="4">
        {state.values.map((v, i) => {
          const pointed = state.ptr === i;
          const isGoal = goalIndex === i;
          const label = pointed ? '▲ p' : isGoal ? 'meta' : undefined;
          return (
            <Cell
              key={i}
              value={String(v)}
              addr={hex(addressOf(i))}
              label={label}
              tone={pointed ? 'pointed' : isGoal ? 'new' : 'normal'}
              onClick={() => onPoint(i)}
              pressed={pointed}
              ariaLabel={`Célula ${hex(addressOf(i))}, valor ${v}${pointed ? ', apontada por p' : ''}${isGoal ? ', célula da meta' : ''}. Apontar p para ela.`}
            />
          );
        })}
      </div>
      <div className={`pointer-panel ${state.ptr === null ? 'is-null' : ''}`}>
        <span className="pointer-panel__box mono" aria-hidden="true">
          p
        </span>
        <span className="mono">
          p = <strong className={state.ptr === null ? 'color--danger' : 'color--pointer'}>{state.ptr === null ? 'NULL' : hex(addressOf(state.ptr))}</strong>
        </span>
        <span className="mono">
          *p = <strong className={ptrValue === null || ptrValue === undefined ? 'color--danger' : 'color--accent'}>{ptrValue ?? '??'}</strong>
        </span>
      </div>
    </div>
  );
}
