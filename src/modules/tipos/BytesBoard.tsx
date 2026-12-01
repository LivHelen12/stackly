import { Cell } from '../../components/Cell';
import { byteOwners, MEMORY_SIZE, usedBytes, type BytesState, type DataType } from '../../engines/bytes';
import { hex } from '../../engines/types';
import type { CellTone } from '../../content/types';
import { TYPE_LABEL } from '../../content/tipos';

const TONE: Readonly<Record<DataType, CellTone>> = { char: 'new', int: 'pointed', double: 'double', string: 'string' };
const STRING_CHARS = ['o', 'i', '\\0'];

/** Os 16 bytes: cada byte ocupado mostra o nome da variável e, no primeiro byte, o tipo. */
export function BytesBoard({ state }: { state: BytesState }) {
  const owners = byteOwners(state);
  return (
    <div className="bytes">
      <div className="bytes__head">
        <span className="mono muted">16 bytes</span>
        <span className="mono">
          usados: <strong className="color--accent">{usedBytes(state)}</strong>/{MEMORY_SIZE}
        </span>
      </div>
      <div className="cell-row" data-cols="8">
        {owners.map((a, i) => {
          if (a === null) return <Cell key={i} value="·" addr={hex(i)} tone="empty" ariaLabel={`Byte ${hex(i)} livre`} />;
          const offset = i - a.start;
          const value = a.type === 'string' ? (STRING_CHARS[offset] ?? '') : offset === 0 ? a.name : '';
          return (
            <Cell
              key={i}
              value={value}
              label={offset === 0 ? a.name : undefined}
              addr={hex(i)}
              tone={TONE[a.type]}
              ariaLabel={`Byte ${hex(i)}: ${a.name}, ${TYPE_LABEL[a.type]}, byte ${offset + 1} de ${a.size}`}
            />
          );
        })}
      </div>
      <ul className="bytes__vars" aria-label="Variáveis criadas">
        {state.allocs.map((a) => (
          <li key={a.name} className="mono">
            <strong>{a.name}</strong>: {TYPE_LABEL[a.type]} em {hex(a.start)} · {a.size}B
          </li>
        ))}
      </ul>
    </div>
  );
}

export const TYPE_BUTTONS: readonly { type: DataType; label: string; size: string }[] = [
  { type: 'char', label: 'char', size: '1B' },
  { type: 'int', label: 'int', size: '4B' },
  { type: 'double', label: 'double', size: '8B' },
  { type: 'string', label: 'string "oi"', size: '3B' },
];
