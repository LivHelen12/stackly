import { Cell } from '../../components/Cell';
import type { CellTone } from '../../content/types';
import { SORTED_VALUES, type BSState } from '../../engines/binarySearch';

export function SearchBoard({ state, onGuess }: { state: BSState; onGuess: (index: number) => void }) {
  const done = state.found !== null || state.failed;
  return (
    <div className="search">
      <p className="mono muted">
        lo = <strong className="color--pointer">{state.lo}</strong> · hi = <strong className="color--pointer">{state.hi}</strong>
      </p>
      <div className="cell-row cell-row--search" data-cols="8">
        {SORTED_VALUES.map((v, i) => {
          const eliminated = i < state.lo || i > state.hi;
          let tone: CellTone = 'normal';
          let tag: string | undefined;
          if (state.found === i) {
            tone = 'found';
            tag = 'achou';
          } else if (state.hint === i) {
            tone = 'pointed';
            tag = 'meio';
          } else if (eliminated) {
            tone = 'eliminated';
          } else if (state.last === i) {
            tone = 'moved';
          }
          return (
            <Cell
              key={i}
              value={String(v)}
              label={`[${i}]`}
              sub={tag}
              tone={tone}
              onClick={() => onGuess(i)}
              disabled={done}
              ariaLabel={`Índice ${i}, valor ${v}${eliminated ? ', descartado' : ''}${tag !== undefined ? `, ${tag}` : ''}`}
            />
          );
        })}
      </div>
    </div>
  );
}
