import { useCallback, useReducer } from 'react';
import type { EngineResult } from '../engines/types';

type Store<S, E> = { readonly state: S; readonly events: readonly E[]; readonly seq: number };
type Msg<S, A> = { readonly kind: 'action'; readonly action: A } | { readonly kind: 'reset'; readonly state: S };

/**
 * Liga uma engine pura ao React. `seq` muda a cada ação, para que efeitos reajam
 * a cada despacho, mesmo quando os eventos se repetem.
 */
export function useEngine<S, A, E>(reduce: (s: S, a: A) => EngineResult<S, E>, init: () => S) {
  const [store, send] = useReducer(
    (st: Store<S, E>, msg: Msg<S, A>): Store<S, E> => {
      if (msg.kind === 'reset') return { state: msg.state, events: [], seq: st.seq + 1 };
      const r = reduce(st.state, msg.action);
      return { state: r.state, events: r.events, seq: st.seq + 1 };
    },
    undefined,
    (): Store<S, E> => ({ state: init(), events: [], seq: 0 }),
  );
  const dispatch = useCallback((action: A) => send({ kind: 'action', action }), []);
  const reset = useCallback((state: S) => send({ kind: 'reset', state }), []);
  return { state: store.state, events: store.events, seq: store.seq, dispatch, reset };
}
