import { describe, expect, it } from 'vitest';
import { initialBytes, isBytesChallengeSolved, reduceBytes, usedBytes, type BytesAction, type BytesState } from './bytes';

function run(actions: BytesAction[], s: BytesState = initialBytes()) {
  return actions.reduce<{ state: BytesState; events: unknown[] }>(
    (acc, a) => {
      const r = reduceBytes(acc.state, a);
      return { state: r.state, events: [...r.events] };
    },
    { state: s, events: [] },
  );
}

describe('bytes', () => {
  it('aloca no primeiro byte livre com nomes sequenciais', () => {
    const { state } = run([
      { type: 'alloc', dataType: 'char' },
      { type: 'alloc', dataType: 'int' },
    ]);
    expect(state.allocs).toEqual([
      { name: 'a', type: 'char', start: 0, size: 1 },
      { name: 'b', type: 'int', start: 1, size: 4 },
    ]);
  });

  it('usa os tamanhos 1/4/8/3', () => {
    for (const [t, size] of [['char', 1], ['int', 4], ['double', 8], ['string', 3]] as const) {
      expect(usedBytes(run([{ type: 'alloc', dataType: t }]).state)).toBe(size);
    }
  });

  it('recusa sem espaço e não muda o estado', () => {
    const full = run([
      { type: 'alloc', dataType: 'double' },
      { type: 'alloc', dataType: 'double' },
    ]).state;
    const r = reduceBytes(full, { type: 'alloc', dataType: 'char' });
    expect(r.state).toBe(full);
    expect(r.events).toEqual([{ type: 'out-of-memory', missing: 1 }]);
  });

  it('não muta o estado recebido', () => {
    const s = initialBytes();
    reduceBytes(s, { type: 'alloc', dataType: 'int' });
    expect(s.allocs).toHaveLength(0);
  });

  it('desafio exige 16 bytes e pelo menos 3 tipos', () => {
    const ok = run([
      { type: 'alloc', dataType: 'double' },
      { type: 'alloc', dataType: 'int' },
      { type: 'alloc', dataType: 'string' },
      { type: 'alloc', dataType: 'char' },
    ]);
    expect(isBytesChallengeSolved(ok.state)).toBe(true);
    expect(ok.events).toContainEqual({ type: 'filled', distinctTypes: 4 });

    const twoTypes = run([
      { type: 'alloc', dataType: 'double' },
      { type: 'alloc', dataType: 'int' },
      { type: 'alloc', dataType: 'int' },
    ]).state;
    expect(usedBytes(twoTypes)).toBe(16);
    expect(isBytesChallengeSolved(twoTypes)).toBe(false);
  });

  it('liberar tudo zera a memória', () => {
    const s = run([{ type: 'alloc', dataType: 'int' }, { type: 'free-all' }]).state;
    expect(usedBytes(s)).toBe(0);
  });
});
