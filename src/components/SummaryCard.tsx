import type { Insight, SummaryStep } from '../content/types';
import { Rich } from './Rich';

/** Ficha de resumo: "+" para quando usar, "!" para cuidados. Usada no módulo e no modo Só resumos. */
export function SummaryCard({ summary, insights }: { summary: SummaryStep; insights: ReadonlySet<Insight> }) {
  return (
    <div className="summary">
      {summary.sections.map((section) => (
        <section key={section.heading} className="summary__section">
          <h3 className="summary__heading">{section.heading}</h3>
          <ul className="summary__list">
            {section.items.map((item, i) => (
              <li key={i} className={`summary__item summary__item--${item.kind}`}>
                <span className="summary__mark" aria-hidden="true">
                  {item.kind === 'use' ? '+' : '!'}
                </span>
                <span className="visually-hidden">{item.kind === 'use' ? 'Use: ' : 'Cuidado: '}</span>
                <span>
                  <Rich text={item.text} />
                  {item.seen !== undefined && insights.has(item.seen.insight) && <strong className="summary__seen"> {item.seen.text}</strong>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {summary.table !== undefined && (
        <section className="summary__section">
          <h3 className="summary__heading">{summary.table.heading}</h3>
          <table className="ref-table">
            <thead>
              <tr>
                {summary.table.columns.map((c) => (
                  <th key={c} scope="col">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {summary.table.rows.map((row) => (
                <tr key={row.join('|')}>
                  {row.map((cell, i) => (i === 0 ? <th key={i} scope="row">{cell}</th> : <td key={i}>{cell}</td>))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      {summary.notes.map((note, i) => (
        <p key={i} className="summary__note">
          <Rich text={note} />
        </p>
      ))}
    </div>
  );
}
