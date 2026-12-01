import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MODULES } from '../content/modules';
import { stepsOf } from '../content/types';
import { SummaryPage } from '../pages/SummaryPage';
import { Trail } from '../pages/Trail';
import { ModuleFlow } from './ModuleFlow';

const noop = () => undefined;

/** Smoke test sem DOM: toda tela de todo módulo renderiza sem lançar exceção. */
describe('renderização', () => {
  for (const m of MODULES) {
    stepsOf(m).forEach((step, i) => {
      it(`${m.id} · passo ${i + 1} (${step.kind})`, () => {
        const html = renderToString(
          <ModuleFlow module={m} step={i} insights={new Set()} onInsight={noop} concluded={false} onSetConcluded={noop} />,
        );
        expect(html).toContain(m.title);
        expect(html).toContain('aria-current="step"');
      });
    });
  }

  it('desafio começa bloqueado até a previsão', () => {
    const m = MODULES[0];
    if (m === undefined) throw new Error('sem módulos');
    const html = renderToString(
      <ModuleFlow module={m} step={stepsOf(m).length - 2} insights={new Set()} onInsight={noop} concluded={false} onSetConcluded={noop} />,
    );
    expect(html).toContain('PREVISÃO');
    expect(html).toContain('inert');
  });

  it('trilha e fichas', () => {
    expect(renderToString(<Trail concluded={['tipos']} summariesOnly={false} />)).toContain('1/6');
    expect(renderToString(<Trail concluded={[]} summariesOnly />)).toContain('Resumos');
    expect(renderToString(<SummaryPage id="array" concludedCount={0} insights={new Set()} />)).toContain('Quando usar arrays');
  });

  it('nunca injeta HTML: texto de conteúdo é escapado', () => {
    const html = renderToString(<Trail concluded={[]} summariesOnly={false} />);
    expect(html).not.toMatch(/<script/i);
  });
});
