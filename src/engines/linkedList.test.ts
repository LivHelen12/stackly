import { describe, expect, it } from 'vitest';
import {
  initialInsert,
  initialTraverse,
  isInsertSolved,
  reachable,
  reduceInsert,
  reduceTraverse,
  type InsertAction,
  type InsertEvent,
  type InsertState,
  type TraverseState,
} from './linkedList';

function insert(actions: InsertAction[]): { state: InsertState; events: InsertEvent[] } {
  let state = initialInsert();
  const events: InsertEvent[] = [];
  for (const a of actions) {
    const r = reduceInsert(state, a);
    state = r.state;
    events.push(...r.events);
  }
  return { state, events };
}

describe('linked list · percorrer', () => {
  it('3 passos até NULL; avançar em NULL é erro', () => {
    let s: TraverseState = initialTraverse();
    s = reduceTraverse(s, { type: 'next' }).state;
    s = reduceTraverse(s, { type: 'next' }).state;
    const third = reduceTraverse(s, { type: 'next' });
    expect(third.events).toEqual([{ type: 'reached-null', steps: 3 }]);
    const beyond = reduceTraverse(third.state, { type: 'next' });
    expect(beyond.events).toEqual([{ type: 'null-dereference' }]);
    expect(beyond.state).toBe(third.state);
  });
});

describe('linked list · inserir X', () => {
  it('ordem certa resolve', () => {
    const { state, events } = insert([{ type: 'set-x-next-to-a-next' }, { type: 'set-a-next-to-x' }]);
    expect(reachable(state)).toEqual(['A', 'X', 'B', 'C']);
    expect(isInsertSolved(state)).toBe(true);
    expect(events).toContainEqual({ type: 'solved' });
    expect(events.some((e) => e.type === 'leak')).toBe(false);
  });

  it('ordem errada gera leak [B, C]', () => {
    const { events } = insert([{ type: 'set-a-next-to-x' }]);
    expect(events).toContainEqual({ type: 'leak', lost: ['B', 'C'] });
  });

  it('ordem errada + religar gera ciclo em X', () => {
    const { state, events } = insert([{ type: 'set-a-next-to-x' }, { type: 'set-x-next-to-a-next' }]);
    expect(events).toContainEqual({ type: 'cycle', at: 'X' });
    expect(state.next.X).toBe('X');
    expect(isInsertSolved(state)).toBe(false);
  });

  it('não muta o estado recebido', () => {
    const s = initialInsert();
    reduceInsert(s, { type: 'set-a-next-to-x' });
    expect(s.next.A).toBe('B');
  });
});
