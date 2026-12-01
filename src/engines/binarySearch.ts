import type { EngineResult } from './types';

export const SORTED_VALUES: readonly number[] = [2, 5, 8, 12, 16, 23, 37, 41, 49, 55, 63, 70, 77, 84, 91, 99];
export const MAX_TRIES = 5; // ⌊log₂ 16⌋ + 1

export type BSState = {
  readonly target: number; // índice do alvo
  readonly lo: number;
  readonly hi: number;
  readonly tries: number;
  readonly found: number | null;
  readonly failed: boolean;
  readonly last: number | null;
  readonly hint: number | null;
  /** null = sem limite (Brincar); número = limite de tentativas (Desafio). */
  readonly limit: number | null;
};

export type BSAction =
  | { type: 'guess'; index: number }
  | { type: 'show-middle' }
  | { type: 'new-target'; index: number };

export type BSEvent =
  | { type: 'found'; tries: number; withinIdeal: boolean }
  | { type: 'discarded'; index: number; value: number; side: 'left' | 'right' }
  | { type: 'already-discarded'; index: number }
  | { type: 'out-of-tries' }
  | { type: 'middle'; lo: number; hi: number; mid: number }
  | { type: 'new-target'; value: number }
  | { type: 'finished' };

export function middle(lo: number, hi: number): number {
  return Math.floor((lo + hi) / 2);
}

export function initialBS(target: number, limit: number | null = null): BSState {
  return { target, lo: 0, hi: SORTED_VALUES.length - 1, tries: 0, found: null, failed: false, last: null, hint: null, limit };
}

export function reduceBS(s: BSState, action: BSAction): EngineResult<BSState, BSEvent> {
  switch (action.type) {
    case 'new-target': {
      const value = SORTED_VALUES[action.index];
      if (value === undefined) return { state: s, events: [] };
      return { state: initialBS(action.index, s.limit), events: [{ type: 'new-target', value }] };
    }
    case 'show-middle': {
      if (s.found !== null || s.failed) return { state: s, events: [{ type: 'finished' }] };
      const mid = middle(s.lo, s.hi);
      return { state: { ...s, hint: mid }, events: [{ type: 'middle', lo: s.lo, hi: s.hi, mid }] };
    }
    case 'guess': {
      if (s.found !== null || s.failed) return { state: s, events: [{ type: 'finished' }] };
      const value = SORTED_VALUES[action.index];
      const targetValue = SORTED_VALUES[s.target];
      if (value === undefined || targetValue === undefined) return { state: s, events: [] };
      if (action.index < s.lo || action.index > s.hi) {
        return { state: s, events: [{ type: 'already-discarded', index: action.index }] };
      }
      const tries = s.tries + 1;
      if (action.index === s.target) {
        return {
          state: { ...s, tries, found: action.index, last: action.index, hint: null },
          events: [{ type: 'found', tries, withinIdeal: tries <= MAX_TRIES }],
        };
      }
      const goRight = value < targetValue;
      const lo = goRight ? action.index + 1 : s.lo;
      const hi = goRight ? s.hi : action.index - 1;
      const failed = s.limit !== null && tries >= s.limit;
      const events: BSEvent[] = [{ type: 'discarded', index: action.index, value, side: goRight ? 'left' : 'right' }];
      if (failed) events.push({ type: 'out-of-tries' });
      return { state: { ...s, tries, lo, hi, last: action.index, hint: null, failed }, events };
    }
  }
}
