import type { ReactNode } from 'react';
import { Tag } from './Tag';

export type GoalState = 'pending' | 'done' | 'error';

const TAG: Record<GoalState, { label: string; tone: 'pointer' | 'accent' | 'danger' }> = {
  pending: { label: 'META', tone: 'pointer' },
  done: { label: 'FEITO', tone: 'accent' },
  error: { label: 'OPS', tone: 'danger' },
};

export function GoalCard({ state, children }: { state: GoalState; children: ReactNode }) {
  const t = TAG[state];
  return (
    <div className={`goal goal--${state}`}>
      <Tag tone={t.tone}>{t.label}</Tag>
      <p className="goal__text">{children}</p>
    </div>
  );
}
