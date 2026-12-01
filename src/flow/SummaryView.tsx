import { Button } from '../components/Button';
import { CheckIcon } from '../components/Logo';
import { SummaryCard } from '../components/SummaryCard';
import type { Insight, ModuleContent } from '../content/types';

type Props = {
  module: ModuleContent;
  insights: ReadonlySet<Insight>;
  concluded: boolean;
  onToggleConcluded: () => void;
};

export function SummaryView({ module, insights, concluded, onToggleConcluded }: Props) {
  return (
    <article className="reading">
      <p className="eyebrow">RESUMO</p>
      <h1 className="summary-title" tabIndex={-1} data-autofocus>
        {module.summary.title}
      </h1>
      <SummaryCard summary={module.summary} insights={insights} />
      {concluded && (
        <div className="concluded">
          <span className="concluded__label">
            <CheckIcon /> Módulo concluído
          </span>
          <Button variant="ghost" onClick={onToggleConcluded}>
            Desmarcar
          </Button>
        </div>
      )}
    </article>
  );
}
