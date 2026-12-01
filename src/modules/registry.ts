import type { ComponentType } from 'react';
import type { ModuleId } from '../content/moduleIds';
import type { ChallengeProps, SandboxProps } from '../flow/types';
import { ArrayChallenge } from './array/ArrayChallenge';
import { ArrayPlay } from './array/ArrayPlay';
import { BuscaChallenge } from './buscaBinaria/BuscaChallenge';
import { BuscaPlay } from './buscaBinaria/BuscaPlay';
import { LinkedListChallenge } from './linkedList/LinkedListChallenge';
import { LinkedListPlay } from './linkedList/LinkedListPlay';
import { MemoriaChallenge } from './memoria/MemoriaChallenge';
import { MemoriaPlay } from './memoria/MemoriaPlay';
import { StackQueueChallenge } from './stackQueue/StackQueueChallenge';
import { StackQueuePlay } from './stackQueue/StackQueuePlay';
import { TiposChallenge } from './tipos/TiposChallenge';
import { TiposPlay } from './tipos/TiposPlay';

type Sandboxes = { Play: ComponentType<SandboxProps>; Challenge: ComponentType<ChallengeProps> };

/** Cada visualização é um componente próprio; o resto do fluxo é compartilhado. */
export const SANDBOXES: Readonly<Record<ModuleId, Sandboxes>> = {
  tipos: { Play: TiposPlay, Challenge: TiposChallenge },
  memoria: { Play: MemoriaPlay, Challenge: MemoriaChallenge },
  array: { Play: ArrayPlay, Challenge: ArrayChallenge },
  'linked-list': { Play: LinkedListPlay, Challenge: LinkedListChallenge },
  'stack-queue': { Play: StackQueuePlay, Challenge: StackQueueChallenge },
  'busca-binaria': { Play: BuscaPlay, Challenge: BuscaChallenge },
};
