import type { CellSpec, ColorToken, Extra, Visual } from '../content/types';
import { Cell } from './Cell';
import { Rich } from './Rich';

const cssColor = (c: ColorToken) => `color--${c}`;

function CellRow({ cells, columns }: { cells: readonly CellSpec[]; columns?: number | undefined }) {
  return (
    <div className="cell-row" data-cols={columns ?? cells.length}>
      {cells.map((c, i) => (
        <Cell key={i} value={c.value} addr={c.addr} label={c.label} sub={c.sub} tone={c.tone} />
      ))}
    </div>
  );
}

export function ConceptVisual({ visual }: { visual: Visual }) {
  switch (visual.type) {
    case 'cells':
      return (
        <figure className="visual">
          <CellRow cells={visual.cells} columns={visual.columns} />
          {visual.caption !== undefined && (
            <figcaption className="visual__caption">
              <Rich text={visual.caption} />
            </figcaption>
          )}
        </figure>
      );
    case 'before-after':
      return (
        <figure className="visual visual--stack">
          <span className="visual__label">{visual.before.label}</span>
          <CellRow cells={visual.before.cells} columns={5} />
          <span className="visual__label">{visual.after.label}</span>
          <CellRow cells={visual.after.cells} columns={5} />
          {visual.caption !== undefined && (
            <figcaption className="visual__caption visual__caption--pointer">
              <Rich text={visual.caption} />
            </figcaption>
          )}
        </figure>
      );
    case 'type-bars':
      return (
        <figure className="visual visual--stack" aria-label="Tamanho de cada tipo em bytes">
          {visual.bars.map((b) => (
            <div key={b.name} className="type-bar">
              <span className="type-bar__name mono">{b.name}</span>
              <span className="type-bar__track" aria-hidden="true">
                {Array.from({ length: 8 }, (_, i) => (
                  <span key={i} className={`type-bar__byte ${i < b.size ? `is-on ${cssColor(b.color)}` : ''}`} />
                ))}
              </span>
              <span className="type-bar__meta mono">
                {b.size} {b.size === 1 ? 'byte' : 'bytes'} · ex.: {b.sample}
              </span>
            </div>
          ))}
        </figure>
      );
    case 'pointer':
      return (
        <figure className="visual pointer-diagram" aria-label={`${visual.pointer.name} guarda ${visual.pointer.value}, o endereço de ${visual.target.name}`}>
          <div className="pointer-diagram__box">
            <span className="pointer-diagram__name mono">{visual.pointer.name}</span>
            <span className="pointer-diagram__value mono">{visual.pointer.value}</span>
          </div>
          <span className="pointer-diagram__arrow" aria-hidden="true">
            →
          </span>
          <Cell value={visual.target.value} addr={visual.target.addr} label={visual.target.name} tone="pointed" />
        </figure>
      );
    case 'node-table':
      return (
        <figure className="visual">
          <table className="node-table">
            <caption className="visually-hidden">Nós da lista na memória</caption>
            <thead>
              <tr>
                <th scope="col">mora em</th>
                <th scope="col">nó</th>
                <th scope="col">valor</th>
                <th scope="col">next</th>
              </tr>
            </thead>
            <tbody>
              {visual.rows.map((r) => (
                <tr key={r.name}>
                  <td className={`mono ${cssColor(r.color)}`}>{r.addr}</td>
                  <th scope="row">{r.name}</th>
                  <td className="mono color--accent">{r.value}</td>
                  <td className={`mono node-table__next ${cssColor(r.nextColor)}`}>{r.next}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <figcaption className="visual__caption">O next de cada nó tem a cor do endereço onde o próximo mora.</figcaption>
        </figure>
      );
    case 'arrow-list':
      return (
        <figure className="visual">
          <ol className="arrow-list" aria-label={`head → ${visual.nodes.join(' → ')} → NULL`}>
            <li aria-hidden="true">
              <span className="arrow-list__head mono">head</span>
            </li>
            {visual.nodes.map((n) => (
              <li key={n} aria-hidden="true">
                <span className="arrow-list__node mono">{n}</span>
              </li>
            ))}
            <li aria-hidden="true">
              <span className="arrow-list__null mono">NULL</span>
            </li>
          </ol>
        </figure>
      );
    case 'stack-vs-queue':
      return (
        <figure className="visual sq-compare">
          <div className="sq-compare__col">
            <h3 className="sq-compare__title">
              Stack <span className="mono color--pointer">LIFO</span>
            </h3>
            <div className="sq-mini sq-mini--stack" aria-label="Pilha com 1 na base e 3 no topo; o 3 sai primeiro" role="img">
              <span className="sq-mini__item is-leaving">3 · sai</span>
              <span className="sq-mini__item">2</span>
              <span className="sq-mini__item">1</span>
            </div>
            <p className="visual__caption">Último a entrar, primeiro a sair. Pilha de pratos.</p>
          </div>
          <div className="sq-compare__col">
            <h3 className="sq-compare__title">
              Queue <span className="mono color--pointer">FIFO</span>
            </h3>
            <div className="sq-mini sq-mini--queue" aria-label="Fila com 1 na frente e 3 no fim; o 1 sai primeiro" role="img">
              <span className="sq-mini__item is-leaving">1 · sai</span>
              <span className="sq-mini__item">2</span>
              <span className="sq-mini__item">3</span>
            </div>
            <p className="visual__caption">Primeiro a entrar, primeiro a sair. Fila do mercado.</p>
          </div>
        </figure>
      );
    case 'halving':
      return (
        <figure className="visual visual--stack">
          {visual.sizes.map((s) => (
            <div key={s} className="halving">
              <span className="halving__bar" data-size={s} aria-hidden="true" />
              <span className="mono halving__n">{s}</span>
            </div>
          ))}
          <figcaption className="visual__caption">
            <Rich text={visual.caption} />
          </figcaption>
        </figure>
      );
    case 'compare':
      return (
        <div className="compare">
          {visual.items.map((it) => (
            <div key={it.label} className="compare__item">
              <span className={`compare__value mono ${cssColor(it.color)}`}>{it.value}</span>
              <span className="compare__label">{it.label}</span>
              {it.text !== undefined && (
                <p className="compare__text">
                  <Rich text={it.text} />
                </p>
              )}
            </div>
          ))}
        </div>
      );
  }
}

export function ConceptExtra({ extra }: { extra: Extra }) {
  switch (extra.type) {
    case 'note':
      return (
        <div className="extra extra--note">
          {extra.label !== undefined && <span className="extra__label mono">{extra.label}</span>}
          <p>
            <Rich text={extra.text} />
          </p>
        </div>
      );
    case 'code':
      return (
        <pre className="extra extra--code">
          <code>{extra.code}</code>
        </pre>
      );
    case 'cheatsheet':
      return (
        <div className="extra extra--note">
          <p>
            <Rich text={extra.text} />
          </p>
          <dl className="cheatsheet">
            {extra.pairs.map(([k, v]) => (
              <div key={k} className="cheatsheet__pair">
                <dt className="mono color--pointer">{k}</dt>
                <dd className="mono">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      );
    case 'symbols':
      return (
        <div className="symbols">
          {extra.items.map((s) => (
            <div key={s.symbol} className="symbols__item">
              <span className="symbols__symbol mono" aria-hidden="true">
                {s.symbol}
              </span>
              <span className="symbols__meaning">
                <span className="visually-hidden">{s.symbol}: </span>
                {s.meaning}
              </span>
              <code className="symbols__example">{s.example}</code>
              {s.effect !== undefined && <span className="symbols__effect">{s.effect}</span>}
            </div>
          ))}
        </div>
      );
    case 'walkthrough':
      return (
        <div className="extra extra--walkthrough">
          <h3 className="extra__title">
            <Rich text={extra.title} />
          </h3>
          <ol className="walkthrough">
            {extra.steps.map((s, i) => (
              <li key={i}>
                <Rich text={s} />
              </li>
            ))}
          </ol>
          <p className="walkthrough__rule mono">{extra.rule}</p>
          <p className="walkthrough__footer">
            <Rich text={extra.footer} />
          </p>
        </div>
      );
  }
}
