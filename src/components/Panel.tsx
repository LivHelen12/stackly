import type { ReactNode } from 'react';

export function Panel({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <section className={['panel', className ?? ''].filter(Boolean).join(' ')} aria-label={label}>
      {children}
    </section>
  );
}

export function Stat({ label, value, tone = 'text' }: { label: string; value: ReactNode; tone?: 'text' | 'accent' | 'pointer' | 'danger' }) {
  return (
    <div className="stat">
      <span className="stat__label">{label}</span>
      <span className={`stat__value stat__value--${tone}`}>{value}</span>
    </div>
  );
}
