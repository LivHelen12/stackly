import { isModuleId, MODULE_IDS, type ModuleId } from '../content/moduleIds';

export const PROGRESS_KEY = 'stackly:progress';
/** Teto defensivo de tamanho: o valor legítimo tem bem menos de 200 bytes. */
const MAX_RAW_LENGTH = 4096;

export type ProgressV1 = { readonly v: 1; readonly concluidos: readonly ModuleId[] };

export const EMPTY_PROGRESS: ProgressV1 = { v: 1, concluidos: [] };

type ReadableStorage = Pick<Storage, 'getItem'>;
type WritableStorage = Pick<Storage, 'setItem'>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Lê o progresso de forma defensiva: o valor pode estar corrompido, ter sido editado à mão
 * ou ser de uma versão desconhecida. Qualquer coisa inválida vira progresso vazio; ids
 * desconhecidos são descartados individualmente, e a ordem segue a trilha.
 */
export function parseProgress(raw: string | null): ProgressV1 {
  if (raw === null || raw.length === 0 || raw.length > MAX_RAW_LENGTH) return EMPTY_PROGRESS;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return EMPTY_PROGRESS;
  }
  if (!isRecord(data) || data.v !== 1 || !Array.isArray(data.concluidos)) return EMPTY_PROGRESS;
  const valid = new Set(data.concluidos.filter(isModuleId));
  return { v: 1, concluidos: MODULE_IDS.filter((id) => valid.has(id)) };
}

export function serializeProgress(p: ProgressV1): string {
  return JSON.stringify({ v: 1, concluidos: MODULE_IDS.filter((id) => p.concluidos.includes(id)) });
}

export function loadProgress(storage: ReadableStorage | null): ProgressV1 {
  if (storage === null) return EMPTY_PROGRESS;
  try {
    return parseProgress(storage.getItem(PROGRESS_KEY));
  } catch {
    // Safari em modo privado e storage bloqueado podem lançar exceção.
    return EMPTY_PROGRESS;
  }
}

/** Retorna false se não deu para gravar (cota, modo privado). O app segue funcionando. */
export function saveProgress(storage: WritableStorage | null, p: ProgressV1): boolean {
  if (storage === null) return false;
  try {
    storage.setItem(PROGRESS_KEY, serializeProgress(p));
    return true;
  } catch {
    return false;
  }
}

export function setConcluded(p: ProgressV1, id: ModuleId, done: boolean): ProgressV1 {
  const set = new Set(p.concluidos);
  if (done) set.add(id);
  else set.delete(id);
  return { v: 1, concluidos: MODULE_IDS.filter((m) => set.has(m)) };
}

/** Acessar window.localStorage pode lançar exceção (cookies bloqueados), por isso o try. */
export function browserStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}
