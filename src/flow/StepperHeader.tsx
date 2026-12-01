import { CloseIcon } from '../components/Logo';
import { stepLabel, stepsOf, type ModuleContent } from '../content/types';
import { hrefFor } from '../lib/route';

export function StepperHeader({ module, step }: { module: ModuleContent; step: number }) {
  const steps = stepsOf(module);
  return (
    <header className="module-header">
      <div className="module-header__inner">
        <a href={hrefFor({ name: 'trail' })} className="icon-btn" aria-label="Sair para a trilha">
          <CloseIcon />
        </a>
        <div className="module-header__title">
          <span className="eyebrow eyebrow--muted">MÓDULO {module.num}</span>
          <span className="module-header__name">{module.title}</span>
        </div>
        <span className="module-header__count mono" aria-hidden="true">
          {step + 1}/{steps.length}
        </span>
        <nav className="stepper" aria-label="Passos do módulo">
          <ol className="stepper__list">
            {steps.map((_, i) => {
              const state = i === step ? 'current' : i < step ? 'seen' : 'future';
              return (
                <li key={i} className={`stepper__item is-${state}`}>
                  <a
                    href={hrefFor({ name: 'module', id: module.id, step: i })}
                    className="stepper__link"
                    aria-current={i === step ? 'step' : undefined}
                    aria-label={`Ir para o passo ${i + 1}: ${stepLabel(module, i)}`}
                  >
                    <span className="stepper__bar" aria-hidden="true" />
                    <span className="stepper__label mono" aria-hidden="true">
                      {i + 1} · {stepLabel(module, i)}
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </header>
  );
}
