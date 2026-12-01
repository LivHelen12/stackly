import { Button } from '../../components/Button';
import { FeedbackLine } from '../../components/FeedbackLine';
import { Stat } from '../../components/Panel';
import { bsFeedback, buscaBinaria } from '../../content/buscaBinaria';
import { initialBS, MAX_TRIES, reduceBS, SORTED_VALUES } from '../../engines/binarySearch';
import { PlayLayout } from '../../flow/PlayLayout';
import type { SandboxProps } from '../../flow/types';
import { useEngine } from '../../lib/useEngine';
import { SearchBoard } from './SearchBoard';
import { randomTarget } from './target';

export function BuscaPlay(_props: SandboxProps) {
  const { state, events, dispatch } = useEngine(reduceBS, () => initialBS(6));
  const target = SORTED_VALUES[state.target] ?? 0;
  const last = events[events.length - 1];
  const done = state.found !== null;
  return (
    <PlayLayout
      eyebrow="BRINCAR"
      title={buscaBinaria.play.title}
      intro={buscaBinaria.play.intro}
      viz={
        <>
          <div className="stats">
            <Stat label="encontre" value={target} tone="pointer" />
            <Stat label="tentativas" value={state.tries} tone="accent" />
            <Stat label="máximo ideal" value={MAX_TRIES} />
          </div>
          <SearchBoard state={state} onGuess={(index) => dispatch({ type: 'guess', index })} />
        </>
      }
      controls={
        <>
          <div className="btn-grid btn-grid--2">
            <Button onClick={() => dispatch({ type: 'show-middle' })} disabled={done}>
              Mostrar o meio
            </Button>
            <Button variant={done ? 'primary' : 'secondary'} onClick={() => dispatch({ type: 'new-target', index: randomTarget(state.target) })}>
              Novo alvo
            </Button>
          </div>
          <FeedbackLine feedback={(last !== undefined ? bsFeedback(last, target) : null) ?? { tone: 'info', text: 'Toque num número para começar.' }} />
        </>
      }
    />
  );
}
