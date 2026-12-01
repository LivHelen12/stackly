import { describe, expect, it } from 'vitest';
import { initialSQ, reduceSQ, sqChallengeOutcome, SQ_CAPACITY, type SQAction, type SQState } from './stackQueue';

function run(s: SQState, actions: SQAction[]): SQState {
  return actions.reduce((acc, a) => reduceSQ(acc, a).state, s);
}

const put3take3: SQAction[] = [
  { type: 'put' },
  { type: 'put' },
  { type: 'put' },
  { type: 'take' },
  { type: 'take' },
  { type: 'take' },
];

describe('stack e queue', () => {
  it('stack é LIFO e queue é FIFO', () => {
    expect(run(initialSQ('stack'), put3take3).out).toEqual([3, 2, 1]);
    expect(run(initialSQ('queue'), put3take3).out).toEqual([1, 2, 3]);
  });

  it('overflow na capacidade 5', () => {
    const full = run(initialSQ('stack'), Array.from({ length: SQ_CAPACITY }, () => ({ type: 'put' }) as const));
    const r = reduceSQ(full, { type: 'put' });
    expect(r.events).toEqual([{ type: 'overflow' }]);
    expect(r.state).toBe(full);
  });

  it('underflow no vazio', () => {
    expect(reduceSQ(initialSQ('queue'), { type: 'take' }).events).toEqual([{ type: 'underflow' }]);
  });

  it('trocar de modo limpa a estrutura', () => {
    const s = run(initialSQ('stack'), [{ type: 'put' }, { type: 'set-mode', mode: 'queue' }]);
    expect(s).toEqual(initialSQ('queue'));
  });

  it('desafio: só a queue gera 1, 2, 3', () => {
    expect(sqChallengeOutcome(run(initialSQ('queue'), put3take3))).toBe('solved');
    expect(sqChallengeOutcome(run(initialSQ('stack'), put3take3))).toBe('reversed');
    expect(sqChallengeOutcome(run(initialSQ('stack'), [{ type: 'put' }]))).toBe('in-progress');
  });
});
