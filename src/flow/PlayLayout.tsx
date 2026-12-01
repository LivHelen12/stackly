import type { ReactNode } from 'react';
import { Rich } from '../components/Rich';
import type { Rich as RichText } from '../content/types';

type Props = {
  eyebrow: 'BRINCAR' | 'DESAFIO';
  title: string;
  intro?: RichText | undefined;
  /** Slot antes da visualização no celular (pergunta de previsão). */
  pre?: ReactNode;
  viz: ReactNode;
  controls: ReactNode;
  locked?: boolean;
};

/**
 * Brincar e Desafio: no celular, tudo empilhado (texto → previsão → visualização → controles);
 * a partir de 1024px, visualização à esquerda e controles + feedback à direita, sem rolar.
 */
export function PlayLayout({ eyebrow, title, intro, pre, viz, controls, locked = false }: Props) {
  return (
    <div className="play">
      <header className="play__intro">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="play__title" tabIndex={-1} data-autofocus>
          {title}
        </h1>
        {intro !== undefined && (
          <p className="play__text">
            <Rich text={intro} />
          </p>
        )}
      </header>
      {pre !== undefined && <div className="play__pre">{pre}</div>}
      <section className={`play__viz panel ${locked ? 'is-locked' : ''}`} aria-label="Visualização" inert={locked}>
        {viz}
      </section>
      <div className="play__controls">
        {locked && <p className="play__lock">Responda a pergunta para liberar o tabuleiro.</p>}
        <div className={`play__controls-inner ${locked ? 'is-locked' : ''}`} inert={locked}>
          {controls}
        </div>
      </div>
    </div>
  );
}
