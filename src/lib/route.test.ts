import { describe, expect, it } from 'vitest';
import { hrefFor, parseHash } from './route';

describe('parseHash', () => {
  it('reconhece as rotas', () => {
    expect(parseHash('')).toEqual({ name: 'trail' });
    expect(parseHash('#/')).toEqual({ name: 'trail' });
    expect(parseHash('#/resumos')).toEqual({ name: 'summaries' });
    expect(parseHash('#/resumo/array')).toEqual({ name: 'summary', id: 'array' });
    expect(parseHash('#/m/linked-list')).toEqual({ name: 'module', id: 'linked-list', step: 0 });
    expect(parseHash('#/m/linked-list/4')).toEqual({ name: 'module', id: 'linked-list', step: 3 });
  });

  it.each(['#/m/nope/1', '#/m/array/0', '#/m/array/-1', '#/m/array/1e3', '#/m/array/abc', '#/m/array/1/x', '#/resumo/x', '#javascript:alert(1)', '#/m/__proto__/1'])(
    'recusa %s',
    (hash) => {
      expect(parseHash(hash)).toEqual({ name: 'not-found' });
    },
  );

  it('hrefFor é o inverso de parseHash', () => {
    for (const r of [
      { name: 'trail' },
      { name: 'summaries' },
      { name: 'summary', id: 'tipos' },
      { name: 'module', id: 'memoria', step: 2 },
    ] as const) {
      expect(parseHash(hrefFor(r))).toEqual(r);
    }
  });
});
