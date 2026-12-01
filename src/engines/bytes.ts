import type { EngineResult } from './types';

export const MEMORY_SIZE = 16;

export type DataType = 'char' | 'int' | 'double' | 'string';

/** Tamanhos típicos em C hoje. "string" é sempre "oi" = 'o' 'i' '\0'. */
export const TYPE_SIZE: Readonly<Record<DataType, number>> = {
  char: 1,
  int: 4,
  double: 8,
  string: 3,
};

export type Allocation = {
  readonly name: string;
  readonly type: DataType;
  readonly start: number;
  readonly size: number;
};

export type BytesState = { readonly allocs: readonly Allocation[] };

export type BytesAction = { type: 'alloc'; dataType: DataType } | { type: 'free-all' };

export type BytesEvent =
  | { type: 'allocated'; alloc: Allocation }
  | { type: 'out-of-memory'; missing: number }
  | { type: 'filled'; distinctTypes: number }
  | { type: 'freed' };

export function initialBytes(): BytesState {
  return { allocs: [] };
}

export function usedBytes(s: BytesState): number {
  return s.allocs.reduce((sum, a) => sum + a.size, 0);
}

export function distinctTypes(s: BytesState): number {
  return new Set(s.allocs.map((a) => a.type)).size;
}

/** Nome sequencial: a, b, c... (z depois aa não é necessário: 16 bytes dão no máximo 16 variáveis). */
function nameFor(index: number): string {
  return String.fromCharCode('a'.charCodeAt(0) + index);
}

export function reduceBytes(s: BytesState, action: BytesAction): EngineResult<BytesState, BytesEvent> {
  switch (action.type) {
    case 'free-all':
      return { state: initialBytes(), events: [{ type: 'freed' }] };
    case 'alloc': {
      const used = usedBytes(s);
      const size = TYPE_SIZE[action.dataType];
      if (used + size > MEMORY_SIZE) {
        return { state: s, events: [{ type: 'out-of-memory', missing: used + size - MEMORY_SIZE }] };
      }
      const alloc: Allocation = { name: nameFor(s.allocs.length), type: action.dataType, start: used, size };
      const state: BytesState = { allocs: [...s.allocs, alloc] };
      const events: BytesEvent[] = [{ type: 'allocated', alloc }];
      if (usedBytes(state) === MEMORY_SIZE) events.push({ type: 'filled', distinctTypes: distinctTypes(state) });
      return { state, events };
    }
  }
}

/** Desafio: exatamente 16 bytes com pelo menos 3 tipos diferentes. */
export function isBytesChallengeSolved(s: BytesState): boolean {
  return usedBytes(s) === MEMORY_SIZE && distinctTypes(s) >= 3;
}

/** Qual alocação ocupa cada byte (ou null se livre). */
export function byteOwners(s: BytesState): (Allocation | null)[] {
  const owners: (Allocation | null)[] = Array.from({ length: MEMORY_SIZE }, () => null);
  for (const a of s.allocs) {
    for (let i = a.start; i < a.start + a.size; i++) owners[i] = a;
  }
  return owners;
}
