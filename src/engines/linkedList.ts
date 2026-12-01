import type { EngineResult } from './types';

/* ---------- Percorrer: A → B → C → NULL ---------- */

export const TRAVERSE_NODES = ['A', 'B', 'C'] as const;
/** Posição do cursor: 0..2 são os nós, 3 é NULL. */
export const NULL_POSITION = TRAVERSE_NODES.length;

export type TraverseState = { readonly cur: number; readonly steps: number };
export type TraverseAction = { type: 'next' } | { type: 'to-head' };
export type TraverseEvent =
  | { type: 'moved'; to: number; steps: number }
  | { type: 'reached-null'; steps: number }
  | { type: 'null-dereference' }
  | { type: 'back-to-head' };

export function initialTraverse(): TraverseState {
  return { cur: 0, steps: 0 };
}

export function reduceTraverse(s: TraverseState, action: TraverseAction): EngineResult<TraverseState, TraverseEvent> {
  if (action.type === 'to-head') return { state: initialTraverse(), events: [{ type: 'back-to-head' }] };
  if (s.cur === NULL_POSITION) return { state: s, events: [{ type: 'null-dereference' }] };
  const state = { cur: s.cur + 1, steps: s.steps + 1 };
  const event: TraverseEvent =
    state.cur === NULL_POSITION
      ? { type: 'reached-null', steps: state.steps }
      : { type: 'moved', to: state.cur, steps: state.steps };
  return { state, events: [event] };
}

/* ---------- Desafio: inserir X entre A e B ---------- */

export type NodeId = 'A' | 'B' | 'C' | 'X';
export const NODE_VALUE: Readonly<Record<NodeId, number>> = { A: 10, B: 20, C: 30, X: 15 };

export type InsertState = {
  readonly head: NodeId;
  readonly next: Readonly<Record<NodeId, NodeId | null>>;
};

export type InsertAction = { type: 'set-x-next-to-a-next' } | { type: 'set-a-next-to-x' };

export type InsertEvent =
  | { type: 'linked'; from: NodeId; to: NodeId | null }
  | { type: 'leak'; lost: NodeId[] }
  | { type: 'cycle'; at: NodeId }
  | { type: 'solved' };

export function initialInsert(): InsertState {
  return { head: 'A', next: { A: 'B', B: 'C', C: null, X: null } };
}

/** Nós alcançáveis a partir do head, parando em ciclo. */
export function reachable(s: InsertState): NodeId[] {
  const seen: NodeId[] = [];
  let cur: NodeId | null = s.head;
  while (cur !== null && !seen.includes(cur)) {
    seen.push(cur);
    cur = s.next[cur];
  }
  return seen;
}

/** Nó em que a travessia reencontra um nó já visitado, ou null se termina em NULL. */
export function cycleAt(s: InsertState): NodeId | null {
  const path = reachable(s);
  const last = path[path.length - 1];
  if (last === undefined) return null;
  return s.next[last];
}

/** Nós da lista original que ninguém mais alcança (X só conta depois de entrar na lista). */
export function lostNodes(s: InsertState): NodeId[] {
  const r = reachable(s);
  return (['A', 'B', 'C'] as const).filter((n) => !r.includes(n));
}

export function isInsertSolved(s: InsertState): boolean {
  return reachable(s).join('') === 'AXBC' && cycleAt(s) === null;
}

/**
 * Leak e ciclo são calculados pela alcançabilidade do grafo, não pela ordem dos cliques.
 * Assim a engine continua correta se um dia as setas forem arrastadas livremente.
 */
export function reduceInsert(s: InsertState, action: InsertAction): EngineResult<InsertState, InsertEvent> {
  const from: NodeId = action.type === 'set-x-next-to-a-next' ? 'X' : 'A';
  const to: NodeId | null = action.type === 'set-x-next-to-a-next' ? s.next.A : 'X';
  const state: InsertState = { ...s, next: { ...s.next, [from]: to } };
  const events: InsertEvent[] = [{ type: 'linked', from, to }];
  const cycle = cycleAt(state);
  const lost = lostNodes(state);
  if (cycle !== null && cycleAt(s) === null) events.push({ type: 'cycle', at: cycle });
  if (lost.length > 0 && lostNodes(s).length === 0) events.push({ type: 'leak', lost });
  if (isInsertSolved(state)) events.push({ type: 'solved' });
  return { state, events };
}
