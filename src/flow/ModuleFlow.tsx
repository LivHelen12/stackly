import { useCallback, useEffect, useState } from 'react';
import { PredictionCard } from '../components/PredictionCard';
import { stepsOf, type Insight, type ModuleContent } from '../content/types';
import { hrefFor } from '../lib/route';
import { SANDBOXES } from '../modules/registry';
import { ConceptView } from './ConceptView';
import { FooterNav } from './FooterNav';
import { StepperHeader } from './StepperHeader';
import { SummaryView } from './SummaryView';

type Props = {
  module: ModuleContent;
  step: number;
  insights: ReadonlySet<Insight>;
  onInsight: (insight: Insight) => void;
  concluded: boolean;
  onSetConcluded: (done: boolean) => void;
};

function isTypingTarget(t: EventTarget | null): boolean {
  return t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName));
}

/**
 * Navegação livre entre passos. Trocar de passo remonta o sandbox (key), que volta ao estado
 * inicial. O que persiste na sessão: os "insights" citados no Resumo.
 */
export function ModuleFlow({ module, step, insights, onInsight, concluded, onSetConcluded }: Props) {
  const steps = stepsOf(module);
  const current = steps[step];
  const { Play, Challenge } = SANDBOXES[module.id];
  const [answer, setAnswer] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const onSolved = useCallback(() => setSolved(true), []);

  // Pergunta de previsão e meta valem de novo a cada entrada no desafio (o tabuleiro remonta).
  useEffect(() => {
    setAnswer(null);
    setSolved(false);
  }, [module.id, step]);

  // Setas ← → trocam de passo no desktop.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || isTypingTarget(e.target)) return;
      const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      const target = step + delta;
      if (delta !== 0 && target >= 0 && target < steps.length) {
        window.location.hash = hrefFor({ name: 'module', id: module.id, step: target });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [module.id, step, steps.length]);

  if (current === undefined) return null;

  let body;
  switch (current.kind) {
    case 'concept':
      body = <ConceptView slide={current} index={step} total={module.concepts.length} prerequisite={module.prerequisite} />;
      break;
    case 'play':
      body = <Play onInsight={onInsight} />;
      break;
    case 'challenge':
      body = (
        <Challenge
          locked={answer === null}
          prediction={<PredictionCard prediction={current.prediction} answer={answer} onAnswer={setAnswer} />}
          onSolved={onSolved}
          onInsight={onInsight}
        />
      );
      break;
    case 'summary':
      body = <SummaryView module={module} insights={insights} concluded={concluded} onToggleConcluded={() => onSetConcluded(!concluded)} />;
      break;
  }

  return (
    <div className="module-screen">
      <StepperHeader module={module} step={step} />
      <main id="conteudo" className="module-main" key={`${module.id}-${step}`}>
        {body}
      </main>
      <FooterNav module={module} step={step} challengeSolved={solved} onConclude={() => onSetConcluded(true)} />
    </div>
  );
}
