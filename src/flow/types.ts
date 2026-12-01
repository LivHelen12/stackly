import type { ReactNode } from 'react';
import type { Insight } from '../content/types';

/** O que todo sandbox (Brincar ou Desafio) recebe do fluxo do módulo. */
export type SandboxProps = {
  onInsight: (insight: Insight) => void;
};

export type ChallengeProps = SandboxProps & {
  /** Tabuleiro bloqueado até responder a pergunta de previsão. */
  locked: boolean;
  /** Cartão de previsão, posicionado pelo layout. */
  prediction: ReactNode;
  onSolved: () => void;
};
