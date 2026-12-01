import type { EngineResult } from './types';

export const SQ_CAPACITY = 5;

export type Mode = 'stack' | 'queue';

export type SQState = {
  readonly mode: Mode;
  /** Para a stack, o fim do array é o topo. Para a queue, o início é a frente. */
  readonly items: readonly number[];
  readonly next: number;
  readonly out: readonly number[];
};

export type SQAction = { type: 'put' } | { type: 'take' } | { type: 'set-mode'; mode: Mode } | { type: 'clear' };

export type SQEvent =
  | { type: 'put'; value: number; mode: Mode }
  | { type: 'took'; value: number; mode: Mode }
  | { type: 'overflow' }
  | { type: 'underflow' }
  | { type: 'mode-changed'; mode: Mode }
  | { type: 'cleared' };

export function initialSQ(mode: Mode = 'stack', items: readonly number[] = []): SQState {
  return { mode, items: items.slice(), next: items.length + 1, out: [] };
}

/** Índice de quem sai na próxima retirada, ou -1 se vazio. */
export function leavingIndex(s: SQState): number {
  if (s.items.length === 0) return -1;
  return s.mode === 'stack' ? s.items.length - 1 : 0;
}

export function reduceSQ(s: SQState, action: SQAction): EngineResult<SQState, SQEvent> {
  switch (action.type) {
    case 'set-mode':
      return { state: initialSQ(action.mode), events: [{ type: 'mode-changed', mode: action.mode }] };
    case 'clear':
      return { state: initialSQ(s.mode), events: [{ type: 'cleared' }] };
    case 'put': {
      if (s.items.length >= SQ_CAPACITY) return { state: s, events: [{ type: 'overflow' }] };
      return {
        state: { ...s, items: [...s.items, s.next], next: s.next + 1 },
        events: [{ type: 'put', value: s.next, mode: s.mode }],
      };
    }
    case 'take': {
      const i = leavingIndex(s);
      const value = s.items[i];
      if (value === undefined) return { state: s, events: [{ type: 'underflow' }] };
      return {
        state: { ...s, items: s.items.filter((_, k) => k !== i), out: [...s.out, value] },
        events: [{ type: 'took', value, mode: s.mode }],
      };
    }
  }
}

export type SQOutcome = 'in-progress' | 'solved' | 'reversed' | 'other';

/** Desafio: colocar 1, 2, 3 e tirar tudo com saída 1, 2, 3. */
export function sqChallengeOutcome(s: SQState): SQOutcome {
  if (s.items.length > 0 || s.out.length === 0) return 'in-progress';
  const out = s.out.join(',');
  if (out === '1,2,3') return 'solved';
  if (out === '3,2,1') return 'reversed';
  return 'other';
}
