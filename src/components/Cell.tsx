import type { CellTone } from '../content/types';

type CellProps = {
  value: string;
  addr?: string | undefined;
  label?: string | undefined;
  sub?: string | undefined;
  tone?: CellTone | undefined;
  /** Rótulo acessível completo (ex.: "Célula 0x04, valor 7, apontada por p"). */
  ariaLabel?: string | undefined;
  onClick?: (() => void) | undefined;
  pressed?: boolean | undefined;
  disabled?: boolean | undefined;
};

/** Célula de memória. Estado nunca só por cor: rótulo, tracejado ou riscado acompanham. */
export function Cell({ value, addr, label, sub, tone = 'normal', ariaLabel, onClick, pressed, disabled }: CellProps) {
  const inner = (
    <>
      {label !== undefined && <span className="cell__label">{label}</span>}
      <span className="cell__value">{value}</span>
      {sub !== undefined && <span className="cell__sub">{sub}</span>}
      {addr !== undefined && <span className="cell__addr">{addr}</span>}
    </>
  );
  const className = `cell cell--${tone}`;
  if (onClick !== undefined) {
    return (
      <button type="button" className={`${className} cell--interactive`} onClick={onClick} aria-label={ariaLabel} aria-pressed={pressed} disabled={disabled}>
        {inner}
      </button>
    );
  }
  return (
    <div className={className} role={ariaLabel !== undefined ? 'img' : undefined} aria-label={ariaLabel}>
      {inner}
    </div>
  );
}
