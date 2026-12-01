import { CheckIcon } from '../components/Logo';
import { Tag } from '../components/Tag';
import { MODULES, UPCOMING_PHASES } from '../content/modules';
import type { ModuleId } from '../content/moduleIds';
import { stepsOf } from '../content/types';
import { hrefFor } from '../lib/route';
import { AppHeader } from './AppHeader';

type Props = { concluded: readonly ModuleId[]; summariesOnly: boolean };

/** Trilha da Fase 1. Nada é travado: todo card é um link. */
export function Trail({ concluded, summariesOnly }: Props) {
  const done = concluded.length;
  const pct = Math.round((done / MODULES.length) * 100);
  return (
    <div className="page">
      <AppHeader done={done} summariesOnly={summariesOnly} />
      <main id="conteudo" className="trail">
        <section className="trail__hero">
          <p className="eyebrow eyebrow--muted">FASE 1</p>
          <h1 className="trail__title" tabIndex={-1} data-autofocus>
            {summariesOnly ? 'Resumos' : 'Fundamentos'}
          </h1>
          <p className="trail__lead">
            {summariesOnly
              ? 'Só a ficha de cada módulo, sem os passos. Para revisar em poucos minutos.'
              : 'Antes dos algoritmos, entenda onde os dados moram e como se conectam. Comece por onde quiser e revise quando precisar.'}
          </p>
          <div className="progress">
            <div
              className="progress__track"
              role="progressbar"
              aria-label="Progresso da Fase 1"
              aria-valuemin={0}
              aria-valuemax={MODULES.length}
              aria-valuenow={done}
              aria-valuetext={`${done} de ${MODULES.length} módulos concluídos`}
            >
              {/* Largura como atributo SVG, não style inline: compatível com style-src 'self'. */}
              <svg className="progress__svg" width="100%" height="10" aria-hidden="true" focusable="false">
                <rect className="progress__fill" x="0" y="0" height="10" rx="5" width={`${pct}%`} />
              </svg>
            </div>
            <span className="mono color--accent">{`${pct}%`}</span>
          </div>
        </section>

        <section aria-labelledby="modulos-titulo" className="trail__section">
          <div className="trail__section-head">
            <h2 id="modulos-titulo" className="trail__h2">
              {summariesOnly ? 'Fichas' : 'Módulos'}
            </h2>
            <span className="mono muted">{summariesOnly ? 'leitura de ~2 min cada' : 'ordem livre'}</span>
          </div>
          <ul className="module-grid">
            {MODULES.map((m) => {
              const isDone = concluded.includes(m.id);
              const href = summariesOnly ? hrefFor({ name: 'summary', id: m.id }) : hrefFor({ name: 'module', id: m.id, step: 0 });
              return (
                <li key={m.id}>
                  <a className="module-card" href={href}>
                    <span className="module-card__top">
                      <span className={`module-card__badge ${isDone ? 'is-done' : ''}`} aria-hidden="true">
                        {isDone ? <CheckIcon /> : m.num}
                      </span>
                      <Tag tone={summariesOnly ? 'pointer' : isDone ? 'accent' : 'outline'}>{summariesOnly ? 'resumo' : isDone ? 'concluído' : 'a fazer'}</Tag>
                    </span>
                    <span className="module-card__title">{m.title}</span>
                    <span className="module-card__desc">{m.desc}</span>
                    <span className="module-card__meta mono">
                      {summariesOnly ? (
                        'só a ficha'
                      ) : (
                        <>
                          {stepsOf(m).length} passos<span className="hide-sm"> · conceito, brincar, desafio, resumo</span>
                        </>
                      )}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="proximas-titulo" className="trail__section">
          <h2 id="proximas-titulo" className="eyebrow eyebrow--muted">
            PRÓXIMAS FASES
          </h2>
          <ul className="upcoming">
            {UPCOMING_PHASES.map((p) => (
              <li key={p} className="upcoming__item">
                <span>{p}</span>
                <Tag tone="muted">em breve</Tag>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
