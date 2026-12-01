import { useCallback, useEffect, useState } from 'react';
import type { ModuleId } from '../content/moduleIds';
import { browserStorage, loadProgress, PROGRESS_KEY, saveProgress, setConcluded, type ProgressV1 } from './progress';

/** Progresso = só a lista de módulos concluídos. Registro informativo, nunca permissão. */
export function useProgress() {
  const [progress, setProgress] = useState<ProgressV1>(() => loadProgress(browserStorage()));

  // Mantém abas abertas em sincronia.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === PROGRESS_KEY) setProgress(loadProgress(browserStorage()));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setDone = useCallback((id: ModuleId, done: boolean) => {
    setProgress((prev) => {
      const next = setConcluded(prev, id, done);
      saveProgress(browserStorage(), next);
      return next;
    });
  }, []);

  return { progress, setDone };
}
