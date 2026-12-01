import { randomInt, type Rng } from '../lib/random';
import type { EngineResult } from './types';

/** Cada célula é um int de 4 bytes: o índice i mora no endereço i * 4. */
export const INT_SIZE = 4;
export const PLAY_VALUES: readonly number[] = [12, 7, 0, 42, 3, 19, 0, 5];

export type MemoryState = {
  readonly values: readonly number[];
  /** Índice da célula apontada por p, ou null (p = NULL). */
  readonly ptr: number | null;
};

export type DerefOp = 'add1' | 'mul2';

export type MemoryAction =
  | { type: 'point'; index: number }
  | { type: 'deref'; op: DerefOp }
  | { type: 'set-null' };

export type MemoryEvent =
  | { type: 'pointed'; index: number }
  | { type: 'changed'; index: number; op: DerefOp; before: number; after: number }
  | { type: 'null-dereference' }
  | { type: 'nulled' };

export function addressOf(index: number): number {
  return index * INT_SIZE;
}

export function initialMemory(values: readonly number[] = PLAY_VALUES): MemoryState {
  return { values: values.slice(), ptr: null };
}

export function applyOp(op: DerefOp, v: number): number {
  return op === 'add1' ? v + 1 : v * 2;
}

export function reduceMemory(s: MemoryState, action: MemoryAction): EngineResult<MemoryState, MemoryEvent> {
  switch (action.type) {
    case 'point': {
      if (!Number.isInteger(action.index) || action.index < 0 || action.index >= s.values.length) {
        return { state: s, events: [] };
      }
      return { state: { ...s, ptr: action.index }, events: [{ type: 'pointed', index: action.index }] };
    }
    case 'set-null':
      return { state: { ...s, ptr: null }, events: [{ type: 'nulled' }] };
    case 'deref': {
      if (s.ptr === null) return { state: s, events: [{ type: 'null-dereference' }] };
      const before = s.values[s.ptr] ?? 0;
      const after = applyOp(action.op, before);
      const values = s.values.map((v, i) => (i === s.ptr ? after : v));
      return {
        state: { ...s, values },
        events: [{ type: 'changed', index: s.ptr, op: action.op, before, after }],
      };
    }
  }
}

/* ---------- Desafio com meta sorteada ---------- */

export type MemoryGoal = {
  readonly values: readonly number[];
  readonly index: number;
  readonly target: number;
  /** Uma sequência que resolve, usada nos testes e na dica. */
  readonly solution: readonly DerefOp[];
};

const SOLUTIONS: readonly (readonly DerefOp[])[] = [
  ['mul2', 'add1'],
  ['add1', 'mul2'],
  ['mul2', 'mul2'],
  ['mul2', 'add1', 'mul2'],
  ['add1', 'mul2', 'add1'],
  ['add1', 'add1', 'mul2'],
];

/**
 * Sorteia célula, valor inicial e uma sequência de 2–3 operações.
 * A meta nunca é alcançável com um único toque, ao contrário do desafio fixo original.
 */
export function makeMemoryGoal(rng: Rng): MemoryGoal {
  const values = Array.from({ length: 8 }, () => randomInt(rng, 1, 40));
  const index = randomInt(rng, 1, 7);
  const start = randomInt(rng, 2, 9);
  values[index] = start;
  const solution = SOLUTIONS[randomInt(rng, 0, SOLUTIONS.length - 1)] ?? ['mul2', 'add1'];
  const target = solution.reduce((v, op) => applyOp(op, v), start);
  return { values, index, target, solution };
}

export type GoalStatus = 'pending' | 'solved' | 'overshoot';

/** +1 e ×2 só aumentam valores positivos: passou do alvo, só recomeçando. */
export function memoryGoalStatus(s: MemoryState, goal: MemoryGoal): GoalStatus {
  const v = s.values[goal.index] ?? 0;
  if (v === goal.target) return 'solved';
  return v > goal.target ? 'overshoot' : 'pending';
}
