/** Ordem da trilha. Fonte única dos ids aceitos em rota e storage. */
export const MODULE_IDS = ['tipos', 'memoria', 'array', 'linked-list', 'stack-queue', 'busca-binaria'] as const;

export type ModuleId = (typeof MODULE_IDS)[number];

export function isModuleId(value: unknown): value is ModuleId {
  return typeof value === 'string' && (MODULE_IDS as readonly string[]).includes(value);
}
