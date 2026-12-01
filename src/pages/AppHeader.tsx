import { Logo } from '../components/Logo';
import { MODULES } from '../content/modules';
import { hrefFor } from '../lib/route';

export function AppHeader({ done, summariesOnly }: { done: number; summariesOnly: boolean }) {
  return (
    <header className="app-header">
      <div className="app-header__inner">
        <a href={hrefFor({ name: 'trail' })} className="app-header__home" aria-label="Stackly, voltar para a trilha">
          <Logo />
        </a>
        <div className="app-header__actions">
          <span className="mono muted">
            {`${done}/${MODULES.length}`}<span className="hide-sm"> concluídos</span>
          </span>
          <a
            href={hrefFor({ name: summariesOnly ? 'trail' : 'summaries' })}
            className={`btn ${summariesOnly ? 'btn--toggle-on' : 'btn--secondary'}`}
            aria-current={summariesOnly ? 'page' : undefined}
          >
            {summariesOnly ? 'Só resumos ✓' : 'Só resumos'}
          </a>
        </div>
      </div>
    </header>
  );
}
