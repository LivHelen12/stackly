import { describe, expect, it } from 'vitest';
import { seededRng } from '../lib/random';
import { initialMemory, makeMemoryGoal, memoryGoalStatus, reduceMemory, type MemoryState } from './memory';

describe('memory', () => {
  it('*p com NULL emite null-dereference e não muda o estado', () => {
    const s = initialMemory();
    const r = reduceMemory(s, { type: 'deref', op: 'add1' });
    expect(r.events).toEqual([{ type: 'null-dereference' }]);
    expect(r.state).toBe(s);
  });

  it('*p *= 2 altera só a célula apontada', () => {
    let s: MemoryState = initialMemory();
    s = reduceMemory(s, { type: 'point', index: 1 }).state;
    const r = reduceMemory(s, { type: 'deref', op: 'mul2' });
    expect(r.state.values).toEqual([12, 14, 0, 42, 3, 19, 0, 5]);
    expect(r.events).toEqual([{ type: 'changed', index: 1, op: 'mul2', before: 7, after: 14 }]);
    expect(s.values[1]).toBe(7);
  });

  it('p = NULL desliga o ponteiro', () => {
    const s = reduceMemory(reduceMemory(initialMemory(), { type: 'point', index: 3 }).state, { type: 'set-null' }).state;
    expect(s.ptr).toBeNull();
  });

  it('ignora índices inválidos', () => {
    const s = initialMemory();
    expect(reduceMemory(s, { type: 'point', index: 99 }).state).toBe(s);
    expect(reduceMemory(s, { type: 'point', index: -1 }).state).toBe(s);
  });

  it('meta sorteada é resolvível pela solução e nunca com um único toque', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const goal = makeMemoryGoal(seededRng(seed));
      const start = goal.values[goal.index] ?? 0;
      expect(start + 1).not.toBe(goal.target);
      expect(start * 2).not.toBe(goal.target);

      let s: MemoryState = reduceMemory(initialMemory(goal.values), { type: 'point', index: goal.index }).state;
      for (const op of goal.solution) s = reduceMemory(s, { type: 'deref', op }).state;
      expect(memoryGoalStatus(s, goal)).toBe('solved');
    }
  });

  it('detecta quando passou do alvo', () => {
    const goal = makeMemoryGoal(seededRng(7));
    let s: MemoryState = reduceMemory(initialMemory(goal.values), { type: 'point', index: goal.index }).state;
    for (let i = 0; i < 10; i++) s = reduceMemory(s, { type: 'deref', op: 'mul2' }).state;
    expect(memoryGoalStatus(s, goal)).toBe('overshoot');
  });
});
