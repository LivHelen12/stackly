import { describe, expect, it } from 'vitest';
import { seededRng } from '../lib/random';
import {
  CAPACITY,
  costOfOrder,
  initialArray,
  initialSorted,
  makeSortedGoal,
  minimumCost,
  reduceArray,
  reduceSorted,
  type ArrayState,
  type SortedState,
} from './array';

describe('array (brincar)', () => {
  it('ler fora do tamanho emite erro', () => {
    const r = reduceArray(initialArray(), { type: 'read', index: 6 });
    expect(r.events).toEqual([{ type: 'out-of-bounds', index: 6 }]);
  });

  it('ler dentro do tamanho calcula o byte', () => {
    const r = reduceArray(initialArray(), { type: 'read', index: 3 });
    expect(r.events).toEqual([{ type: 'read', index: 3, value: 16, byte: 12 }]);
  });

  it('inserir no índice i desloca len - i', () => {
    const start = reduceArray(initialArray(), { type: 'insert', at: 'start' });
    expect(start.events).toEqual([{ type: 'inserted', index: 0, value: 42, shifts: 5 }]);
    expect(start.state.items).toEqual([42, 4, 8, 15, 16, 23]);

    const mid = reduceArray(initialArray(), { type: 'insert', at: 'middle' });
    expect(mid.events).toEqual([{ type: 'inserted', index: 2, value: 42, shifts: 3 }]);
  });

  it('inserir no fim desloca 0', () => {
    const r = reduceArray(initialArray(), { type: 'insert', at: 'end' });
    expect(r.state.lastShifts).toBe(0);
    expect(r.state.moved).toEqual([]);
  });

  it('cheio recusa', () => {
    let s: ArrayState = initialArray();
    while (s.items.length < CAPACITY) s = reduceArray(s, { type: 'insert', at: 'end' }).state;
    expect(s.totalShifts).toBe(0);
    const r = reduceArray(s, { type: 'insert', at: 'end' });
    expect(r.events).toEqual([{ type: 'full' }]);
    expect(r.state).toBe(s);
  });
});

describe('array (desafio ordenado)', () => {
  it('ordem crescente é o custo mínimo', () => {
    const items = [9, 21, 36, 54];
    expect(minimumCost(items, [60, 12, 30])).toBe(5);
    expect(costOfOrder(items, [60, 30, 12])).toBe(8);
  });

  it('metas sorteadas: ordem importa, há custo, e o estado continua ordenado', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const goal = makeSortedGoal(seededRng(seed));
      expect(goal.items.length + goal.values.length).toBeLessThanOrEqual(CAPACITY);
      expect(goal.minimum).toBeGreaterThan(0);
      const worst = costOfOrder(goal.items, [...goal.values].sort((a, b) => b - a));
      expect(worst).toBeGreaterThan(goal.minimum);

      let s: SortedState = initialSorted(goal);
      let finished: unknown = null;
      for (const v of [...goal.values].sort((a, b) => a - b)) {
        const r = reduceSorted(s, { type: 'insert-sorted', value: v }, goal.minimum);
        s = r.state;
        finished = r.events.find((e) => e.type === 'finished') ?? finished;
      }
      expect(finished).toEqual({ type: 'finished', total: goal.minimum, minimum: goal.minimum });
      expect([...s.items]).toEqual([...s.items].sort((a, b) => a - b));
    }
  });

  it('valor que não está pendente é ignorado', () => {
    const goal = makeSortedGoal(seededRng(3));
    const s = initialSorted(goal);
    const r = reduceSorted(s, { type: 'insert-sorted', value: -1 }, goal.minimum);
    expect(r.state).toBe(s);
  });
});
