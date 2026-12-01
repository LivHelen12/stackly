import { leavingIndex, SQ_CAPACITY, type Mode, type SQState } from '../../engines/stackQueue';

export function SQModeToggle({ mode, onChange, labels }: { mode: Mode; onChange: (m: Mode) => void; labels: Record<Mode, string> }) {
  return (
    <div className="segmented" role="group" aria-label="Modo">
      {(['stack', 'queue'] as const).map((m) => (
        <button key={m} type="button" className="segmented__btn" aria-pressed={mode === m} onClick={() => onChange(m)}>
          {labels[m]}
        </button>
      ))}
    </div>
  );
}

/** Stack vertical (topo em cima) ou queue horizontal (frente à esquerda). Quem sai tem rótulo "sai". */
export function SQBoard({ state }: { state: SQState }) {
  const leaving = leavingIndex(state);
  const isStack = state.mode === 'stack';
  const stateText =
    state.items.length === 0 ? 'vazia' : isStack ? `base [${state.items.join(', ')}] topo` : `frente [${state.items.join(', ')}] fim`;
  return (
    <div className="sq">
      <p className="mono muted sq__count">
        {state.items.length}/{SQ_CAPACITY} itens
      </p>
      <div className="sq__stage">
        {isStack ? (
          <div className="sq-stack">
            <ol className="sq-stack__well" aria-label={`Pilha: ${stateText}`}>
              {state.items.map((v, i) => (
                <li key={`${v}-${i}`} className={`sq-item ${i === leaving ? 'is-leaving' : ''}`}>
                  {v}
                  {i === leaving && <span className="sq-item__tag">sai</span>}
                </li>
              ))}
            </ol>
            <p className="sq-stack__hint mono">
              <span className="color--pointer">entra e sai</span>
              <span className="muted">pelo topo</span>
            </p>
          </div>
        ) : (
          <div className="sq-queue">
            <p className="sq-queue__ends mono color--pointer">
              <span>sai pela frente</span>
              <span>entra pelo fim</span>
            </p>
            <ol className="sq-queue__lane" aria-label={`Fila: ${stateText}`}>
              {state.items.map((v, i) => (
                <li key={`${v}-${i}`} className={`sq-item ${i === leaving ? 'is-leaving' : ''}`}>
                  {v}
                  {i === leaving && <span className="sq-item__tag">sai</span>}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
      <div className="stats">
        <div className="stat">
          <span className="stat__label">estado</span>
          <span className="stat__value stat__value--text">{stateText}</span>
        </div>
        <div className="stat">
          <span className="stat__label">ordem de saída</span>
          <span className="stat__value stat__value--accent">{state.out.length > 0 ? state.out.join(', ') : '—'}</span>
        </div>
      </div>
    </div>
  );
}
