import { isModuleId, type ModuleId } from '../content/moduleIds';

export type Route =
  | { readonly name: 'trail' }
  | { readonly name: 'summaries' }
  | { readonly name: 'summary'; readonly id: ModuleId }
  | { readonly name: 'module'; readonly id: ModuleId; readonly step: number }
  | { readonly name: 'not-found' };

/**
 * Rotas por hash (#/m/array/2): funcionam em hospedagem estática sem rewrite e sem servidor.
 * O passo na URL começa em 1; aqui ele vira índice a partir de 0. O limite superior é
 * validado por quem conhece o módulo.
 */
export function parseHash(hash: string): Route {
  const path = hash.replace(/^#/, '');
  if (path === '' || path === '/') return { name: 'trail' };
  if (path === '/resumos') return { name: 'summaries' };
  const parts = path.split('/').filter((p) => p.length > 0);
  if (parts[0] === 'resumo' && parts.length === 2 && isModuleId(parts[1])) return { name: 'summary', id: parts[1] };
  if (parts[0] === 'm' && isModuleId(parts[1]) && parts.length <= 3) {
    const raw = parts[2] ?? '1';
    if (!/^[1-9][0-9]?$/.test(raw)) return { name: 'not-found' };
    return { name: 'module', id: parts[1], step: Number(raw) - 1 };
  }
  return { name: 'not-found' };
}

export function hrefFor(route: Route): string {
  switch (route.name) {
    case 'trail':
      return '#/';
    case 'summaries':
      return '#/resumos';
    case 'summary':
      return `#/resumo/${route.id}`;
    case 'module':
      return `#/m/${route.id}/${route.step + 1}`;
    case 'not-found':
      return '#/';
  }
}
