import { Cell } from '../../components/Cell';
import type { CellTone } from '../../content/types';
import { CAPACITY } from '../../engines/array';
import { hex } from '../../engines/types';

type Props = {
  items: readonly number[];
  moved: readonly number[];
  inserted: number | null;
  readIndex?: number | null | undefined;
  /** Se presente, cada slot vira botão de leitura (inclusive os vazios: ler fora do tamanho é UB). */
  onRead?: ((index: number) => void) | undefined;
};

/** 8 slots com índice e endereço; os vazios ficam tracejados. */
export function ArrayBoard({ items, moved, inserted, readIndex, onRead }: Props) {
  return (
    <div className="array">
      <p className="mono muted">
        arr[{items.length}] · capacidade {CAPACITY}
      </p>
      <div className="cell-row cell-row--array" data-cols="8">
        {Array.from({ length: CAPACITY }, (_, i) => {
          const v = items[i];
          const has = v !== undefined;
          let tone: CellTone = has ? 'normal' : 'empty';
          let tag: string | undefined;
          if (i === inserted) {
            tone = 'new';
            tag = 'novo';
          } else if (moved.includes(i)) {
            tone = 'moved';
            tag = 'andou';
          } else if (i === readIndex) {
            tone = 'pointed';
            tag = 'lido';
          }
          const desc = `Índice ${i}, endereço ${hex(i * 4)}, ${has ? `valor ${v}` : 'fora do tamanho'}${tag !== undefined ? `, ${tag}` : ''}`;
          return (
            <Cell
              key={i}
              label={`[${i}]`}
              value={has ? String(v) : '·'}
              sub={tag}
              addr={hex(i * 4)}
              tone={tone}
              onClick={onRead === undefined ? undefined : () => onRead(i)}
              ariaLabel={onRead === undefined ? desc : `Ler: ${desc}`}
            />
          );
        })}
      </div>
    </div>
  );
}
