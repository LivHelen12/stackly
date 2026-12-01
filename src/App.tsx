import { useCallback, useEffect, useState } from 'react';
import { moduleById } from './content/modules';
import type { ModuleId } from './content/moduleIds';
import { stepsOf, type Insight } from './content/types';
import { ModuleFlow } from './flow/ModuleFlow';
import { useHashRoute } from './lib/useHashRoute';
import { NotFound } from './pages/NotFound';
import { SummaryPage } from './pages/SummaryPage';
import { Trail } from './pages/Trail';
import { useProgress } from './storage/useProgress';

type InsightMap = Partial<Record<ModuleId, ReadonlySet<Insight>>>;
const NO_INSIGHTS: ReadonlySet<Insight> = new Set();

export function App() {
  const route = useHashRoute();
  const { progress, setDone } = useProgress();
  // Só na memória da sessão: nada de acertos/erros vai para o storage.
  const [insights, setInsights] = useState<InsightMap>({});

  const addInsight = useCallback((id: ModuleId, insight: Insight) => {
    setInsights((prev) => {
      const cur = prev[id] ?? NO_INSIGHTS;
      if (cur.has(insight)) return prev;
      return { ...prev, [id]: new Set([...cur, insight]) };
    });
  }, []);

  const routeKey = JSON.stringify(route);
  // A cada troca de tela: topo da página e foco no título, para leitores de tela anunciarem a mudança.
  useEffect(() => {
    window.scrollTo(0, 0);
    const target = document.querySelector<HTMLElement>('[data-autofocus]');
    target?.focus({ preventScroll: true });
  }, [routeKey]);

  const moduleId = route.name === 'module' ? route.id : null;
  const onInsight = useCallback((i: Insight) => moduleId !== null && addInsight(moduleId, i), [moduleId, addInsight]);

  switch (route.name) {
    case 'trail':
      return <Trail concluded={progress.concluidos} summariesOnly={false} />;
    case 'summaries':
      return <Trail concluded={progress.concluidos} summariesOnly />;
    case 'summary':
      return <SummaryPage id={route.id} concludedCount={progress.concluidos.length} insights={insights[route.id] ?? NO_INSIGHTS} />;
    case 'module': {
      const m = moduleById(route.id);
      if (route.step >= stepsOf(m).length) return <NotFound />;
      return (
        <ModuleFlow
          module={m}
          step={route.step}
          insights={insights[m.id] ?? NO_INSIGHTS}
          onInsight={onInsight}
          concluded={progress.concluidos.includes(m.id)}
          onSetConcluded={(done) => setDone(m.id, done)}
        />
      );
    }
    case 'not-found':
      return <NotFound />;
  }
}
