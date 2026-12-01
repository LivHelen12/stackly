import { randomInt, type Rng } from '../lib/random';
import type { EngineResult } from './types';

/** Um byte: 8 bits, valores de 0 a 255. Bit 7 é o da esquerda (vale 128), bit 0 o da direita (vale 1). */
export const BIT_COUNT = 8;
export const BYTE_MAX = 255;
export const HEX_DIGITS = '0123456789ABCDEF';

export type BitsState = { readonly value: number };

export type BitsAction = { type: 'toggle'; bit: number } | { type: 'increment' } | { type: 'decrement' } | { type: 'clear' };

export type BitsEvent =
  | { type: 'changed'; value: number }
  /** 255 + 1: o 9º bit não existe, o byte dá a volta para 0. */
  | { type: 'overflow' }
  /** 0 − 1: num byte sem sinal, dá a volta para 255. */
  | { type: 'underflow' }
  | { type: 'cleared' };

export function initialBits(value = 0): BitsState {
  return { value: isByte(value) ? value : 0 };
}

export function isByte(n: number): boolean {
  return Number.isInteger(n) && n >= 0 && n <= BYTE_MAX;
}

function isBitIndex(n: number): boolean {
  return Number.isInteger(n) && n >= 0 && n < BIT_COUNT;
}

export function reduceBits(s: BitsState, action: BitsAction): EngineResult<BitsState, BitsEvent> {
  switch (action.type) {
    case 'toggle': {
      // Índice fora de 0..7 não existe num byte: ignora em vez de corromper o valor.
      if (!isBitIndex(action.bit)) return { state: s, events: [] };
      const value = s.value ^ (1 << action.bit);
      return { state: { value }, events: [{ type: 'changed', value }] };
    }
    case 'increment':
      if (s.value === BYTE_MAX) return { state: { value: 0 }, events: [{ type: 'overflow' }] };
      return { state: { value: s.value + 1 }, events: [{ type: 'changed', value: s.value + 1 }] };
    case 'decrement':
      if (s.value === 0) return { state: { value: BYTE_MAX }, events: [{ type: 'underflow' }] };
      return { state: { value: s.value - 1 }, events: [{ type: 'changed', value: s.value - 1 }] };
    case 'clear':
      return { state: { value: 0 }, events: [{ type: 'cleared' }] };
  }
}

export function isBitOn(value: number, bit: number): boolean {
  return ((value >> bit) & 1) === 1;
}

/** Peso de cada bit: 2^bit (128, 64, ..., 1). */
export function bitWeight(bit: number): number {
  return 1 << bit;
}

/** Os dois nibbles (grupos de 4 bits): high = 4 bits da esquerda, low = 4 da direita. */
export function nibbles(value: number): { readonly high: number; readonly low: number } {
  return { high: (value >> 4) & 0xf, low: value & 0xf };
}

/** Um nibble (0..15) vira exatamente um dígito hexadecimal. */
export function hexDigit(nibble: number): string {
  return HEX_DIGITS[nibble & 0xf] ?? '0';
}

/** Os 4 bits de um nibble, do mais pesado para o mais leve ("1100"). */
export function nibbleBits(nibble: number): string {
  return (nibble & 0xf).toString(2).padStart(4, '0');
}

/** Byte em binário, agrupado de 4 em 4 ("0011 1100"). */
export function toBinary(value: number): string {
  const { high, low } = nibbles(value);
  return `${nibbleBits(high)} ${nibbleBits(low)}`;
}

/** Byte em hexadecimal: sempre 2 dígitos, um por nibble ("3C"). */
export function toHex(value: number): string {
  const { high, low } = nibbles(value);
  return hexDigit(high) + hexDigit(low);
}

/** Desafio: um byte com dois dígitos diferentes e pelo menos uma letra (A–F), para treinar a conversão. */
export function makeHexGoal(rng: Rng): number {
  const letter = randomInt(rng, 10, 15);
  let other = randomInt(rng, 0, 14);
  if (other >= letter) other += 1; // uniforme em 0..15 sem repetir a letra
  return rng() < 0.5 ? (letter << 4) | other : (other << 4) | letter;
}

/**
 * Alternativas erradas para "0x?? em binário", baseadas em erros reais:
 * trocar a ordem dos nibbles e errar o valor de um dígito por 1 (ex.: achar que C = 11).
 * Com nibbles diferentes (garantido por makeHexGoal), as três respostas são distintas.
 */
export function hexDistractors(value: number): readonly [number, number] {
  const { high, low } = nibbles(value);
  const swapped = (low << 4) | high;
  const offByOne = (high << 4) | (low > 0 ? low - 1 : low + 1);
  return [swapped, offByOne];
}
