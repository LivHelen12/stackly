import { array } from './array';
import { buscaBinaria } from './buscaBinaria';
import { linkedList } from './linkedList';
import { memoria } from './memoria';
import { MODULE_IDS, type ModuleId } from './moduleIds';
import { stackQueue } from './stackQueue';
import { tipos } from './tipos';
import type { ModuleContent } from './types';

const BY_ID: Readonly<Record<ModuleId, ModuleContent>> = {
  tipos,
  memoria,
  array,
  'linked-list': linkedList,
  'stack-queue': stackQueue,
  'busca-binaria': buscaBinaria,
};

export const MODULES: readonly ModuleContent[] = MODULE_IDS.map((id) => BY_ID[id]);

export function moduleById(id: ModuleId): ModuleContent {
  return BY_ID[id];
}

export function nextModule(id: ModuleId): ModuleContent | null {
  const i = MODULE_IDS.indexOf(id);
  const next = MODULE_IDS[i + 1];
  return next === undefined ? null : BY_ID[next];
}

export const UPCOMING_PHASES: readonly string[] = [
  'Fase 2 · Ordenação e recursão',
  'Fase 3 · Árvores e grafos',
  'Extra · Cybersegurança',
];
