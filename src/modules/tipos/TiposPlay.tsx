import type { SandboxProps } from '../../flow/types';
import { BytesPart } from './BytesPart';
import { HexPart } from './HexPart';

/** Brincar em duas partes: variáveis nos bytes, depois um byte visto bit a bit. */
export function TiposPlay({ onInsight }: SandboxProps) {
  return (
    <div className="play-parts">
      <BytesPart onInsight={onInsight} />
      <HexPart onInsight={onInsight} />
    </div>
  );
}
