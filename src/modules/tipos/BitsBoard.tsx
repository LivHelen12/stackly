import { Cell } from '../../components/Cell';
import { Stat } from '../../components/Panel';
import { bitWeight, hexDigit, isBitOn, nibbleBits, nibbles, toBinary, toHex } from '../../engines/bits';

type Props = {
  value: number;
  onToggle: (bit: number) => void;
  disabled?: boolean | undefined;
};

const HIGH_BITS = [7, 6, 5, 4] as const;
const LOW_BITS = [3, 2, 1, 0] as const;

/** Um byte bit a bit: dois nibbles lado a lado (empilhados no celular), cada um com o seu dígito hex. */
export function BitsBoard({ value, onToggle, disabled }: Props) {
  const { high, low } = nibbles(value);
  const groups = [
    { name: 'esquerda', bits: HIGH_BITS, nibble: high },
    { name: 'direita', bits: LOW_BITS, nibble: low },
  ] as const;
  return (
    <div className="bits">
      <div className="bits__nibbles">
        {groups.map((g) => (
          <div key={g.name} className="bits__nibble" role="group" aria-label={`4 bits da ${g.name}: ${nibbleBits(g.nibble)} = ${hexDigit(g.nibble)}`}>
            <div className="cell-row" data-cols="4">
              {g.bits.map((bit) => {
                const on = isBitOn(value, bit);
                return (
                  <Cell
                    key={bit}
                    value={on ? '1' : '0'}
                    sub={String(bitWeight(bit))}
                    tone={on ? 'new' : 'empty'}
                    onClick={() => onToggle(bit)}
                    pressed={on}
                    disabled={disabled}
                    ariaLabel={`Bit de valor ${bitWeight(bit)}`}
                  />
                );
              })}
            </div>
            <p className="bits__digit mono" aria-hidden="true">
              <span className="muted">{nibbleBits(g.nibble)} →</span> <strong className="color--pointer">{hexDigit(g.nibble)}</strong>
            </p>
          </div>
        ))}
      </div>
      <div className="stats" aria-live="polite">
        <Stat label="binário" value={toBinary(value)} />
        <Stat label="hex" value={`0x${toHex(value)}`} tone="pointer" />
        <Stat label="decimal" value={value} tone="accent" />
      </div>
    </div>
  );
}
