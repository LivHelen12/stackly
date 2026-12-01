import { ButtonLink } from '../components/Button';
import { SummaryCard } from '../components/SummaryCard';
import { MODULES, moduleById } from '../content/modules';
import type { ModuleId } from '../content/moduleIds';
import { stepsOf, type Insight } from '../content/types';
import { hrefFor } from '../lib/route';
import { AppHeader } from './AppHeader';

type Props = { id: ModuleId; concludedCount: number; insights: ReadonlySet<Insight> };

/** Modo Só resumos: a ficha sozinha, com atalho para o módulo completo e para a próxima ficha. */
export function SummaryPage({ id, concludedCount, insights }: Props) {
  const m = moduleById(id);
  const i = MODULES.findIndex((x) => x.id === id);
  const prev = MODULES[i - 1];
  const next = MODULES[i + 1];
  return (
    <div className="page">
      <AppHeader done={concludedCount} summariesOnly />
      <main id="conteudo" className="reading reading--page">
        <p className="eyebrow">
          RESUMO · {m.num} {m.title.toUpperCase()}
        </p>
        <h1 className="summary-title" tabIndex={-1} data-autofocus>
          {m.summary.title}
        </h1>
        <SummaryCard summary={m.summary} insights={insights} />
        <ButtonLink variant="ghost" href={hrefFor({ name: 'module', id, step: 0 })}>
          Abrir o módulo completo ({stepsOf(m).length} passos)
        </ButtonLink>
        <nav className="pager" aria-label="Outras fichas">
          {prev !== undefined ? (
            <ButtonLink href={hrefFor({ name: 'summary', id: prev.id })}>← {prev.title}</ButtonLink>
          ) : (
            <span />
          )}
          {next !== undefined ? (
            <ButtonLink variant="primary" href={hrefFor({ name: 'summary', id: next.id })}>
              {next.title} →
            </ButtonLink>
          ) : (
            <ButtonLink variant="primary" href={hrefFor({ name: 'summaries' })}>
              Voltar às fichas
            </ButtonLink>
          )}
        </nav>
      </main>
    </div>
  );
}
