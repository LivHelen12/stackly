import { describe, expect, it } from 'vitest';
import { initialBS, MAX_TRIES, middle, reduceBS, SORTED_VALUES, type BSState } from './binarySearch';

describe('busca binária', () => {
  it('máximo de comparações para n = 16 é ⌊log₂ n⌋ + 1 = 5', () => {
    expect(Math.floor(Math.log2(SORTED_VALUES.length)) + 1).toBe(MAX_TRIES);
  });

  it('escolhendo sempre o meio, acha em ≤ 5 tentativas para todos os 16 alvos', () => {
    let worst = 0;
    for (let target = 0; target < SORTED_VALUES.length; target++) {
      let s: BSState = initialBS(target, MAX_TRIES);
      while (s.found === null && !s.failed) s = reduceBS(s, { type: 'guess', index: middle(s.lo, s.hi) }).state;
      expect(s.found).toBe(target);
      expect(s.tries).toBeLessThanOrEqual(MAX_TRIES);
      worst = Math.max(worst, s.tries);
    }
    expect(worst).toBe(MAX_TRIES);
  });

  it('descarta lo/hi corretamente', () => {
    const s = initialBS(6); // alvo 37
    const left = reduceBS(s, { type: 'guess', index: 3 }); // 12 < 37
    expect(left.state.lo).toBe(4);
    expect(left.state.hi).toBe(15);
    expect(left.events[0]).toEqual({ type: 'discarded', index: 3, value: 12, side: 'left' });
    const right = reduceBS(left.state, { type: 'guess', index: 10 }); // 63 > 37
    expect(right.state.hi).toBe(9);
  });

  it('tocar em número já descartado não gasta tentativa', () => {
    const s = reduceBS(initialBS(6), { type: 'guess', index: 3 }).state;
    const r = reduceBS(s, { type: 'guess', index: 1 });
    expect(r.events).toEqual([{ type: 'already-discarded', index: 1 }]);
    expect(r.state.tries).toBe(1);
  });

  it('desafio falha na 5ª tentativa errada', () => {
    let s: BSState = initialBS(15, MAX_TRIES); // alvo 99
    for (const i of [0, 1, 2, 3]) s = reduceBS(s, { type: 'guess', index: i }).state;
    expect(s.failed).toBe(false);
    const r = reduceBS(s, { type: 'guess', index: 4 });
    expect(r.state.failed).toBe(true);
    expect(r.events).toContainEqual({ type: 'out-of-tries' });
  });

  it('sem limite (Brincar) nunca falha', () => {
    let s: BSState = initialBS(15);
    for (let i = 0; i < 15; i++) s = reduceBS(s, { type: 'guess', index: i }).state;
    expect(s.failed).toBe(false);
  });
});
