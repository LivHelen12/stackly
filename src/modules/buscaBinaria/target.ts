import { SORTED_VALUES } from '../../engines/binarySearch';
import { defaultRng, randomInt, type Rng } from '../../lib/random';

/** Sorteia um alvo diferente do atual. O sorteio fica na UI; a engine recebe o índice pronto. */
export function randomTarget(current: number, rng: Rng = defaultRng): number {
  const n = randomInt(rng, 0, SORTED_VALUES.length - 2);
  return n >= current ? n + 1 : n;
}
