/** Resultado de toda engine: novo estado imutável + eventos tipados para a UI traduzir em texto. */
export type EngineResult<S, E> = { readonly state: S; readonly events: readonly E[] };

export interface Engine<S, A, E> {
  initial(): S;
  reduce(state: S, action: A): EngineResult<S, E>;
}

/** Formata um endereço em hexadecimal com prefixo 0x e dois dígitos (0x0C). */
export function hex(n: number): string {
  return '0x' + n.toString(16).toUpperCase().padStart(2, '0');
}
