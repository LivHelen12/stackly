import { describe, expect, it } from 'vitest';
import {
  EMPTY_PROGRESS,
  loadProgress,
  parseProgress,
  PROGRESS_KEY,
  saveProgress,
  serializeProgress,
  setConcluded,
} from './progress';

describe('parseProgress', () => {
  it('lê um valor válido e ordena pela trilha', () => {
    expect(parseProgress('{"v":1,"concluidos":["array","tipos"]}')).toEqual({ v: 1, concluidos: ['tipos', 'array'] });
  });

  it.each([
    ['nulo', null],
    ['vazio', ''],
    ['JSON inválido', '{v:1'],
    ['array no topo', '[1,2]'],
    ['string JSON', '"tipos"'],
    ['versão desconhecida', '{"v":2,"concluidos":["tipos"]}'],
    ['versão como string', '{"v":"1","concluidos":["tipos"]}'],
    ['concluidos não é array', '{"v":1,"concluidos":"tipos"}'],
    ['null', 'null'],
  ])('descarta %s', (_label, raw) => {
    expect(parseProgress(raw)).toEqual(EMPTY_PROGRESS);
  });

  it('descarta ids desconhecidos, tipos errados e duplicados', () => {
    const raw = JSON.stringify({ v: 1, concluidos: ['tipos', 'tipos', '__proto__', 42, null, { id: 'array' }, 'memoria'] });
    expect(parseProgress(raw)).toEqual({ v: 1, concluidos: ['tipos', 'memoria'] });
  });

  it('ignora campos extras e não é afetado por __proto__', () => {
    const p = parseProgress('{"v":1,"concluidos":["array"],"__proto__":{"polluted":true},"x":1}');
    expect(p).toEqual({ v: 1, concluidos: ['array'] });
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it('recusa valores grandes demais', () => {
    expect(parseProgress(JSON.stringify({ v: 1, concluidos: Array(2000).fill('tipos') }))).toEqual(EMPTY_PROGRESS);
  });
});

describe('load/save', () => {
  it('ida e volta pelo storage', () => {
    const map = new Map<string, string>();
    const storage = { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v) };
    const p = setConcluded(EMPTY_PROGRESS, 'busca-binaria', true);
    expect(saveProgress(storage, p)).toBe(true);
    expect(map.get(PROGRESS_KEY)).toBe('{"v":1,"concluidos":["busca-binaria"]}');
    expect(loadProgress(storage)).toEqual(p);
  });

  it('sobrevive a storage que lança exceção', () => {
    const throwing = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(loadProgress(throwing)).toEqual(EMPTY_PROGRESS);
    expect(saveProgress(throwing, EMPTY_PROGRESS)).toBe(false);
    expect(loadProgress(null)).toEqual(EMPTY_PROGRESS);
  });

  it('setConcluded marca e desmarca sem duplicar', () => {
    let p = setConcluded(EMPTY_PROGRESS, 'array', true);
    p = setConcluded(p, 'array', true);
    expect(p.concluidos).toEqual(['array']);
    expect(setConcluded(p, 'array', false).concluidos).toEqual([]);
    expect(serializeProgress(p)).toBe('{"v":1,"concluidos":["array"]}');
  });
});
