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
  /** Tela com mais de uma parte (ex.: Bytes e tipos): só a primeira tem o h1 que recebe foco. */
  part?: { readonly n: number; readonly of: number; readonly name: string } | undefined;
};

/**
 * Brincar e Desafio: no celular, tudo empilhado (texto → previsão → visualização → controles);
 * a partir de 1024px, visualização à esquerda e controles + feedback à direita, sem rolar.
 */
export function PlayLayout({ eyebrow, title, intro, pre, viz, controls, locked = false, part }: Props) {
  const isMain = part === undefined || part.n === 1;
  const Heading = isMain ? 'h1' : 'h2';
  return (
    <div className="play">
      <header className="play__intro">
        <p className="eyebrow">
          {eyebrow}
          {part !== undefined && ` · PARTE ${part.n} DE ${part.of}: ${part.name.toUpperCase()}`}
        </p>
        <Heading className="play__title" {...(isMain ? { tabIndex: -1, 'data-autofocus': true } : {})}>
          {title}
        </Heading>
        {intro !== undefined && (
          <p className="play__text">
            <Rich text={intro} />
          </p>
        )}
      </header>
      {pre !== undefined && <div className="play__pre">{pre}</div>}
      <section className={`play__viz panel ${locked ? 'is-locked' : ''}`} aria-label={part === undefined ? 'Visualização' : `Visualização: ${part.name}`} inert={locked}>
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
