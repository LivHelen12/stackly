import { describe, expect, it } from 'vitest';
import { MODULES } from './modules';
import { MODULE_IDS } from './moduleIds';
import { stepsOf } from './types';

const EXPECTED_STEPS: Record<string, number> = {
  tipos: 6,
  memoria: 6,
  array: 5,
  'linked-list': 5,
  'stack-queue': 4,
  'busca-binaria': 5,
};

describe('conteúdo', () => {
  it('segue a ordem da trilha e numera 01..06', () => {
    expect(MODULES.map((m) => m.id)).toEqual([...MODULE_IDS]);
    expect(MODULES.map((m) => m.num)).toEqual(['01', '02', '03', '04', '05', '06']);
  });

  it.each(MODULES.map((m) => [m.id, m] as const))('%s: fluxo Conceito → Brincar → Desafio → Resumo', (id, m) => {
    const kinds = stepsOf(m).map((s) => s.kind);
    expect(kinds.length).toBe(EXPECTED_STEPS[id]);
    expect(m.concepts.length).toBeGreaterThanOrEqual(1);
    expect(m.concepts.length).toBeLessThanOrEqual(3);
    expect(kinds.slice(-3)).toEqual(['play', 'challenge', 'summary']);
  });

  it.each(MODULES.map((m) => [m.id, m] as const))('%s: pergunta de previsão bem formada', (_id, m) => {
    const p = m.challenge.prediction;
    expect(p.options.length).toBeGreaterThanOrEqual(2);
    expect(p.correct).toBeGreaterThanOrEqual(0);
    expect(p.correct).toBeLessThan(p.options.length);
    expect(new Set(p.options).size).toBe(p.options.length);
  });
});
