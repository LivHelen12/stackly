import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { makeHexGoal, toBinary } from '../engines/bits';
import { seededRng } from '../lib/random';
import { SummaryPage } from '../pages/SummaryPage';
import { ModuleFlow } from '../flow/ModuleFlow';
import { bitsFeedback, hexPrediction, tipos } from './tipos';
import { stepsOf, type Insight } from './types';

describe('tipos: previsão de hexadecimal', () => {
  it('a alternativa marcada como certa é o binário do valor sorteado', () => {
    const rng = seededRng(3);
    for (let i = 0; i < 300; i++) {
      const value = makeHexGoal(rng);
      const p = hexPrediction(value, rng);
      expect(p.options).toHaveLength(3);
      expect(new Set(p.options).size).toBe(3);
      expect(p.options[p.correct]).toBe(toBinary(value));
    }
  });

  it('a posição da certa varia (não dá para decorar)', () => {
    const rng = seededRng(5);
    const positions = new Set(Array.from({ length: 60 }, () => hexPrediction(makeHexGoal(rng), rng).correct));
    expect(positions.size).toBe(3);
  });

  it('feedback de overflow e underflow é erro, não bloqueio', () => {
    expect(bitsFeedback({ type: 'overflow' }).tone).toBe('err');
    expect(bitsFeedback({ type: 'underflow' }).tone).toBe('err');
    expect(bitsFeedback({ type: 'changed', value: 0x3c }).text).toEqual(expect.arrayContaining([{ code: '0x3C' }]));
  });
});

describe('tipos: resumo', () => {
  it('tabela de 0 a F com binário de 4 bits', () => {
    const rows = tipos.summary.table?.rows ?? [];
    expect(rows).toHaveLength(16);
    expect(rows[0]).toEqual(['0', '0000', '0']);
    expect(rows[12]).toEqual(['C', '1100', '12']);
    expect(rows[15]).toEqual(['F', '1111', '15']);
  });

  it('a ficha renderiza a tabela como <table> acessível', () => {
    const html = renderToString(createElement(SummaryPage, { id: 'tipos', concludedCount: 0, insights: new Set<Insight>() }));
    expect(html).toContain('<table');
    expect(html).toContain('scope="col"');
    expect(html).toContain('1100');
  });
});

describe('tipos: telas em duas partes', () => {
  const steps = stepsOf(tipos);
  const render = (kind: 'play' | 'challenge') =>
    renderToString(
      createElement(ModuleFlow, {
        module: tipos,
        step: steps.findIndex((s) => s.kind === kind),
        insights: new Set<Insight>(),
        onInsight: () => undefined,
        concluded: false,
        onSetConcluded: () => undefined,
      }),
    );

  it('Brincar tem um h1 (foco) e a parte de bits num h2', () => {
    const html = render('play');
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain('PARTE 2 DE 2');
    expect(html).toContain('Bit de valor 128');
  });

  it('Desafio tem duas previsões com ids distintos, ambas bloqueando o tabuleiro', () => {
    const html = render('challenge');
    expect(html.match(/PREVISÃO/g)).toHaveLength(2);
    const ids = [...html.matchAll(/aria-labelledby="([^"]+)"/g)].map((m) => m[1]);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
    expect(html.match(/inert=""/g)?.length ?? 0).toBeGreaterThanOrEqual(4);
  });
});
