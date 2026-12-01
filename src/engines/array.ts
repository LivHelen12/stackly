import { shuffle, type Rng } from '../lib/random';
import type { EngineResult } from './types';

export const CAPACITY = 8;
export const PLAY_ITEMS: readonly number[] = [4, 8, 15, 16, 23];

export type InsertPosition = 'start' | 'middle' | 'end';

export type ArrayState = {
  readonly items: readonly number[];
  /** Índices que andaram na última inserção. */
  readonly moved: readonly number[];
  readonly inserted: number | null;
  readonly readIndex: number | null;
  readonly lastShifts: number | null;
  readonly totalShifts: number;
  readonly nextValue: number;
};

export type ArrayAction =
  | { type: 'read'; index: number }
  | { type: 'insert'; at: InsertPosition };

export type ArrayEvent =
  | { type: 'read'; index: number; value: number; byte: number }
  | { type: 'out-of-bounds'; index: number }
  | { type: 'inserted'; index: number; value: number; shifts: number }
  | { type: 'full' };

export function initialArray(items: readonly number[] = PLAY_ITEMS): ArrayState {
  return {
    items: items.slice(),
    moved: [],
    inserted: null,
    readIndex: null,
    lastShifts: null,
    totalShifts: 0,
    nextValue: 42,
  };
}

/** Índice real de cada posição. "middle" é o [2], como no protótipo. */
export function positionIndex(at: InsertPosition, length: number): number {
  if (at === 'start') return 0;
  if (at === 'end') return length;
  return Math.min(2, length);
}

/** Inserir em i desloca len - i elementos. */
export function insertAt(items: readonly number[], index: number, value: number): { items: number[]; moved: number[] } {
  const out = [...items.slice(0, index), value, ...items.slice(index)];
  const moved: number[] = [];
  for (let i = index + 1; i < out.length; i++) moved.push(i);
  return { items: out, moved };
}

export function reduceArray(s: ArrayState, action: ArrayAction): EngineResult<ArrayState, ArrayEvent> {
  switch (action.type) {
    case 'read': {
      const value = s.items[action.index];
      if (value === undefined || action.index < 0) {
        return { state: { ...s, readIndex: null }, events: [{ type: 'out-of-bounds', index: action.index }] };
      }
      return {
        state: { ...s, readIndex: action.index, moved: [], inserted: null },
        events: [{ type: 'read', index: action.index, value, byte: action.index * 4 }],
      };
    }
    case 'insert': {
      if (s.items.length >= CAPACITY) return { state: s, events: [{ type: 'full' }] };
      const index = positionIndex(action.at, s.items.length);
      const { items, moved } = insertAt(s.items, index, s.nextValue);
      const shifts = moved.length;
      return {
        state: {
          items,
          moved,
          inserted: index,
          readIndex: null,
          lastShifts: shifts,
          totalShifts: s.totalShifts + shifts,
          nextValue: s.nextValue + 7,
        },
        events: [{ type: 'inserted', index, value: s.nextValue, shifts }],
      };
    }
  }
}

/* ---------- Desafio: inserir mantendo ordenado, com o menor custo ---------- */

export type SortedState = {
  readonly items: readonly number[];
  readonly pending: readonly number[];
  readonly moved: readonly number[];
  readonly inserted: number | null;
  readonly totalShifts: number;
};

export type SortedAction = { type: 'insert-sorted'; value: number };

export type SortedEvent =
  | { type: 'inserted'; index: number; value: number; shifts: number }
  | { type: 'finished'; total: number; minimum: number }
  | { type: 'not-pending'; value: number };

/** Primeira posição cujo item é maior que o valor (mantém a ordem crescente). */
export function sortedIndex(items: readonly number[], value: number): number {
  const i = items.findIndex((x) => x > value);
  return i === -1 ? items.length : i;
}

/** Custo total de inserir os valores em uma ordem dada. */
export function costOfOrder(items: readonly number[], order: readonly number[]): number {
  let cur = items.slice();
  let total = 0;
  for (const v of order) {
    const i = sortedIndex(cur, v);
    total += cur.length - i;
    cur = insertAt(cur, i, v).items;
  }
  return total;
}

/** Inserir em ordem crescente nunca desloca um item recém-inserido: é o mínimo. */
export function minimumCost(items: readonly number[], values: readonly number[]): number {
  return costOfOrder(items, [...values].sort((a, b) => a - b));
}

export type SortedGoal = { readonly items: readonly number[]; readonly values: readonly number[]; readonly minimum: number };

const FALLBACK_GOAL: SortedGoal = { items: [9, 21, 36, 54], values: [60, 12, 30], minimum: 5 };

export function makeSortedGoal(rng: Rng): SortedGoal {
  for (let attempt = 0; attempt < 100; attempt++) {
    const pool = shuffle(rng, Array.from({ length: 30 }, (_, i) => (i + 1) * 3));
    const items = pool.slice(0, 4).sort((a, b) => a - b);
    const values = pool.slice(4, 7);
    const minimum = minimumCost(items, values);
    const worst = costOfOrder(items, [...values].sort((a, b) => b - a));
    // Só aceita metas em que a ordem importa e em que existe custo (senão é trivial).
    if (worst > minimum && minimum > 0) return { items, values, minimum };
  }
  return FALLBACK_GOAL;
}

export function initialSorted(goal: SortedGoal): SortedState {
  return { items: goal.items.slice(), pending: goal.values.slice(), moved: [], inserted: null, totalShifts: 0 };
}

export function reduceSorted(
  s: SortedState,
  action: SortedAction,
  minimum: number,
): EngineResult<SortedState, SortedEvent> {
  const p = s.pending.indexOf(action.value);
  if (p === -1) return { state: s, events: [{ type: 'not-pending', value: action.value }] };
  const index = sortedIndex(s.items, action.value);
  const { items, moved } = insertAt(s.items, index, action.value);
  const pending = s.pending.filter((_, i) => i !== p);
  const totalShifts = s.totalShifts + moved.length;
  const state: SortedState = { items, pending, moved, inserted: index, totalShifts };
  const events: SortedEvent[] = [{ type: 'inserted', index, value: action.value, shifts: moved.length }];
  if (pending.length === 0) events.push({ type: 'finished', total: totalShifts, minimum });
  return { state, events };
}
