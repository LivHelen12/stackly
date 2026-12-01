import { describe, expect, it } from 'vitest';
import { seededRng } from '../lib/random';
import {
  bitWeight,
  hexDigit,
  hexDistractors,
  initialBits,
  isBitOn,
  makeHexGoal,
  nibbleBits,
  nibbles,
  reduceBits,
  toBinary,
  toHex,
  type BitsAction,
  type BitsState,
} from './bits';

function run(actions: readonly BitsAction[], start: BitsState = initialBits()) {
  let state = start;
  let events: ReturnType<typeof reduceBits>['events'] = [];
  for (const a of actions) ({ state, events } = reduceBits(state, a));
  return { state, events };
}

describe('bits: ligar e desligar', () => {
  it('começa em 0', () => {
    expect(initialBits().value).toBe(0);
  });

  it('valor inicial inválido vira 0', () => {
    expect(initialBits(256).value).toBe(0);
    expect(initialBits(-1).value).toBe(0);
    expect(initialBits(1.5).value).toBe(0);
  });

  it('cada bit soma o seu peso', () => {
    const { state, events } = run([{ type: 'toggle', bit: 5 }, { type: 'toggle', bit: 4 }, { type: 'toggle', bit: 3 }, { type: 'toggle', bit: 2 }]);
    expect(state.value).toBe(0x3c);
    expect(events).toEqual([{ type: 'changed', value: 60 }]);
  });

  it('clicar de novo desliga o bit', () => {
    expect(run([{ type: 'toggle', bit: 7 }, { type: 'toggle', bit: 7 }]).state.value).toBe(0);
  });

  it('todos os bits ligados = 255 = 0xFF', () => {
    const all = Array.from({ length: 8 }, (_, bit): BitsAction => ({ type: 'toggle', bit }));
    const { state } = run(all);
    expect(state.value).toBe(255);
    expect(toHex(state.value)).toBe('FF');
  });

  it('bit fora de 0..7 é ignorado', () => {
    for (const bit of [-1, 8, 2.5, Number.NaN]) {
      const r = reduceBits({ value: 5 }, { type: 'toggle', bit });
      expect(r.state.value).toBe(5);
      expect(r.events).toEqual([]);
    }
  });

  it('zerar', () => {
    expect(reduceBits({ value: 200 }, { type: 'clear' })).toEqual({ state: { value: 0 }, events: [{ type: 'cleared' }] });
  });
});

describe('bits: +1 e −1 (overflow e underflow)', () => {
  it('+1 e −1 no meio', () => {
    expect(reduceBits({ value: 15 }, { type: 'increment' })).toEqual({ state: { value: 16 }, events: [{ type: 'changed', value: 16 }] });
    expect(reduceBits({ value: 16 }, { type: 'decrement' })).toEqual({ state: { value: 15 }, events: [{ type: 'changed', value: 15 }] });
  });

  it('255 + 1 dá a volta para 0', () => {
    expect(reduceBits({ value: 255 }, { type: 'increment' })).toEqual({ state: { value: 0 }, events: [{ type: 'overflow' }] });
  });

  it('0 − 1 dá a volta para 255', () => {
    expect(reduceBits({ value: 0 }, { type: 'decrement' })).toEqual({ state: { value: 255 }, events: [{ type: 'underflow' }] });
  });
});

describe('bits: conversões', () => {
  it('pesos de 128 a 1', () => {
    expect([7, 6, 5, 4, 3, 2, 1, 0].map(bitWeight)).toEqual([128, 64, 32, 16, 8, 4, 2, 1]);
  });

  it('isBitOn', () => {
    expect(isBitOn(0b1000_0001, 7)).toBe(true);
    expect(isBitOn(0b1000_0001, 0)).toBe(true);
    expect(isBitOn(0b1000_0001, 3)).toBe(false);
  });

  it('nibbles e dígitos', () => {
    expect(nibbles(0x3c)).toEqual({ high: 3, low: 12 });
    expect(hexDigit(9)).toBe('9');
    expect(hexDigit(10)).toBe('A');
    expect(hexDigit(15)).toBe('F');
    expect(nibbleBits(12)).toBe('1100');
    expect(nibbleBits(0)).toBe('0000');
  });

  it('binário agrupado e hex com 2 dígitos', () => {
    expect(toBinary(0x3c)).toBe('0011 1100');
    expect(toBinary(0)).toBe('0000 0000');
    expect(toHex(0)).toBe('00');
    expect(toHex(10)).toBe('0A');
    expect(toHex(42)).toBe('2A');
  });

  it('ida e volta para todos os 256 valores', () => {
    for (let v = 0; v <= 255; v++) {
      expect(parseInt(toHex(v), 16)).toBe(v);
      expect(parseInt(toBinary(v).replace(' ', ''), 2)).toBe(v);
    }
  });
});

describe('bits: desafio', () => {
  it('meta é um byte com dígitos diferentes e pelo menos uma letra', () => {
    const rng = seededRng(7);
    for (let i = 0; i < 500; i++) {
      const v = makeHexGoal(rng);
      const { high, low } = nibbles(v);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(255);
      expect(high).not.toBe(low);
      expect(high >= 10 || low >= 10).toBe(true);
    }
  });

  it('alternativas erradas são distintas da certa e entre si', () => {
    const rng = seededRng(11);
    for (let i = 0; i < 500; i++) {
      const v = makeHexGoal(rng);
      const [a, b] = hexDistractors(v);
      expect(new Set([v, a, b]).size).toBe(3);
    }
  });

  it('distratores de 0x3C: nibbles trocados e um dígito errado por 1', () => {
    expect(hexDistractors(0x3c)).toEqual([0xc3, 0x3b]);
    expect(hexDistractors(0xa0)).toEqual([0x0a, 0xa1]);
  });
});
