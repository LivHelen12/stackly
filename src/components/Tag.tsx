import type { ReactNode } from 'react';

export type TagTone = 'pointer' | 'accent' | 'danger' | 'muted' | 'outline';

export function Tag({ tone, children }: { tone: TagTone; children: ReactNode }) {
  return <span className={`tag tag--${tone}`}>{children}</span>;
}
